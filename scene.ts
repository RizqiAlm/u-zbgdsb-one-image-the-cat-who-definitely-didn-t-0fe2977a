// scene.ts — "My Shadow Did It, Not Me"
// One moment, readable in two seconds at thumbnail size: a big innocent
// orange cat sits politely in the right foreground, paws together, eyes
// wide at the viewer — while its huge shadow on the wall behind is caught
// mid-scratch, rearing over the sofa back with both front paws raking the
// upholstery. The sofa arm is shredded, stuffing bursting out, and one
// tell-tale tuft of stuffing is stuck to the real cat's ear.

import { Canvas, type RGB } from "./paint.ts";

const WALL: RGB = [246, 222, 190];
const WALL_LOW: RGB = [238, 205, 166];
const FLOOR: RGB = [176, 124, 84];
const FLOOR_DARK: RGB = [150, 102, 66];
const RUG: RGB = [198, 84, 72];
const RUG_RING: RGB = [226, 140, 108];
const SOFA: RGB = [34, 110, 112];
const SOFA_LIGHT: RGB = [52, 140, 140];
const SOFA_DARK: RGB = [24, 82, 88];
const CUSHION: RGB = [240, 178, 84];
const SHADOW: RGB = [74, 52, 84];
const STUFFING: RGB = [252, 248, 238];
const CAT: RGB = [242, 146, 56];
const CAT_DARK: RGB = [214, 110, 36];
const CAT_CREAM: RGB = [255, 228, 196];
const INK: RGB = [48, 34, 30];
const PINK: RGB = [240, 130, 140];
const WHITE: RGB = [255, 255, 255];

function stuffingPuff(cv: Canvas, cx: number, cy: number, r: number): void {
  cv.ellipse(cx, cy, r, r * 0.82, STUFFING);
  cv.ellipse(cx - r * 0.55, cy + r * 0.3, r * 0.62, r * 0.5, STUFFING);
  cv.ellipse(cx + r * 0.55, cy + r * 0.28, r * 0.66, r * 0.52, STUFFING);
  cv.ellipse(cx + r * 0.1, cy - r * 0.45, r * 0.6, r * 0.48, STUFFING);
}

// A group of four parallel claw slashes, cream against the sofa fabric.
function clawSlashes(
  cv: Canvas, x: number, y: number, len: number, tilt: number, gap: number,
): void {
  for (let i = 0; i < 4; i++) {
    const sx = x + i * gap;
    cv.line(sx, y, sx + tilt, y + len, 11, STUFFING);
    cv.line(sx + 3, y + 4, sx + tilt + 3, y + len - 6, 5, SOFA_DARK);
  }
}

function room(cv: Canvas): void {
  cv.rect(0, 0, 1024, 800, WALL);
  cv.rect(0, 760, 1024, 800, WALL_LOW);
  cv.rect(0, 800, 1024, 1024, FLOOR);
  for (let i = 0; i < 6; i++) {
    cv.rect(0, 838 + i * 34, 1024, 842 + i * 34, FLOOR_DARK);
  }
  // Warm light pooling from the upper right — the lamp that throws the
  // guilty shadow across the wall.
  cv.glow(1010, 60, 560, [255, 214, 140], 0.35);
  // Crooked picture frame, knocked askew.
  cv.poly([36, 84, 216, 60, 230, 212, 50, 236], [120, 82, 52]);
  cv.poly([52, 98, 204, 78, 216, 198, 64, 218], [168, 206, 214]);
  cv.ellipse(126, 146, 30, 30, [246, 196, 92]);
  cv.poly([64, 212, 126, 156, 168, 212], [96, 150, 120]);
  cv.poly([126, 212, 182, 168, 214, 206], [76, 128, 104]);
  // Rug under the crime scene.
  cv.ellipse(430, 936, 400, 74, RUG);
  cv.ring(430, 936, 356, 60, 10, RUG_RING);
}

function sofa(cv: Canvas): void {
  // Legs.
  cv.rect(112, 846, 140, 892, [90, 58, 36]);
  cv.rect(586, 846, 614, 892, [90, 58, 36]);
  // Backrest and seat base.
  cv.rrect(84, 452, 656, 716, 46, SOFA);
  cv.rrect(84, 690, 656, 862, 34, SOFA_DARK);
  // Back cushions.
  cv.rrect(128, 486, 352, 692, 30, SOFA_LIGHT);
  cv.rrect(376, 486, 600, 692, 30, SOFA_LIGHT);
  cv.line(364, 500, 364, 680, 7, SOFA_DARK);
  // Seat cushions.
  cv.rrect(150, 700, 356, 792, 24, SOFA_LIGHT);
  cv.rrect(372, 700, 578, 792, 24, SOFA_LIGHT);
  // Armrests.
  cv.rrect(52, 598, 176, 862, 42, SOFA);
  cv.rrect(556, 598, 680, 862, 42, SOFA);
  cv.ellipse(114, 614, 62, 30, SOFA_LIGHT);
  cv.ellipse(618, 614, 62, 30, SOFA_LIGHT);
  // One surviving throw cushion, knocked sideways.
  cv.poly([430, 606, 556, 576, 584, 692, 458, 724], CUSHION);
  cv.poly([452, 622, 540, 600, 560, 682, 472, 702], [246, 196, 112]);
  // The damage: shredded left armrest, stuffing bursting out.
  clawSlashes(cv, 76, 648, 128, 26, 24);
  stuffingPuff(cv, 118, 660, 34);
  stuffingPuff(cv, 86, 724, 26);
  // Torn strip of fabric hanging off the arm.
  cv.poly([150, 700, 186, 716, 168, 824, 138, 806], SOFA_LIGHT);
  cv.poly([156, 716, 178, 726, 166, 806, 148, 794], STUFFING);
  // Claw marks raking down the back cushions.
  clawSlashes(cv, 196, 520, 108, 20, 22);
  clawSlashes(cv, 452, 512, 96, 18, 22);
  stuffingPuff(cv, 238, 548, 24);
  // Stuffing scattered on seat and floor.
  stuffingPuff(cv, 300, 752, 20);
  stuffingPuff(cv, 210, 902, 24);
  stuffingPuff(cv, 330, 928, 18);
  stuffingPuff(cv, 520, 906, 20);
  stuffingPuff(cv, 640, 880, 16);
}

// The guilty shadow: a giant cat silhouette rearing over the sofa back,
// both front paws raking down the upholstery, tail lashing.
function guiltyShadow(cv: Canvas): void {
  const S = SHADOW;
  // Lashing tail sweeping up behind.
  cv.curve(560, 430, 700, 380, 742, 210, 34, S);
  cv.ellipse(742, 204, 24, 30, S);
  // Haunch and arched torso leaning over the sofa.
  cv.ellipse(548, 438, 118, 104, S, -0.35);
  cv.ellipse(452, 368, 150, 96, S, -0.5);
  cv.ellipse(372, 316, 104, 80, S, -0.45);
  // Head with tall ears, turned toward the sofa it is destroying.
  cv.ellipse(292, 268, 78, 72, S);
  cv.poly([238, 232, 226, 140, 292, 196], S);
  cv.poly([306, 200, 356, 122, 366, 224], S);
  // Hind leg braced behind the sofa.
  cv.line(560, 500, 520, 640, 52, S);
  cv.ellipse(512, 652, 46, 24, S, 0.2);
}

// Drawn AFTER the sofa so the shadow's front legs rake visibly down the
// front of the back cushions — the caught-in-the-act half of the joke.
function guiltyShadowPaws(cv: Canvas): void {
  const S = SHADOW;
  cv.line(336, 352, 252, 548, 48, S);
  cv.line(404, 368, 356, 566, 48, S);
  cv.ellipse(246, 560, 44, 28, S, 0.5);
  cv.ellipse(352, 578, 44, 28, S, 0.5);
  // Claw tips scoring fresh cream slashes below each shadow paw.
  for (const px of [216, 244, 272]) {
    cv.line(px, 580, px - 10, 640, 10, STUFFING);
    cv.line(px, 580, px - 10, 640, 4, S);
  }
  for (const px of [322, 350, 378]) {
    cv.line(px, 598, px - 10, 658, 10, STUFFING);
    cv.line(px, 598, px - 10, 658, 4, S);
  }
  stuffingPuff(cv, 250, 612, 22);
  stuffingPuff(cv, 356, 630, 20);
}

// The real cat: big, front-right, sitting with paws together, wearing
// the widest innocent eyes it owns. One tuft of stuffing on its ear.
function innocentCat(cv: Canvas): void {
  const cx = 772;
  // Tail wrapping around the base.
  cv.curve(902, 920, 940, 1010, 700, 1006, 44, CAT);
  cv.curve(902, 920, 940, 1010, 700, 1006, 44, CAT);
  for (const t of [0.25, 0.5, 0.75]) {
    const x = 902 + (700 - 902) * t + 60 * Math.sin(t * Math.PI);
    const y = 920 + 92 * Math.sin(t * Math.PI * 0.9);
    cv.line(x, y - 20, x - 6, y + 20, 12, CAT_DARK);
  }
  // Sitting body.
  cv.ellipse(cx, 806, 176, 204, CAT);
  cv.ellipse(cx, 852, 104, 142, CAT_CREAM);
  // Body stripes.
  for (const [sx, sy] of [[632, 730], [626, 800], [912, 730], [918, 800]] as const) {
    cv.line(sx, sy, sx + (sx < cx ? 44 : -44), sy + 12, 14, CAT_DARK);
  }
  // Front legs held neatly together — butter wouldn't melt.
  cv.rrect(cx - 62, 820, cx - 8, 992, 26, CAT);
  cv.rrect(cx + 8, 820, cx + 62, 992, 26, CAT);
  cv.ellipse(cx - 35, 990, 40, 22, CAT_CREAM);
  cv.ellipse(cx + 35, 990, 40, 22, CAT_CREAM);
  for (const px of [cx - 48, cx - 35, cx - 22, cx + 22, cx + 35, cx + 48]) {
    cv.line(px, 978, px, 998, 5, CAT_DARK);
  }
  // Ears.
  cv.poly([cx - 138, 478, cx - 158, 330, cx - 40, 408], CAT);
  cv.poly([cx + 138, 478, cx + 158, 330, cx + 40, 408], CAT);
  cv.poly([cx - 126, 452, cx - 138, 362, cx - 58, 414], PINK);
  cv.poly([cx + 126, 452, cx + 138, 362, cx + 58, 414], PINK);
  // Head.
  cv.ellipse(cx, 548, 168, 148, CAT);
  cv.ellipse(cx, 600, 104, 82, CAT_CREAM);
  // Forehead stripes.
  for (const dx of [-56, 0, 56]) {
    cv.line(cx + dx, 416, cx + dx, 462, 13, CAT_DARK);
  }
  cv.line(cx - 150, 520, cx - 108, 532, 12, CAT_DARK);
  cv.line(cx + 150, 520, cx + 108, 532, 12, CAT_DARK);
  // Enormous innocent eyes, glancing up and away from the sofa.
  for (const dx of [-66, 66]) {
    cv.ellipse(cx + dx, 540, 40, 48, WHITE);
    cv.ellipse(cx + dx + 12, 528, 21, 27, INK);
    cv.ellipse(cx + dx + 19, 518, 8, 10, WHITE);
  }
  // Raised brows: who, me?
  cv.curve(cx - 104, 478, cx - 66, 458, cx - 30, 476, 9, CAT_DARK);
  cv.curve(cx + 30, 476, cx + 66, 458, cx + 104, 478, 9, CAT_DARK);
  // Tiny nose and a small, blameless mouth.
  cv.poly([cx - 15, 592, cx + 15, 592, cx, 610], PINK);
  cv.curve(cx, 610, cx - 4, 630, cx - 28, 628, 7, INK);
  cv.curve(cx, 610, cx + 4, 630, cx + 28, 628, 7, INK);
  // Whiskers.
  for (const s of [-1, 1]) {
    cv.line(cx + s * 84, 596, cx + s * 196, 578, 5, WHITE);
    cv.line(cx + s * 84, 614, cx + s * 198, 616, 5, WHITE);
    cv.line(cx + s * 80, 632, cx + s * 188, 652, 5, WHITE);
  }
  // Blush of pure innocence.
  cv.glow(cx - 118, 612, 40, PINK, 0.4);
  cv.glow(cx + 118, 612, 40, PINK, 0.4);
  // The tell: one tuft of sofa stuffing stuck to the left ear.
  stuffingPuff(cv, cx - 142, 352, 26);
}

export function drawScene(): Canvas {
  const cv = new Canvas(1024, 1024, WALL);
  room(cv);
  guiltyShadow(cv);
  sofa(cv);
  guiltyShadowPaws(cv);
  innocentCat(cv);
  return cv;
}
