# Turret camera hardware references

Reference images of real turret ("eyeball") CCTV and IP cameras, collected 2026-12-24 so the 3D camera model can be checked against real hardware.

The image files live in `.reference/hardware/` (40 files, about 15 MB). That folder is ignored by git (`/.reference` in `.gitignore`), so the files are local only. To get them back on another machine, download each "direct image URL" from the table below.

Three things to know before using the set:

1. **Not every file is a photograph.** Manufacturer product shots are almost always CGI renders. They are accurate for shape, layout and logo placement, but they hide dirt, parting lines, screw heads and real surface finish. The "Kind" column says which is which. Trust the photos over the renders when they disagree.
2. **Six files are analog (coax) turrets, not IP.** They are marked "analog". The housings are the same mechanical family as the IP models from the same makers, and they were the only hand-held macro and disassembly photos that could be downloaded at full size.
3. **All ratios below were measured in pixels on these images.** Most views are oblique, so treat every ratio as plus or minus 10 percent. The only millimetre figures come from text printed in two of the images (files 14 and 21).

## Reference table

| # | File | Kind | Maker and model | What it shows | Source page | Direct image URL |
|---|------|------|-----------------|---------------|-------------|------------------|
| 01 | `01-dahua-ipc-hdw2449t-s-il-white-front.png` | render | Dahua IPC-HDW2449T-S-IL | White, front view from slightly below. Logo on base band, "UP" embossed on ball, mic pinhole, rectangular lens window, two emitter windows (one drawn red, one warm white), push tab on base rim. | https://www.dahuasecurity.com/products/All-Products/Network-Cameras/WizSense-Series/2-Series/4MP/IPC-HDW2449T-S-IL | https://material.dahuasecurity.com/uploads/cpq/prm-os-srv-res/smart/formal/Product/HQ/1_0_01_04_38799/ProductImage/1_0_01_04_38799_526954782_crop.png |
| 02 | `02-dahua-ipc-hdw2449t-s-il-white-three-quarter.png` | render | Dahua IPC-HDW2449T-S-IL | White, three-quarter view. Shows the oblique cut of the shroud and the bezel ring around the black face. | same as 01 | https://material.dahuasecurity.com/uploads/cpq/prm-os-srv-res/smart/formal/Product/HQ/1_0_01_04_38799/ProductImage/1_0_01_04_38799_526955256_crop.png |
| 03 | `03-dahua-ipc-hdw2449t-s-il-black-three-quarter.png` | render | Dahua IPC-HDW2449T-S-IL (black) | Same model in black. Body, bezel and face are all black; logo turns white. | same as 01 | https://material.dahuasecurity.com/uploads/cpq/prm-os-srv-res/smart/formal/Product/HQ/1_0_01_04_38799/ProductImage/1_0_01_04_38799_526954794-Black_crop.png |
| 04 | `04-hikvision-colorvu-turret-white-three-quarter-ad.jpg` | render inside a reseller ad | Hikvision, current fixed turret with hybrid light (exact model not stated in the image) | White three-quarter view. Black round face with rectangular lens window on top and a pill-shaped emitter window below. Thin flat base flange, logo on the side of the shroud. | https://www.flickr.com/photo.gne?id=52472226485 | https://live.staticflickr.com/65535/52472226485_20bf7c5e19_b.jpg |
| 05 | `05-hikvision-ds2cd2352-exir-grey-front-ad.jpg` | product shot inside a reseller ad | Hikvision DS-2CD2352-I, grey ("B") variant | Dark grey body. Older EXIR face: body-coloured face with two round windows (lens left, square EXIR emitter right) and a small sensor dot below. Knurled edge on the face disc. | https://www.flickr.com/photo.gne?id=33536672806 | https://live.staticflickr.com/2939/33536672806_797c5ba531_b.jpg |
| 06 | `06-hikvision-ds2cd2342wd-front-with-pigtail.jpg` | photo | Hikvision DS-2CD2342WD-I | Front view on a table with the pigtail. Off-white body, logo on trim ring, two round windows, sensor dot, grey cable ending in RJ45 socket and DC barrel socket. | https://networkcameratech.com/hikvision-ds-2cd2342wd-i-outdoor-turret-camera-review | https://networkcameratech.com/wp-content/uploads/2017/04/Hikvision-DS-2CD2342WD-I-front-view.jpg |
| 07 | `07-hikvision-ds2cd2342wd-side-trim-ring-off.jpg` | photo | Hikvision DS-2CD2342WD-I | Side view with the trim ring lifted off. Shows the cast metal base plate, the conical shroud, and the separate trim ring that carries the logo. | same as 06 | https://networkcameratech.com/wp-content/uploads/2017/04/Hikvision-DS-2CD2342WD-I-side-view.jpg |
| 08 | `08-hikvision-ds2cd2342wd-base-plate-and-ball-rear.jpg` | photo | Hikvision DS-2CD2342WD-I | Base plate from above with trim ring off. Bare cast aluminium, three screw ears, cable slots, rear of the ball with moulded ribs and the cable leaving its centre. | same as 06 | https://networkcameratech.com/wp-content/uploads/2017/04/Hikvision-DS-2CD2342WD-I-side-and-back.jpg |
| 09 | `09-hikvision-ds2cd2342wd-underside-base-cable-exit.jpg` | photo | Hikvision DS-2CD2342WD-I | Underside (mounting side). Three screw holes, side cable notch, cast part marks, pigtail with moulded Y split. | same as 06 | https://networkcameratech.com/wp-content/uploads/2017/04/Hikvision-DS-2CD2342WD-I-back-view.jpg |
| 10 | `10-hikvision-ds2cd2342wd-installed-no-trim-lock-screw.jpg` | photo | Hikvision DS-2CD2342WD-I | Installed on timber, seen from below, trim ring removed. Three mounting screws through ears, the small lock screw that clamps the ball, close view of the EXIR emitter lens and of the knurled face disc. Has an annotation arrow drawn on it. | same as 06 | https://networkcameratech.com/wp-content/uploads/2017/04/Hikvision-DS-2CD2342WD-I-adjustment-set-screw.jpg |
| 11 | `11-hikvision-ds2cd2342wd-installed-from-below.jpg` | photo | Hikvision DS-2CD2342WD-I | Same install with the trim ring on. The best single "seen from below" reference for the classic shape. | same as 06 | https://networkcameratech.com/wp-content/uploads/2017/04/Hikvision-DS-2CD2342WD-I-on-test-platform.jpg |
| 12 | `12-hikvision-turbohd-turret-face-macro.jpg` | photo, analog | Hikvision Turbo HD turret (model not legible) | Hand-held macro of the modern Hikvision face. Flat glossy black glass, recessed rounded-rectangle lens well with concentric ridges, small lens, pinhole on the right of the well. Grey BNC and DC pigtail in the foreground. | https://ifesolox.com/products/dahua-ir-eyeball-hdcvi-color-camera-2-8mm-2mp-lens-brand-new | https://ifesolox.com/cdn/shop/files/IMG_20230704_154932_387_c92a5300-dec9-4bd7-a93e-332393049e9a.jpg?v=1688486488&width=1445 |
| 13 | `13-dahua-hac-t1a21-face-macro.jpg` | photo, analog | Dahua DH-HAC-T1A21P | Macro of a budget face: one glossy black disc covers the whole face, lens behind a raised clear ring in the centre, one sensor dot below. Light-grey logo printed on the base band. | same as 12 | https://ifesolox.com/cdn/shop/files/IMG_20230705_132637_412.jpg?v=1688561692&width=1445 |
| 14 | `14-dahua-hac-t1a21-side-on-box-with-size-label.jpg` | photo, analog | Dahua DH-HAC-T1A21P | Rear and side of the housing, with the box label that prints "Size: 102mm*98mm*72mm" and "Weight: 0.14kg". Shows the base band, parting line and smooth shroud. | same as 12 | https://ifesolox.com/cdn/shop/files/IMG_20230705_132718_899.jpg?v=1688561693&width=1445 |
| 15 | `15-uniview-ipc3622le-three-quarter.png` | render | Uniview IPC3622LE-ADF28K-WP-L | White three-quarter view. Body-coloured face with a black rounded-rectangle lens window and a white pill emitter window, knurled bezel edge, UNV logo on shroud, mic pinhole at top of face. | https://www.uniview.com/Products/Network_Cameras/Owlview_Series/ | https://www.uniview.com/res/202612/08/20261208_2759700_IPC3622LE-ADF28K-WP-L_1246575_651984_0.png |
| 16 | `16-uniview-tec-ipt4b28x-three-quarter.jpg` | render | Uniview Tec IPT4B28X | White. Body-coloured face with two separate windows stacked vertically (lens above, IR below, the two merging into a figure-eight), mic pinhole at right, knurled bezel, lock screw visible on base band. | https://www.univiewtechnology.com/product-category/ip-security-cameras/turret-cameras/ | https://www.univiewtechnology.com/wp-content/uploads/2024/02/IPT4B28X.jpg |
| 17 | `17-uniview-varifocal-turret-front-desk.jpg` | photo | Uniview motorized-lens turret (model not stated) | On a desk, front view. Full black glass face inside a white knurled bezel, base band with a chevron step line, UNV logo (upside down, as for ceiling mounting), lock screw hole, arrow mark, white pigtail. | https://nellyssecurity.com/blogs/articles/uniview-motorized-lens-ip-security-cameras-review-and-product-demo | https://legacy.nellyssecurity.com/media/magefan_blog/UNV_Motorized_Lens-turret-col-12.jpg |
| 18 | `18-uniview-ipc3614sr-with-retail-box.webp` | photo | Uniview IPC3614SR-ADF40KM-H | Camera sitting on a shelf next to its box, base down. Grey logo patch on the base band, lock screw, figure-eight windows, mic pinhole. | https://www.xlrsecurity.com/product/ipc3614sr-adf40km-h/ | https://www.xlrsecurity.com/wp-content/uploads/2023/06/Uniview-4MP-Turret-Showcase-1x1-crop-600x600.webp |
| 19 | `19-uniview-turret-installed-ceiling-from-below.jpg` | photo | Uniview turret from an NVR kit (model not stated) | Installed on a textured ceiling, seen from below at close range. Wide base flange, conical shroud with oblique cut, dark gap around the ball, figure-eight windows, dark-grey logo. | https://nellyssecurity.com/blogs/articles/best-wired-security-camera-system-unv-kit | https://legacy.nellyssecurity.com/media/magefan_blog/unv-all-in-one-kit-cam.jpg |
| 20 | `20-uniview-ipc3614sr3-dual-light-on-junction-box.webp` | photo | Uniview IPC3614SR3-ADF28KMC-DL | Installed on a white junction box under a soffit, with a hand for scale. Matt textured black face, knurled black bezel, lens window above a twin-emitter window, lock screw on base band, two grey cable glands on the box. | https://www.xlrsecurity.com/blog/uniview-4mp-dual-light-turret-camera-review/ | https://www.xlrsecurity.com/wp-content/uploads/2023/03/IPC3614SR3-ADF28KMC-DL-Installed-Outside-Office.webp |
| 21 | `21-reolink-rlc520a-dimensions-three-quarter.png` | render with dimensions | Reolink RLC-520A | White three-quarter view with printed dimensions "105 mm" wide and "95 mm" tall. Body-coloured snout with a black face panel, lens ringed by small IR LEDs (drawn lit pink), sensor and mic slot below, "UP" on the ball. | https://reolink.com/product/rlc-520a/ | https://home-cdn.reolink.us/wp-content/assets/tespecs/rlc-520a-1.png |
| 22 | `22-tplink-vigi-c440-three-quarter.jpg` | render | TP-Link VIGI C440 | White three-quarter view. Round black face, large central lens barrel, two white-light emitters left and right, two pinholes above the lens, heavily knurled bezel, logo on shroud. | https://www.vigi.com/us/business-networking/vigi-network-camera/vigi-c440/ | https://static.tp-link.com/upload/image-line/1_large_20220727093914j.jpg |
| 23 | `23-scw-deputy-8-v5-front.jpg` | render | SCW Deputy 8.0 v5 (26DF8-V5) | White, straight front view. Rectangular lens window with a light outline, twin round emitters in a pill window, mic pinhole at right, knurled bezel, hex lock screw below the logo. | https://www.getscw.com/knowledge-base/dome-cameras-vs-bullet-cameras | https://www.getscw.com/media/catalog/product/d/e/deputy_straight.jpeg |
| 24 | `24-amcrest-ip5m-t1179ew-three-quarter.jpg` | render | Amcrest IP5M-T1179EW-AI-V3 | White three-quarter view. Same housing family as the Dahua in 01 to 03: push tab on base rim, "UP" on ball, mic pinhole at top of face, rectangular lens window. | https://www.amazon.com/Amcrest-5-Megapixel-Surveillance-NightVision-IP5M-T1179EW-AI-V3/dp/B083G9KT4C | https://m.media-amazon.com/images/I/51G5lL0jOsL._AC_SL1500_.jpg |
| 25 | `25-lorex-e863sdb-black-under-soffit.jpg` | render (scene is CGI) | Lorex E863SDB (H12 4K turret, black) | Black camera under a soffit, seen from below. Lit status arc above the lens, two emitter windows either side, push tab on rim, white logo, grey cable leaving along the surface. | https://www.lorex.com/products/e863sd-4k-ip-dome-camera | https://www.lorex.com/cdn/shop/files/E863SDB-Ceiling-Dayjpg.jpg?v=1763085214&width=1445 |
| 26 | `26-annke-c500-front.jpg` | photo | Annke C500 (I51DF) | Front view on a white surface. Full glossy black face with visible reflections, large lens barrel, white bezel, base band with parting line. | https://www.mbreviews.com/annke-c500-turret-camera-review-i51df/ | https://www.mbreviews.com/wp-content/uploads/2020/11/annke-c500-turret-camera-1.jpg |
| 27 | `27-annke-c500-side.jpg` | photo | Annke C500 | True side view. Best profile reference: base band height, shroud cone, how far the ball and face project, logo position (upside down), small vertical mark on the base band. | same as 26 | https://www.mbreviews.com/wp-content/uploads/2020/11/annke-c500-turret-camera-3.jpg |
| 28 | `28-annke-c800-and-c500-pair-front.jpg` | photo | Annke C800 and C500 | Two turrets side by side, with a pigtail in front. Shows unit-to-unit consistency and the pinhole at the top of the black face. | https://www.mbreviews.com/annke-c800-4k-camera-review/ | https://www.mbreviews.com/wp-content/uploads/2021/06/annke-c800-4k-camera-2.jpg |
| 29 | `29-annke-c800-ceiling-mounted-from-below.jpg` | photo | Annke C800 | Mounted on a ceiling junction plate, seen from below. Shallow depth of field. Shows the ball tilted well off axis and the black logo on the shroud. | same as 28 | https://www.mbreviews.com/wp-content/uploads/2021/06/annke-c800-4k-camera-1.jpg |
| 30 | `30-annke-c800-sd-reset-hatch-on-ball.jpg` | photo | Annke C800 | Macro of the back of the ball with the service hatch open: microSD slot, reset button, two hatch screws, bare cast metal under the paint, embossed "UP". | same as 28 | https://www.mbreviews.com/wp-content/uploads/2021/06/annke-c800-4k-camera-4.jpg |
| 31 | `31-annke-c800-internals-pcb-in-ball.jpg` | photo | Annke C800 | Ball opened from the front, main board in place. Confirms the ball is a metal cup with a threaded front rim. Internals only, not needed for the exterior model. | same as 28 | https://www.mbreviews.com/wp-content/uploads/2021/06/annke-c800-4k-camera-3.jpg |
| 32 | `32-hikvision-exir-turret-installed-vinyl-soffit.jpg` | photo | Hikvision EXIR turret (2xx2 generation, exact model not stated) | Wide shot of an install under a white vinyl soffit at a house corner. Camera is small in frame. Shows real scale against building parts and a dark conduit run to the camera. | https://ipcamtalk.com/threads/install-advice-under-soffit-for-dome-camera-i-botched-my-1st-install-pics.13109 | https://uploads.tapatalk-cdn.com/20160907/15610a19e5f658dd0a7b3547642954d8.jpg |
| 33 | `33-hikvision-ds2cd2332-installed-stucco-wall.jpg` | photo | Hikvision DS-2CD2332-I | Wall-mounted on stucco. Pigtail connector hanging out from under the base, not hidden. Twin round windows reflecting the sky. | https://www.cctvforum.com/topic/37870-hikvision-ds-2cd2332-i-mounting-on-a-wall/ | https://s3.us-east-2.amazonaws.com/cc4m/monthly_2018_12/IMG_6793.thumb.JPG.138675b6ccb9231879c67abcf23fcef0.JPG |
| 34 | `34-hikvision-turret-installed-wall-lowres.png` | photo, low resolution | Hikvision turret, modern black-face type (model not stated) | Wall-mounted on render. Blurry, but shows the overall silhouette and the black face disc of the current generation in real light. | https://www.reddit.com/r/Hikvision/comments/hn40po/firsttime_diy_hikvision_cctv_install_any_advice/ | https://i.redd.it/fclt8oy5mb0h1.png |
| 35 | `35-ubiquiti-g6-turret-installed-soffit-wide.jpg` | photo | Ubiquiti UniFi G6 Turret | Wide shot under a white painted soffit on a brick house, in sunlight. Camera is small in frame. Good for scale, real shadowing and how white the body reads outdoors. | https://reddit.com/r/Ubiquiti/comments/1og49z2/just_wanted_to_share_my_g6_turret_mount | https://i.redd.it/osndea2i1cxf1.jpg |
| 36 | `36-black-turret-installed-vented-soffit-from-below.jpg` | photo | Black turret posted in r/Ubiquiti (maker and model not stated; no logo visible) | Sharp close view from below on a perforated metal soffit. Black body, white ring around the face, rectangular lens window, pill emitter below, slot above the lens, two pinholes, fingerprints and smears on the front glass. | https://reddit.com/r/Ubiquiti/comments/1seam9t/camera_install_diy | https://i.redd.it/beyo7r27rmtg1.jpg |
| 37 | `37-hikvision-turret-junction-box-aftermarket.jpg` | photo | Third-party junction box J-BOX01HK for Hikvision DS-2CD2312-I / DS-2CD2332-I | Grey cast junction box, inside view, plus its retail label with a line drawing and printed size "130.2mm (D) x 32.5mm (H)". | same as 32 | https://uploads.tapatalk-cdn.com/20160920/021e451da0c9bf92c1f90a1bbf2ebbd5.jpg |
| 38 | `38-analog-grey-turret-installed-drop-ceiling.jpg` | photo, analog | CCTV Camera Pros HD-over-coax turret (dark grey) | Installed in the corner of a drop ceiling, seen from below. Old-style face: lens in the centre ringed by many small IR LEDs behind a clear cover. | https://www.cctvcamerapros.com/Turret-Security-Cameras-s/1431.htm | https://www.cctvcamerapros.com/v/images/installation/turret-camera-office-installation.jpg |
| 39 | `39-analog-grey-turret-disassembled-base-ball-rings.jpg` | photo, analog | same as 38 | Fully taken apart on a ceiling tile: base ring with three screw bosses and three sprung pads, the bare ball with its cable, the shroud, and the thin lock ring. Has an orange annotation arrow. | same as 38 | https://www.cctvcamerapros.com/v/images/installation/turret-surveillance-camera.jpg |
| 40 | `40-analog-grey-turret-ball-seated-rings-off.jpg` | photo, analog | same as 38 | Ball sitting in the base with shroud and lock ring beside it. Shows that the ball is a nearly complete sphere and how much of it the shroud normally hides. | same as 38 | https://www.cctvcamerapros.com/v/images/installation/ceiling-tile-install-turret-camera.jpg |

## What real turrets look like

### Overall build

A turret is three visible parts stacked on the mounting surface (files 07, 39, 40):

1. A **base**: a short cylinder or slightly tapered band that sits flat on the ceiling. On metal models it is a cast plate with three screw ears (08, 09, 10). The visible outside of the base is usually a separate snap-on or twist-on trim ring (07).
2. A **shroud** (also called the cowl or socket): a truncated cone that narrows away from the ceiling and holds the ball. Its open end is cut at an angle, not square, so one side is long and the other short (02, 19, 24, 27).
3. A **ball**: a nearly complete sphere (39, 40) with one flat face cut across it. Only part of it shows below the shroud.

There is no visible neck or arm. The ball sits inside the shroud with a dark gap around it (11, 19).

### Proportions

Measured in pixels on the images listed. Base diameter is taken as 1.00.

| Quantity | Ratio to base diameter | Measured on |
|----------|------------------------|-------------|
| Ball diameter | 0.65 to 0.75 | 01, 06, 11, 27 |
| Flat face diameter (including bezel) | 0.55 to 0.65, which is 0.85 to 0.90 of the ball diameter | 01, 06, 26, 23 |
| Total height, ceiling to lowest point of the ball when aimed about 30 degrees down | 0.70 to 0.90 | 21 (95 / 105 = 0.90), 14 (72 / 102 = 0.71), 27 |
| Base band height (the cylinder against the ceiling) | 0.12 to 0.20 | 27, 17, 02, 19 |
| Shroud height on its long side | 0.35 to 0.45 | 27, 02, 07 |
| Shroud height on its short side | 0.10 to 0.20 | 27, 02, 24 |

Absolute size: the two printed figures are 105 mm wide by 95 mm tall (Reolink RLC-520A, file 21) and 102 by 98 by 72 mm (Dahua HAC-T1A21, file 14). The hand in file 20 agrees: the base is roughly a palm wide. A fixed-lens turret is therefore about 100 to 110 mm across at the base. The matching junction box in file 37 is printed as 130 mm across and 32.5 mm deep, so a junction box is wider than the camera base it carries on older Hikvision models; on file 20 the box is close to the same width as the base.

How much of the ball shows: with the camera aimed 20 to 40 degrees off the ceiling normal, roughly 40 to 55 percent of the ball surface is visible, nearly all of it on the side the camera faces. On the opposite side the shroud's long edge covers the ball almost to the face bezel (02, 24, 27). Looking straight at the face, the visible part is the face disc plus a crescent of ball above it (01, 23).

The face is large. It is not a small lens porthole on a big ball. The flat face takes up most of the ball's diameter, so from the front the ball reads as a thick disc with a rounded back (26, 28, 12).

### Colours and finishes

- **White is the default.** Of the 40 files, 31 show a white or off-white body. In photographs the white is slightly warm or grey, not pure white, and it picks up colour from surroundings (06, 11, 19, 32, 35). Renders show a cleaner, cooler white than the photos do (compare 02 with 19).
- **Black** exists as a catalogue variant for most makers (03, 25, 36). In this set, 3 files show black IP turrets.
- **Dark grey** ("anthracite") is a less common variant: 1 IP example (05) plus the three analog files (38 to 40).
- The exterior finish is satin to matt powder coat or moulded plastic. No glossy bodies appear anywhere in the set. The only glossy surface is the front glass (12, 13, 26, 36). File 20 shows a face that is matt and visibly textured instead of glossy.
- Under the paint, metal-bodied models are bare cast aluminium, visible wherever the trim is off (08, 09, 10, 30).

### Face layout

Four distinct face styles appear. A model should pick one, not blend them.

**A. Twin round windows on a body-coloured face (older Hikvision EXIR, 2014 to 2019).** Files 05, 06, 10, 11, 33.
- The face disc is the same colour as the body.
- Two round black windows side by side, each about 0.33 of the face diameter, centres about 0.40 of the face diameter apart, both in the upper two thirds of the face.
- Left window: the lens, a small glass element deep inside a black cone.
- Right window: one EXIR emitter. It is a square clear plastic lens block about half the window diameter, with a yellow LED die visible in the middle and two or three small screw heads around it (10 is the clearest).
- One small round sensor window, about 0.06 of the face diameter, centred low between the two big windows.
- No microphone hole on these models.

**B. Stacked windows on a body-coloured face (Uniview).** Files 15, 16, 18, 19.
- Lens window above, emitter window below, either as two circles that merge into a figure-eight (16, 18, 19) or as a rounded rectangle above a pill (15).
- Each window is about 0.35 to 0.40 of the face diameter.
- One microphone pinhole at the right edge of the face (16, 18) or at the top (15).

**C. Full black face with a rectangular lens window (current Dahua, Hikvision, Amcrest, SCW, black Uniview).** Files 01 to 04, 12, 20, 23, 24, 36.
- The whole face inside the bezel is one black disc.
- A rounded-rectangle window sits in the upper half: about 0.55 to 0.65 of the face diameter wide and 0.30 to 0.40 tall. It is a recessed well, not a flush print: the photos show a raised rim and stepped or ridged walls leading down to the lens (12, 36).
- The lens itself is small: its front glass is only about 0.12 to 0.18 of the face diameter (12, 23, 24). On dual-light models the well also holds a diffuser strip along its bottom edge (01, 23).
- Emitters sit in the lower third: either one pill-shaped window about 0.40 of the face diameter wide (04, 36) or two round or squarish windows side by side, each about 0.12 to 0.15 of the face diameter (01, 20, 23). When there are two, one is IR and one is white light.
- Microphone: a single pinhole of about 0.01 to 0.02 of the face diameter, at the top centre of the face above the lens window (01, 24) or at the right edge level with the gap between lens and emitters (20, 23). File 36 shows two pinholes, lower left and lower right.
- No separate light sensor window is visible on this style in these images.

**D. Full black glass with a central lens (Annke, TP-Link VIGI, budget Dahua, Lorex, Reolink).** Files 13, 17, 21, 22, 25, 26, 28.
- One flat glossy black disc. The lens is in the centre behind a clear circle or raised ring, with a barrel about 0.30 to 0.40 of the face diameter and front glass about 0.15 to 0.20.
- IR emitters are hidden behind the black glass and cannot be seen when off (13, 26, 28). This is the "printed mask" look: opaque black everywhere except a clear circle for the lens. In real photos the black glass shows strong reflections of the room (26, 17).
- Visible exceptions: VIGI has two white-light windows at 9 and 3 o'clock (22); Lorex has two small windows and a lit arc (25); Reolink draws 18 small IR LEDs in two arcs around the lens, with a sensor and a mic slot below (21).
- One pinhole or sensor dot, below the lens (13) or at the top of the face (28).

The very old style, a ring of 20 to 30 exposed 5 mm LEDs around the lens (38 to 40), only appears on the analog cameras here. It should not be used for a current IP turret.

### Bezel, trim and locking ring

- The rim around the face is a **threaded bezel ring** that screws onto the front of the ball. On many models its outer edge is knurled with fine straight axial ribs: clearly on 05, 10, 11, 16, 17, 20, 22, 23, less clearly on 15. On Dahua, Amcrest, Annke and Reolink the same ring is smooth (01, 24, 26, 21).
- The bezel is body-coloured in every white example, except file 20 where a white body carries a black bezel. File 36 (black body) has a white ring around the face.
- The **ball is not held by a visible knurled collar** on current models. It is clamped inside the shroud and locked by one small screw on the base band or shroud: a cross-head screw on a tab (10), a recessed screw in a round hole (16, 17, 18, 20), or a hex screw (23). Dahua-family housings instead have a "PUSH" release tab on the base rim (01, 02, 24, 25).
- Only the analog camera has a loose lock ring: a thin plain ring that twists onto the base to trap the shroud (39, 40). It is smooth and body-coloured.
- The base trim on the older Hikvision is a separate plain ring that hides the cast plate and its screws (07 versus 11).

### Seams and parting lines

- One clear horizontal seam between the base band and the shroud on every model (02, 14, 17, 26, 27). It is a fine shadow line, sometimes with a slight step in diameter.
- A second seam where the bezel ring meets the ball (02, 12, 26).
- The gap between ball and shroud is a dark shadow band a few millimetres wide, widest on the side the ball is tilted away from (11, 19, 29).
- Uniview bases have a decorative chevron step line across the base band (17).
- No visible mould lines on the ball or shroud in any photo.

### Screws

- Mounting screws: three, through the base plate, at roughly 120 degrees (08, 09, 10, 39). They are **hidden** once the trim ring or shroud is on. A finished, installed turret shows no mounting screws (11, 19, 29, 35, 36).
- The only screw visible on an assembled camera is the single lock screw described above (16, 17, 18, 20, 23).
- A service hatch on the back or underside of the ball, held by two small screws, covers the microSD slot and reset button (30). It faces the ceiling in normal use and is not seen from below.

### Labels and logos

- One maker logo, printed flat (not embossed), on the base band or on the lower shroud, centred on the side the camera faces. Dark grey or black on white bodies (01, 06, 17, 19, 22, 24), white on black bodies (03, 25).
- The logo is oriented for ceiling mounting. When the camera is stood on a desk base-down the logo is upside down (17, 18, 26, 27).
- Logo width is roughly 0.20 to 0.30 of the base diameter (01, 06, 19).
- "UP" is embossed into the ball itself, above the face, on Dahua, Amcrest, Hikvision, Lorex, Reolink and Annke (01, 02, 21, 24, 25, 30). It is shallow and body-coloured, only visible in raking light.
- Small moulded marks on the base band: an arrow or triangle (17, 23), a short vertical tick (27).
- No rating stickers are visible on the exterior from below. Label data is on the box (14) or on the hidden side.

### Cable exit

- A single round cable, about 5 to 6 mm thick, leaves the centre rear of the ball (08), passes through the base, and exits either straight into a hole in the ceiling or sideways through a notch in the base rim (09, 33).
- It ends in a short pigtail, roughly 250 to 400 mm long (06, 09). On IP models the pigtail splits at a moulded Y block into an RJ45 socket with a threaded weatherproof collar and a 12 V DC barrel socket (06, 09). Analog models split into BNC and DC (12).
- The pigtail is light grey or white on white cameras (06, 17, 28) and is not colour-matched exactly: it reads greyer than the body.
- In a clean install the pigtail is pushed into the ceiling or a junction box and nothing shows (11, 19, 36). In a rough install the connector hangs out beside the base (33) or the cable runs along the surface (25, 29, 32).
- A junction box, when used, is a short cylinder the same colour as the camera with one or two cable glands or threaded side ports (20, 37).

## Likely mistakes in a from-memory model

Check each item against the named files.

- [ ] **Ball too small or lens too large.** The ball should be 0.65 to 0.75 of the base diameter, and the face should be 0.85 to 0.90 of the ball. The actual lens glass is only 0.12 to 0.20 of the face. Check 01, 12, 23, 26.
- [ ] **Shroud cut square.** The shroud opening must be cut at an angle so one side is two to three times taller than the other. A symmetric cup is wrong. Check 02, 24, 27.
- [ ] **A visible neck, stalk or gimbal arm.** There is none. The ball sits directly in the shroud. Check 11, 19, 40.
- [ ] **Too much ball showing.** A full hemisphere or more hanging below the shroud is wrong; about half the ball is hidden and the far side is covered nearly to the bezel. Check 27, 02, 19.
- [ ] **A domed or convex front.** The face is flat. There is no clear dome bubble; that is a different camera type. Check 12, 26, 27.
- [ ] **A ring of many small LEDs around the lens on a modern IP turret.** That is the old analog look (38). Current models have one or two large emitter windows (01, 05, 20, 23) or hide the LEDs behind black glass (13, 26). Reolink (21) is the one current exception in this set.
- [ ] **Lens window printed flush.** On black-face models the rectangular lens window is a recessed well with a raised rim and stepped walls. Check 12, 36, 24.
- [ ] **Face colour.** Decide which style is being modelled. Older Hikvision and most Uniview faces are body-coloured with black windows (06, 11, 16, 19). Current Dahua, Hikvision and Amcrest faces are black all over (01, 04, 24). Mixing them is wrong.
- [ ] **Missing microphone pinhole, or drawn too big.** It is a single hole about 1 to 2 percent of the face diameter. Check 01, 20, 23, 24. Older EXIR models have no mic and instead have a larger sensor dot at the bottom of the face (06, 10).
- [ ] **Sensor dot and mic hole confused.** The sensor on style A is about 0.06 of the face diameter, glassy and dark green or black (10, 11). The mic is far smaller and is just a hole (01, 24).
- [ ] **A chunky knurled locking collar between ball and base.** Not present on current models. Knurling, where it exists, is on the bezel around the face only. Check 10, 17, 20, 22 for knurled bezels and 01, 26 for smooth ones.
- [ ] **Bezel in a contrasting colour.** It matches the body in nearly every case (01, 11, 17, 26). The exceptions are 20 and 36.
- [ ] **Visible mounting screws on the assembled camera.** They are hidden under the trim or shroud. Only one small lock screw shows, if any. Check 11, 19, 29 against 10.
- [ ] **Missing seam between base band and shroud.** There should be one fine horizontal line all the way round. Check 14, 17, 26, 27.
- [ ] **Body too white, too glossy, or too uniform.** Real bodies are satin and slightly warm or grey, and the front glass is the only glossy part. Check 06, 19, 26, 35. Do not copy the surface look of the renders (01 to 03, 22, 24).
- [ ] **Front glass too clean.** Real glass shows reflections of the surroundings and smears. Check 17, 26, 36.
- [ ] **Logo missing, embossed, or on the ball.** It is a flat print on the base band or shroud, upright when ceiling-mounted. Check 01, 11, 19, 25. The only thing on the ball is a shallow embossed "UP" (01, 24, 30).
- [ ] **No gap shadow around the ball.** There should be a dark recess between ball and shroud. Check 11, 19.
- [ ] **Cable missing or wrong.** If a cable is shown it is one round grey or white lead leaving at the base rim, not a coiled or flat cable, and not from the side of the ball. Check 06, 09, 29, 33. If a pigtail is shown it has two connectors, RJ45 and DC barrel (06, 09).
- [ ] **Junction box modelled as part of the camera.** It is an optional separate cylinder under the base, with gland ports on its side. Check 20, 37.
- [ ] **Base too tall or too thin.** The base band is 0.12 to 0.20 of the base diameter tall. A paper-thin flange only fits the older Hikvision trim (05, 11); a thick puck fits none of them. Check 27, 17, 19.
- [ ] **Overall size.** The base should be about 100 to 110 mm across. Check 21, 14, and the hand in 20.

## Gaps in this set

- **Axis**: no Axis turret image was kept. The Axis images that turned up were dome cameras, a different form.
- **Hikvision DS-2CD23xx G2 family**: no first-party product photos. The Hikvision site sits behind a script challenge that plain HTTP clients cannot pass, so the current generation is covered only by a reseller ad (04), an analog sibling with the same face (12), and a blurry install photo (34).
- **Wikimedia Commons**: the search API returned rate-limit and "search too busy" errors and the image host refused requests, so nothing from Commons is included.
- **iFixit**: no turret camera teardown exists there (its only security camera teardown is a battery camera).
- **IPCamTalk full-size attachments**: the forum serves only 100-pixel thumbnails without a login, so its many owner photos of Dahua and Hikvision turrets could not be collected.
- **Macro of a current IP dual-light face**: file 36 is the sharpest real photo of one, but its maker is unknown. There is no real macro of a branded Dahua or Hikvision IP dual-light face, and no real close-up of a microphone hole or of a current-model lock screw.
- **Underside and base plate of a current plastic-bodied model**: the only base and cable-exit photos are of the 2017 metal-bodied Hikvision (07 to 10) and the analog unit (39, 40).
