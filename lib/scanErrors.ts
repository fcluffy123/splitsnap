// lib/scanErrors.ts
// Pure helpers for the Gemini scan route: when to retry a failed Gemini
// call, and which short, friendly error to show the user. No Next.js
// imports, so they can be unit-tested with node --test.

/** What the scan route should do after a failed Gemini response. */
export type RetryDecision = "next-model" | "retry-without-thinking" | "stop";

/** Upper bound on Gemini calls for one scan (both passes, all fallbacks). */
export const MAX_GEMINI_CALLS = 4;

/** True when a Gemini error message is about thinkingConfig / thinking budget. */
export function isThinkingConfigError(message: string): boolean {
  return /thinking/i.test(message);
}

/**
 * Decide what to do after Gemini answered with an error.
 * - 429 (quota), 503 (overloaded), 404 (model retired): try the next fallback model.
 * - 400 about thinkingConfig / thinking budget: retry the same model without it.
 * - Anything else (other 400s, 401, 403, 5xx other than 503, ...): stop.
 */
export function shouldRetry(status: number, message: string): RetryDecision {
  if (status === 429 || status === 503 || status === 404) return "next-model";
  if (status === 400 && isThinkingConfigError(message)) return "retry-without-thinking";
  return "stop";
}

/** Category of a failed scan, shown to the user as a short plain message. */
export type ScanErrorCode = "unreadable" | "busy" | "other";

/** Default English messages; the UI translates by code (see lib/i18n.ts). */
export const SCAN_ERROR_MESSAGES: Record<ScanErrorCode, string> = {
  unreadable: "Couldn't read that receipt. Try a clearer, flatter photo.",
  busy: "The scanner is busy right now. Try again in a minute, or add items by hand.",
  other: "Something went wrong scanning. You can still add items by hand.",
};

/** Map the last Gemini error status to the category shown to the user. */
export function scanErrorCode(status: number, message: string): ScanErrorCode {
  if (status === 429 || status === 503) return "busy";
  // A bad API key comes back as 400 "API key not valid" — not the photo's fault.
  if (/api key/i.test(message)) return "other";
  if (status === 400 && !isThinkingConfigError(message)) return "unreadable";
  return "other";
}
