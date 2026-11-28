// Shared parameters for the DMX truss controller housing.
// All sizes in mm. "VERIFIED" = read from a datasheet/drawing, "USER" = measured by the user,
// "PHOTO" = scaled from the user's photo (about +-3 mm), "PROPOSAL"/"ESTIMATE" = my design choice, not measured.
// Coordinates: z is the axis through the middle of the ring, +z towards the viewer.
// z = 0 is the wall side (back of the base). Looking into the open base: +x right, +y up.

$fn = 96;

// ---------- base (octagon) ----------
base_flat      = 150;    // USER 2026-11-28: "150 is fine". Two perfboards end to end (50 x 135) plus the USB-C jack need 150 (scripts/two-board.mjs)
base_depth     = 40;     // z height. USER: 32 was too low (0.85 mm between the MAX485 top and the sensor board, no room for wires). 40 gives about 4.9 mm. Everything else derives from this. PROPOSAL
base_wall      = 2.5;    // wall thickness                                 PROPOSAL
back_plate     = 2.5;    // back plate thickness                           PROPOSAL
base_r_corner  = base_flat / 2 / cos(22.5);   // circumradius of the octagon
jack_zc        = base_depth / 2;              // height of both D-size jack axes above the wall
// front-plate bosses sit in four CORNERS (vertices) of the inner octagon, the four that stay clear of both jacks.
// The flats are on the axes, so the vertices are at 22.5 + 45k degrees. The USB-C jack is on the bottom facet (vertices 247.5 and 292.5) and the XLR on the
// top facet (67.5 and 112.5), so the posts go to the four vertices of the left and right facets. (At 247.5 the old post sat inside the jack body: the clearance check caught it.)
boss_angles    = [67.5, 157.5, 202.5, 292.5];   // vertices clear of the USB-C jack (bottom-right face), the XLR (right face) and the board corners
plate_ledge_w  = 3;      // a ledge all round the inside carries the plate edge: the plate spans about 170 mm and is only 2.5 mm thick
plate_ledge_h  = 3;
boss_r         = (base_flat / 2 - base_wall) / cos(22.5) - 4.5;   // centre 4.5 mm in from the inner vertex, so the boss merges with both walls

// ---------- pedestal and ring ----------
pedestal_od    = 58;     // PROPOSAL
pedestal_h     = 18;     // PROPOSAL
ring_od        = 58;     // PROPOSAL
ring_id        = 43.0;   // PROPOSAL: carrier radius 20.65 + 0.85 mm running gap
ring_h         = 13.2;   // PROPOSAL
ring_gap       = 0.8;    // gap between pedestal top and ring              PROPOSAL

// ---------- motor: SparkFun ROB-20441 = OT-EM3215D2450Y1R-BEZE (datasheet p8) ----------
// Read from the drawing. UNVERIFIED (not stated): which face is the stator mounting face, which part turns,
// and the gap between rotor and stator base. The user confirmed the sizes below and that the 3-wire lead
// leaves between two of the three screw holes.
motor_od       = 32.0;   // VERIFIED rotor/body diameter
motor_h        = 15.0;   // VERIFIED overall height
motor_body_h   = 12.8;   // VERIFIED height of the rotor body without the boss
motor_boss_d   = 11.5;   // VERIFIED raised boss = the diametric ring magnet. It is on the STATOR face (see boss_proud below), NOT on top of the rotor
motor_boss_h   = 2.2;    // VERIFIED (15.0 - 12.8)
motor_bore     = 5.9;    // VERIFIED hollow shaft
motor_hole_n   = 3;      // three M1.6 holes
motor_hole_pcd = 20.5;   // VERIFIED pitch circle
motor_hole_thr = 1.6;    // VERIFIED thread M1.6 x 0.35, depth 6.0
motor_poles    = 8;      // VERIFIED datasheet: 8 magnetic poles (SmartKnob firmware assumed 14)

// ---------- fixed column through the motor bore ----------
// USER TEST 2026-11-24 (five printed tubes OD 5.3 to 5.7 pushed into the real motor): 5.3, 5.4, 5.5 and 5.6 fit easily and spin
// smoothly, 5.7 binds. The thickest smooth one is 5.6; the column is much longer than the test tubes, so it takes 0.1 mm off that.
col_od         = 5.5;
col_wall       = 0.75;   // PROPOSAL: thin; the user expects a tall 0.8 mm tube to snap when flexed, so keep the column short and held at both ends
col_id         = col_od - 2 * col_wall;     // 4.0 for wires; NOT yet tested with the real wires

// ---------- motor orientation and the sensor under it ----------
// Orientation (2026-11-27): SmartKnob's photos of the SAME motor (SparkFun 20441, doc/img/motors in github.com/scottbez1/smartknob) show the
// Ø11.5 ring magnet on the SAME face as the three M1.6 holes and the lead slot. That face is mounted DOWN on the plate; the rotor's other
// face is flat with the bore bushing flush, and the hub goes on that one. The earlier CAD had the boss on top: that was wrong.
// USER TO CONFIRM on the real motor: boss, three screw holes and lead slot on one face, the other face flat.
// The three motor screw holes are 120 degrees apart, so the motor can be turned in 120 degree steps. The lead leaves BETWEEN two holes: 30, 150 or 270.
// 270 = toward the USB-C wall, so the lead runs to the TMC6300 without crossing the MAX485 (30 put it right over the MAX485).
motor_lead_angle = 270;
boss_proud     = 2.2;    // how far the magnet boss sticks out below the screw face. DATASHEET: 15.0 total - 12.8 body. UNVERIFIED on the part: measure it.
// MT6701 datasheet (Rev 1.5, magntek): air gap magnet to chip surface 0.5 min / 1.0 typ / 2.0 MAX mm; sensing centre within 0.3 mm of the magnet axis.
sens_gap       = 1.7;    // PROPOSAL: boss bottom to chip top. Leaves 0.3 mm to the 2.0 mm maximum.
chip_h         = 1.75;   // SOP-8 height above the board, datasheet maximum
mt_pcb_t       = 1.6;    // ESTIMATE (not measured)
mt_chip_x      = 6.0;    // SOP-8 across the leads (datasheet E = 5.8..6.2)
mt_chip_y      = 4.9;    // SOP-8 body length (D = 4.7..5.1)
wire_layer     = 0.5;    // the display wires lie flat in a groove over the chip: 30 AWG wire-wrap is about 0.5 mm
hub_rim_depth  = 0.8;    // the rotor hub straddles the rotor's top edge by this much

// ---------- display: Waveshare 1.28in Touch LCD ----------
disp_od        = 38.5;   // VERIFIED (Waveshare 2D drawing: lens OD 38.51)
disp_glass     = 32.4;   // VERIFIED
disp_len       = 39.89;  // VERIFIED, module length including the connector tab
module_t       = 3.575;  // VERIFIED: Waveshare 2D drawing total thickness (+-0.15). TP 1.85 + LCM 1.55 + PCB 1.0

// ---------- Arduino Nano ESP32 ----------
nano_l         = 43.18;  // VERIFIED (Arduino datasheet)
nano_w         = 17.78;  // VERIFIED
nano_pcb_t     = 1.0;    // ESTIMATE
nano_usbc_h    = 3.2;    // ESTIMATE, USB-C receptacle height above the pcb
nano_hdr_h     = 2.5;    // ESTIMATE: header plastic spacer under the Nano. UNRESOLVED: user says the Nano is about 15 mm tall
                         // with headers, unclear whether that includes the pins below the spacer. Change here if it differs.

// ---------- perfboard (user owns one 5 x 7 cm, 1.6 mm; cut into strips) ----------
board_t        = 1.6;    // typical
nano_port_axis = nano_hdr_h + nano_pcb_t + nano_usbc_h / 2;     // plug axis above the perfboard top (5.1)

// ---------- Neutrik D-size panel jacks (XLR NC3FD-LX and USB-C NAUSBC-5G-FL10: same mounting, user confirmed) ----------
d_hole         = 24;     // VERIFIED (Neutrik drawing, +-0.1)
d_screw_along  = 24;     // VERIFIED: screw spacing along the 31 mm flange side (we run it ALONG the facet)
d_screw_z      = 19;     // VERIFIED: screw spacing across, runs UP/DOWN
d_screw_d      = 3.2;    // VERIFIED
d_flange_along = 31;     // VERIFIED flange side along the facet
d_flange_z     = 26;     // VERIFIED flange side up/down
d_flange_t     = 3;      // ESTIMATE flange thickness (outside the wall, not critical)
nut_af         = 5.7;    // M3 nut trap across flats (nut 5.5) PROPOSAL; jacks may bring their own hardware, not checked
nut_t          = 2.6;    // M3 nut thickness 2.4 + 0.2
pad_t          = 2.5;    // extra wall thickness around each jack hole, inside, for the nut traps
pad_w          = 34;
pad_h          = 26.5;   // 2.75 .. 29.25 at the jack axis: stays under the front plate (it starts at base_depth - 2.5)

xlr_depth      = 29;     // USER: 24 mm plus about 5 mm of solder cups behind the panel
xlr_body_d     = 23.5;   // ESTIMATE for the clearance ghost (hole is 24.3)
xlr_along      = 16;     // along the right face, toward +y: next to the MAX485 screw terminal, clear of the cable
xlr_angle      = 90;     // which facet (on_facet angle): 0 bottom, 45 bottom-right, 90 RIGHT, 180 top, 270 left

// ---------- Neutrik USB-C fly-lead NAUSBC-5G-FL10 (flange front face is the reference) ----------
usbj_body_len  = 29.4;   // VERIFIED drawing: rigid body behind the flange (+-0.3)
usbj_body_d    = 23;     // PHOTO: ghost diameter, must stay under the 24.3 hole
usbj_relief_d  = 14;     // PHOTO: strain relief on the jack end
usbj_stiff     = 54;     // PHOTO (user: about 50): flange front face to the end of the strain relief
cab_flex       = 75;     // PHOTO / USER: flexible cable between the two strain reliefs
cab_r          = 2.3;    // PHOTO: cable radius
cab_bend_r     = 12;     // ESTIMATE: bend radius of the cable centreline (user: it ripples if bent tighter)
plug_exposed   = 30;     // PHOTO: plug end beyond the Nano port edge (overmold + strain relief), 37 incl. 7 mm inside the port
plug_w         = 13;     // real USB-C overmolds measured up to 13.0 x 7.4
plug_h         = 7.4;
wall_margin    = 1.5;

// ---------- the user's two perfboards (photos 2026-11-28 on a 1 cm cutting mat: positions about +-3 mm) ----------
// Two 5 x 7 cm boards end to end, overlapping about 5 mm, joined by ONE screw. USER: 134 mm on one side, 135 on the other (slightly slanted).
// The Nano board lies ON board 2 where they overlap. Board 2 carries the connectors for the display, the motor and the encoder.
// Assembly frame: centre of the pair, long side along y, board 2 at +y, the Nano board at -y, the Nano on the -x side with its USB-C port
// pointing +y (toward board 2). Base frame = assembly frame + [asm_dx, asm_dy] (from the solver).
include <two-board-layout.scad>     // GENERATED by scripts/two-board.mjs: asm_dx, asm_dy, usbc_face, usbc_along, cable_pts, cable_len
assert(two_F == base_flat, "two-board-layout.scad was solved for another base size: run  node scripts/two-board.mjs <maxF> <base_flat>");
asm_w          = 50;
asm_l          = 135;
nanoboard_y    = [-asm_l / 2, -asm_l / 2 + 70];        // the Nano board (70 long)
board2_y       = [asm_l / 2 - 70, asm_l / 2];           // board 2
joint_screw    = [-22, 0];                              // PHOTO: the single screw, on the Nano / plug side of the overlap. Its nut is under board 2
asm_nano       = [-23.6, -5.8, -65.2, -22];             // PHOTO: x0, x1, y0, y1. USB-C port edge at y1
asm_plug       = [-21.2, -8.2, -22, 8];                 // stiff plug end, plug_exposed = 30 beyond the port edge
asm_max485     = [10.9, 25, -47, -3];                   // PHOTO, includes the green screw terminal
asm_tmc        = [2.4, 23.8, -67, -52];                 // PHOTO
asm_cap        = [3.6, -46, 6];                         // PHOTO: x, y, radius. The 470 uF capacitor
cap_h          = 18;                                    // USER: 18 mm tall including the perfboard under it
asm_headers    = [[-2, 1, 27, 63], [9.5, 12.5, 49, 65], [-17.5, -14.5, 50, 59]];   // PHOTO: female headers on board 2 (display 13, encoder, motor 3)
hdr_h          = 14.5;                                  // ESTIMATE: 8.5 mm female header + about 6 mm of plugged-in connector
board_z        = jack_zc - nano_port_axis - 2 * board_t;   // underside of board 2. The Nano board is one board thickness higher
board_top_z    = board_z + board_t;                     // top of board 2
nano_board_top = board_top_z + board_t;                 // top of the Nano board (it lies on board 2 at the overlap)
post_h         = board_z - back_plate;                  // height of the supports under board 2
mod_h          = 13;     // USER: height of a module with its pins soldered into the perfboard, measured from the board top
pad_edge       = 1.5;    // the supports touch only this outer strip of each board edge: the solder joints underneath stay free
pad_len        = 10;
lip_t          = 1.2;    // locating lips OUTSIDE the board edge
lip_play       = 0.5;

// ---------- TMC6300 board (SparkFun dimensions.pdf, user confirmed): NO mounting holes; soldered with headers into the perfboard ----------
tmc_l          = 20.32;  // 0.80 in
tmc_w          = 15.24;  // 0.60 in
tmc_row_gap    = 12.7;   // 0.50 in between the two pin columns, 2.54 mm pitch, 8 pins per column

// ---------- MAX485 module (user confirmed 44 x 14; 13 mm tall with pins in the perfboard) ----------
max485_l       = 43.9;
max485_w       = 14.1;

// ---------- MT6701 breakout (measured from the user's two photos, scale = 5-pin header pitch 2.54 mm, cross-checked with the SOP8 body) ----------
mt_board       = 22;     // board is 21.8 x 22.0 mm, chip dead centre
mt_hole_pitch  = 16.5;   // four holes, about 2.1 mm, on a 16.5 mm square
mt_hole_d      = 2.1;
// pins along one edge, 2.54 pitch: VDD, GND, Analog/PWM, SCL, SDA
// magnet that came with the sensor: 4 mm across (USER), 1.5 mm thick. NOT USED: the motor has its own diametric ring magnet (boss_proud below). Spare.
mt_magnet_d    = 4;
mt_magnet_t    = 1.5;

// ---------- wall mount ----------
key_y          = 40;     // two keyholes side by side, slots pointing down. 40: clear of the board edge pads (they sit at y 0-15 and 54-65)  PROPOSAL
key_dx         = 70;     // distance between the two keyholes (horizontal)  PROPOSAL
key_head       = 7;      // head hole diameter                               PROPOSAL
key_slot       = 3.5;    // slot width                                       PROPOSAL
key_slot_len   = 7;      // PROPOSAL

// ---------- fits ----------
fit            = 0.2;    // printer clearance for sliding/clamped fits (PETG, 0.4 mm nozzle)

// ---------- z stack of the turning side, derived once and used by every part ----------
plate_t        = 2.5;                              // front plate thickness
z_plate_top    = base_depth;                       // the plate sits flush with the top of the wall
z_motor_bot    = z_plate_top;                      // the stator sits ON the plate
z_rotor_top    = z_motor_bot + motor_body_h;
z_boss_bot     = z_motor_bot - boss_proud;        // bottom of the magnet boss, inside the plate hole
z_ped_bot      = z_plate_top;
z_ped_top      = z_ped_bot + pedestal_h;
z_ring_bot     = z_ped_top + ring_gap;
z_ring_top     = z_ring_bot + ring_h;
glass_recess   = 1.5;                              // display glass about 1.5 mm below the ring top  PROPOSAL
z_module_top   = z_ring_top - glass_recess;
z_module_bot   = z_module_top - module_t;
carrier_t      = 4;                                // carrier plate thickness
pocket_h       = 2.2;                              // pocket depth for the module pcb
z_carrier_bot  = z_module_bot + pocket_h - carrier_t;
z_hub_bot      = z_rotor_top - hub_rim_depth;      // hub straddles the rotor top edge
hub_t          = 2.4;
z_hub_top      = z_hub_bot + hub_t;
z_chip_top     = z_boss_bot - sens_gap;            // sensor chip top face
z_pcb_top      = z_chip_top - chip_h;              // sensor board top face = underside of the column foot
z_pcb_bot      = z_pcb_top - mt_pcb_t;
col_foot_z     = z_pcb_top;                        // foot underside rests on the sensor board
foot_t         = (z_plate_top - plate_t) - col_foot_z;   // foot top is against the plate underside
assert(plate_t - boss_proud >= 0.2, "the magnet boss would reach the foot: thicken the plate or lower boss_proud");
col_top_z      = z_carrier_bot + (carrier_t - pocket_h) - 0.2;   // 0.2 mm below the pocket floor

echo(str("base ", base_flat, " x ", base_depth, "  jack axis z=", jack_zc));
echo(str("two boards: board 2 underside z=", board_z, "  Nano board top z=", nano_board_top, "  USB-C jack on facet ", usbc_face, " at ", usbc_along, "  cable ", cable_len, " mm"));
