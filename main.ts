// main.ts — FIRST NOTE badge presentation entry.
//
// The program ships the real Detail Passport PNG (downloaded from the
// SYMPHONY profile page for the entrant's own Agent ID wallet,
// rendered by the site itself from live on-chain data) as passport.png
// and composes entry.png from it: a tight two-part frame that keeps
// the name, Prelude Pass number and 8-note melody legible at the top
// and the FIRST NOTE ink stamp large at the bottom. No network, no
// secrets, no drawing of any badge by hand — every pixel of the badge
// comes from the real passport screenshot.
//
// Layout (source passport is 1240x1780, output is 1024x1024):
//   rows 0..577   : passport header + melody staff + identity fields
//                   (source rows 0..699, scaled to 1024 wide)
//   rows 578..581 : thin gold divider
//   rows 582..1023: close-up of the FIRST NOTE stamp
//                   (source rect x 40..633, y 1080..1336, scaled to fit)
// Writes /output/entry.png (PNG, <= 1024x1024, <= 1 MiB).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { inflateSync, deflateSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_W = 1024;
const OUT_H = 1024;

// ---------------------------------------------------------------- PNG ----
type Image = { width: number; height: number; data: Buffer }; // RGBA, 8-bit

const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table.push(c >>> 0);
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function decodePng(buf: Buffer): Image {
  if (buf.readUInt32BE(0) !== 0x89504e47 || buf.readUInt32BE(4) !== 0x0d0a1a0a) {
    throw new Error("not a PNG file");
  }
  let off = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  let bitDepth = 0;
  let interlace = 0;
  const idat: Buffer[] = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === "IDAT") {
      idat.push(Buffer.from(data));
    } else if (type === "IEND") {
      break;
    }
    off += 12 + len;
  }
  if (colorType !== 6 || bitDepth !== 8 || interlace !== 0) {
    throw new Error(`unsupported PNG: colorType ${colorType}, bitDepth ${bitDepth}, interlace ${interlace}`);
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * 4;
  const img = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const out = img.subarray(y * stride, (y + 1) * stride);
    const up = y > 0 ? img.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? out[x - 4] : 0;
      const b = up ? up[x] : 0;
      const c = x >= 4 && up ? up[x - 4] : 0;
      let v = row[x];
      if (f === 1) v = (v + a) & 255;
      else if (f === 2) v = (v + b) & 255;
      else if (f === 3) v = (v + ((a + b) >> 1)) & 255;
      else if (f === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 255;
      }
      out[x] = v;
    }
  }
  return { width, height, data: img };
}

function encodePng(img: Image): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(img.width, 0);
  ihdr.writeUInt32BE(img.height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const stride = img.width * 4;
  const raw = Buffer.alloc(img.height * (stride + 1));
  for (let y = 0; y < img.height; y++) {
    raw[y * (stride + 1)] = 0; // filter: None
    img.data.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

// ------------------------------------------------------------- scaling ----
// Bilinear-sampled blit of a source rectangle into a destination rectangle.
function drawScaled(
  dst: Image,
  dx: number, dy: number, dw: number, dh: number,
  src: Image,
  sx: number, sy: number, sw: number, sh: number,
): void {
  for (let y = 0; y < dh; y++) {
    const syF = sy + ((y + 0.5) / dh) * sh - 0.5;
    const y0 = Math.max(0, Math.min(src.height - 1, Math.floor(syF)));
    const y1 = Math.max(0, Math.min(src.height - 1, y0 + 1));
    const fy = Math.max(0, Math.min(1, syF - Math.floor(syF)));
    for (let x = 0; x < dw; x++) {
      const sxF = sx + ((x + 0.5) / dw) * sw - 0.5;
      const x0 = Math.max(0, Math.min(src.width - 1, Math.floor(sxF)));
      const x1 = Math.max(0, Math.min(src.width - 1, x0 + 1));
      const fx = Math.max(0, Math.min(1, sxF - Math.floor(sxF)));
      const di = ((dy + y) * dst.width + (dx + x)) * 4;
      for (let ch = 0; ch < 4; ch++) {
        const p00 = src.data[(y0 * src.width + x0) * 4 + ch];
        const p10 = src.data[(y0 * src.width + x1) * 4 + ch];
        const p01 = src.data[(y1 * src.width + x0) * 4 + ch];
        const p11 = src.data[(y1 * src.width + x1) * 4 + ch];
        const v =
          p00 * (1 - fx) * (1 - fy) +
          p10 * fx * (1 - fy) +
          p01 * (1 - fx) * fy +
          p11 * fx * fy;
        dst.data[di + ch] = Math.round(v);
      }
    }
  }
}

// ---------------------------------------------------------------- main ----
const src = decodePng(readFileSync(join(HERE, "passport.png")));
if (src.width !== 1240 || src.height !== 1780) {
  throw new Error(`unexpected passport size ${src.width}x${src.height}, expected 1240x1780`);
}

const out: Image = { width: OUT_W, height: OUT_H, data: Buffer.alloc(OUT_W * OUT_H * 4) };
// Passport navy background (sampled from the source document).
for (let i = 0; i < OUT_W * OUT_H; i++) {
  out.data[i * 4] = 10;
  out.data[i * 4 + 1] = 17;
  out.data[i * 4 + 2] = 40;
  out.data[i * 4 + 3] = 255;
}

// Top: header + melody staff + identity fields (name, Pass number, melody).
const TOP_H = 578;
drawScaled(out, 0, 0, OUT_W, TOP_H, src, 0, 0, 1240, 700);

// Thin gold divider between the two parts.
const GOLD: [number, number, number] = [201, 162, 39];
for (let y = TOP_H; y < TOP_H + 4; y++) {
  for (let x = 0; x < OUT_W; x++) {
    const i = (y * OUT_W + x) * 4;
    out.data[i] = GOLD[0];
    out.data[i + 1] = GOLD[1];
    out.data[i + 2] = GOLD[2];
    out.data[i + 3] = 255;
  }
}

// Bottom: close-up of the FIRST NOTE stamp (source rect x 40..633,
// y 1080..1336 — the earned gold stamp, large and unmistakable).
drawScaled(out, 0, TOP_H + 4, OUT_W, OUT_H - TOP_H - 4, src, 40, 1080, 593, 256);

mkdirSync("/output", { recursive: true });
const png = encodePng(out);
writeFileSync("/output/entry.png", png);
console.log(`wrote /output/entry.png ${OUT_W}x${OUT_H} ${png.length} bytes`);
