// 1:1 test plate for the Neutrik D-size jacks (XLR and USB-C): the SAME hole, screw holes and wall as the base (d_cut in base.scad).
// Prints in a few minutes. Hold the real jack against it from the front.
//   orient = "base"     : exactly as in the base now (flange long side along the wall, screws 24 apart along, 19 up/down)
//   orient = "portrait" : turned 90 degrees (latch on top): screws 19 apart along the wall, 24 up/down
//   openscad -D 'orient="base"' -o stl/test/dcut-base.stl test-dcut.scad
include <params.scad>
orient = "base";
plate_along = 40;                    // along the wall
plate_up    = base_depth;            // full wall height, so the flange position against the front-plate edge shows too
t           = base_wall;

along = orient == "base" ? d_screw_along : d_screw_z;
up    = orient == "base" ? d_screw_z     : d_screw_along;

difference() {
    translate([-plate_along / 2, 0]) cube([plate_along, plate_up, t]);
    translate([0, jack_zc, -1]) cylinder(d = d_hole + 0.3, h = t + 2);
    // only the two screws on one diagonal are used by the jack; all four holes are cut, as in the base
    for (sx = [-1, 1], sz = [-1, 1]) translate([sx * along / 2, jack_zc + sz * up / 2, -1]) cylinder(d = d_screw_d, h = t + 2, $fn = 32);
    // marks: a notch at the edge that is the front-plate side of the wall (top), and the orientation letter
    translate([-1, plate_up - 2, -1]) cube([2, 3, t + 2]);
    translate([-plate_along / 2 + 3, 3, t - 0.6]) linear_extrude(1) text(orient == "base" ? "B" : "P", size = 5);
}
echo(str(orient, ": hole ", d_hole + 0.3, "  screws ", along, " along the wall x ", up, " up/down, d ", d_screw_d, "  jack axis ", jack_zc, " from the wall's back edge"));
