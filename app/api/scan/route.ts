// app/api/scan/route.ts
// POST /api/scan  — receives the (already compressed) receipt image as
// multipart form field "image", sends it to Google Gemini, and returns the
// parsed receipt JSON. The GEMINI_API_KEY never leaves the server.
import { NextRequest, NextResponse } from "next/server";
import { validateScannedReceipt, type ScannedReceipt } from "@/lib/scan";
import { checkRateLimit } from "@/lib/rateLimit";
import {
  MAX_GEMINI_CALLS,
  SCAN_ERROR_MESSAGES,
  scanErrorCode,
  shouldRetry,
  type ScanErrorCode,
} from "@/lib/scanErrors";

export const runtime = "nodejs"; // we need Buffer + fetch to the Gemini API
// Vercel Hobby allows up to 300s per function; declare it so complex
// receipts (which can need two Gemini passes, ~2 minutes) aren't cut off.
export const maxDuration = 300;

const MODEL = "gemini-flash-latest"; // the "gemini-flash" model family
const FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-flash-lite-latest",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // client compresses to <1MB; this is a safety cap

// Every error sent to the browser is one of three short, plain messages
// (plus a code the UI uses to translate it). Gemini's raw status and message
// are only logged on the server.
const fail = (code: ScanErrorCode, status: number) =>
  NextResponse.json({ ok: false, code, error: SCAN_ERROR_MESSAGES[code] }, { status });

const PROMPT = `You are reading a retail/restaurant receipt photo. Return ONLY a JSON object — no markdown, no code fences, no explanation — in exactly this shape:
{"items":[{"name":"string","qty":number,"lineTotal":number,"discount":number,"netTotal":number}],"subtotal":number,"totalDiscount":number,"tax":number,"service":number,"total":number,"currency":"string","taxIncluded":boolean}
Rules:
- For EACH item return: name, qty, lineTotal (the printed amount BEFORE any promo), discount (a POSITIVE number, 0 if none), and netTotal = lineTotal - discount.
- PROMO LINES UNDER AN ITEM: a line with a negative amount right under an item (e.g. "Buy 1 get 1 free -14,000", "Tiet kiem 2K -4,000", "Mua 1 tang 1 -15,000", "Discount: -9,000") is a promo for the item ABOVE it. NEVER return it as its own item — subtract it from that item's discount so netTotal is the discounted amount.
- Promo lines often also show a unit price of 0 and a qty. IGNORE those numbers — only the negative amount matters.
- WRAPPED ITEMS: item names can wrap across lines — the name is on one line and the unit price, qty and amount are on the next. Join them into ONE item.
- IGNORE payment/total lines: E-Voucher, Voucher Code, Cash, Change Due, card payments, SUBTOTAL, TOTAL, VAT lines. Never list them as items.
- TAX: "Total (+VAT)" or "VAT included" means tax is already inside the prices — return tax 0 and set "taxIncluded": true. Otherwise tax is the printed tax amount (0 if absent) and taxIncluded is false.
- totalDiscount is the total of all promo/discount amounts on the receipt, as a POSITIVE number (0 if none).
- subtotal, total are the amounts printed on the receipt (0 if absent).
- currency is the ISO code shown on the receipt, e.g. "VND", "USD", "EUR".
- The photo may be rotated, tilted, shadowed or low-quality: rotate it mentally and read carefully, line by line.
- Many receipts (e.g. Vietnamese) use dots or commas as thousands separators: "140,000" and "140.000" both mean 140000.
- If the photo is truly unreadable, return {"items":[],"subtotal":0,"totalDiscount":0,"tax":0,"service":0,"total":0,"currency":"VND","taxIncluded":false}.`;

// A second, more insistent pass used only when the first read came back empty.
const RETRY_HINT = `The previous read found nothing. Look VERY carefully: the text may be rotated up to 180 degrees, in shadow, or small. Try reading it upside down or sideways. Extract any item lines you can find.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not set on the server (.env.local / Vercel env).");
    return fail("other", 500);
  }

  // Rate limit: 10 scans per IP per hour (shared via Upstash Redis when configured).
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await checkRateLimit(ip))) {
    return fail("busy", 429);
  }

  let form;
  try {
    form = await req.formData();
  } catch (e) {
    console.error("formData parse error:", e);
    return fail("other", 400);
  }

  const file = form.get("image");
  if (!(file instanceof File) || file.size === 0) {
    console.error("Scan request without an image");
    return fail("unreadable", 400);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    console.error("Scan image too large:", file.size);
    return fail("unreadable", 413);
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const mimeType = file.type || "image/jpeg";

  // Total Gemini calls for this scan, across both passes and all fallbacks.
  let callsMade = 0;
  // Once a model rejects thinkingConfig, later fallbacks are called without it.
  let sendThinkingConfig = true;

  // One Gemini read: tries the flash model first and moves to a fallback
  // model only on 429/503/404 (quota, overload, retired model).
  // thinkingBudget 0 skips the model's internal reasoning so scans are
  // faster, but some models (e.g. the flash-lite family) reject it with a
  // 400 about thinking — then that model is retried once without it. Every
  // other error stops (see shouldRetry in lib/scanErrors.ts).
  const callGemini = async (
    promptText: string
  ): Promise<{ text: string } | { error: NextResponse }> => {
    const modelsToTry = [MODEL, ...FALLBACK_MODELS];
    let lastStatus = 0;
    let lastMessage = "";
    let modelIndex = 0;
    while (modelIndex < modelsToTry.length && callsMade < MAX_GEMINI_CALLS) {
      const model = modelsToTry[modelIndex];
      const withThinking = sendThinkingConfig;
      callsMade += 1;
      let geminiRes: Response;
      try {
        geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              // Key goes in a header, never in the URL (URLs can end up in logs).
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { inline_data: { mime_type: mimeType, data: base64 } },
                    { text: promptText },
                  ],
                },
              ],
              generationConfig: {
                response_mime_type: "application/json", // ask Gemini for raw JSON
                temperature: 0, // deterministic reading
                ...(withThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
              },
            }),
          }
        );
      } catch (e) {
        console.error(`Could not reach the Gemini API (${model}):`, e);
        return { error: fail("other", 502) };
      }
      if (geminiRes.ok) {
        const payload = await geminiRes.json();
        const parts: Array<{ text?: unknown; thought?: unknown }> =
          payload?.candidates?.[0]?.content?.parts ?? [];
        const text = parts.find((p) => typeof p?.text === "string" && !p.thought)?.text;
        if (typeof text === "string") return { text };
        // Shape problem (e.g. blocked content) — other models read the same image.
        console.error(`Gemini ${model} returned no text:`, JSON.stringify(payload).slice(0, 500));
        return { error: fail("unreadable", 502) };
      }

      lastStatus = geminiRes.status;
      const detail = await geminiRes.text().catch(() => "");
      try {
        lastMessage = JSON.parse(detail)?.error?.message ?? detail;
      } catch {
        lastMessage = detail;
      }
      console.error(
        `Gemini ${model}${withThinking ? "" : " (no thinkingConfig)"} error`,
        lastStatus,
        lastMessage.slice(0, 500)
      );

      const decision = shouldRetry(lastStatus, lastMessage);
      if (decision === "retry-without-thinking" && withThinking) {
        sendThinkingConfig = false; // same model, once more without it
      } else if (decision === "next-model") {
        modelIndex += 1;
      } else {
        break;
      }
    }

    if (lastStatus === 0) {
      console.error(`Gemini call cap (${MAX_GEMINI_CALLS}) reached before this pass could run`);
    }
    return { error: fail(scanErrorCode(lastStatus, lastMessage), 502) };
  };

  // Parse a Gemini answer defensively into a receipt, or null if unusable.
  const parseReceipt = (text: string): ScannedReceipt | null => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(text.replace(/```(?:json)?/gi, "").trim());
    } catch {
      return null;
    }
    return validateScannedReceipt(parsed);
  };

  // First pass.
  const first = await callGemini(PROMPT);
  if ("error" in first) return first.error;
  let receipt = parseReceipt(first.text);

  // Second chance: a completely empty read (no items at all) usually means
  // a hard photo — rotated, shadowed, blurry. One insistent retry, then give up.
  // Skipped when the per-scan Gemini call cap is already used up.
  if ((!receipt || receipt.items.length === 0) && callsMade < MAX_GEMINI_CALLS) {
    const second = await callGemini(`${PROMPT}\n${RETRY_HINT}`);
    if ("error" in second) return second.error;
    receipt = parseReceipt(second.text);
  }

  if (!receipt) {
    console.error("Gemini answer could not be parsed into a receipt");
    return fail("unreadable", 502);
  }

  return NextResponse.json({ ok: true, receipt });
}
