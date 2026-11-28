// Shared 2D/3D helpers for the perfboard pieces: outline with optional sawn-off corners, and the rim frame it rests on.
include <params.scad>

// c = chamfer size per corner [bottom-left, bottom-right, top-right, top-left]; 0 = square corner
module board2d(cx, cy, w, l, c = [0, 0, 0, 0]) {
    translate([cx - w / 2, cy - l / 2]) difference() {
        square([w, l]);
        if (c[0] > 0) polygon([[-0.01, -0.01], [c[0], -0.01], [-0.01, c[0]]]);
        if (c[1] > 0) polygon([[w + 0.01, -0.01], [w - c[1], -0.01], [w + 0.01, c[1]]]);
        if (c[2] > 0) polygon([[w + 0.01, l + 0.01], [w - c[2], l + 0.01], [w + 0.01, l - c[2]]]);
        if (c[3] > 0) polygon([[-0.01, l + 0.01], [c[3], l + 0.01], [-0.01, l - c[3]]]);
    }
}

// rim frame: a wall of width board_rim under the board edge, from the floor up to the board underside
module board_frame(cx, cy, w, l, c = [0, 0, 0, 0]) {
    translate([0, 0, back_plate - 0.01]) linear_extrude(post_h + 0.01)
        difference() {
            board2d(cx, cy, w, l, c);
            offset(delta = -board_rim) board2d(cx, cy, w, l, c);
        }
}

// Frame of one facet: origin on the OUTER face at position `along` and height `zc`;
// local x runs along the facet, local +y points INTO the base, local z is up.
// ang 0 = bottom facet, 90 = right facet, 180 = top, 270 = left.
module on_facet(ang, along, zc) {
    rotate([0, 0, ang]) translate([along, -base_flat / 2, zc]) children();
}

// assembly frame -> base frame (the two joined perfboards, see params.scad)
function asm_pt(p) = [p[0] + asm_dx, p[1] + asm_dy];
// a box given in the assembly frame as [x0, x1, y0, y1], from z0 up by h
module asm_box(r, z0, h) { translate([r[0] + asm_dx, r[2] + asm_dy, z0]) cube([r[1] - r[0], r[3] - r[2], h]); }
