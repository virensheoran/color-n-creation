import * as THREE from 'three';
import { withBase } from '../lib/asset';

export const INK = '#0B1022';
export const PAPER = '#F4EDDF';
export const BLUE = '#2B358F';
export const BLUE_DEEP = '#1E2670';
export const RED = '#EE2028';
export const KRAFT = '#C9A27A';
export const KRAFT_DEEP = '#8E6B45';
export const KRAFT_LIGHT = '#E7CBA6';

export type Ctx = CanvasRenderingContext2D;

export function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type KraftPaintOptions = {
  base?: string;
  deep?: string;
  light?: string;
  ribs?: 'horizontal' | 'vertical' | 'none';
  seed?: number;
  fibreDensity?: number;
  vignette?: number;
};

/** Paints a believable recycled kraft board surface: gradient, fibres, speckles, faint corrugation ribs. */
export function paintKraft(ctx: Ctx, w: number, h: number, o: KraftPaintOptions = {}): void {
  const base = o.base ?? KRAFT;
  const deep = o.deep ?? KRAFT_DEEP;
  const light = o.light ?? KRAFT_LIGHT;
  const rand = rng(o.seed ?? 7);

  const g = ctx.createLinearGradient(0, 0, w * 0.35, h);
  g.addColorStop(0, light);
  g.addColorStop(0.38, base);
  g.addColorStop(1, deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Broad uneven wash so the board reads as paper, not a flat fill.
  for (let i = 0; i < 26; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = (0.12 + rand() * 0.3) * Math.max(w, h);
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tone = rand() > 0.5 ? '#fff3dd' : '#3d2a17';
    rg.addColorStop(0, `${tone}${Math.round(10 + rand() * 16).toString(16).padStart(2, '0')}`);
    rg.addColorStop(1, `${tone}00`);
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  }

  // Corrugation ribs showing faintly through the liner.
  if (o.ribs && o.ribs !== 'none') {
    const horizontal = o.ribs === 'horizontal';
    const span = horizontal ? h : w;
    const step = Math.max(9, Math.round(span / 90));
    const len = horizontal ? w : h;
    for (let p = 0; p < span; p += step) {
      const t = (p / step) * 0.9;
      const a = (Math.sin(t) * 0.5 + 0.5) * 0.075;
      ctx.fillStyle = `rgba(255,238,214,${a.toFixed(3)})`;
      if (horizontal) ctx.fillRect(0, p, len, Math.max(1.5, step * 0.34));
      else ctx.fillRect(p, 0, Math.max(1.5, step * 0.34), len);
      const b = (Math.cos(t) * 0.5 + 0.5) * 0.085;
      ctx.fillStyle = `rgba(70,44,18,${b.toFixed(3)})`;
      if (horizontal) ctx.fillRect(0, p + step * 0.5, len, Math.max(1.5, step * 0.3));
      else ctx.fillRect(p + step * 0.5, 0, Math.max(1.5, step * 0.3), len);
    }
  }

  // Fibre streaks.
  const fibres = Math.round(((w * h) / 900) * (o.fibreDensity ?? 1));
  ctx.lineCap = 'round';
  for (let i = 0; i < fibres; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 5 + rand() * 26 * (w / 1200 + 0.4);
    const ang = (rand() - 0.5) * 0.5 + (rand() > 0.88 ? Math.PI / 2 : 0);
    const isLight = rand() > 0.45;
    ctx.strokeStyle = isLight
      ? `rgba(255,240,214,${(0.03 + rand() * 0.1).toFixed(3)})`
      : `rgba(74,48,24,${(0.03 + rand() * 0.09).toFixed(3)})`;
    ctx.lineWidth = 0.5 + rand() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Speckles.
  const specks = Math.round((w * h) / 2600);
  for (let i = 0; i < specks; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.5 + rand() * 1.7;
    ctx.fillStyle = rand() > 0.5
      ? `rgba(66,42,20,${(0.05 + rand() * 0.12).toFixed(3)})`
      : `rgba(255,236,206,${(0.05 + rand() * 0.1).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft edge vignette.
  const v = o.vignette ?? 0.28;
  if (v > 0) {
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.78);
    vg.addColorStop(0, 'rgba(40,24,10,0)');
    vg.addColorStop(1, `rgba(40,24,10,${v})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }
}

export type KraftTextureOptions = KraftPaintOptions & { width?: number; height?: number };

export function kraftTexture(o: KraftTextureOptions = {}): THREE.CanvasTexture {
  const w = o.width ?? 1024;
  const h = o.height ?? 1024;
  const c = createCanvas(w, h);
  paintKraft(c.getContext('2d')!, w, h, o);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function drawLogo(ctx: Ctx, img: HTMLImageElement | null | undefined, x: number, y: number, size: number): void {
  if (!img) return;
  const ratio = img.naturalWidth / img.naturalHeight;
  const w = ratio >= 1 ? size : size * ratio;
  const h = ratio >= 1 ? size / ratio : size;
  ctx.drawImage(img, x + (size - w) / 2, y + (size - h) / 2, w, h);
}

function Mono(ctx: Ctx, size: number, weight = 700): void {
  ctx.font = `${weight} ${size}px "JetBrains Mono Variable", "Courier New", monospace`;
}

function Display(ctx: Ctx, size: number): void {
  ctx.font = `900 ${size}px "Archivo Variable", "Arial Black", Impact, sans-serif`;
}

function Body(ctx: Ctx, size: number, weight = 600): void {
  ctx.font = `${weight} ${size}px "Manrope Variable", "Segoe UI", Arial, sans-serif`;
}

function regMark(ctx: Ctx, x: number, y: number, color: string, s = 12): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - s, y);
  ctx.lineTo(x + s, y);
  ctx.moveTo(x, y - s);
  ctx.lineTo(x, y + s);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, s * 0.55, 0, Math.PI * 2);
  ctx.stroke();
}

function barcode(ctx: Ctx, x: number, y: number, w: number, h: number, color: string, seed = 11): void {
  const rand = rng(seed);
  ctx.fillStyle = color;
  let cx = x;
  while (cx < x + w) {
    const bw = 1.5 + rand() * 5;
    if (rand() > 0.36) ctx.fillRect(cx, y, bw, h);
    cx += bw + 1.5 + rand() * 4;
  }
}

function ribbonText(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  angle: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export type PrintVariant = 'front' | 'back' | 'side' | 'left' | 'flapFront' | 'flapSide' | 'card';

/** Draws the brand print artwork for one face of the box. All artwork is original and drawn in code. */
export function paintPrint(ctx: Ctx, variant: PrintVariant, logo?: HTMLImageElement | null): void {
  if (variant === 'front') return paintFront(ctx, logo);
  if (variant === 'back') return paintBack(ctx, logo);
  if (variant === 'side' || variant === 'left') return paintSide(ctx, variant === 'left');
  if (variant === 'flapFront') return paintFlapFront(ctx);
  if (variant === 'flapSide') return paintFlapSide(ctx);
  return paintCard(ctx, logo);
}

function paintFront(ctx: Ctx, logo?: HTMLImageElement | null): void {
  const w = 1400;
  const h = 800;
  paintKraft(ctx, w, h, { ribs: 'horizontal', seed: 21 });

  // Deep blue field with an angled print-block edge.
  const g = ctx.createLinearGradient(0, 0, 900, h);
  g.addColorStop(0, '#303A9C');
  g.addColorStop(0.55, BLUE);
  g.addColorStop(1, BLUE_DEEP);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(846, 0);
  ctx.lineTo(908, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Subtle ribs showing through the ink.
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = '#0a0f33';
  ctx.lineWidth = 3;
  for (let y = 0; y < h; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(910, y);
    ctx.stroke();
  }
  ctx.restore();

  // Red signal stripe along the angled edge.
  ctx.strokeStyle = RED;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(860, 0);
  ctx.lineTo(922, h);
  ctx.stroke();

  // Corner marks.
  regMark(ctx, 52, 52, PAPER, 11);
  Mono(ctx, 24, 700);
  ctx.fillStyle = PAPER;
  ctx.textBaseline = 'middle';
  ctx.fillText('CORRUGATED PACKAGING  /  EST. 2019', 84, 54);

  // Display lock-up.
  ctx.fillStyle = PAPER;
  ctx.textBaseline = 'alphabetic';
  Display(ctx, 168);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '-5px';
  ctx.fillText('COLOR N', 52, 316);
  ctx.fillText('CREATION', 52, 478);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '0px';

  // Red underline ribbon.
  ctx.fillStyle = RED;
  ctx.fillRect(58, 512, 236, 20);
  ctx.fillStyle = PAPER;
  Body(ctx, 33, 800);
  ctx.fillText('PRINTED & LAMINATED CORRUGATED BOXES', 58, 596);
  Mono(ctx, 23, 600);
  ctx.fillStyle = 'rgba(244,237,223,0.82)';
  ctx.fillText('BAHADURGARH · HARYANA  /  DELHI NCR', 58, 660);
  Mono(ctx, 23, 600);
  ctx.fillStyle = 'rgba(244,237,223,0.55)';
  ctx.fillText('PRINT · LAMINATE · PACK', 58, 742);

  // Red diagonal ribbon on the kraft side.
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.moveTo(1016, 0);
  ctx.lineTo(1122, 0);
  ctx.lineTo(1226, h);
  ctx.lineTo(1120, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(8,10,34,0.18)';
  ctx.beginPath();
  ctx.moveTo(1122, 0);
  ctx.lineTo(1134, 0);
  ctx.lineTo(1238, h);
  ctx.lineTo(1226, h);
  ctx.closePath();
  ctx.fill();
  ribbonText(ctx, 'DELHI NCR  ·  SINCE 2019  ·  DELHI NCR  ·  SINCE 2019  ·', 1124, 400, '700 26px "JetBrains Mono Variable", "Courier New", monospace', PAPER, Math.PI / 2 + 0.12);

  // Circular seal.
  const sx = 1288;
  const sy = 208;
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.arc(sx, sy, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(sx, sy, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = RED;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(sx, sy, 62, -Math.PI * 0.72, -Math.PI * 0.28);
  ctx.stroke();
  ctx.fillStyle = BLUE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  Display(ctx, 36);
  ctx.fillText('EST.', sx, sy - 34);
  Display(ctx, 44);
  ctx.fillText('2019', sx, sy + 6);
  Mono(ctx, 17, 700);
  ctx.fillText('PACKAGING', sx, sy + 44);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Logo + barcode on kraft.
  drawLogo(ctx, logo, 1198, 360, 186);
  if (!logo) {
    ctx.fillStyle = BLUE;
    Display(ctx, 64);
    ctx.textAlign = 'center';
    ctx.fillText('CNC', 1290, 470);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = PAPER;
  ctx.fillRect(1190, 590, 190, 132);
  barcode(ctx, 1204, 602, 162, 78, INK, 5);
  Mono(ctx, 19, 700);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText('CNC · 2019', 1285, 708);
  ctx.textAlign = 'left';

  regMark(ctx, 1332, 742, 'rgba(244,237,223,0.85)', 10);
}

function paintSide(ctx: Ctx, alt: boolean): void {
  const w = 1000;
  const h = 800;
  paintKraft(ctx, w, h, { ribs: 'horizontal', seed: alt ? 44 : 33 });

  // Red edge ribbon.
  ctx.fillStyle = RED;
  ctx.fillRect(alt ? w - 44 : 0, 0, 44, h);

  // Upper kraft area: handling marks.
  const box = (x: number, y: number, s: number, bg: string) => {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, 14);
    ctx.fill();
  };
  // Two up arrows.
  box(56, 62, 124, PAPER);
  ctx.fillStyle = BLUE;
  ctx.beginPath();
  ctx.moveTo(118, 84);
  ctx.lineTo(156, 132);
  ctx.lineTo(128, 132);
  ctx.lineTo(128, 166);
  ctx.lineTo(108, 166);
  ctx.lineTo(108, 132);
  ctx.lineTo(80, 132);
  ctx.closePath();
  ctx.fill();
  Mono(ctx, 24, 700);
  ctx.fillStyle = INK;
  ctx.fillText('THIS SIDE UP', 204, 104);
  Mono(ctx, 21, 500);
  ctx.fillStyle = 'rgba(11,16,34,0.72)';
  ctx.fillText('KEEP DRY  ·  HANDLE WITH CARE', 204, 142);

  // Small blue block with mono print.
  ctx.fillStyle = BLUE;
  ctx.fillRect(204, 182, 250, 54);
  Mono(ctx, 21, 700);
  ctx.fillStyle = PAPER;
  ctx.fillText('PRINT · LAMINATE · PACK', 220, 216);

  drawLogo(ctx, null, 0, 0, 0);
  regMark(ctx, 902, 86, BLUE, 12);
  regMark(ctx, 902, 132, RED, 8);

  // Bottom blue band.
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 520, w, h - 520);
  ctx.fillStyle = RED;
  ctx.fillRect(0, 504, w, 16);
  ctx.fillStyle = PAPER;
  Display(ctx, 62);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '-2px';
  ctx.fillText('PRINTED &', 52, 618);
  ctx.fillText('LAMINATED', 52, 688);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '0px';
  Mono(ctx, 22, 600);
  ctx.fillStyle = 'rgba(244,237,223,0.85)';
  ctx.fillText('CORRUGATED BOXES  ·  DELHI NCR', 54, 746);
  ctx.fillStyle = RED;
  ctx.fillRect(54, 590, 0, 0);
}

function paintBack(ctx: Ctx, logo?: HTMLImageElement | null): void {
  const w = 1400;
  const h = 800;
  paintKraft(ctx, w, h, { ribs: 'horizontal', seed: 57 });

  // Left red ribbon.
  ctx.fillStyle = RED;
  ctx.fillRect(0, 0, 128, h);
  ribbonText(ctx, 'COLOR N CREATION  ·  COLOR N CREATION  ·', 64, 400, '700 26px "JetBrains Mono Variable", "Courier New", monospace', PAPER, -Math.PI / 2);

  // Label card.
  ctx.save();
  ctx.shadowColor = 'rgba(30,18,6,0.35)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = PAPER;
  ctx.beginPath();
  ctx.roundRect(188, 96, 1130, 608, 16);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(188, 96, 1130, 608, 16);
  ctx.stroke();

  // Header bar.
  ctx.fillStyle = BLUE;
  ctx.beginPath();
  ctx.roundRect(188, 96, 1130, 118, [16, 16, 0, 0]);
  ctx.fill();
  ctx.fillStyle = PAPER;
  Display(ctx, 52);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '-1px';
  ctx.fillText('COLOR N CREATION PACKAGING', 226, 174);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '0px';
  Mono(ctx, 24, 700);
  ctx.fillStyle = RED;
  ctx.fillText('PVT. LTD.', 1236, 172);

  // Rows.
  const rows: [string, string][] = [
    ['PRODUCT', 'PRINTED CORRUGATED BOXES'],
    ['BOX TYPE', 'MADE TO ORDER'],
    ['FLUTE', 'A  ·  B  ·  E'],
    ['FINISH', 'PRINT  ·  LAMINATION'],
    ['ORIGIN', 'BAHADURGARH, HARYANA  ·  DELHI NCR'],
  ];
  let ry = 276;
  rows.forEach(([k, v], i) => {
    Mono(ctx, 21, 700);
    ctx.fillStyle = BLUE;
    ctx.fillText(k, 228, ry);
    Display(ctx, 34);
    ctx.fillStyle = INK;
    ctx.fillText(v, 430, ry + 2);
    ctx.strokeStyle = 'rgba(11,16,34,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(228, ry + 26);
    ctx.lineTo(1280, ry + 26);
    ctx.stroke();
    ry += 74;
    void i;
  });

  // Logo + barcode along the bottom of the label.
  drawLogo(ctx, logo, 222, 634, 60);
  barcode(ctx, 1010, 632, 270, 52, INK, 23);
  Mono(ctx, 18, 700);
  ctx.fillStyle = INK;
  ctx.fillText('CNC / 2019 / DELHI NCR', 1010, 700);

  regMark(ctx, 1338, 742, 'rgba(244,237,223,0.85)', 10);
  regMark(ctx, 92, 742, 'rgba(244,237,223,0.85)', 10);
}

function paintFlapFront(ctx: Ctx): void {
  const w = 1400;
  const h = 340;
  paintKraft(ctx, w, h, { ribs: 'horizontal', seed: 61 });
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 196, w, h - 196);
  ctx.fillStyle = RED;
  ctx.fillRect(0, 184, w, 12);
  ctx.fillStyle = PAPER;
  Display(ctx, 92);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '-2px';
  ctx.fillText('COLOR N CREATION', 46, 152);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '0px';
  ctx.fillStyle = RED;
  ctx.fillRect(956, 62, 16, 96);
  ctx.fillStyle = PAPER;
  Mono(ctx, 26, 700);
  ctx.fillText('PRINTED', 1000, 92);
  ctx.fillText('LAMINATED', 1000, 128);
  ctx.fillStyle = 'rgba(244,237,223,0.85)';
  Mono(ctx, 22, 600);
  ctx.fillText('CORRUGATED BOXES  ·  DELHI NCR', 46, 262);
  ctx.fillStyle = 'rgba(244,237,223,0.6)';
  ctx.fillText('SINCE 2019  ·  BAHADURGARH, HARYANA', 760, 262);
}

function paintFlapSide(ctx: Ctx): void {
  const w = 1000;
  const h = 340;
  paintKraft(ctx, w, h, { ribs: 'horizontal', seed: 67 });
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, 360, h);
  ctx.fillStyle = RED;
  ctx.fillRect(360, 0, 14, h);
  ctx.fillStyle = PAPER;
  Display(ctx, 74);
  ctx.fillText('CNC', 44, 138);
  Mono(ctx, 22, 700);
  ctx.fillText('EST. 2019', 46, 190);
  ctx.fillStyle = INK;
  Display(ctx, 64);
  ctx.fillText('PACKED WITH CARE', 420, 152);
  Mono(ctx, 24, 700);
  ctx.fillStyle = BLUE;
  ctx.fillText('COLOR N CREATION  /  DELHI NCR', 420, 204);
  ctx.fillStyle = RED;
  ctx.fillRect(420, 236, 250, 10);
}

function paintCard(ctx: Ctx, logo?: HTMLImageElement | null): void {
  const w = 1100;
  const h = 760;
  paintKraft(ctx, w, h, { base: '#F3EAD8', deep: '#D9C9A9', light: '#FCF7EB', seed: 77, ribs: 'none', fibreDensity: 0.5, vignette: 0.18 });

  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.strokeStyle = 'rgba(43,53,143,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 58, w - 116, h - 116);
  regMark(ctx, 92, 92, RED, 13);
  regMark(ctx, w - 92, h - 92, RED, 13);

  ctx.textAlign = 'center';
  ctx.fillStyle = BLUE;
  Mono(ctx, 26, 700);
  ctx.fillText('COLOR N CREATION  ·  CORRUGATED PACKAGING', w / 2, 140);
  ctx.fillStyle = INK;
  Display(ctx, 116);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '-3px';
  ctx.fillText('PACKED', w / 2, 310);
  ctx.fillText('WITH CARE', w / 2, 422);
  (ctx as Ctx & { letterSpacing?: string }).letterSpacing = '0px';
  ctx.fillStyle = RED;
  ctx.fillRect(w / 2 - 120, 456, 240, 12);
  ctx.fillStyle = INK;
  Body(ctx, 30, 700);
  ctx.fillText('Printed · Laminated · Made in Bahadurgarh', w / 2, 524);
  Mono(ctx, 22, 600);
  ctx.fillStyle = 'rgba(11,16,34,0.7)';
  ctx.fillText('DELHI NCR  /  SINCE 2019', w / 2, 568);
  drawLogo(ctx, logo, w / 2 - 70, 596, 140);
  ctx.textAlign = 'left';
}

/** Canvas texture for a printed panel. Fixed aspect per variant. */
export function printTexture(variant: PrintVariant, logo?: HTMLImageElement | null): THREE.CanvasTexture {
  const dims: Record<PrintVariant, [number, number]> = {
    front: [1400, 800],
    back: [1400, 800],
    side: [1000, 800],
    left: [1000, 800],
    flapFront: [1400, 340],
    flapSide: [1000, 340],
    card: [1100, 760],
  };
  const [w, h] = dims[variant];
  const c = createCanvas(w, h);
  paintPrint(c.getContext('2d')!, variant, logo);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export type FluteLiner = 'kraft' | 'blue' | 'red';

/** Cut-edge texture: two liner skins with the sine-wave fluted medium exposed between them. */
export function fluteEdgeTexture(liner: FluteLiner = 'kraft'): THREE.CanvasTexture {
  const w = 512;
  const h = 96;
  const c = createCanvas(w, h);
  const ctx = c.getContext('2d')!;

  // Shadowed cavity between liners.
  ctx.fillStyle = '#5d4530';
  ctx.fillRect(0, 0, w, h);

  // Fluted medium: thick wavy sheet with a lit ridge and a shaded trough.
  const wave = (phase: number, amp: number, mid: number, period: number) => {
    ctx.beginPath();
    for (let x = -4; x <= w + 4; x += 2) {
      const y = mid + Math.sin((x / period) * Math.PI * 2 + phase) * amp;
      if (x === -4) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  };
  // Shadow under the wave.
  ctx.strokeStyle = '#3a2918';
  ctx.lineWidth = 22;
  wave(0.35, 22, h / 2 + 4, 64);
  ctx.stroke();
  // Body of the fluted paper.
  ctx.strokeStyle = '#c9a57b';
  ctx.lineWidth = 17;
  wave(0, 22, h / 2, 64);
  ctx.stroke();
  // Highlight along the crests.
  ctx.strokeStyle = 'rgba(255,238,212,0.55)';
  ctx.lineWidth = 3;
  wave(-0.18, 22, h / 2 - 5, 64);
  ctx.stroke();

  // Liner skins.
  const linerCol = liner === 'kraft' ? '#c39b6f' : liner === 'blue' ? '#2b358f' : '#b81b22';
  const linerLight = liner === 'kraft' ? '#dcb88d' : liner === 'blue' ? '#4450b4' : '#e4323a';
  for (const y of [0, h - 14]) {
    const g = ctx.createLinearGradient(0, y, 0, y + 14);
    g.addColorStop(0, linerLight);
    g.addColorStop(1, linerCol);
    ctx.fillStyle = g;
    ctx.fillRect(0, y, w, 14);
  }
  ctx.fillStyle = 'rgba(20,12,4,0.35)';
  ctx.fillRect(0, 13, w, 2);
  ctx.fillRect(0, h - 15, w, 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(1, 1);
  return tex;
}

/** Loads the logo for print textures. Resolves to null if unavailable. */
export function loadLogo(url = withBase('/logo/logo-mark.png'), timeoutMs = 1500): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') return resolve(null);
    let done = false;
    const finish = (img: HTMLImageElement | null) => {
      if (done) return;
      done = true;
      resolve(img);
    };
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = url;
    if (timeoutMs > 0) window.setTimeout(() => finish(null), timeoutMs);
  });
}
