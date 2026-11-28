// Two-board layout (user photo 2026-11-28): two 5x7 cm perfboards end to end = 50 x 140 mm. Lower board: Nano (port pointing at board 2),
// MAX485, capacitor, TMC6300. Board 2: connectors for display, motor, encoder (contents unknown: the cable may lie over it).
// Finds the smallest octagon and a USB-C jack position (any face) where:
//   - the jack body (23 x 29.4) and its strain relief (14 x 54 total) do NOT overlap the board assembly (so their height does not matter),
//   - the 75 mm flexible cable runs from the relief end to the plug with bends of radius >= 12 (arc - straight - arc),
//   - the cable stays clear of the tall parts (MAX485, capacitor, TMC6300) and the wall.
// Board positions are from the photo, scaled on the 1 cm cutting-mat grid: about +-3 mm.
// usage: node scripts/two-board.mjs [maxF=165]   -> prints the best layout per base size, writes $TMPDIR/two-board.json
import fs from 'fs';
const WALL = 2.5, CAB_R = 2.3, CLR = 1.5, FLEX_MAX = 75, FLEX_MIN = 62, RMIN = 12;
const JACK_W = 23, JACK_L = 29.4, REL_W = 14, STIFF = 54, FLANGE_HALF = 15.5;
// assembly frame: centre of the two boards, long axis along y, board 2 at +y, Nano board at -y
export const PARTS = {
  boards: [-25, 25, -67.5, 67.5],   // 135 mm end to end (user, 2026-11-28; slightly slanted, 134-135)
  nano: [-23.6, -5.8, -65.2, -22], plug: [-21.2, -8.2, -22, 8],
  max485: [10.9, 25, -47, -3], tmc: [2.4, 23.8, -70, -54], cap: { x: 3.6, y: -46, r: 6, top: 18 },   // 18 mm tall incl. perfboard (user); a flat disc of r 6 in plan
  cableStart: [-14.7, 8],               // plug end: the cable leaves it heading +y
};
const tall = (dx, dy) => [PARTS.max485, PARTS.tmc].map(r => [r[0] + dx, r[1] + dx, r[2] + dy, r[3] + dy]);
const ptRect = (p, r) => { const nx = Math.max(r[0], Math.min(p[0], r[1])), ny = Math.max(r[2], Math.min(p[1], r[3])); return Math.hypot(p[0] - nx, p[1] - ny); };
const inOct = (F, p, extra) => { const h = F / 2 - WALL - extra; return Math.abs(p[0]) <= h && Math.abs(p[1]) <= h && Math.abs(p[0]) + Math.abs(p[1]) <= h * Math.SQRT2; };
// oriented rectangle (centre line from a along u, length l, width w) vs axis rectangle, by sampling
const orectHits = (a, u, l, w, r, gap) => { const n = [-u[1], u[0]]; for (let s = 0; s <= l; s += 1.5) for (let t = -w / 2; t <= w / 2; t += 1.5) { const p = [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t]; if (ptRect(p, r) < gap) return true; } return false; };
const orectInside = (F, a, u, l, w) => { const n = [-u[1], u[0]]; for (const s of [WALL + 0.5, l]) for (const t of [-w / 2, w / 2]) if (!inOct(F, [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t], -0.01)) return false; return true; };

// forward integrate arc(R1, th1) - straight(L) - arc(R2, th2) from pose (p, heading psi); return end pose and samples
function walk(p, psi, R1, th1, L, R2, th2, step = 2) {
  const pts = []; let x = p[0], y = p[1], a = psi;
  const arc = (R, th) => { const n = Math.max(1, Math.ceil(Math.abs(R * th) / step)); for (let i = 0; i < n; i++) { const d = th / n; const cx = x - Math.sin(a) * R * Math.sign(d), cy = y + Math.cos(a) * R * Math.sign(d); a += d; x = cx + Math.sin(a) * R * Math.sign(d); y = cy - Math.cos(a) * R * Math.sign(d); pts.push([x, y]); } };
  arc(R1, th1);
  const n = Math.max(1, Math.ceil(L / step)); for (let i = 0; i < n; i++) { x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; pts.push([x, y]); }
  arc(R2, th2);
  return { x, y, a, pts };
}
// all arc-straight-arc paths from S (heading sa) to G (heading ga) with length in [FLEX_MIN, FLEX_MAX]
function paths(S, sa, G, ga) {
  const out = [];
  for (const R1 of [12, 16, 22, 30]) for (const R2 of [12, 16, 22, 30]) for (const k of [-1, 0, 1]) {
    let prev = null;
    for (let d = -270; d <= 270; d += 1) {
      const th1 = d * Math.PI / 180; let th2 = ga - sa - th1 + 2 * Math.PI * k;
      while (th2 > 1.5 * Math.PI) th2 -= 2 * Math.PI; while (th2 < -1.5 * Math.PI) th2 += 2 * Math.PI;
      const e0 = walk(S, sa, R1, th1, 0, R2, th2, 50);               // end with L = 0; L moves the end along the straight's direction
      const u = [Math.cos(sa + th1), Math.sin(sa + th1)], r = [G[0] - e0.x, G[1] - e0.y];
      const perp = r[0] * -u[1] + r[1] * u[0], L = r[0] * u[0] + r[1] * u[1];
      if (prev && Math.sign(prev.perp) !== Math.sign(perp) && Math.abs(perp - prev.perp) < 20 && L >= 0) {
        const len = R1 * Math.abs(th1) + L + R2 * Math.abs(th2);
        if (len >= FLEX_MIN && len <= FLEX_MAX) out.push({ R1, th1, L, R2, th2, len });
      }
      prev = { perp };
    }
  }
  return out;
}
if (import.meta.url === "file://" + process.argv[1]) {
const maxF = +(process.argv[2] || 165), results = [];
for (let F = 145; F <= maxF; F += 5) {
  let best = null;
  const h = F / 2 - WALL, faceHalf = (F / 2) * Math.tan(Math.PI / 8);
  for (let dx = -15; dx <= 15; dx += 2.5) for (const dy of [-2, 0, 2]) {
    const B = PARTS.boards, br = [B[0] + dx, B[1] + dx, B[2] + dy, B[3] + dy];
    if (![[br[0], br[2]], [br[1], br[2]], [br[0], br[3]], [br[1], br[3]]].every(p => inOct(F, p, 1))) continue;
    const T = tall(dx, dy), cap = { x: PARTS.cap.x + dx, y: PARTS.cap.y + dy, r: PARTS.cap.r };
    const G = [PARTS.cableStart[0] + dx, PARTS.cableStart[1] + dy];
    for (let f = 0; f < 8; f++) {
      const ang = f * Math.PI / 4, nrm = [Math.cos(ang), Math.sin(ang)], tan = [-nrm[1], nrm[0]], inward = [-nrm[0], -nrm[1]];
      for (let t = -(faceHalf - FLANGE_HALF); t <= faceHalf - FLANGE_HALF + 0.01; t += 2) {
        const wallPt = [nrm[0] * F / 2 + tan[0] * t, nrm[1] * F / 2 + tan[1] * t];   // OUTER face: the 29.4 body and the 54 stiff end are measured from the flange
        if (orectHits(wallPt, inward, JACK_L, JACK_W, br, 1) || orectHits(wallPt, inward, STIFF, REL_W, br, 1)) continue;
        if (!orectInside(F, wallPt, inward, JACK_L, JACK_W)) continue;
        const S = [wallPt[0] + inward[0] * STIFF, wallPt[1] + inward[1] * STIFF], sa = Math.atan2(inward[1], inward[0]);
        for (const P of paths(S, sa, G, -Math.PI / 2)) {
          const w = walk(S, sa, P.R1, P.th1, P.L, P.R2, P.th2, 2);
          let minc = 1e9, ok = true;
          for (const p of w.pts.slice(0, -3)) {          // the last few mm enter the plug
            if (!inOct(F, p, CAB_R + 1)) { ok = false; break; }
            const c = Math.min(...T.map(r => ptRect(p, r)), Math.hypot(p[0] - cap.x, p[1] - cap.y) - cap.r) - CAB_R;
            minc = Math.min(minc, c); if (c < CLR) { ok = false; break; }
            // height: the cable runs over board 2 and must clear the capacitor top (18 mm above the board) if it passes over it
            if (Math.hypot(p[0] - cap.x, p[1] - cap.y) < cap.r + CAB_R + 1 && cap.top > 4) { ok = false; break; }
            // the cable must not run back through the jack body or relief
            if (ptRect([(p[0] - wallPt[0]) * inward[0] + (p[1] - wallPt[1]) * inward[1], (p[0] - wallPt[0]) * tan[0] + (p[1] - wallPt[1]) * tan[1]], [0, STIFF - 1, -REL_W / 2 - CAB_R, REL_W / 2 + CAB_R]) < 0.01) { ok = false; break; }
          }
          if (!ok) continue;
          const score = minc - Math.abs(P.len - 70) * 0.05;
          if (!best || score > best.score) best = { F, dx, dy, face: f, t, wallPt, S, sa, path: P, pts: w.pts, minc, score };
        }
      }
    }
  }
  if (best) { console.log(`F=${F}: face ${best.face} (0=right, anticlockwise) offset ${best.t}, boards shifted dx=${best.dx} dy=${best.dy}; cable ${best.path.len.toFixed(1)} mm, bends R${best.path.R1} ${(best.path.th1 * 180 / Math.PI).toFixed(0)} deg + straight ${best.path.L.toFixed(1)} + R${best.path.R2} ${(best.path.th2 * 180 / Math.PI).toFixed(0)} deg; clearance to tall parts ${best.minc.toFixed(1)} mm`); results.push(best); }
  else console.log(`F=${F}: no layout`);
}
fs.writeFileSync((process.env.TMPDIR || '/tmp') + '/two-board.json', JSON.stringify(results));
const want = +(process.argv[3] || 0), pick = results.find(r => r.F === want) || results[0];
if (pick) {
  const f3 = v => v.toFixed(2);
  const scad = ['// GENERATED by scripts/two-board.mjs: do not edit. Layout of the two perfboards, the USB-C jack and the cable centreline (plan view).',
    `two_F = ${pick.F};`, `asm_dx = ${pick.dx};`, `asm_dy = ${pick.dy};`,
    `usbc_face = ${(pick.face * 45 - 270 + 360) % 360};   // on_facet angle (0 bottom, 90 right, 180 top, 270 left, 45 bottom-right ...)`,
    `usbc_along = ${f3(pick.t)};`,
    `cable_pts = [${[pick.S, ...pick.pts].map(p => '[' + f3(p[0]) + ', ' + f3(p[1]) + ']').join(', ')}];   // relief end ... plug end`,
    `cable_len = ${f3(pick.path.len)};`].join('\n') + '\n';
  fs.writeFileSync(new URL('../cad/two-board-layout.scad', import.meta.url), scad);
  console.log('wrote cad/two-board-layout.scad for F=' + pick.F);
}
}
