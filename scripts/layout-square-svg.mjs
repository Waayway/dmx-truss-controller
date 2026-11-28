// Draft picture: Nano square to face 5 (left flat), port toward the centre; MAX485 + TMC6300 on the same board; second board for external connectors.
// This is a DRAFT for discussion. Not yet checked against the jack, the plug path or the motor. usage: nix shell nixpkgs#librsvg -c node scripts/layout-square-svg.mjs
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const F = 140, WALL = 2.5, EDGE = 2.5, NANO_L = 43.18, NANO_W = 17.78 + 2.2, MX_L = 43.9, MX_W = 14.1, TM_L = 20.32, TM_W = 15.24, BOARD = 70, BOARD_W = 50;
const h = F / 2 - WALL - EDGE;
const S = 3.4, W = 1100, H = 1000, CX = 550, CY = 500;
const X = x => (CX + x * S).toFixed(1), Y = y => (CY - y * S).toFixed(1);
const FF = 'font-family="DejaVu Sans, Arial, sans-serif"';
const T = (x, y, s, sz = 20, o = {}) => `<text x="${x}" y="${y}" ${FF} font-size="${sz}" fill="${o.fill || '#111'}" font-weight="${o.b ? 700 : 400}" text-anchor="${o.a || 'middle'}">${s}</text>`;
const poly = (pts, st) => `<polygon points="${pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" ${st}/>`;
const rect = (x0, x1, y0, y1, st) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], st);
const oct = af => { const r = af / 2 / Math.cos(Math.PI / 8); return [...Array(8)].map((_, i) => { const a = (22.5 + 45 * i) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; }); };
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
s += T(W / 2, 40, 'DRAFT: Nano square to the left face, MAX485 + TMC6300 on the same board', 26, { b: 1 });
s += T(W / 2, 68, 'Looking down into the base. Not yet checked against the plug path, the jack or the motor.', 17, { fill: '#444' });
s += poly(oct(F), 'fill="#e9ecef" stroke="#555" stroke-width="4"') + poly(oct(F - 2 * WALL), 'fill="#fff" stroke="#999" stroke-width="2"');
// USB-C jack on the left face (face 5), centred on the face
s += `<circle cx="${X(-F / 2 + 2)}" cy="${Y(0)}" r="${12.15 * S}" fill="#fff" stroke="#c2410c" stroke-width="4"/>`;
s += T(X(-F / 2 - 14), Y(0) + 4, 'USB-C jack', 18, { b: 1, fill: '#c2410c', a: 'end' });
// Nano: square to the face, port toward the centre (+x)
const nx0 = -h, nx1 = -h + NANO_L;
s += rect(X(nx0), X(nx1), Y(NANO_W / 2), Y(-NANO_W / 2), 'fill="#9fd8b0" stroke="#1d5c36" stroke-width="3"').replace(/<\/?rect[^>]*\/>/g, m => m); // placeholder replaced below
// (rect() above uses poly-style args; draw the Nano properly)
s = s.replace(/<polygon[^>]*fill="#9fd8b0"[^>]*\/>/g, '');
s += poly([[nx0, -NANO_W / 2], [nx1, -NANO_W / 2], [nx1, NANO_W / 2], [nx0, NANO_W / 2]], 'fill="#9fd8b0" stroke="#1d5c36" stroke-width="3"');
s += T(X((nx0 + nx1) / 2), Y(0) + 6, 'NANO', 18, { b: 1 });
// plug: from the jack, bends into the Nano port (drawn as a dark grey stub)
s += poly([[-F / 2 + 2, -4], [nx0, -4], [nx0, 4], [-F / 2 + 2, 4]], 'fill="#6b7280" stroke="#333" stroke-width="1"');
s += T(X(-F / 2 + 14), Y(-7), 'plug', 16, { fill: '#333' });
// Main perfboard (5 x 7 cm) under the Nano and the MAX485 + TMC6300 modules, placed to the right of the Nano
const bx0 = nx1 + 6, bx1 = bx0 + BOARD;
s += poly([[bx0, -BOARD_W / 2], [bx1, -BOARD_W / 2], [bx1, BOARD_W / 2], [bx0, BOARD_W / 2]], 'fill="#fde7c1" stroke="#b45309" stroke-width="2" stroke-dasharray="6 4"');
s += T(X((bx0 + bx1) / 2), Y(-BOARD_W / 2 - 4), 'main perfboard 7 x 5 cm (dashed)', 16, { fill: '#92400e' });
// MAX485 module: long side along y, placed on the board top half
s += poly([[bx0 + 4, 4], [bx0 + 4 + MX_W, 4], [bx0 + 4 + MX_W, 4 + MX_L], [bx0 + 4, 4 + MX_L]], 'fill="#b8d4f0" stroke="#1d4f8a" stroke-width="3"');
s += T(X(bx0 + 4 + MX_W / 2), Y(4 + MX_L / 2), 'MAX485', 14, { b: 1 });
// TMC6300 module
s += poly([[bx0 + 26, -BOARD_W / 2 + 4], [bx0 + 26 + TM_L, -BOARD_W / 2 + 4], [bx0 + 26 + TM_L, -BOARD_W / 2 + 4 + TM_W], [bx0 + 26, -BOARD_W / 2 + 4 + TM_W]], 'fill="#f5b5b5" stroke="#8a1d1d" stroke-width="3"');
s += T(X(bx0 + 26 + TM_L / 2), Y(-BOARD_W / 2 + 4 + TM_W / 2), 'TMC6300', 13, { b: 1 });
// second perfboard (dashed, bolted to the first): for display, motor and encoder connectors
s += poly([[nx1 + 6, -BOARD_W / 2 - 10], [nx1 + 6 + 30, -BOARD_W / 2 - 10], [nx1 + 6 + 30, -BOARD_W / 2 - 35], [nx1 + 6, -BOARD_W / 2 - 35]], 'fill="none" stroke="#7c3aed" stroke-width="3" stroke-dasharray="8 5"');
s += T(X(nx1 + 6 + 15), Y(-BOARD_W / 2 - 40), 'board 2 (external connectors)', 13, { fill: '#5b21b6' });
// centre (the motor and tube go here)
s += `<circle cx="${X(0)}" cy="${Y(0)}" r="${16 * S}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6 6"/>`;
s += T(X(0), Y(0) - 16 * 0 - 0 - 58, 'motor', 16, { fill: '#b45309', b: 1 });
s += T(40, H - 74, 'Green = Nano, square to face 5 (left flat). Blue, red = MAX485, TMC6300 on the main board.', 17, { fill: '#333', a: 'start' });
s += T(40, H - 46, 'Open: the main board overlaps the motor circle (orange). Board 2 is violet dashed.', 17, { fill: '#a00', a: 'start' });
s += '</svg>';
const svg = path.join(root, 'docs/images/layout-square.svg');
fs.writeFileSync(svg, s);
const r = spawnSync('rsvg-convert', ['-o', path.join(root, 'docs/images/layout-square.png'), svg], { encoding: 'utf8' });
console.log(r.status === 0 ? 'wrote docs/images/layout-square.png' : r.stderr);
