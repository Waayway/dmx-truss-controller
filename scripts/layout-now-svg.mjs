// Labelled top-down picture of the base as it is in the CAD now: octagon, the 8 faces numbered, the USB-C jack, XLR, Nano and boards.
// usage: nix shell nixpkgs#librsvg -c node scripts/layout-now-svg.mjs     -> docs/images/layout-now.svg + .png
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { bestLayout, placeModules, MX_W, MX_L, TM_L, TM_W, WALL } from './lib-cable.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const F = 140, PHI = 145, FLEX = 75, CLR = 2;
const L = bestLayout(F, PHI, FLEX, CLR), P = placeModules(F, L, CLR);
const S = 3.4, W = 1100, H = 1000, CX = 550, CY = 500;
const X = x => (CX + x * S).toFixed(1), Y = y => (CY - y * S).toFixed(1);
const F_ = 'font-family="DejaVu Sans, Arial, sans-serif"';
const T = (x, y, s, sz = 20, o = {}) => `<text x="${x}" y="${y}" ${F_} font-size="${sz}" fill="${o.fill || '#111'}" font-weight="${o.b ? 700 : 400}" text-anchor="${o.a || 'middle'}">${s}</text>`;
const poly = (pts, st) => `<polygon points="${pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" ${st}/>`;
const rect = (x0, x1, y0, y1, st) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], st);
const oct = af => { const r = af / 2 / Math.cos(Math.PI / 8); return [...Array(8)].map((_, i) => { const a = (22.5 + 45 * i) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; }); };
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
s += T(W / 2, 40, 'Base as it is in the CAD now (140 mm), looking down into it', 28, { b: 1 });
s += T(W / 2, 70, 'Each face of the octagon has a number. The 180 mm / 90 degree design is not used here.', 18, { fill: '#444' });
s += poly(oct(F), 'fill="#e9ecef" stroke="#555" stroke-width="4"') + poly(oct(F - 2 * WALL), 'fill="#fff" stroke="#999" stroke-width="2"');
// face numbers: centre of each face, outside the wall
const faceMid = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = (i * 45) * Math.PI / 180; const r = F / 2 + 9; return [r * Math.cos(a), r * Math.sin(a)]; });
const names = ['Face 1 (right)', 'Face 2', 'Face 3 (top right)', 'Face 4 (top)', 'Face 5 (left)', 'Face 6', 'Face 7 (bottom)', 'Face 8'];
// the octagon faces sit at angles 0,45,...; label them by angle, in the picture
for (let i = 0; i < 8; i++) s += T(X(faceMid[i][0]), Y(faceMid[i][1]) + 6, `${i + 1}`, 26, { b: 1, fill: '#2563eb' });
// the USB-C jack (bottom flat) and XLR (top flat)
const jack = L.jx;
s += `<circle cx="${X(jack)}" cy="${Y(-F / 2 + 2)}" r="${12.15 * S}" fill="#fff" stroke="#555" stroke-width="3"/>`;
s += T(X(jack), Y(-F / 2 - 12), 'USB-C jack (bottom flat)', 20, { b: 1, fill: '#c2410c' });
s += `<circle cx="${X(0)}" cy="${Y(F / 2 - 2)}" r="${12.15 * S}" fill="#fff" stroke="#555" stroke-width="3"/>`;
s += T(X(0), Y(F / 2 + 16), 'XLR (top flat)', 20, { b: 1, fill: '#c2410c' });
// cable
const d = L.pts.map((p, i) => (i ? 'L ' : 'M ') + X(p[0]) + ' ' + Y(p[1])).join(' ');
s += `<path d="${d}" fill="none" stroke="#000" stroke-width="3"/>`;
// Nano and plug
s += poly(L.plug, 'fill="#9aa0a8" stroke="#333" stroke-width="2"') + poly(L.nano, 'fill="#9fd8b0" stroke="#1d5c36" stroke-width="3"');
const mid = pts => pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
const nc = mid(L.nano);
s += T(X(nc[0]), Y(nc[1]) + 6, 'NANO', 18, { b: 1 });
// MAX485 and TMC6300 pieces
const mxw = P.mx.rot === 0 ? MX_W : MX_L, mxl = P.mx.rot === 0 ? MX_L : MX_W, tmw = P.tm.rot === 0 ? TM_L : TM_W, tml = P.tm.rot === 0 ? TM_W : TM_L;
s += rect(X(0) - 0, 0, 0, 0, '') + poly([[P.mx.x - mxw / 2, P.mx.y - mxl / 2], [P.mx.x + mxw / 2, P.mx.y - mxl / 2], [P.mx.x + mxw / 2, P.mx.y + mxl / 2], [P.mx.x - mxw / 2, P.mx.y + mxl / 2]], 'fill="#b8d4f0" stroke="#1d4f8a" stroke-width="3"');
s += poly([[P.tm.x - tmw / 2, P.tm.y - tml / 2], [P.tm.x + tmw / 2, P.tm.y - tml / 2], [P.tm.x + tmw / 2, P.tm.y + tml / 2], [P.tm.x - tmw / 2, P.tm.y + tml / 2]], 'fill="#f5b5b5" stroke="#8a1d1d" stroke-width="3"');
s += T(X(P.mx.x), Y(P.mx.y) + 6, 'MAX485', 16, { b: 1 }) + T(X(P.tm.x), Y(P.tm.y) + 6, 'TMC6300', 14, { b: 1 });
// legend
s += T(40, H - 80, 'Dark grey = plug. Green = Nano. Blue = MAX485 board. Red = TMC6300.', 18, { fill: '#333', a: 'start' });
s += T(40, H - 52, 'Numbers 1-8 = the 8 flat faces of the octagon, counted anticlockwise from the right-hand face.', 18, { fill: '#333', a: 'start' });
s += T(40, H - 24, 'Question: which face do you mean when you say "one to the left" of the bottom one?', 20, { fill: '#a00', b: 1, a: 'start' });
s += '</svg>';
const svg = path.join(root, 'docs/images/layout-now.svg');
fs.writeFileSync(svg, s);
const r = spawnSync('rsvg-convert', ['-o', path.join(root, 'docs/images/layout-now.png'), svg], { encoding: 'utf8' });
console.log(r.status === 0 ? 'wrote docs/images/layout-now.png' : r.stderr);
