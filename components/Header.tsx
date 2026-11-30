"use client";

// Friendly app header: logo, tagline, language and currency switchers.
import { CURRENCIES, type Currency } from "@/lib/split";
import { LANGS, type Lang } from "@/lib/i18n";
import { useT } from "./I18n";

type Props = {
  currency: Currency;
  onCurrency: (c: Currency) => void;
  lang: Lang;
  onLang: (l: Lang) => void;
};

const segment = (active: boolean) =>
  `min-h-11 rounded-xl px-2.5 text-xs font-bold transition ${
    active ? "bg-white text-brand-700 shadow-sm" : "text-stone-500"
  }`;

export default function Header({ currency, onCurrency, lang, onLang }: Props) {
  const t = useT();
  return (
    <header className="mb-5 flex flex-wrap items-center gap-3">
      <div
        aria-hidden
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-2xl shadow-lift"
      >
        🧾
      </div>
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
          Split<span className="text-brand-600">Snap</span>
        </h1>
        <p className="truncate text-sm text-stone-500">{t.tagline}</p>
      </div>

      {/* Own row: there isn't room beside the title on a phone */}
      <div className="flex w-full justify-end gap-2">
        {/* Segmented language control */}
        <div role="group" aria-label={t.languageLabel} className="flex rounded-2xl bg-stone-100 p-1">
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              lang={l}
              aria-pressed={lang === l}
              onClick={() => onLang(l)}
              className={segment(lang === l)}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Segmented currency control */}
        <div role="group" aria-label={t.currencyLabel} className="flex rounded-2xl bg-stone-100 p-1">
          {CURRENCIES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={currency === c}
              onClick={() => onCurrency(c)}
              className={segment(currency === c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
