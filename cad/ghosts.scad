// Clearance ghosts: render-only stand-ins for the parts that live INSIDE the base, so the layout can be checked
// numerically (clearance.scad) and viewed. Not printed.
//   - Neutrik USB-C jack with its fly-lead (jack body, strain relief, cable along the solved path, plug)
//   - Neutrik XLR jack
//   - the two joined perfboards with the Nano, MAX485, TMC6300, capacitor and the board-2 headers
include <params.scad>
include <lib.scad>

module seg(a, b) { hull() { translate(a) sphere(r = cab_r, $fn = 16); translate(b) sphere(r = cab_r, $fn = 16); } }

module usbc_jack() {                       // on its facet: body and strain relief run inward, flange outside
    on_facet(usbc_face, usbc_along, jack_zc) {
        rotate([-90, 0, 0]) { cylinder(d = usbj_body_d, h = usbj_body_len); cylinder(d = usbj_relief_d, h = usbj_stiff); }
        translate([-d_flange_along / 2, -d_flange_t, -d_flange_z / 2]) cube([d_flange_along, d_flange_t, d_flange_z]);
    }
}

port_z = nano_board_top + nano_port_axis;     // height of the Nano's USB-C axis
module usbc_cable() {                       // centreline from scripts/two-board.mjs; height runs from the jack axis down to the plug
    n = len(cable_pts);
    for (i = [0 : n - 2]) {
        za = jack_zc + (port_z - jack_zc) * i / (n - 1);
        zb = jack_zc + (port_z - jack_zc) * (i + 1) / (n - 1);
        seg([cable_pts[i][0], cable_pts[i][1], za], [cable_pts[i + 1][0], cable_pts[i + 1][1], zb]);
    }
}
module usbc_plug() { asm_box(asm_plug, port_z - plug_h / 2, plug_h); }

module nano() {                            // pcb on its headers, USB-C receptacle at the port end (+y)
    z0 = nano_board_top + nano_hdr_h;
    asm_box(asm_nano, z0, nano_pcb_t);
    asm_box([asm_nano[0] + 4.4, asm_nano[1] - 4.4, asm_nano[3] - 7.3, asm_nano[3]], z0 + nano_pcb_t, nano_usbc_h);
    for (sx = [0, 1]) asm_box([asm_nano[0] + 0.7 + sx * 15.24 - 0.6, asm_nano[0] + 2.0 + sx * 15.24 + 0.6, asm_nano[2] + 1, asm_nano[3] - 1], nano_board_top, nano_hdr_h);
}
module boardA() { asm_box([-asm_w / 2, asm_w / 2, nanoboard_y[0], nanoboard_y[1]], board_z + board_t, board_t); }   // the Nano board, on top
module boardB() { asm_box([-asm_w / 2, asm_w / 2, board2_y[0], board2_y[1]], board_z, board_t); }                     // board 2
// modules stand mod_h (13 mm, user: with pins soldered in) above the board top; the capacitor cap_h above the board underside
module max485() { asm_box(asm_max485, nano_board_top, mod_h); }
module tmc6300() { asm_box(asm_tmc, nano_board_top, mod_h); }
module capacitor() { p = asm_pt(asm_cap); translate([p[0], p[1], nano_board_top - board_t]) cylinder(r = asm_cap[2], h = cap_h); }
module headers() { for (h = asm_headers) asm_box(h, board_top_z, hdr_h); }

module xlr_jack() {                        // on the XLR facet (xlr_angle), body runs inward
    on_facet(xlr_angle, xlr_along, jack_zc) {
        rotate([-90, 0, 0]) cylinder(d = xlr_body_d, h = xlr_depth);
        translate([-d_flange_along / 2, -d_flange_t, -d_flange_z / 2]) cube([d_flange_along, d_flange_t, d_flange_z]);
    }
}

// MT6701 board under the motor, as designed in column.scad: centred on the axis, header pads on the +y edge.
// Small parts in the design frame (the photo frame turned 90 degrees clockwise): R1, R2 on the +x side, C1 at -x. Keepouts, not exact.
module sensor_board() {
    translate([0, 0, z_pcb_bot]) {
        difference() {
            translate([-mt_board / 2, -mt_board / 2, 0]) cube([mt_board, mt_board, mt_pcb_t]);
            for (sx = [-1, 1], sy = [-1, 1]) translate([sx * mt_hole_pitch / 2, sy * mt_hole_pitch / 2, -1]) cylinder(d = mt_hole_d, h = mt_pcb_t + 2, $fn = 24);
        }
        translate([-mt_chip_x / 2, -mt_chip_y / 2, mt_pcb_t]) cube([mt_chip_x, mt_chip_y, chip_h]);
        for (c = [[6, 1.9], [6, -0.7], [-5.5, 1.8]]) translate([c[0] - 1.2, c[1] - 1.2, mt_pcb_t]) cube([2.4, 2.4, 0.8]);
    }
}

// the motor: stator face DOWN on the plate, magnet boss below it, flat rotor top above
module motor() {
    difference() {
        union() {
            translate([0, 0, z_motor_bot]) cylinder(d = motor_od, h = motor_body_h);
            translate([0, 0, z_boss_bot]) cylinder(d = motor_boss_d, h = boss_proud + 0.01);
        }
        translate([0, 0, z_boss_bot - 1]) cylinder(d = motor_bore, h = motor_h + 2);
    }
}

module ghosts() {
    usbc_jack(); usbc_cable(); usbc_plug(); nano(); boardA(); boardB(); max485(); tmc6300(); capacitor(); headers(); xlr_jack(); sensor_board();
}

ghosts();
