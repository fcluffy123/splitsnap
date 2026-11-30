// lib/i18n.ts
// Every user-visible UI string, in English and Vietnamese. Components read
// them through useT() (components/I18n.tsx). Pure module — no React.
import type { ScanErrorCode } from "./scanErrors";

export type Lang = "en" | "vi";
export const LANGS: Lang[] = ["en", "vi"];
export const LANG_STORAGE_KEY = "splitsnap-lang";

const en = {
  metaTitle: "SplitSnap — split the bill fairly",
  tagline: "Split the bill fairly.",
  currencyLabel: "Currency",
  languageLabel: "Language",

  // Wizard steps
  steps: [
    { label: "People", title: "Who's eating?", hint: "Add at least 2 people." },
    { label: "Items", title: "What did you order?", hint: "Scan or add items, then tap who had each one." },
    { label: "Extras", title: "Tax, service & tip", hint: "Split in proportion to what each person ordered — not evenly." },
    { label: "Results", title: "Who owes what", hint: "Copy the summary and paste it in your group chat." },
  ],
  progressLabel: "Progress",
  stepPrefix: (n: number) => `Step ${n}: `,
  stepsNavLabel: "Steps",
  addMorePeople: (n: number) => `Add ${n} more ${n === 1 ? "person" : "people"} to continue`,
  addOneItem: "Add at least 1 item to continue",
  copiedHint: "Copied! Paste it in Zalo or Messenger 💬",
  back: "← Back",
  copySummary: "📋 Copy summary",
  copied: "✓ Copied!",
  next: (label: string) => `Next: ${label} →`,
  copyPrompt: "Copy your summary:",

  // People
  personNameLabel: "Person's name",
  personNamePlaceholder: "Name (e.g. Lan)",
  add: "Add",
  noPeopleTitle: "Nobody here yet",
  noPeopleBody: "Add everyone at the table — you can remove names any time.",
  peopleListLabel: "People",
  remove: (name: string) => `Remove ${name}`,

  // Items
  scanMatches: (total: string) => `✓ Scanned total matches the computed total (${total})`,
  scanMismatch: (scanned: string, computed: string) =>
    `⚠ Scanned total ${scanned} ≠ computed total ${computed} — check tax, service or items`,
  addByHandHeading: "…or add an item by hand",
  itemNameLabel: "Item name",
  itemNamePlaceholder: "Item (e.g. Phở bò)",
  unitPriceLabel: "Unit price",
  pricePlaceholder: "Price",
  quantityLabel: "Quantity",
  addItem: "Add item",
  itemsNeedSomeone: (n: number) =>
    `👆 ${n} item${n > 1 ? "s need" : " needs"} someone — tap a name under ${n > 1 ? "each" : "it"}.`,
  noItemsTitle: "No items yet",
  noItemsBody: "Scan the receipt or type the first item above.",
  whoHad: (name: string) => `Who had ${name}`,
  notAssigned: "Not assigned to anyone yet",

  // Scanning
  reading: "Reading receipt…",
  scanReceipt: "Scan a receipt",
  uploadFromDevice: "Upload from device",
  scanFailedTitle: "😕 The scan didn't work",
  tryAnotherPhoto: "Try another photo",
  addByHand: "✍️ Add items by hand",
  scanErrors: {
    unreadable: "Couldn't read that receipt. Try a clearer, flatter photo.",
    busy: "The scanner is busy right now. Try again in a minute, or add items by hand.",
    other: "Something went wrong scanning. You can still add items by hand.",
  } satisfies Record<ScanErrorCode, string>,
  scanTimeout: "The scan took too long and was cancelled. Try a clearer, smaller photo.",
  uploadFailed: "Upload failed — check your connection and try again.",

  // Extras
  discount: "Discount",
  discountUnit: "Discount unit",
  pricesIncludeTax: "Prices include tax",
  taxIncludedNote: "Tax is set to 0 — the printed total already has it baked in.",
  tax: "Tax",
  serviceCharge: "Service charge",
  discountNote: "The discount comes off the items total first; tax and service are then calculated on the discounted amount.",
  tip: "Tip",
  fixedTip: "…or fixed tip",
  tipNote: "Fill in either the % or the fixed amount — the other one is ignored.",

  // Results
  addPeopleFirst: "Add people first",
  nothingToSplit: "Nothing to split yet",
  tellUsWho: "Tell us who's at the table.",
  scanToSeeResults: "Scan a receipt or add items to see who owes what.",
  addPeople: "Add people",
  addItems: "Add items",
  unassignedWarning: (n: number) =>
    `⚠️ ${n} item${n > 1 ? "s are" : " is"} not assigned to anyone and won't be counted in anyone's share.`,
  fixIt: "Fix it",
  billTotal: "Bill total",
  splitBetween: (n: number) => `Split between ${n} people`,
  itemsLabel: "Items",
  service: "Service",
  whoOwesWhat: "Who owes what",
  nothingAssigned: "Nothing assigned",
  itemCount: (n: number) => `${n} item${n > 1 ? "s" : ""}`,
  sharedBy: (n: number) => `shared ÷${n}`,
  subtotal: "Subtotal",

  // Summary actions
  shareSummary: "📤 Share summary…",
  newBillConfirmLabel: "Start a new bill?",
  newBillConfirm: "Start a new bill? The current one will be cleared.",
  yesClear: "Yes, clear it",
  cancel: "Cancel",
  newBill: "🗑 New bill",

  // Copied/shared summary text
  summaryTotal: "Total",
  summaryUnassigned: (n: number) =>
    `⚠️ ${n} item(s) not assigned to anyone — assign them in SplitSnap first.`,
};

export type Dict = typeof en;

const vi: Dict = {
  metaTitle: "SplitSnap — chia hóa đơn công bằng",
  tagline: "Chia hóa đơn công bằng.",
  currencyLabel: "Tiền tệ",
  languageLabel: "Ngôn ngữ",

  steps: [
    { label: "Mọi người", title: "Ai đi ăn?", hint: "Thêm ít nhất 2 người." },
    { label: "Món", title: "Đã gọi những món gì?", hint: "Quét hoặc thêm món, rồi chạm vào tên người đã ăn mỗi món." },
    { label: "Phụ phí", title: "Thuế, phí dịch vụ & tip", hint: "Chia theo tỷ lệ phần mỗi người đã gọi — không chia đều." },
    { label: "Kết quả", title: "Ai trả bao nhiêu", hint: "Sao chép bản tóm tắt và dán vào nhóm chat." },
  ],
  progressLabel: "Tiến trình",
  stepPrefix: (n) => `Bước ${n}: `,
  stepsNavLabel: "Các bước",
  addMorePeople: (n) => `Thêm ${n} người nữa để tiếp tục`,
  addOneItem: "Thêm ít nhất 1 món để tiếp tục",
  copiedHint: "Đã sao chép! Dán vào Zalo hoặc Messenger 💬",
  back: "← Quay lại",
  copySummary: "📋 Sao chép tóm tắt",
  copied: "✓ Đã sao chép!",
  next: (label) => `Tiếp: ${label} →`,
  copyPrompt: "Sao chép bản tóm tắt:",

  personNameLabel: "Tên người",
  personNamePlaceholder: "Tên (vd: Lan)",
  add: "Thêm",
  noPeopleTitle: "Chưa có ai",
  noPeopleBody: "Thêm mọi người trong bàn — bạn có thể xóa tên bất cứ lúc nào.",
  peopleListLabel: "Mọi người",
  remove: (name) => `Xóa ${name}`,

  scanMatches: (total) => `✓ Tổng trên hóa đơn khớp với tổng đã tính (${total})`,
  scanMismatch: (scanned, computed) =>
    `⚠ Tổng trên hóa đơn ${scanned} ≠ tổng đã tính ${computed} — kiểm tra thuế, phí dịch vụ hoặc các món`,
  addByHandHeading: "…hoặc tự nhập món",
  itemNameLabel: "Tên món",
  itemNamePlaceholder: "Món (vd: Phở bò)",
  unitPriceLabel: "Đơn giá",
  pricePlaceholder: "Giá",
  quantityLabel: "Số lượng",
  addItem: "Thêm món",
  itemsNeedSomeone: (n) => `👆 ${n} món chưa có người ăn — chạm vào một tên bên dưới món đó.`,
  noItemsTitle: "Chưa có món nào",
  noItemsBody: "Quét hóa đơn hoặc nhập món đầu tiên ở trên.",
  whoHad: (name) => `Ai đã ăn ${name}`,
  notAssigned: "Chưa gán cho ai",

  reading: "Đang đọc hóa đơn…",
  scanReceipt: "Quét hóa đơn",
  uploadFromDevice: "Tải ảnh từ máy",
  scanFailedTitle: "😕 Quét không thành công",
  tryAnotherPhoto: "Thử ảnh khác",
  addByHand: "✍️ Tự nhập món",
  scanErrors: {
    unreadable: "Không đọc được hóa đơn. Hãy thử ảnh rõ hơn và đặt phẳng hơn.",
    busy: "Máy quét đang bận. Hãy thử lại sau một phút, hoặc tự nhập món.",
    other: "Đã xảy ra lỗi khi quét. Bạn vẫn có thể tự nhập món.",
  },
  scanTimeout: "Quét quá lâu nên đã bị hủy. Hãy thử ảnh rõ hơn, nhỏ hơn.",
  uploadFailed: "Tải lên thất bại — kiểm tra kết nối mạng rồi thử lại.",

  discount: "Giảm giá",
  discountUnit: "Đơn vị giảm giá",
  pricesIncludeTax: "Giá đã gồm thuế",
  taxIncludedNote: "Thuế được đặt về 0 — tổng in trên hóa đơn đã gồm thuế.",
  tax: "Thuế",
  serviceCharge: "Phí dịch vụ",
  discountNote: "Giảm giá được trừ vào tổng tiền món trước; thuế và phí dịch vụ được tính trên số tiền sau giảm giá.",
  tip: "Tip",
  fixedTip: "…hoặc tip cố định",
  tipNote: "Chỉ cần điền % hoặc số tiền cố định — ô còn lại sẽ được bỏ qua.",

  addPeopleFirst: "Hãy thêm người trước",
  nothingToSplit: "Chưa có gì để chia",
  tellUsWho: "Cho biết những ai ngồi cùng bàn.",
  scanToSeeResults: "Quét hóa đơn hoặc thêm món để xem ai trả bao nhiêu.",
  addPeople: "Thêm người",
  addItems: "Thêm món",
  unassignedWarning: (n) => `⚠️ ${n} món chưa gán cho ai và sẽ không được tính vào phần của người nào.`,
  fixIt: "Sửa ngay",
  billTotal: "Tổng hóa đơn",
  splitBetween: (n) => `Chia cho ${n} người`,
  itemsLabel: "Món",
  service: "Dịch vụ",
  whoOwesWhat: "Ai trả bao nhiêu",
  nothingAssigned: "Chưa có món nào",
  itemCount: (n) => `${n} món`,
  sharedBy: (n) => `chia ÷${n}`,
  subtotal: "Tạm tính",

  shareSummary: "📤 Chia sẻ tóm tắt…",
  newBillConfirmLabel: "Tạo hóa đơn mới?",
  newBillConfirm: "Tạo hóa đơn mới? Hóa đơn hiện tại sẽ bị xóa.",
  yesClear: "Có, xóa đi",
  cancel: "Hủy",
  newBill: "🗑 Hóa đơn mới",

  summaryTotal: "Tổng",
  summaryUnassigned: (n) => `⚠️ ${n} món chưa gán cho ai — hãy gán trong SplitSnap trước.`,
};

export const DICTS: Record<Lang, Dict> = { en, vi };

export function isLang(v: unknown): v is Lang {
  return v === "en" || v === "vi";
}

/** Vietnamese when the browser language starts with "vi", otherwise English. */
export function detectLang(browserLangs: readonly string[]): Lang {
  return browserLangs[0]?.toLowerCase().startsWith("vi") ? "vi" : "en";
}

/**
 * Translate the summary built by buildSummaryText (lib/split.ts, English).
 * Its shape is fixed: one "Name: amount" line per person, then
 * "Total: amount", then an optional unassigned-items warning line.
 */
export function localizeSummary(
  text: string,
  peopleCount: number,
  unassignedCount: number,
  t: Dict
): string {
  const lines = text.split("\n");
  const totalLine = lines[peopleCount];
  if (totalLine?.startsWith("Total: ")) {
    lines[peopleCount] = `${t.summaryTotal}: ${totalLine.slice("Total: ".length)}`;
  }
  if (unassignedCount > 0 && lines.length > peopleCount + 1) {
    lines[peopleCount + 1] = t.summaryUnassigned(unassignedCount);
  }
  return lines.join("\n");
}
