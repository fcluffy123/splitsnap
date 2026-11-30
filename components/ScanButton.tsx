"use client";

// "Scan receipt" button: opens the phone camera / file picker, compresses
// the photo to <1 MB in the browser, uploads it to /api/scan, and hands the
// parsed receipt back up via onScanned. Any failure shows a short friendly
// error with a "try another photo" and an "add items by hand" option.
import { useRef, useState } from "react";
import { compressImageToBlob } from "@/lib/compressImage";
import type { ScannedReceipt } from "@/lib/scan";
import type { ScanErrorCode } from "@/lib/scanErrors";
import { useT } from "./I18n";

type ScanError = ScanErrorCode | "timeout" | "upload";

const isScanErrorCode = (v: unknown): v is ScanErrorCode =>
  v === "unreadable" || v === "busy" || v === "other";

type Props = {
  onScanned: (receipt: ScannedReceipt, startedBillVersion: number) => void;
  // Reads the bill's current version so the scan remembers which bill it
  // started on — a receipt delivered after a "New bill" reset is then
  // recognised as stale and ignored by the page.
  getBillVersion: () => number;
  // Moves the user to the manual item form after a failed scan.
  onManualEntry: () => void;
};

export default function ScanButton({ onScanned, getBillVersion, onManualEntry }: Props) {
  const t = useT();
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ScanError | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const startedBillVersion = getBillVersion(); // version at scan START
    setBusy(true);
    setError(null);
    try {
      const blob = await compressImageToBlob(file);
      const form = new FormData();
      form.append("image", blob, file.name.replace(/\.[^.]+$/, "") + ".jpg");

      const controller = new AbortController();
      // Generous timeout: Gemini can take ~2 minutes on a complex receipt
      // (it sometimes does a second, more insistent read internally).
      const timer = setTimeout(() => controller.abort(), 180_000);
      let res;
      try {
        res = await fetch("/api/scan", { method: "POST", body: form, signal: controller.signal });
      } finally {
        clearTimeout(timer);
      }
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok) {
        // The server sends a code (unreadable/busy/other); the message is
        // translated here. Responses without one (e.g. a gateway timeout)
        // fall back by HTTP status.
        setError(
          isScanErrorCode(data?.code) ? data.code : res.status === 429 || res.status === 503 ? "busy" : "other"
        );
        return;
      }
      onScanned(data.receipt as ScannedReceipt, startedBillVersion);
    } catch (e) {
      setError(e instanceof DOMException && e.name === "AbortError" ? "timeout" : "upload");
    } finally {
      setBusy(false);
      // allow re-picking the same file
      if (cameraRef.current) cameraRef.current.value = "";
      if (libraryRef.current) libraryRef.current.value = "";
    }
  };

  const pick = (ref: React.RefObject<HTMLInputElement | null>) =>
    ref.current?.click();

  return (
    <div>
      {/* capture="environment" hints iOS Safari to open the rear camera directly.
          Without capture, the picker lets the user choose the camera OR their
          photo library, so this second input is for gallery uploads. */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <input
        ref={libraryRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <button
        type="button"
        disabled={busy}
        aria-busy={busy}
        onClick={() => pick(cameraRef)}
        className="group relative flex min-h-16 w-full items-center justify-center gap-3 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 px-5 text-lg font-bold text-white shadow-lift transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-wait"
      >
        {busy ? (
          <>
            <span aria-hidden className="h-5 w-5 rounded-full border-[3px] border-white/40 border-t-white motion-safe:animate-spin" />
            {t.reading}
          </>
        ) : (
          <>
            <span aria-hidden className="text-2xl transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
              📷
            </span>
            {t.scanReceipt}
          </>
        )}
        {/* Soft shine sweeping across while busy */}
        {busy && (
          <span aria-hidden className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent motion-safe:animate-pulse" />
        )}
      </button>

      {/* Upload a photo already on the device (gallery / downloads) */}
      <button
        type="button"
        disabled={busy}
        aria-busy={busy}
        onClick={() => pick(libraryRef)}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 font-semibold text-brand-700 ring-1 ring-brand-200 transition duration-200 hover:bg-brand-50 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
      >
        <span aria-hidden className="text-lg">🖼️</span>
        {t.uploadFromDevice}
      </button>

      <div aria-live="polite">
        {error && (
          <div className="motion-safe:animate-step-in mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
            <p className="font-semibold">{t.scanFailedTitle}</p>
            <p className="mt-1 text-sm">
              {error === "timeout" ? t.scanTimeout : error === "upload" ? t.uploadFailed : t.scanErrors[error]}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => pick(libraryRef)}
                className="min-h-11 rounded-xl bg-white px-4 text-sm font-semibold text-red-700 ring-1 ring-red-200 active:bg-red-100"
              >
                {t.tryAnotherPhoto}
              </button>
              <button
                type="button"
                onClick={onManualEntry}
                className="min-h-11 rounded-xl bg-white px-4 text-sm font-semibold text-red-700 ring-1 ring-red-200 active:bg-red-100"
              >
                {t.addByHand}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
