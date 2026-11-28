// Picture: where the motor, display and encoder wires come out under the front plate, and how far it is to their headers on board 2.
// Numbers from params.scad / column.scad / front_plate.scad and the two-board layout (base frame, mm). Header positions from the user's photo (+-3 mm).
// usage: nix shell nixpkgs#librsvg -c node scripts/wires-svg.mjs     -> docs/images/wires.png
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const F = 150, WALL = 2.5, dx = -7.5, dy = 0;
const A = (x, y) => [x + dx, y + dy];
// heights (params.scad z stack)
const z = { plateUnder: 37.5, grooveExit: 35.5, sensorPads: 33.5, board2Top: 13.3, plugTop: 13.3 + 8.5 + 4 };
const hdr = { display: [A(-2, 27), A(1, 63)], encoder: [A(9.5, 49), A(12.5, 65)], motor: [A(-17.5, 50), A(-14.5, 59)] };
const near = (r, p) => [Math.max(r[0][0], Math.min(p[0], r[1][0])), Math.max(r[0][1], Math.min(p[1], r[1][1]))];
const pol = (r, deg) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
const len = (p, zp, h) => { const q = near(h, p); return { q, d: Math.hypot(q[0] - p[0], q[1] - p[1]) + Math.abs(zp - z.plugTop) }; };
// inside the knob: display back (z 66.9) down the tube to the groove (z 35.5) and out through the foot: 31 + 14.5
const insideDisplay = 66.9 - 35.5 + 14.5;
const cfg = {
  now:   { lead: 270, groove: 270 },
  turn:  { lead: 150, groove: 270 },
};
const res = {};
for (const [k, c] of Object.entries(cfg)) {
  const leadP = pol(20.5, c.lead), grooveP = pol(14.5, c.groove), padsP = pol(9.7, c.groove + 180);
  const m = len(leadP, z.plateUnder, hdr.motor), d = len(grooveP, z.grooveExit, hdr.display), e = len(padsP, z.sensorPads, hdr.encoder);
  res[k] = { leadP, grooveP, padsP, m, d, e, motorTotal: m.d + 14, displayTotal: d.d + insideDisplay, encTotal: e.d };
}
const up5 = v => Math.ceil((v + 15) / 5) * 5;          // + 15 mm for slack and soldering, rounded up to 5
for (const k of Object.keys(res)) console.log(k, 'motor', res[k].motorTotal.toFixed(0), '-> cut', up5(res[k].motorTotal), ' display', res[k].displayTotal.toFixed(0), '-> cut', up5(res[k].displayTotal), ' encoder', res[k].encTotal.toFixed(0), '-> cut', up5(res[k].encTotal));

const S = 4.1, W = 1600, H = 920, FF = 'font-family="DejaVu Sans, Arial, sans-serif"';
const T = (x, y, s, sz = 20, o = {}) => `<text x="${x}" y="${y}" ${FF} font-size="${sz}" fill="${o.fill || '#111'}" font-weight="${o.b ? 700 : 400}" text-anchor="${o.a || 'middle'}">${s}</text>`;
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
s += T(W / 2, 42, 'Where the motor, display and encoder wires come out, and how far to board 2 (looking down into the base)', 26, { b: 1 });
const draw = (CX, CY, k, title) => {
  const X = x => (CX + x * S).toFixed(1), Y = y => (CY - y * S).toFixed(1);
  const r = res[k];
  const oct = [...Array(8)].map((_, i) => { const a = (22.5 + 45 * i) * Math.PI / 180, rr = (F / 2) / Math.cos(Math.PI / 8); return X(rr * Math.cos(a)) + ',' + Y(rr * Math.sin(a)); }).join(' ');
  let p = `<polygon points="${oct}" fill="#f3f4f6" stroke="#555" stroke-width="3"/>`;
  p += `<rect x="${X(-25 + dx)}" y="${Y(67.5)}" width="${50 * S}" height="${70 * S}" fill="#f6d7a7" stroke="#b45309" stroke-width="2"/>`;
  p += `<rect x="${X(-25 + dx)}" y="${Y(2.5)}" width="${50 * S}" height="${70 * S}" fill="#f2c78a" stroke="#b45309" stroke-width="2"/>`;
  p += T(X(dx), Y(-35), 'Nano board', 15, { fill: '#92400e' }) + T(X(dx + 12), Y(18), 'board 2', 15, { fill: '#92400e' });
  // motor (dashed) and column foot + sensor board (under the plate)
  p += `<circle cx="${X(0)}" cy="${Y(0)}" r="${16 * S}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="7 5"/>`;
  p += `<circle cx="${X(0)}" cy="${Y(0)}" r="${14.5 * S}" fill="#cbd5e1" fill-opacity="0.6" stroke="#475569" stroke-width="2"/>`;
  p += `<rect x="${X(-11)}" y="${Y(11)}" width="${22 * S}" height="${22 * S}" fill="#86efac" fill-opacity="0.6" stroke="#166534" stroke-width="2"/>`;
  // headers
  const hb = (h, c, name) => `<rect x="${X(h[0][0])}" y="${Y(h[1][1])}" width="${(h[1][0] - h[0][0]) * S}" height="${(h[1][1] - h[0][1]) * S}" fill="${c}" stroke="#111" stroke-width="1.5"/>`;
  p += hb(hdr.display, '#2563eb') + hb(hdr.encoder, '#16a34a') + hb(hdr.motor, '#dc2626');
  // wires
  const wire = (a, b, c) => `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>` + `<circle cx="${X(a[0])}" cy="${Y(a[1])}" r="8" fill="${c}"/>`;
  p += wire(r.leadP, r.m.q, '#dc2626') + wire(r.grooveP, r.d.q, '#2563eb') + wire(r.padsP, r.e.q, '#16a34a');
  p += T(CX, 92, title, 22, { b: 1 });
  p += T(CX, CY + 345, `MOTOR (red): ${Math.round(r.motorTotal)} mm  ->  cut ${up5(r.motorTotal)} mm`, 18, { fill: '#dc2626', b: 1 });
  p += T(CX, CY + 372, `DISPLAY (blue): ${Math.round(r.displayTotal)} mm  ->  cut ${up5(r.displayTotal)} mm`, 18, { fill: '#2563eb', b: 1 });
  p += T(CX, CY + 399, `ENCODER (green): ${Math.round(r.encTotal)} mm  ->  cut ${up5(r.encTotal)} mm`, 18, { fill: '#16a34a', b: 1 });
  return p;
};
s += draw(400, 430, 'now', 'NOW: motor lead points down (270)');
s += draw(1200, 430, 'turn', 'OPTION: motor lead turned to 150 (toward its header)');
s += T(W / 2, H - 42, 'Dots = where the wires leave: red = motor lead slot in the plate, blue = groove in the column foot, green = encoder pads.', 17, { fill: '#333' });
s += T(W / 2, H - 16, 'Length = straight run + height difference + 15 mm for slack and soldering. Display includes 46 mm inside the tube.', 17, { fill: '#333' });
s += '</svg>';
fs.writeFileSync(path.join(root, 'docs/images/wires.svg'), s);
const rr = spawnSync('rsvg-convert', ['-o', path.join(root, 'docs/images/wires.png'), path.join(root, 'docs/images/wires.svg')], { encoding: 'utf8' });
console.log(rr.status === 0 ? 'wrote docs/images/wires.png' : rr.stderr);
