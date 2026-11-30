// Generates app/icon.png (512x512) and app/apple-icon.png (180x180):
// a white receipt slip with a zigzag tear on the app's indigo background.
// Pure Node (zlib only), no dependencies. Run: node scripts/generate-icons.mjs
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const BG = [0x4f, 0x46, 0xe5]; // brand-600, same as the header logo tile
const PAPER = [0xff, 0xff, 0xff];
const LINE = [0xc7, 0xd2, 0xfe]; // brand-200
const TOTAL = [0x4f, 0x46, 0xe5];

// Shapes in a 0..1 unit square; the receipt sits inside the maskable safe zone.
const left = 0.3, right = 0.7, top = 0.2, bottom = 0.8;
const teeth = 6, toothH = 0.035;
const rounded = (x, y, x0, y0, x1, y1, r) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + r), x1 - r);
  const cy = Math.min(Math.max(y, y0 + r), y1 - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};
function colorAt(x, y) {
  // Paper: rounded top corners, zigzag bottom edge.
  const w = (right - left) / teeth;
  const t = ((x - left) % w) / w; // 0..1 within a tooth
  const edge = bottom - toothH + toothH * 2 * Math.abs(t - 0.5);
  const inPaper =
    x >= left && x <= right && y <= edge &&
    (y >= top + 0.04 || rounded(x, y, left, top, right, bottom, 0.04));
  if (!inPaper) return BG;
  const bars = [
    [0.29, 0.6, LINE], [0.38, 0.52, LINE], [0.47, 0.57, LINE], [0.6, 0.48, TOTAL],
  ];
  for (const [cy, len, c] of bars) {
    if (rounded(x, y, left + 0.06, cy - 0.022, left + 0.06 + (right - left - 0.12) * (len / 0.6), cy + 0.022, 0.022)) return c;
  }
  return PAPER;
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size) {
  const ss = 4; // supersampling for smooth edges
  const raw = Buffer.alloc(size * (size * 3 + 1));
  for (let py = 0; py < size; py++) {
    raw[py * (size * 3 + 1)] = 0; // filter: none
    for (let px = 0; px < size; px++) {
      const acc = [0, 0, 0];
      for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
        const c = colorAt((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size);
        acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2];
      }
      const o = py * (size * 3 + 1) + 1 + px * 3;
      for (let i = 0; i < 3; i++) raw[o + i] = Math.round(acc[i] / (ss * ss));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

writeFileSync(new URL("../app/icon.png", import.meta.url), png(512));
writeFileSync(new URL("../app/apple-icon.png", import.meta.url), png(180));
console.log("Wrote app/icon.png (512x512) and app/apple-icon.png (180x180)");
