// Tests for language detection and summary translation. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { DICTS, detectLang, localizeSummary } from "./i18n.ts";
import { buildSummaryText, splitBill, type Extras } from "./split.ts";

const NO_EXTRAS: Extras = {
  taxPercent: 0,
  servicePercent: 0,
  tipPercent: 0,
  tipFixed: 0,
  discountType: "fixed",
  discountValue: 0,
  pricesIncludeTax: false,
};

test("detectLang picks Vietnamese only for vi* browser languages", () => {
  assert.equal(detectLang(["vi-VN", "en"]), "vi");
  assert.equal(detectLang(["vi"]), "vi");
  assert.equal(detectLang(["en-US", "vi"]), "en");
  assert.equal(detectLang([]), "en");
});

test("both languages define the same keys", () => {
  assert.deepEqual(Object.keys(DICTS.vi).sort(), Object.keys(DICTS.en).sort());
});

test("localizeSummary translates the total and warning lines only", () => {
  const people = [
    { id: "a", name: "Total", color: "#000" },
    { id: "b", name: "Lan", color: "#000" },
  ];
  const items = [
    { id: "1", name: "Phở", price: 100000, qty: 1, assignedTo: ["a", "b"] },
    { id: "2", name: "Trà", price: 10000, qty: 1, assignedTo: [] },
  ];
  const result = splitBill(people, items, NO_EXTRAS, 1000);
  const text = buildSummaryText(result, "VND");
  const vi = localizeSummary(text, people.length, result.unassignedItemIds.length, DICTS.vi);
  const lines = vi.split("\n");
  assert.equal(lines[0], "Total: 50.000đ"); // a person named "Total" is untouched
  assert.equal(lines[1], "Lan: 50.000đ");
  assert.equal(lines[2], "Tổng: 100.000đ");
  assert.equal(lines[3], DICTS.vi.summaryUnassigned(1));
  assert.equal(localizeSummary(text, people.length, 1, DICTS.en), text);
});
