// Picture: the 25 mm motor lead cannot reach the motor header on board 2. Shows the shortest path from each lead exit to the header, and the options.
// usage: nix shell nixpkgs#librsvg -c node scripts/motor-reach-svg.mjs      -> docs/images/motor-reach.png
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dx = -7.5, dy = 0, F = 150, S = 4.6, W = 1600, H = 1000, CX = 470, CY = 520;
const A = (x, y) => [x + dx, y + dy];
const hdr = [A(-17.5, 50), A(-14.5, 59)];
const X = x => (CX + x * S).toFixed(1), Y = y => (CY - y * S).toFixed(1);
const FF = 'font-family="DejaVu Sans, Arial, sans-serif"';
const T = (x, y, s, sz = 20, o = {}) => `<text x="${x}" y="${y}" ${FF} font-size="${sz}" fill="${o.fill || '#111'}" font-weight="${o.b ? 700 : 400}" text-anchor="${o.a || 'middle'}">${s}</text>`;
const pol = (r, d) => [r * Math.cos(d * Math.PI / 180), r * Math.sin(d * Math.PI / 180)];
const near = (r, p) => [Math.max(r[0][0], Math.min(p[0], r[1][0])), Math.max(r[0][1], Math.min(p[1], r[1][1]))];
const DROP = 37.5 - 13.3;   // plate underside to board 2 top, mm
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
s += T(W / 2, 40, 'The 25 mm motor lead cannot reach its header on board 2', 30, { b: 1 });
s += T(W / 2, 80, 'From the plate, the shortest path to the motor header is at least 42 mm (with the lead at 120 degrees). Your lead is 25 mm.', 18, { fill: '#444' });
const oct = [...Array(8)].map((_, i) => { const a = (22.5 + 45 * i) * Math.PI / 180, rr = (F / 2) / Math.cos(Math.PI / 8); return X(rr * Math.cos(a)) + ',' + Y(rr * Math.sin(a)); }).join(' ');
s += `<polygon points="${oct}" fill="#f3f4f6" stroke="#555" stroke-width="3"/>`;
s += `<rect x="${X(-25 + dx)}" y="${Y(67.5)}" width="${50 * S}" height="${70 * S}" fill="#f6d7a7" stroke="#b45309" stroke-width="2"/>`;
s += `<rect x="${X(-25 + dx)}" y="${Y(2.5)}" width="${50 * S}" height="${70 * S}" fill="#f2c78a" stroke="#b45309" stroke-width="2"/>`;
s += T(X(dx), Y(-45), 'Nano board (lower)', 15, { fill: '#92400e' }) + T(X(dx + 13), Y(16), 'board 2', 15, { fill: '#92400e' });
s += `<circle cx="${X(0)}" cy="${Y(0)}" r="${16 * S}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="7 5"/>`;
s += `<circle cx="${X(0)}" cy="${Y(0)}" r="${14.5 * S}" fill="#e5e7eb" stroke="#475569" stroke-width="2"/>`;
s += `<rect x="${X(hdr[0][0])}" y="${Y(hdr[1][1])}" width="${(hdr[1][0] - hdr[0][0]) * S}" height="${(hdr[1][1] - hdr[0][1]) * S}" fill="#dc2626" stroke="#111" stroke-width="1.5"/>`;
s += T(X(hdr[0][0] - 2), Y(hdr[1][1]) - 8, 'MOTOR header', 16, { b: 1, fill: '#dc2626', a: 'end' });
// the lead exit (red dot) at 120 degrees: shortest path to the header
const e = pol(20.5, 120), q = near(hdr, e);
s += `<line x1="${X(e[0])}" y1="${Y(e[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke="#dc2626" stroke-width="5" stroke-dasharray="12 8"/>`;
s += `<circle cx="${X(e[0])}" cy="${Y(e[1])}" r="9" fill="#dc2626"/>` + T(X(e[0]) - 14, Y(e[1]) - 14, 'lead exit (120 deg)', 16, { b: 1, fill: '#dc2626', a: 'end' });
s += T(X((e[0] + q[0]) / 2) - 30, Y((e[1] + q[1]) / 2) + 22, '≈ 42 mm plan, + 24 mm down', 16, { fill: '#7f1d1d', a: 'end' });
// legend and options
const lines = [
  'Options (the lead is 25 mm):',
  'A. Extend the motor lead to 70 mm (solder a longer 3-wire lead to the motor pads).',
  '    Recommended. The motor lead and the header stay where they are.',
  'B. Move the motor header on board 2 next to the lead exit.',
  '    Board 2 is screwed to the Nano board; the header would move next to the',
  '    motor, where the display wires run.',
  'C. Add a connector on the lead and a 40 mm extension.',
];
lines.forEach((t, i) => { s += T(880, 170 + i * 34, t, 16, { a: 'start', b: i === 0, fill: i === 0 ? '#111' : '#222' }); });
s += T(880, 480, 'Question for you:', 22, { a: 'start', b: 1, fill: '#a00' });
s += T(880, 512, 'Can you solder a new 70 mm 3-wire lead to the motor (A)?', 17, { a: 'start', fill: '#a00' });
s += T(880, 540, 'Or do you want the header moved (B)?', 17, { a: 'start', fill: '#a00' });
s += T(W / 2, H - 22, 'Plan view, looking down into the base. Lead exit = where the 3-wire lead leaves the motor (between two screw holes). Path length = plan distance + 24 mm drop.', 15, { fill: '#333' });
s += '</svg>';
const svg = path.join(root, 'docs/images/motor-reach.svg');
fs.writeFileSync(svg, s);
const r = spawnSync('rsvg-convert', ['-o', path.join(root, 'docs/images/motor-reach.png'), svg], { encoding: 'utf8' });
console.log(r.status === 0 ? 'wrote docs/images/motor-reach.png' : r.stderr);
