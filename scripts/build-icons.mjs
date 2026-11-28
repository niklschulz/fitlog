// Erzeugt das App-Icon: scripts/icon.svg (Quelle) und icons/*.png.
// Reines Dev-Werkzeug, nicht Teil der App. Braucht Playwright (nicht in package.json):
//   node scripts/build-icons.mjs
// Farben entsprechen den Tokens base und accent aus tailwind.config.js.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = '#121212';
const ACCENT = '#B5EB98';

// Hantel waagerecht im 1024er Raster, Mitte (512, 512); danach um 45° gedreht.
// Innenscheiben und Griff sind EINE Kontur: der Griff geht über Hohlkehlen (Radius F)
// nahtlos in die Scheiben über. Die kleinen Außenscheiben stehen frei daneben.
const CY = 512;
const PLATE = { x: 262, w: 120, h: 440, r: 36 }; // linke Innenscheibe
const GRIP_H = 96; // Griffstärke
const F = 12; // Hohlkehle am Übergang Griff/Scheibe
const CAP = { x: 152, w: 90, h: 280, r: 36 }; // linke Außenscheibe

const mirror = (x) => 1024 - x;
const l1 = PLATE.x, l2 = PLATE.x + PLATE.w; // linke Scheibe: Außen-/Innenkante
const r1 = mirror(l2), r2 = mirror(l1); // rechte Scheibe
const top = CY - PLATE.h / 2, bot = CY + PLATE.h / 2;
const gTop = CY - GRIP_H / 2, gBot = CY + GRIP_H / 2;
const r = PLATE.r;

// Eine geschlossene Kontur im Uhrzeigersinn (A = Bogen: rx ry rot large sweep x y).
const body = [
  `M${l1 + r} ${top}`, `H${l2 - r}`, `A${r} ${r} 0 0 1 ${l2} ${top + r}`,
  `V${gTop - F}`, `A${F} ${F} 0 0 0 ${l2 + F} ${gTop}`,
  `H${r1 - F}`, `A${F} ${F} 0 0 0 ${r1} ${gTop - F}`,
  `V${top + r}`, `A${r} ${r} 0 0 1 ${r1 + r} ${top}`,
  `H${r2 - r}`, `A${r} ${r} 0 0 1 ${r2} ${top + r}`,
  `V${bot - r}`, `A${r} ${r} 0 0 1 ${r2 - r} ${bot}`,
  `H${r1 + r}`, `A${r} ${r} 0 0 1 ${r1} ${bot - r}`,
  `V${gBot + F}`, `A${F} ${F} 0 0 0 ${r1 - F} ${gBot}`,
  `H${l2 + F}`, `A${F} ${F} 0 0 0 ${l2} ${gBot + F}`,
  `V${bot - r}`, `A${r} ${r} 0 0 1 ${l2 - r} ${bot}`,
  `H${l1 + r}`, `A${r} ${r} 0 0 1 ${l1} ${bot - r}`,
  `V${top + r}`, `A${r} ${r} 0 0 1 ${l1 + r} ${top}`, 'Z',
].join(' ');

const cap = (x) => `<rect x="${x}" y="${CY - CAP.h / 2}" width="${CAP.w}" height="${CAP.h}" rx="${CAP.r}"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <rect width="1024" height="1024" fill="${BASE}"/>
  <g fill="${ACCENT}" transform="rotate(-45 512 512)">
    ${cap(CAP.x)}
    <path d="${body}"/>
    ${cap(mirror(CAP.x + CAP.w))}
  </g>
</svg>
`;

fs.writeFileSync(path.join(root, 'scripts/icon.svg'), svg);
const browser = await chromium.launch();
for (const [size, name] of [[512, 'icon-512.png'], [192, 'icon-192.png'], [180, 'apple-touch-icon.png']]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0">${svg.replace('width="1024" height="1024"', `width="${size}" height="${size}"`)}</body>`);
  await page.screenshot({ path: path.join(root, 'icons', name) });
}
await browser.close();
