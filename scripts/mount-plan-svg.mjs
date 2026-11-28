// Cross-section of the knob (cut through the axis), PROPOSAL for holding the display with three legs instead of a column in the motor bore.
// Numbers from cad/params.scad, rotor_hub.scad, pedestal.scad, front_plate.scad (z stack: plate top 40, rotor top 52.8, hub 52..54.4, pedestal 40..58, ring 58.8..72, carrier 65.125..69.125).
// The cut plane runs through a hub arm (right, angle 0) and a leg (left, angle 180).
// usage: nix shell nixpkgs#librsvg -c node scripts/mount-plan-svg.mjs      -> docs/images/mount-plan.svg + .png
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const S = 15, W = 1500, H = 1040, CX = 700, ZB = 905;
const X = r => CX + r * S, Y = z => ZB - (z - 32) * S;
const F = 'font-family="DejaVu Sans, Arial, sans-serif"';
const R = (r0, r1, z0, z1, fill, st = '') => `<rect x="${X(Math.min(r0, r1))}" y="${Y(z1)}" width="${Math.abs(r1 - r0) * S}" height="${(z1 - z0) * S}" fill="${fill}" stroke="#333" stroke-width="2" ${st}/>`;
const T = (x, y, s, sz = 22, o = {}) => `<text x="${x}" y="${y}" ${F} font-size="${sz}" fill="${o.fill || '#111'}" font-weight="${o.b ? 700 : 400}" text-anchor="${o.a || 'start'}">${s}</text>`;
const L = (x0, y0, x1, y1, c = '#111') => `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${c}" stroke-width="2"/>`;
const FIX = '#9fb8d6', TURN = '#f2b66d', NEW = '#6fa8dc';
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
s += T(40, 46, 'Plan: the display hangs on three legs. No column in the motor.', 34, { b: 1 });
s += T(40, 76, 'Side view, cut through the middle. BLUE = never turns. ORANGE = turns with the knob.', 21, { fill: '#444' });
s += T(40, 102, 'Red = the display wires. Only bare wires go through the motor; the plug stays on the display.', 21, { fill: '#444' });
// front plate (blue) with the motor opening
s += R(-31, -6.25, 37.5, 40, FIX) + R(6.25, 31, 37.5, 40, FIX);
// pedestal (blue): wall r27..29 z40..58, lid r25..29 z55.5..58
for (const sg of [-1, 1]) { s += R(sg * 27, sg * 29, 40, 58, FIX); s += R(sg * 25, sg * 29, 55.5, 58, FIX); }
// motor (orange: rotor turns), r 2.95..16, z 40..52.8; magnet boss r2.95..5.75 below the plate face z37.8..40
for (const sg of [-1, 1]) { s += R(sg * 2.95, sg * 16, 40, 52.8, TURN); s += R(sg * 2.95, sg * 5.75, 37.8, 40, TURN); }
// hub (orange): disc r3.8..17.8 z52..54.4; arm on the right out to r24.3, wall r21.3..24.3 up to z63.2
s += R(-17.8, -3.8, 52, 54.4, TURN) + R(3.8, 24.3, 52, 54.4, TURN) + R(21.3, 24.3, 54.4, 63.2, TURN);
// ring (orange) r21.5..29, z58.8..72; pocket for the hub wall on the right
s += R(-29, -21.5, 58.8, 72, TURN, 'opacity="0.85"') + R(21.5, 29, 58.8, 72, TURN, 'opacity="0.85"');
// NEW: leg (left, through angle 180): foot on the plate r18.3..25, leg r18.3..20.65 from z40 up to the carrier
s += R(-25, -18.3, 40, 42.5, NEW) + R(-20.65, -18.3, 42.5, 65.125, NEW);
s += `<circle cx="${X(-22)}" cy="${Y(38.75)}" r="${0.9 * S}" fill="#fff" stroke="#333" stroke-width="2"/>`;
// carrier (blue) z65.125..69.125, r20.65, pocket from z66.925; centre hole r3 for the wires
s += R(-20.65, -3, 65.125, 66.925, NEW) + R(3, 20.65, 65.125, 66.925, NEW) + R(-20.65, -19.25, 66.925, 69.125, NEW) + R(19.25, 20.65, 66.925, 69.125, NEW);
s += R(-19.25, 19.25, 66.925, 70.5, '#cfd8e3', 'opacity="0.9"');
// sensor foot + MT6701 board under the plate: foot r14.5 z34.35..37.5 (hole r3), board z32.75..34.35
s += R(-14.5, -3, 34.35, 37.5, FIX) + R(3, 14.5, 34.35, 37.5, FIX) + R(-11, 11, 32.75, 34.35, '#7fbf8f');
// wires: carrier centre, down the hub hole and the bore, into the foot groove, out toward the Nano side
s += `<path d="M ${X(0)} ${Y(68)} L ${X(0)} ${Y(36)} L ${X(-13)} ${Y(36)}" fill="none" stroke="#e2261f" stroke-width="7" stroke-linecap="round"/>`;
const lab = (x, y, tx, ty, t1, t2, left) => L(x, y, tx, ty) + T(tx + (left ? -8 : 8), ty + 5, t1, 21, { b: 1, a: left ? 'end' : 'start' }) + (t2 ? T(tx + (left ? -8 : 8), ty + 28, t2, 18, { fill: '#444', a: left ? 'end' : 'start' }) : '');
s += lab(X(8), Y(70.5), X(25), Y(78), 'display', 'glued in the carrier', false);
s += lab(X(-20), Y(69), X(-31), Y(76), 'CARRIER + 3 LEGS', 'ONE printed part, fixed', true);
s += lab(X(-19.5), Y(55), X(-32), Y(55), 'leg (3x)', 'angles 60, 180, 300', true);
s += lab(X(-22), Y(41), X(-32), Y(47), 'foot, M2 screw', 'from under the plate', true);
s += lab(X(-26), Y(66), X(-31), Y(63), 'ring', 'turns, 58 mm', true);
s += lab(X(23), Y(60), X(32), Y(62), 'hub arm', 'turns (glued to the rotor)', false);
s += lab(X(28), Y(50), X(32), Y(50), 'pedestal', 'fixed', false);
s += lab(X(10), Y(47), X(32), Y(44), 'motor', 'the outside turns', false);
s += lab(X(0), Y(58), X(32), Y(57), 'display wires', 'bare, through the motor bore', false);
s += lab(X(-8), Y(36), X(-32), Y(34), 'sensor foot', 'with the MT6701, fixed', true);
s += lab(X(30), Y(38.7), X(32), Y(38), 'front plate', '', false);
const notes = ['Legs sit 0.5 mm outside the hub disc (r 17.8 vs 18.3) and 0.85 mm inside the ring (r 20.65 vs 21.5).',
  'They stand between the hub arms (0, 120, 240 degrees), the pedestal screw tabs (90, 210, 330) and the motor lead slot (270).',
  'Not modelled in OpenSCAD yet: these clearances are hand-checked from the parameter files.'];
notes.forEach((t, k) => { s += T(40, H - 78 + k * 26, t, 19, { fill: '#333' }); });
s += '</svg>';
const svg = path.join(root, 'docs/images/mount-plan.svg');
fs.writeFileSync(svg, s);
const r = spawnSync('rsvg-convert', ['-o', path.join(root, 'docs/images/mount-plan.png'), svg], { encoding: 'utf8' });
console.log(r.status === 0 ? 'wrote docs/images/mount-plan.png' : r.stderr);
