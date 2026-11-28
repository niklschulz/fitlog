// Erzeugt das App-Icon: scripts/icon.svg (Quelle) und icons/*.png.
// Reines Dev-Werkzeug, nicht Teil der App. Braucht Playwright (nicht in package.json):
//   node scripts/build-icons.mjs
// Farben entsprechen den Tokens base/surface/accent aus tailwind.config.js.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = '#121212', SURFACE = '#252525', ACCENT = '#B5EB98';
// Geometrie (1024er Raster), alle Linien 45°, gleiche Strichstärke, gleiche Lücken
const w = 108;            // Strichstärke
const gap = 52;           // Lücke zwischen Strichen (Kante zu Kante)
const s = (w + gap) * Math.SQRT2; // horizontaler Versatz paralleler 45°-Linien
const H = 385;            // Anstieg des Hauptstrichs
const R = 235;            // Länge (dx=dy) des Abstiegs
const yb = 0, xm = 0;
const T = 150; // Länge der Nebenstriche
if ((2 * H - s - 2 * T) / Math.SQRT2 < w + gap) throw new Error('Lücke unter dem Abstieg zu klein');
const apex = [xm + H, yb - H];
const main = [[xm, yb], apex, [apex[0] + R, apex[1] + R]];
const left = [[xm - s, yb], [xm - s + T, yb - T]];
// innerer Strich: endet mit Lücke unter dem Abstieg
const inner = [[xm + s, yb], [xm + s + T, yb - T]];
const paths = [main, left, inner];
// Bounding Box inkl. Strichstärke zum Zentrieren
let xs = [], ys = [];
for (const p of paths) for (const [x, y] of p) { xs.push(x); ys.push(y); }
const minx = Math.min(...xs) - w / 2, maxx = Math.max(...xs) + w / 2;
const miny = Math.min(...ys) - w / 2, maxy = Math.max(...ys) + w / 2;
const tx = 512 - (minx + maxx) / 2, ty = 512 - (miny + maxy) / 2;
const d = (p) => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
const svg = (scale = 0.76) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <radialGradient id="bg" cx="50%" cy="46%" r="70%">
      <stop offset="0" stop-color="${SURFACE}"/><stop offset="1" stop-color="${BASE}"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#bg)"/>
  <g transform="translate(512 512) scale(${scale}) translate(${-512} ${-512}) translate(${tx.toFixed(1)} ${ty.toFixed(1)})" fill="none" stroke="${ACCENT}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">
    ${paths.map((p) => `<path d="${d(p)}"/>`).join('\n    ')}
  </g>
</svg>`;
const svgText = svg();
fs.writeFileSync(path.join(root, 'scripts/icon.svg'), svgText);
const browser = await chromium.launch();
for (const [size, name] of [[512, 'icon-512.png'], [192, 'icon-192.png'], [180, 'apple-touch-icon.png']]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0">${svgText.replace('width="1024" height="1024"', `width="${size}" height="${size}"`)}</body>`);
  await page.screenshot({ path: path.join(root, 'icons', name) });
}
await browser.close();
