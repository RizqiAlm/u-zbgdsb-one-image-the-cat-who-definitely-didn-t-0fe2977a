// paint.ts — a tiny deterministic rasterizer plus PNG encoder.
// Everything is drawn with plain arithmetic on a pixel buffer, so the
// same scene always produces byte-identical output.

import { deflateSync } from "node:zlib";

export type RGB = [number, number, number];

export class Canvas {
  readonly w: number;
  readonly h: number;
  readonly px: Uint8ClampedArray;

  constructor(w: number, h: number, bg: RGB) {
    this.w = w;
    this.h = h;
    this.px = new Uint8ClampedArray(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      this.px[i * 3] = bg[0];
      this.px[i * 3 + 1] = bg[1];
      this.px[i * 3 + 2] = bg[2];
    }
  }

  set(x: number, y: number, c: RGB): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    const i = (yi * this.w + xi) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }

  blend(x: number, y: number, c: RGB, a: number): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    const i = (yi * this.w + xi) * 3;
    this.px[i] = this.px[i] * (1 - a) + c[0] * a;
    this.px[i + 1] = this.px[i + 1] * (1 - a) + c[1] * a;
    this.px[i + 2] = this.px[i + 2] * (1 - a) + c[2] * a;
  }

  rect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) this.set(x, y, c);
  }

  // Filled ellipse, optionally rotated by `rot` radians.
  ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, rot = 0): void {
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const u = (dx * cos + dy * sin) / rx;
        const v = (-dx * sin + dy * cos) / ry;
        if (u * u + v * v <= 1) this.set(x, y, c);
      }
    }
  }

  // Ellipse outline ring between outer and inner scale.
  ring(cx: number, cy: number, rx: number, ry: number, thick: number, c: RGB): void {
    const R = Math.max(rx, ry) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        const inner = 1 - thick / Math.min(rx, ry);
        if (d <= 1 && d >= inner * inner) this.set(x, y, c);
      }
    }
  }

  // Filled polygon from a flat [x0,y0,x1,y1,...] list (scanline even-odd).
  poly(pts: number[], c: RGB): void {
    const n = pts.length / 2;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < n; i++) {
      minY = Math.min(minY, pts[i * 2 + 1]);
      maxY = Math.max(maxY, pts[i * 2 + 1]);
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const x0 = pts[i * 2];
        const y0 = pts[i * 2 + 1];
        const x1 = pts[j * 2];
        const y1 = pts[j * 2 + 1];
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
          xs.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          this.set(x, y, c);
        }
      }
    }
  }

  // Thick straight line with round caps.
  line(x0: number, y0: number, x1: number, y1: number, width: number, c: RGB): void {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(len * 2));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      this.ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, width / 2, width / 2, c);
    }
  }

  // Quadratic bezier stroke.
  curve(
    x0: number, y0: number, cx: number, cy: number, x1: number, y1: number,
    width: number, c: RGB,
  ): void {
    const steps = 90;
    let px = x0;
    let py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const mt = 1 - t;
      const x = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
      const y = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      this.line(px, py, x, y, width, c);
      px = x;
      py = y;
    }
  }

  // Rounded rectangle.
  rrect(x0: number, y0: number, x1: number, y1: number, r: number, c: RGB): void {
    this.rect(x0 + r, y0, x1 - r, y1, c);
    this.rect(x0, y0 + r, x1, y1 - r, c);
    this.ellipse(x0 + r, y0 + r, r, r, c);
    this.ellipse(x1 - r, y0 + r, r, r, c);
    this.ellipse(x0 + r, y1 - r, r, r, c);
    this.ellipse(x1 - r, y1 - r, r, r, c);
  }

  // Soft radial glow/shadow: blends `c` with alpha falling off to the rim.
  glow(cx: number, cy: number, r: number, c: RGB, peak: number): void {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const d = Math.hypot(x - cx, y - cy) / r;
        if (d < 1) this.blend(x, y, c, peak * (1 - d) * (1 - d));
      }
    }
  }
}

// --- PNG encoding (truecolor, filter 0 rows, zlib level 9) ---

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

export function encodePng(cv: Canvas): Buffer {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(cv.w, 0);
  ihdr.writeUInt32BE(cv.h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  const raw = Buffer.alloc(cv.h * (1 + cv.w * 3));
  for (let y = 0; y < cv.h; y++) {
    raw[y * (1 + cv.w * 3)] = 0;
    raw.set(
      cv.px.subarray(y * cv.w * 3, (y + 1) * cv.w * 3),
      y * (1 + cv.w * 3) + 1,
    );
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
