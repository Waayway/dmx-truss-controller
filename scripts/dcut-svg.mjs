// Picture: the jack cutout in the base wall (seen from outside) with the flange in both orientations, from params.scad numbers.
// usage: nix shell nixpkgs#librsvg -c node scripts/dcut-svg.mjs   -> docs/images/dcut.png
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const S = 9, W = 1400, H = 760, FF = 'font-family="DejaVu Sans, Arial, sans-serif"';
const T = (x, y, s, sz = 22, o = {}) => `<text x="${x}" y="${y}" ${FF} font-size="${sz}" fill="${o.fill || '#111'}" font-weight="${o.b ? 700 : 400}" text-anchor="${o.a || 'middle'}">${s}</text>`;
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
s += T(W / 2, 44, 'The jack hole in the base wall, seen from OUTSIDE (same for XLR and USB-C)', 30, { b: 1 });
const panel = (cx, title, along, up, flW, flH, latchTop) => {
  const cy = 400, wallH = 40, wallW = 56;
  let p = `<rect x="${cx - wallW / 2 * S}" y="${cy - wallH / 2 * S}" width="${wallW * S}" height="${wallH * S}" fill="#e5e7eb" stroke="#555" stroke-width="3"/>`;
  p += T(cx, cy - wallH / 2 * S - 14, 'front plate side', 17, { fill: '#555' }) + T(cx, cy + wallH / 2 * S + 26, 'wall / back side', 17, { fill: '#555' });
  p += `<rect x="${cx - flW / 2 * S}" y="${cy - flH / 2 * S}" width="${flW * S}" height="${flH * S}" rx="12" fill="#1f2937" opacity="0.18" stroke="#111" stroke-width="2" stroke-dasharray="8 5"/>`;
  p += `<circle cx="${cx}" cy="${cy}" r="${24.3 / 2 * S}" fill="#fff" stroke="#111" stroke-width="3"/>`;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p += `<circle cx="${cx + sx * along / 2 * S}" cy="${cy + sz * up / 2 * S}" r="${3.2 / 2 * S}" fill="#fff" stroke="#c2410c" stroke-width="3"/>`;
  p += `<line x1="${cx - along / 2 * S}" y1="${cy + up / 2 * S + 28}" x2="${cx + along / 2 * S}" y2="${cy + up / 2 * S + 28}" stroke="#c2410c" stroke-width="2"/>` + T(cx, cy + up / 2 * S + 52, `${along} mm`, 20, { fill: '#c2410c', b: 1 });
  p += `<line x1="${cx + along / 2 * S + 26}" y1="${cy - up / 2 * S}" x2="${cx + along / 2 * S + 26}" y2="${cy + up / 2 * S}" stroke="#c2410c" stroke-width="2"/>` + T(cx + along / 2 * S + 34, cy + 7, `${up} mm`, 20, { fill: '#c2410c', b: 1, a: 'start' });
  p += T(cx, cy + 8, 'hole 24.3', 18);
  p += T(cx, 108, title, 24, { b: 1 }) + T(cx, 136, latchTop ? 'flange 26 wide x 31 tall: PUSH latch at the top' : 'flange 31 wide x 26 tall: PUSH latch at the side', 18, { fill: '#444' });
  return p;
};
s += panel(360, 'A: what the base has now', 24, 19, 31, 26, false);
s += panel(1040, 'B: turned 90 degrees', 19, 24, 26, 31, true);
s += T(W / 2, H - 52, 'Your XLR photo: holes 19 apart across the short side, 24 along the long side. Both A and B use that; they differ only in which way the jack is turned.', 18, { fill: '#333' });
s += T(W / 2, H - 22, 'Orange = the 4 screw holes in the CAD (the jack uses 2 on one diagonal). Dashed = the flange.', 18, { fill: '#333' });
s += '</svg>';
fs.writeFileSync(path.join(root, 'docs/images/dcut.svg'), s);
const r = spawnSync('rsvg-convert', ['-o', path.join(root, 'docs/images/dcut.png'), path.join(root, 'docs/images/dcut.svg')], { encoding: 'utf8' });
console.log(r.status === 0 ? 'wrote docs/images/dcut.png' : r.stderr);
