// Base: octagonal back housing, final version with TWO identical Neutrik D-size jack cutouts.
// Prints with the back plate on the bed (wall side down).
//
// Looking into the open base (wall plate behind): +x right, +y up, +z towards the viewer.
//   bottom-right facet : Neutrik USB-C jack (usbc_face / usbc_along, solved by scripts/two-board.mjs)
//   right facet        : XLR (xlr_angle / xlr_along), next to the MAX485 screw terminal
// The two joined perfboards rest on edge pads (board_supports). The hanging direction is "down" = the bottom facet.
include <params.scad>
include <lib.scad>

module octagon(across_flats, h) {
    r = across_flats / 2 / cos(22.5);
    rotate([0, 0, 22.5]) cylinder(r = r, h = h, $fn = 8);
}

module d_pad() {                       // extra wall on the inside for the nut traps
    translate([-pad_w / 2, base_wall - 0.01, -pad_h / 2]) cube([pad_w, pad_t + 0.01, pad_h]);
}

module d_cut() {                       // hole, four screw holes (both diagonals, so either flange orientation fits), nut traps
    thick = base_wall + pad_t;
    translate([0, -1, 0]) rotate([-90, 0, 0]) cylinder(d = d_hole + 0.3, h = thick + 2);
    for (sx = [-1, 1], sz = [-1, 1])
        translate([sx * d_screw_along / 2, 0, sz * d_screw_z / 2]) {
            translate([0, -1, 0]) rotate([-90, 0, 0]) cylinder(d = d_screw_d, h = thick + 2, $fn = 32);
            translate([0, thick - nut_t, 0]) rotate([-90, 0, 0]) cylinder(d = nut_af / cos(30) + 0.2, h = nut_t + 1, $fn = 6);
        }
}

module keyhole2d() {
    circle(d = key_head);                                                     // head hole
    translate([-key_slot / 2, -key_slot_len]) square([key_slot, key_slot_len]);   // slot points DOWN
}

module post(d, pilot, h) {
    difference() {
        cylinder(d = d, h = h);
        if (pilot > 0) translate([0, 0, 1]) cylinder(d = pilot, h = h);
    }
}

// one support: a pad under the board edge strip (local x along the edge, local y = pad_edge into the board), and a lip outside it
module edge_pad(p, dir, top_z) {
    // dir: unit vector pointing OUT of the board through this edge
    a = atan2(dir[1], dir[0]);
    translate([p[0], p[1], back_plate - 0.01]) rotate([0, 0, a]) {
        translate([-pad_edge, -pad_len / 2, 0]) cube([pad_edge + lip_play, pad_len, top_z - back_plate - 0.04]);          // pad: 0.05 under the board (glue fills it), so the check sees no face contact
        translate([lip_play, -pad_len / 2, 0]) cube([lip_t, pad_len, top_z - back_plate + board_t + 0.01]);               // lip
    }
}
module board_supports() {
    x0 = -asm_w / 2; x1 = asm_w / 2;
    nb = board_z + board_t;            // the Nano board rests one board thickness higher
    // far end of the Nano board: both long edges near the corner, and the short edge
    edge_pad(asm_pt([x0, nanoboard_y[0] + 8]), [-1, 0], nb);
    edge_pad(asm_pt([x1, nanoboard_y[0] + 8]), [1, 0], nb);
    edge_pad(asm_pt([0, nanoboard_y[0]]), [0, -1], nb);
    // far end of board 2
    edge_pad(asm_pt([x0, board2_y[1] - 8]), [-1, 0], board_z);
    edge_pad(asm_pt([x1, board2_y[1] - 8]), [1, 0], board_z);
    edge_pad(asm_pt([0, board2_y[1]]), [0, 1], board_z);
    // next to the joint, under board 2, away from the screw and its nut (joint_screw)
    edge_pad(asm_pt([x0, board2_y[0] + 12]), [-1, 0], board_z);
    edge_pad(asm_pt([x1, board2_y[0] + 8]), [1, 0], board_z);
}

module base() {
    inner = base_flat - 2 * base_wall;
    difference() {
        union() {
            // shell: back plate + octagon wall
            difference() {
                octagon(base_flat, base_depth);
                translate([0, 0, back_plate]) octagon(inner, base_depth);
            }
            // ledge under the plate edge, all round
            translate([0, 0, z_plate_top - plate_t - plate_ledge_h])
                difference() {
                    octagon(inner + 0.2, plate_ledge_h);
                    translate([0, 0, -1]) octagon(inner - 2 * plate_ledge_w, plate_ledge_h + 2);
                }
            on_facet(usbc_face, usbc_along, jack_zc) d_pad();
            on_facet(xlr_angle, xlr_along, jack_zc) d_pad();

            // supports for the two joined perfboards: they touch only the outer pad_edge strip of the board edges, so the solder joints
            // and wires underneath stay free. Lips outside the edge locate the boards; hold them with a drop of hot glue on each pad.
            board_supports();

            // four corner bosses for the front plate; they stop under the plate
            for (a = boss_angles)
                rotate([0, 0, a]) translate([boss_r, 0, back_plate - 0.01])
                    post(7, 2.4, z_plate_top - plate_t - back_plate + 0.01);   // M3 self-tapping pilot
        }

        on_facet(usbc_face, usbc_along, jack_zc) d_cut();
        on_facet(xlr_angle, xlr_along, jack_zc) d_cut();

        // two keyholes through the back plate, side by side, slots pointing down
        for (sx = [-1, 1])
            translate([sx * key_dx / 2, key_y, -1])
                linear_extrude(back_plate + 2) keyhole2d();
    }
}

base();
