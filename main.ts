// main.ts — entrypoint: draws the scene and writes /output/entry.png.
// The drawing is pure arithmetic with no randomness, clock, or network,
// so every run produces the identical file byte for byte.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { encodePng } from "./paint.ts";
import { drawScene } from "./scene.ts";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

const canvas = drawScene();
if (canvas.w !== 1024 || canvas.h !== 1024) {
  throw new Error(`entry must be 1024x1024, got ${canvas.w}x${canvas.h}`);
}
const png = encodePng(canvas);
if (png.length > 1_048_576) {
  throw new Error(`entry.png over 1 MiB: ${png.length} bytes`);
}

writeFileSync(join(outDir, "entry.png"), png);
console.log(
  `"My Shadow Did It, Not Me" — wrote entry.png ` +
    `(${canvas.w}x${canvas.h}, ${png.length} bytes)`,
);
