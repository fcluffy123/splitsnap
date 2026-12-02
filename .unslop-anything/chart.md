# SplitSnap chart

## Product
Scan or type a restaurant receipt, tap who ate what, see who owes whom — for Vietnamese friend groups at the table. One-thumbed on a phone, mid-meal.

## Stack
Next.js App Router + TypeScript + Tailwind v4, client-side wizard in app/page.tsx, no DB, Gemini scan route. i18n (en/vi) via lib/i18n.ts.

## Direction (agreed 2026-12-03)
- Character: quick, warm, exact — a tool, not a greeting card.
- Bright spot: the scan action and the results' grand total. Everything else quiet.
- Signature: flat indigo receipt motif; no gradients anywhere; no decorative emoji.
- Brand color: indigo (bg-brand-600/700). Keep it.

## Accepted (waivers)
- `icon-tile` detector hits in ItemsStep.tsx, PeopleStep.tsx, ScanButton.tsx: false positives — they match the round ✕ remove / SVG-icon upload buttons' `hover:bg-stone-100`, not decorative tinted icon squares.
- Header logo tile keeps the 🧾 emoji: it IS the brand mark (receipt), deliberately chosen.
- `⚠️` in `summaryUnassigned` strings (both languages): the copied summary is plain text pasted into group chats — no colored box exists there, so the emoji carries the meaning.
- `✓` prefix inside assign chips and stepper done-state: inline text glyphs acting as check icons with real labels nearby.

## Visits: on
