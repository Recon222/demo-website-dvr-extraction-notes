# Bullet-camera hardware references

Real photos of IR bullet CCTV cameras, collected 2026-12-24 so the 3D model can be judged against
hardware instead of memory.

- **Where the images are:** `.reference/hardware/` at the repo root (40 files, about 10 MB).
- **They are third-party photos and must never be committed.** `.reference/` is in `.gitignore`.
  This document is the only tracked artefact; re-download from the source pages if the folder is lost.
- Every description below was written after opening the image. Where something is inferred and not
  visible, it says so.

## Coverage and gaps

| Category | Count | Files |
| --- | --- | --- |
| (a) Product shots | 5 | 01–05 |
| (b) Installed in the wild | 4 | 06–09 |
| (c) Face close-ups | 5 | 10–14 |
| (d) Teardown / repair | 24 | 15–38 |
| (e) Sunshield | 2 | 39–40 (also visible in 01, 15) |

Two cameras are documented end to end, and they are usefully different:

- **Hikvision DS-2CD2T42WD-I5** (files 01, 12, 13, 15–26, 39, 40): a mid-size IP/PoE bullet with a
  rounded-rectangle metal body, two high-power "EXIR" LEDs and a fixed 4 mm M12 lens.
- **Lorex LAB243S-C** (files 10, 11, 27–32): a small round analog (MPX) bullet with an 18-LED ring
  and a fixed M12 lens.

Known gaps, so nobody over-trusts this set:

- **No teardown of a varifocal bullet.** File 37 is a stand-alone motorised zoom lens module of the
  same class, not one photographed inside a bullet housing. File 03 is the only varifocal product shot.
- **No photo of a loose IR-cut switcher.** It is only seen mounted, as the black lens holder in 21.
- **No finned heat sink in any image.** In both torn-down cameras the heat path is the cast housing
  and flat aluminium plates (17–20, 22).
- **Installed shots 06–09 are mostly older box-style housings**, not compact IR bullets. Wikimedia
  Commons rate-limited this session after two files, so that category is thinner than intended.
- Files 02–05 are manufacturer marketing images and are probably renders. Use them for silhouette and
  proportion only, never for surface detail.

## Image table

| File | Source page | What the image shows |
| --- | --- | --- |
| `01-product-hikvision-ds2cd2t42wd-full.jpg` | https://www.jamescooke.me.uk/?p=14831 | Used Hikvision bullet lying on a floor, seen from above and behind. White rounded-rectangle body, white sunshield with a recessed oval slot and one screw, grey HIKVISION print on the shield's side, black front section, short arm to a round base with screw holes, white pigtail with RJ45 plug and DC barrel jack. Paint is chalky and scuffed. |
| `02-product-axis-p1465le.webp` | https://www.axis.com/products/axis-p1465-le | Axis P1465-LE marketing image. Cylindrical white body whose top extends forward as an integrated weathershield, black face with a rectangular window, lens in the middle with one IR emitter each side, jointed arm, large round base with four screws. |
| `03-product-dahua-oem-varifocal-b5241e-ze.jpg` | https://store.ipcamtalk.com/shop/ipc-b5442e-ze/ | Dahua-built OEM motorised-varifocal bullet (400 px). Long rounded-rectangle white body, glossy black front that sweeps back along the lower side, flat sunshield with a screw on top, straight arm, squarish base with four holes. |
| `04-product-reolink-rlc810a-callouts.png` | https://reolink.com/product/rlc-810a/ | Reolink RLC-810A with numbered callouts. White cylinder, blue ring at mid-body, black hooded face, lens central, small IR LEDs in an arc below the lens, arm and round base. |
| `05-product-reolink-rlc810a-dimensions.png` | https://reolink.com/product/rlc-810a/ | Dimension diagram: 66 mm body diameter, 192 mm overall length including arm and base, 360° roll at the base, 90° tilt at the arm. |
| `06-wild-two-housed-cameras-wall-junction-boxes.jpg` | https://stocksnap.io/photo/concrete-wall-70GQNT6XZM | Two cameras in long rectangular housings with sunshields, each on an L-shaped arm rising from a small round wall foot, on a grey rendered wall. Two square junction boxes, rigid conduit, and black flexible conduit hanging in loops to each camera. |
| `07-wild-camera-on-lamp-pole.jpg` | https://stocksnap.io/photo/cable-wire-FJ4PPOIOOE | Small white camera clamped on top of a street-lamp arm against the sky, with loose cable looped and tied along the arm. |
| `08-wild-camera-brick-wall.jpg` | https://stocksnap.io/photo/architecture-building-7BUYQ1UMA9 | White camera with a sunshield on a dark brick wall, angled down, next to a louvred alarm box; a loop of cable shows beside it. |
| `09-wild-housed-camera-with-ir-lamp.jpg` | https://commons.wikimedia.org/wiki/File:CCTV_with_IR_lamp.jpg | Weathered beige camera housing with an overhanging shield beside a separate finned black IR illuminator, both on a steel crossbar on a short post above a canopy. Cables run exposed. |
| `10-face-lorex-led-ring-lens-sensor.jpg` | https://www.ifixit.com/Guide/Lorex++A-MPX+IR+Bullet+Camera+Disassembly/112278 | Lorex face, close. Black bezel with a short moulded hood over the top half, four screw holes in the bezel rim, flat window, 18 square SMD IR LEDs in one ring, a clear bullet-shaped light sensor in the gap at 6 o'clock, four copper-ringed holes in the black LED board, lens inside a black stepped collar that rises to the window. |
| `11-face-lorex-front-module-removed.jpg` | same iFixit guide | The same face pulled off the body as one self-contained module: bezel, window, LED ring and lens stay together. Four long self-tapping screws lie beside it. |
| `12-face-hikvision-exir-window-removed.jpg` | https://www.jamescooke.me.uk/?p=14831 | Hikvision face with the front plate off. Lens in the centre inside a black ring, one large clear domed LED optic each side, a small lensed light sensor at bottom centre, bare cast aluminium with screw posts along the top, white corrosion and old sealant around every opening. |
| `13-face-hikvision-front-window-mask-plate.jpg` | same blog post | The removed front plate: glossy black rounded square with a raised round collar around the lens opening and one small hole below it for the light sensor. Two tiny screws and two spring-steel clips beside it. |
| `14-face-through-hole-led-ring-board.png` | https://www.cctvcameraworld.com/replace-pigtail-bullet-ip-camera/ | Older-style face (video still, low resolution): about three dozen 5 mm through-hole LEDs in two concentric rings on a black board, two fixing screws circled, lens in a black collar at the centre. |
| `15-teardown-hikvision-all-parts.jpg` | https://www.jamescooke.me.uk/?p=14831 | All Hikvision parts on a cloth: sunshield, arm and base, black front housing, black front plate, white rear body with the main board in its mouth and a flat flex cable hanging out, pigtail, loose screws and clips. |
| `16-teardown-hikvision-main-board-in-rear-body.jpg` | same blog post | Main board seated across the mouth of the rear body. Green, roughly round with flats and notches, three or four white wire-to-board sockets on its edge, a multi-coloured bundle of thin pigtail wires into a wide white connector, a coin cell, a large flash chip, a barcode label, and a wide brown flat-flex cable leaving one side. |
| `17-teardown-hikvision-front-housing-sensor-board.jpg` | same blog post | Front housing from behind, held in a hand: cast aluminium, unpainted inside, a screw boss in each corner. Small green sensor board on a folded aluminium bracket, flat-flex socket on it, a four-wire black lead and a thin red/black pair. |
| `18-teardown-hikvision-front-housing-rear-view.jpg` | same blog post | Same assembly flat on a bench, sharper. Shows the six-way white plug on the black four-wire lead, the two barcode labels and the 2014 date code. |
| `19-teardown-hikvision-front-housing-ir-backplate-foam.jpg` | same blog post | Front housing with the sensor assembly lifted out. An aluminium plate fills the housing with a keyhole-shaped opening; a ring of black foam lines the lens hole; the light sensor's red/black wires are glued to the plate. |
| `20-teardown-hikvision-sensor-board-on-bracket.jpg` | same blog post | Back of the sensor board: green, D-shaped, four screws into standoffs, mounted on a Z-bent aluminium bracket with drilled ears. Flat-flex socket along the bottom edge and a two-pin socket with red/black wires. |
| `21-teardown-hikvision-m12-lens-ircut-holder.jpg` | same blog post | Lens side of that assembly. Short M12 lens screwed into a square black plastic holder fixed by two diagonal screws; the holder is the IR-cut switcher, with its actuator in a black block below fed by the red/black pair. A strip of black foam sits above the holder. |
| `22-teardown-hikvision-ir-board-back.jpg` | same blog post | Back of the IR board: bare aluminium, rounded rectangle with corner notches and the keyhole cut-out, black four-wire lead to a white plug, one small two-pin socket, barcode label. |
| `23-teardown-hikvision-ir-board-front.jpg` | same blog post | Front of the IR board: white solder mask, silk "DS-26645 REV1.0 … 2014.12.12". Two LEDs fitted on a diagonal (D5, D6), three more LED footprints empty (D1–D3), a small "JP2" footprint for the light sensor, several mounting holes. |
| `24-teardown-hikvision-ir-board-light-sensor-pad.jpg` | same blog post | Macro of the JP2 footprint with a tiny surface-mount part in it, and the empty D3 pads. |
| `25-teardown-hikvision-housing-gasket-screws.jpg` | same blog post | The seal between front and rear housing: a flat white silicone gasket, rounded rectangle, with a pierced ear at each corner. Four pan-head machine screws beside it. |
| `26-teardown-hikvision-label.jpg` | same blog post | Underside of the body: white paper label with logo, "IR NETWORK CAMERA", model, "DC 12V, 7W MAX / PoE (802.3af)", barcode, serial, MAC, CE mark; a separate QR-code sticker to its right. The black-to-white housing joint crosses the frame. |
| `27-teardown-lorex-main-board-and-tube.jpg` | https://www.ifixit.com/Guide/Lorex++A-MPX+IR+Bullet+Camera+Disassembly/112278 | Lorex main board on the back of the front module: square, black solder mask, one tall electrolytic capacitor laid on its side, a four-wire red/black/yellow lead into a white socket. Behind it the empty white tube with a black O-ring in its rim and four screw bosses. |
| `28-teardown-lorex-board-stack-rear.jpg` | same iFixit guide | The board square-on: four corner screws, sitting inside the round black module with a second board visible underneath joined by a short red/black lead. |
| `29-teardown-lorex-tube-desiccant-oring-grommet.jpg` | same iFixit guide | Inside the tube: a printed desiccant sachet, the cable entering through a rubber grommet in the rear wall, a white four-pin inline connector. The black O-ring lies outside, a thin ring with four small lobes. |
| `30-teardown-lorex-bracket-stem-clamp.jpg` | same iFixit guide | A stem from the camera's underside drops into a split collar closed by one pan-head screw; below it a toothed arc for tilt. |
| `31-teardown-lorex-bracket-joint-base.jpg` | same iFixit guide | The bracket alone: round base with screw holes, a knurled locking ring, a fork-and-tongue tilt hinge with its cross screw, a hollow socket on top with internal ribs and a brass threaded insert, wires passing down through the middle. |
| `32-teardown-lorex-all-parts.jpg` | same iFixit guide | Every Lorex part together: short tube body with its label, front module with board, bracket with wires coming out of the stem. |
| `33-teardown-sensor-board-lens-standoffs.png` | https://www.cctvcameraworld.com/replace-pigtail-bullet-ip-camera/ | Annotated still of a round bullet with its LED board removed: sensor board carrying an M12 lens in a holder, four screws fixing it to the housing, and two posts labelled "to lower board" that carry the LED board. |
| `34-teardown-pigtail-gland-thread-order.png` | same page | The pigtail (RJ45 socket and DC jack on a Y-split white cable) threaded through a bracket foot, then a black rubber block, a grey clamp ring and a metal ferrule, numbered 1–4, with "5: Weatherproofing" further along. |
| `35-teardown-bracket-ball-joint.png` | same page | Low-resolution close-up of a ball on the base stem sitting in a split socket, with the rubber cable block inside. |
| `36-teardown-reolink-rlc810a-sensor-board.jpg` | https://serhack.me/articles/dissecting-reolink-rlc810a-hardware-detailed-view/ | Reolink RLC-810A sensor board: square, black solder mask, bare sensor die in a green ball-grid frame at the centre, an exposed-copper square around it with two tabs carrying screw holes, four copper-ringed corner mounting holes, date codes, white label. |
| `37-teardown-motorised-zoom-lens-module.jpg` | https://wiki.kurokesu.com/books/motorized-zoom-lenses | Stand-alone motorised zoom lens module: large front element in a square black flange, black barrel, small motors on top at the rear, an orange flex circuit wrapped round the body, flat-flex tail to a small green driver board. |
| `38-teardown-reolink-pigtail-connectors.png` | https://reolink.com/product/rlc-810a/ | Marketing image of a three-tail pigtail: DC jack, reset-button pod, RJ45 socket with threaded collar, and the loose waterproof cap. |
| `39-sunshield-hikvision-removed-with-bracket.jpg` | https://www.jamescooke.me.uk/?p=14831 | Sunshield off the camera: one shallow curved sheet, open underneath, with the recessed oval and a long slot. Beside it the bracket, a round base with screw holes (three visible) and an arm with hinge screws. Two screws lie loose. |
| `40-sunshield-hikvision-fitted-side.jpg` | same blog post | Camera from the side with the shield fitted. The shield overhangs the front and the black front section protrudes below it. |

## Real stacking order

Front to rear along the optical axis. Two real layouts are in the photos; a model should pick one
and not blend them.

### Layout A: face-module bullet (small round body, Lorex; 10, 11, 27–29, 32)

1. **Hood**, moulded into the bezel, covering only the top half (10).
2. **Bezel ring** with four front-entry screws that pass back into bosses in the tube (10, 11, 27).
3. **Flat window**, clear across the whole face. There is no printed mask; the black LED board
   behind it is what makes the face look black (10).
4. **Lens collar**: a black stepped tube around the lens that reaches the window and keeps LED
   light out of the lens (10).
5. **IR LED board**: an annulus in the same plane as the lens barrel, around it, not in front of or
   behind it. 18 LEDs plus the light sensor (10).
6. **M12 lens and holder** on the sensor side of the board stack (not separately photographed for
   this camera; 33 shows the equivalent arrangement in another round bullet).
7. **Main board**, square, directly behind the lens on four screws. In this analog camera sensor
   and processing share the stack right behind the lens; there is no separate rear board (27, 28).
8. **Short four-wire lead** to an inline connector (27, 29).
9. **O-ring** between the face module and the tube rim (27, 29).
10. **Tube body**, an empty can. It holds only wire and a **desiccant sachet** (29, 32).
11. **Closed rear wall** with a rubber grommet for the cable. There is no separate rear cap (29).
12. **Bracket** fixed under the body by a stem into a clamped collar; the cable runs down through
    the hollow stem and out through the base (30–32).

### Layout B: split-housing bullet (rounded-rectangle metal body, Hikvision; 12, 13, 15–25)

1. **Sunshield** over the top, overhanging the front (01, 40).
2. **Front plate**: glossy black, a collar for the lens and a pinhole for the light sensor, held by
   two small screws and two clips (13).
3. **Front housing casting**, with separate sealed openings for the lens, each LED optic and the
   light sensor (12).
4. **Foam ring** around the lens opening (19).
5. **IR board**: aluminium-core, screwed flat to the inside of the front housing, with a keyhole
   cut-out the lens passes through. The lens pokes forward through the IR board (19, 22, 23).
6. **M12 lens in the IR-cut holder** (21).
7. **Sensor board**, behind the holder, on a bent aluminium bracket that bridges over the IR board
   and screws to the housing (17, 18, 20).
8. **Flat silicone gasket** and four machine screws at the front/rear housing joint (25).
9. **Main board**, a separate larger board mounted across the mouth of the rear body, linked to the
   sensor board by a wide flat-flex cable and to the IR board by a four-wire lead (15, 16).
10. **Rear body**: pigtail wires arrive at a multi-way connector on the main board (16). The space
    behind the main board is not shown in any photo.
11. **Bracket** at the rear underside, with the pigtail leaving beside the base (01, 15, 39).

### Variants

- **Fixed M12 vs varifocal.** Both torn-down cameras use a short M12-thread board lens in a small
  plastic holder fixed by two screws (21, 33). A motorised varifocal replaces lens and holder with
  one block several times longer, with its own motors and flex circuit (37). That is why varifocal
  bullets are visibly longer and squarer (03 against 04). Where the IR board sits in a varifocal
  bullet is not shown in this set.
- **IR board relative to lens.** Always around the lens, never in front of it. The lens front sits
  at or ahead of the LED plane and is walled off by a collar (10) or by foam plus a separate housing
  bore (12, 19).
- **Sensor and main board.** One stacked board in the small analog camera (27, 28); two boards
  joined by flat-flex in the IP camera, sensor in the front housing and main board in the rear (16–18).
- **Sunshield.** A separate curved sheet with a slot, fixed by one screw on top (01, 39), or no
  separate shield at all, only a hood moulded into the bezel (10) or the body (02).
- **Bracket.** Under the body through a stem (30–32) or at the rear underside on a short arm (01).
  The cable goes through the bracket in the Lorex (31, 34) and beside it in the Hikvision (01).

## Proportions

- **Body diameter to length.** Reolink gives 66 mm diameter and 192 mm overall including arm and
  base (05); judged from that drawing the body alone is roughly two diameters long. The Lorex tube
  is shorter, a little over one diameter (32). The Hikvision body is about two and a half times as
  long as it is tall (40). The varifocal body in 03 is the longest, around three to one.
- **Cross-section.** Not always round: Lorex and Reolink are cylinders (04, 32); Hikvision and the
  Dahua OEM are rounded rectangles, wider than tall (12, 03).
- **Black front section.** In the Hikvision it is a separate casting about a quarter of the body
  length, and it is visible from the side, not only from the front (26, 40).
- **Window and mask.** Lorex: the lens collar fills about half the window diameter, the LED ring
  sits just outside it, and a plain black margin runs to the bezel (10). Hikvision: lens central,
  LED optics left and right at about the lens's own diameter, light sensor small and bottom-centre (12).
- **LED count and arrangement.** 18 SMD LEDs in one ring with a gap for the sensor (10); about
  three dozen 5 mm LEDs in two rings on the older style (14); only two high-power LEDs with domed
  optics on the EXIR type (12, 23); two emitters flanking the lens on the Axis (02).
- **Bracket.** Never small. The Lorex bracket stands about as tall as the body is long (32). Round
  bases are about as wide as the body or wider (01, 02, 04), with three or four screw holes
  (01, 39, 02). The arm is about a third to half the body's thickness (01, 04).
- **Sunshield.** On the Hikvision it is longer than the white rear body and overhangs the front (40).

## What a from-memory model gets wrong

1. **A big board filling the tube.** The rear of a small bullet is empty apart from wire and
   desiccant (29, 32). Electronics sit in the front third (27), or across the housing joint (16).
2. **Round green boards everywhere.** Seen instead: a square black board (27, 28, 36), a D-shaped
   green sensor board (20), a notched near-round main board (16), and an aluminium IR board that is
   a rounded rectangle with a keyhole cut-out, white on the LED side and bare metal behind (22, 23).
3. **LED board as a disc in front of the lens.** It is an annulus or a cut-out plate around the
   lens (10, 19, 23).
4. **A dense, even LED ring by default.** Count and layout vary widely: 18 with a gap (10), two
   only (12, 23), two concentric rings (14). Boards also carry empty LED footprints (23).
5. **No light barrier.** Every camera has one: a stepped collar to the window (10, 14) or a foam
   ring plus foam strip (19, 21). Without it IR reflects off the window into the lens.
6. **Forgetting the light sensor.** It is a visible part: a clear bullet-shaped component in the
   LED ring (10), or a small lensed hole below the main lens with its own pinhole in the front
   plate and its own wires (12, 13, 19).
7. **A printed black mask with LED holes.** Neither camera has one. The Lorex window is clear over
   a black board (10); the Hikvision uses an opaque plate with a collar (13) over separately sealed
   optics (12).
8. **Lens as a bare cylinder on the board.** It sits in a square plastic holder with two diagonal
   screws that is also the IR-cut switcher, with an actuator block on one side and a two-wire lead
   (21). The sensor board shows the matching two-tab footprint (36).
9. **Decorative heat-sink fins.** None found. Heat goes into flat aluminium plates and the
   casting (17, 19, 20, 22).
10. **Standoffs and screws.** Boards sit on four corner screws into standoffs (20, 28). The LED
    board has its own posts from the sensor board (33) and its screws show from the front (10, 14).
    Housing screws are four, at the corners, in cast or moulded bosses (12, 17, 27). Tube screws
    are long self-tappers (11); metal housing screws are short pan-head machine screws (25).
11. **Seals.** Flat white silicone gasket with four pierced ears on the split housing (25); thin
    black O-ring with four lobes on the tube (29); rubber grommet or block where the cable enters
    (29, 34). Old sealant and white corrosion are visible on a used unit (12).
12. **Desiccant.** A loose printed paper sachet in the tube (29, 32).
13. **Connectors and cable routing.** White wire-to-board connectors throughout (16, 18, 27). Four
    loose wires in the analog camera (27, 29); a rainbow of many thin wires to one wide plug in the
    IP camera (16). The sensor link is a wide brown flat-flex cable (15, 16). The IR board gets a
    four-wire black lead (18, 22) and the IR-cut a thin red/black pair (20, 21).
14. **Pigtail.** Not one cable into a gland nut. It is a short tail splitting into an RJ45 socket
    and a DC jack, sometimes a third pod (01, 34, 38), sealed by a rubber block, clamp ring and
    ferrule inside the bracket foot (34, 35).
15. **Label.** A white paper sticker on the underside of the body, with a separate QR sticker on
    the Hikvision (26), or a silver sticker on the side of the tube on the Lorex (32). Internal
    boards carry white barcode stickers (16, 18, 22).
16. **Finish and colour.** Matt white paint that chalks and scuffs (01); inside faces are bare
    grey aluminium (17, 19); the black front is glossy on the plate and matt on the casting
    (13, 12); logos are grey print on the shield or body side (01, 40).
17. **Sunshield.** A thin curved sheet, open underneath, not a thick visor or a full sleeve. A long
    slot in a recessed oval takes one screw, so the shield slides fore and aft and is clamped by
    that screw (01, 39). It overhangs the front (40).
18. **Bracket joint.** Not a plain ball on a stick. The Lorex has a base, a knurled locking ring
    for pan, a fork hinge with a cross screw and a toothed arc for tilt, and a split collar with a
    clamp screw for roll, with the cable through the centre (30, 31). The Hikvision arm has hinge
    screws on its sides and a round base with screw holes (39). Where a ball joint is used it sits in a split
    socket that also holds the cable seal (35).
