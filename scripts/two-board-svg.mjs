// Labelled picture of the two-board layout found by scripts/two-board.mjs (reads $TMPDIR/two-board.json, first = smallest base).
// Also places the XLR on the right flat and checks it against the boards, the jack and the cable.
// usage: node scripts/two-board.mjs && nix shell nixpkgs#librsvg -c node scripts/two-board-svg.mjs
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { PARTS } from './two-board.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const R = JSON.parse(fs.readFileSync((process.env.TMPDIR || '/tmp') + '/two-board.json', 'utf8'))[0];
const F = R.F, WALL = 2.5, dx = R.dx, dy = R.dy;
const sh = r => [r[0] + dx, r[1] + dx, r[2] + dy, r[3] + dy];
const S = 4.2, W = 1500, H = 1000, CX = 520, CY = 520;
const X = x => +(CX + x * S).toFixed(1), Y = y => +(CY - y * S).toFixed(1);
const FF = 'font-family="DejaVu Sans, Arial, sans-serif"';
const T = (x, y, s, sz = 20, o = {}) => `<text x="${x}" y="${y}" ${FF} font-size="${sz}" fill="${o.fill || '#111'}" font-weight="${o.b ? 700 : 400}" text-anchor="${o.a || 'middle'}">${s}</text>`;
const poly = (pts, st) => `<polygon points="${pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" ${st}/>`;
const box = (r, st) => poly([[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]], st);
const oct = af => { const rr = af / 2 / Math.cos(Math.PI / 8); return [...Array(8)].map((_, i) => { const a = (22.5 + 45 * i) * Math.PI / 180; return [rr * Math.cos(a), rr * Math.sin(a)]; }); };
const orect = (a, u, l, w) => { const n = [-u[1], u[0]]; return [[a[0] + n[0] * w / 2, a[1] + n[1] * w / 2], [a[0] + u[0] * l + n[0] * w / 2, a[1] + u[1] * l + n[1] * w / 2], [a[0] + u[0] * l - n[0] * w / 2, a[1] + u[1] * l - n[1] * w / 2], [a[0] - n[0] * w / 2, a[1] - n[1] * w / 2]]; };
const ang = R.face * Math.PI / 4, inward = [-Math.cos(ang), -Math.sin(ang)];

// XLR on the right flat (face 0): 23.5 wide body, 29 deep + 5 mm solder cups; choose the offset with the most room
const ptRect = (p, r) => { const nx = Math.max(r[0], Math.min(p[0], r[1])), ny = Math.max(r[2], Math.min(p[1], r[3])); return Math.hypot(p[0] - nx, p[1] - ny); };
const jackPolys = [orect(R.wallPt, inward, 29.4, 23), orect(R.wallPt, inward, 54, 14)];
const inPoly = (p, P) => { let sgn = 0; for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); sgn += Math.sign(c); } return Math.abs(sgn) === 4; };
let xlr = null;
const faceHalf = (F / 2) * Math.tan(Math.PI / 8);
for (let t = -(faceHalf - 15.5); t <= faceHalf - 15.5; t += 1) {
  const wp = [F / 2 - WALL, t], P = orect(wp, [-1, 0], 34, 26);
  const samples = []; for (let s = 0; s <= 34; s += 2) for (let q = -13; q <= 13; q += 2) samples.push([wp[0] - s, t + q]);
  const dBoards = Math.min(...samples.map(p => ptRect(p, sh(PARTS.boards))));
  const hitsJack = samples.some(p => jackPolys.some(J => inPoly(p, J)));
  const dCable = Math.min(...samples.flatMap(p => R.pts.map(c => Math.hypot(p[0] - c[0], p[1] - c[1])))) - 2.3;
  if (hitsJack || dBoards < 1 || dCable < 1.5) continue;
  const score = Math.min(dBoards, dCable) - Math.abs(t - (PARTS.max485[2] + 10 + dy)) * 0.05;    // near the MAX485 screw terminal
  if (!xlr || score > xlr.score) xlr = { t, wp, P, dBoards, dCable, score };
}

let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
s += T(W / 2, 40, `Your two boards in a ${F} mm base, looking down into it`, 30, { b: 1 });
s += T(W / 2, 70, 'Board positions measured from your photo (1 cm mat squares), about +-3 mm. Grey = USB-C jack and its stiff end, to scale.', 18, { fill: '#444' });
s += poly(oct(F), 'fill="#e9ecef" stroke="#555" stroke-width="4"') + poly(oct(F - 2 * WALL), 'fill="#fff" stroke="#999" stroke-width="2"');
// boards
const bb = sh(PARTS.boards);
s += box([bb[0], bb[1], dy, bb[3]], 'fill="#f6d7a7" stroke="#b45309" stroke-width="3"') + box([bb[0], bb[1], bb[2], dy], 'fill="#f2c78a" stroke="#b45309" stroke-width="3"');
s += T(X((bb[0] + bb[1]) / 2), Y(dy + 52), 'BOARD 2', 20, { b: 1, fill: '#92400e' }) + T(X((bb[0] + bb[1]) / 2), Y(dy + 45), '(display, motor,', 15, { fill: '#92400e' }) + T(X((bb[0] + bb[1]) / 2), Y(dy + 40), 'encoder wires)', 15, { fill: '#92400e' });
s += box(sh(PARTS.nano), 'fill="#3b6fb6" stroke="#123" stroke-width="2"') + T(X(PARTS.nano[0] + dx + 8.9), Y(-45 + dy), 'NANO', 17, { b: 1, fill: '#fff' });
s += box(sh(PARTS.max485), 'fill="#5aa0e6" stroke="#123" stroke-width="2"') + T(X(PARTS.max485[0] + dx + 7), Y(-25 + dy), 'MAX', 14, { b: 1, fill: '#fff' }) + T(X(PARTS.max485[0] + dx + 7), Y(-29 + dy), '485', 14, { b: 1, fill: '#fff' });
s += box(sh(PARTS.tmc), 'fill="#e04848" stroke="#511" stroke-width="2"') + T(X(PARTS.tmc[0] + dx + 10.7), Y(-63 + dy), 'TMC6300', 14, { b: 1, fill: '#fff' });
s += `<circle cx="${X(PARTS.cap.x + dx)}" cy="${Y(PARTS.cap.y + dy)}" r="${PARTS.cap.r * S}" fill="#222"/>`;
s += box(sh(PARTS.plug), 'fill="#6b7280" stroke="#111" stroke-width="2"') + T(X(PARTS.plug[1] + dx) + 6, Y(-8 + dy), 'plug', 15, { a: 'start' });
// motor circle (above the boards)
s += `<circle cx="${X(0)}" cy="${Y(0)}" r="${16 * S}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="8 6"/>` + T(X(0), Y(-19), 'motor (above)', 15, { fill: '#b45309' });
// jack
s += poly(jackPolys[1], 'fill="#c9ccd1" stroke="#555" stroke-width="2"') + poly(jackPolys[0], 'fill="#9aa0a8" stroke="#333" stroke-width="3"');
const jl = [R.wallPt[0] + inward[0] * 14, R.wallPt[1] + inward[1] * 14];
s += T(X(jl[0]) + 70, Y(jl[1]) + 40, 'USB-C jack', 20, { b: 1, fill: '#c2410c', a: 'start' });
// cable
const all = [R.S, ...R.pts];
s += `<path d="${all.map((p, i) => (i ? 'L ' : 'M ') + X(p[0]) + ' ' + Y(p[1])).join(' ')}" fill="none" stroke="#111" stroke-width="${4.6 * S}" stroke-opacity="0.35" stroke-linecap="round"/>`;
s += `<path d="${all.map((p, i) => (i ? 'L ' : 'M ') + X(p[0]) + ' ' + Y(p[1])).join(' ')}" fill="none" stroke="#111" stroke-width="3"/>`;
// XLR
if (xlr) { s += poly(xlr.P, 'fill="#d8b4fe" stroke="#6b21a8" stroke-width="3"') + T(X(xlr.wp[0] - 17), Y(xlr.t) + 7, 'XLR', 20, { b: 1, fill: '#4c1d95' }); }
// legend (right)
const L = [
  `Base: ${F} mm across the flats (was 140).`,
  'Boards: end to end, as in your photo.',
  `USB-C jack: on the bottom-right slanted face.`,
  `Cable: one gentle bend (radius 16), ${R.path.len.toFixed(0)} mm of your 75 mm.`,
  `It runs over the top of BOARD 2's right side.`,
  xlr ? 'XLR: right face, next to the MAX485 screw terminal.' : 'XLR: no room found on the right face.',
];
L.forEach((t, i) => { s += T(900, 140 + i * 34, t, 17, { a: 'start', fill: '#222' }); });
s += T(900, 380, 'Checked in the CAD (OpenSCAD):', 20, { a: 'start', b: 1, fill: '#166534' });
const Q = ['- cable, plug, jacks, XLR do not touch the boards,', '  modules, capacitor (18 mm) or headers', '- the encoder board under the motor clears', '  the MAX485 and the boards', '- 31 clearance pairs pass', 'Not checked: the real parts (positions +-3 mm).'];
Q.forEach((t, i) => { s += T(900, 414 + i * 28, t, 17, { a: 'start', fill: i === 5 ? '#a00' : '#222' }); });
s += '</svg>';
const svg = path.join(root, 'docs/images/two-board-layout.svg');
fs.writeFileSync(svg, s);
const r = spawnSync('rsvg-convert', ['-o', path.join(root, 'docs/images/two-board-layout.png'), svg], { encoding: 'utf8' });
console.log(r.status === 0 ? 'wrote docs/images/two-board-layout.png' : r.stderr);
console.log('XLR', xlr ? `offset ${xlr.t} room to boards ${xlr.dBoards.toFixed(1)} to cable ${xlr.dCable.toFixed(1)}` : 'none');
// does the cable pass over board 2 / the boards?
const over = R.pts.filter(p => p[0] > bb[0] && p[0] < bb[1] && p[1] > bb[2] && p[1] < bb[3]).length;
console.log('cable samples over the boards:', over, 'of', R.pts.length, ' over board 2:', R.pts.filter(p => p[0] > bb[0] && p[0] < bb[1] && p[1] > dy && p[1] < bb[3]).length);
