# CCTV dome camera: hardware reference photos

Reference set for modelling a vandal-resistant varifocal dome camera against real hardware rather than memory.

- **Local folder:** `.reference/hardware/` (40 files, about 21 MB). It is git-ignored (`.reference/` in `.gitignore`) because the photos are third-party; **do not commit them**. To rebuild the folder, download each "direct image URL" below.
- **Collected:** 2026-12-24. Files were re-encoded for convenience: WebP converted to PNG, anything over 2400 px on the long side scaled down to 2400 px. Smallest kept file is 1080 px on the long side.
- **Licences:** iFixit guide photos are CC BY-NC-SA 3.0; Wikimedia Commons files carry the licence shown; manufacturer and retailer images are all-rights-reserved and are here for private visual reference only.
- **Caveat on product shots:** the Axis, Hanwha and Dahua press images (01 to 11) are retouched or fully rendered. Trust them for shape, proportion and part breaks; trust the real photos (12, 13, 15 to 40) for finish, tint and reflections.
- **Coverage gaps:** no Bosch, Uniview or Avigilon image made it in (their product pages returned 404 or script-only shells), and Wikimedia throttled most search queries, so the in-the-wild set is six photos. No teardown of a manual-lever varifocal was found; both teardowns are of real units (AvertX HD810 with a motorized lens, Vivotek FD8169).

## Photo table

| # | File | Source page | Direct image URL | Licence | What it shows |
|---|------|-------------|------------------|---------|---------------|
| 01 | `01-axis-p3265lve-wall-front-weathershield.png` | <https://www.axis.com/products/axis-p3265-lve> | [image](<https://www.axis.com/sites/axis/files/styles/square_1400x1400_/public/2022-01/1600_p3265-lve-w-weathershield-wall-front-2110.png.webp?itok=CTwJsr7_>) | (c) manufacturer, reference only | Axis P3265-LVE, wall-mounted with weathershield, straight-on into the clear bubble. Cylindrical drum base, flat trim face with 4 recessed Torx screws (3 visible), rectangular lens hood behind the bubble. (CGI-clean manufacturer image.) |
| 02 | `02-axis-p3267lv-ceiling-front.png` | <https://www.axis.com/products/axis-p3267-lv> | [image](<https://www.axis.com/sites/axis/files/styles/square_1400x1400_/public/2022-03/1600_ceiling-front-2112.png.webp?itok=kKsvyXuN>) | (c) manufacturer, reference only | Axis P3267-LV, ceiling-hung, low front view. Best single view of drum : bubble proportion, black gasket collar between white housing and bubble, grey pad-printed logo on a recessed badge, two screw pockets on the chamfer. |
| 03 | `03-axis-q3538lve-wall-three-quarter-weathershield.png` | <https://www.axis.com/products/axis-q3538-lve> | [image](<https://www.axis.com/sites/axis/files/styles/square_1400x1400_/public/2022-09/q3538lve_wall_weathershield_angle_left_2106-Productimage.png.webp?itok=bJNBNxdF>) | (c) manufacturer, reference only | Axis Q3538-LVE on a wall, three-quarter, with weathershield. Shows how far the bubble stands proud in side view and the screw positions on the trim. |
| 04 | `04-axis-tp3821e-casing-white-trim-ring-alone.png` | <https://www.axis.com/products/axis-p3267-lv> | [image](<https://www.axis.com/sites/axis/files/styles/square_1400x1400_/public/2023-01/tp3821e_casing_white_2212.png.webp?itok=OvmEDx1t>) | (c) manufacturer, reference only | Axis TP3821-E casing alone (the white cover/trim with the bubble removed): cylindrical wall, chamfered lower edge, black inner collar with snap tabs, one side screw pocket. |
| 05 | `05-axis-tp3824e-clear-bubble-alone.png` | <https://www.axis.com/products/axis-p3267-lv> | [image](<https://www.axis.com/sites/axis/files/styles/square_1400x1400_/public/2023-01/tp3824e_dome_clear_2212-Productimageswithcropping.png.webp?itok=DVvbUSWO>) | (c) manufacturer, reference only | Axis TP3824-E clear bubble alone. Hemisphere + short cylindrical skirt + wide flat mounting flange with screw bosses and keyed cut-outs. Wall thickness readable at the flange edge. |
| 06 | `06-axis-tq3807e-bubble-with-black-mask.png` | <https://www.axis.com/products/axis-q3538-lve> | [image](<https://www.axis.com/sites/axis/files/styles/square_1400x1400_/public/2023-01/tq3807e_dome_clear_2106.png.webp?itok=jHk_L-he>) | (c) manufacturer, reference only | Axis TQ3807-E bubble with factory black masking: only a vertical clear "orange-slice" window is left transparent. Shows that the bubble is the same hemisphere-plus-skirt shape even on premium models. |
| 07 | `07-hanwha-xnv8083r-three-quarter.png` | <https://www.hanwhavision.com/en/products/camera/network/dome/xnv-8083r/> | [image](<https://hvsgmpprdstorage.blob.core.windows.net/pim/XNV-8083R/09/XNV-9083R8093R8083R6083R_white_01_M.png>) | (c) manufacturer, reference only | Hanwha XNV-8083R three-quarter. Drum base, stepped concentric ridges on the trim cone, clear bubble, black tilt cradle with knurled barrel and rectangular lens hood, small IR LEDs dotted around the inside. |
| 08 | `08-hanwha-xnv8083r-front-low-angle.png` | <https://www.hanwhavision.com/en/products/camera/network/dome/xnv-8083r/> | [image](<https://hvsgmpprdstorage.blob.core.windows.net/pim/XNV-8083R/09/XNV-9083R8093R8083R6083R_white_04_F.png>) | (c) manufacturer, reference only | Hanwha XNV-8083R low front view into the bubble: lens hood, the two tilt-pivot bosses left/right, IR LEDs along the bottom arc, grey logo on the drum, two screw pockets. |
| 09 | `09-hanwha-xnv8083r-wall-mount-weathershield.png` | <https://www.hanwhavision.com/en/products/camera/network/dome/xnv-8083r/> | [image](<https://hvsgmpprdstorage.blob.core.windows.net/pim/XNV-8083R/09/XNV-9083R8093R8083R6083R_white_05_A.png>) | (c) manufacturer, reference only | Hanwha XNV-8083R wall/pole mounted with weathershield, side-on. Side silhouette of bubble protrusion and wall-mount orientation (lens tilted toward horizontal). |
| 10 | `10-dahua-hdbw2501r-three-quarter.png` | <https://www.dahuasecurity.com/products/hdcvi-products/hdcvi-cameras/pro-series/5mp/starlight/hac-hdbw2501r-z=s2> | [image](<https://material.dahuasecurity.com/uploads/image/20201130/DH-HAC-HDBW2501R-Z(-DP)S2_View_45left-logo2.png>) | (c) manufacturer, reference only | Dahua HAC-HDBW2501R-Z three-quarter. The other housing family: one-piece die-cast "helmet" cover (truncated sphere), deep vertical screw slots in the side, bubble emerging from the bottom, spherical black eyeball liner. Datasheet size Ø122 x 88.9 mm. |
| 11 | `11-dahua-hdbw2501r-front.png` | <https://www.dahuasecurity.com/products/hdcvi-products/hdcvi-cameras/pro-series/5mp/starlight/hac-hdbw2501r-z=s2> | [image](<https://material.dahuasecurity.com/uploads/image/20201130/DH-HAC-HDBW2501R-Z(-DP)S2_View_Front-logo2.png>) | (c) manufacturer, reference only | Dahua HAC-HDBW2501R-Z front. Two of the three recessed screw slots visible at about +/-60 degrees, U-notch for side cable exit at the top-rear edge, IR windows as two "ears" under the lens. |
| 12 | `12-avalonix-dahua-oem-front-into-bubble.jpg` | <https://www.cctvcameraworld.com/products/2k-vandal-resistant-dome-camera-motorized-zoom-audio.html> | [image](<https://cdn01.capitolcam.net/catalog/product/4/m/4mp-2k-dome-security-camera-vandal-resistant-front-avalonix_2.jpg>) | (c) retailer, reference only | Avalonix (Dahua OEM) 4MP vandal dome, front, real studio photo. Eyeball liner with circular lens opening, lens with fine knurled ring, two IR windows + small mesh mic/sensor port under the lens. |
| 13 | `13-avalonix-dahua-oem-side-three-quarter.jpg` | <https://www.cctvcameraworld.com/products/2k-vandal-resistant-dome-camera-motorized-zoom-audio.html> | [image](<https://cdn01.capitolcam.net/catalog/product/4/m/4mp-2k-dome-security-camera-vandal-resistant-side-avalonix_1.jpg>) | (c) retailer, reference only | Same camera, three-quarter from the side. Cable notch at the rear of the cover, screw slot, how the liner sits off-centre in the bubble when tilted. |
| 14 | `14-hikvision-ds2cd2742fwd-three-quarter-ir-ring.jpg` | <https://www.wave-electronics.com/ds-2cd2742fwd-izs-2-8-12mm-monitor> | [image](<https://www.wave-electronics.com/media/catalog/product/1/9/198198-main-cf3c8592843ea4c12a96b89af543126d000ac99e-5edc2b2f.jpg>) | (c) retailer/manufacturer, reference only | Hikvision DS-2CD2742FWD-IZS three-quarter (Ø140 x 99.9 mm). The "classic" look: horseshoe of roughly 30 through-hole 5 mm IR LEDs around the lens, red-tinted light sensor at the bottom, two-part housing with a visible seam, italic logo. |
| 15 | `15-avertx-hd810-three-quarter-with-pigtail.jpg` | <https://www.ifixit.com/Device/AvertX_HD810> | [image](<https://guide-images.cdn.ifixit.com/igi/FBeFHo6ZU4htpxPC.full>) | CC BY-NC-SA 3.0 (iFixit) | AvertX HD810 three-quarter product shot with its PoE pigtail and waterproof RJ45 boot; six large collimated IR LEDs visible through a clear bubble. |
| 16 | `16-axis-two-mini-domes-real-photo.jpg` | <https://commons.wikimedia.org/wiki/File:Axis_ip_dome_cameras.png> | [image](<https://upload.wikimedia.org/wikipedia/commons/e/e3/Axis_ip_dome_cameras.png>) | CC BY-SA 4.0 | Two real Axis mini domes photographed on a table (fixed-lens M-series, not varifocal): real paint sheen, real bubble reflections, coiled pigtail. Use for finish and reflections, not for internals. |
| 17 | `17-avertx-hd810-trim-cover-on-three-quarter.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+IR+LED+Lightboard+Replacement/77967> | [image](<https://guide-images.cdn.ifixit.com/igi/JhDLhO2FWNoxXYnV.full>) | CC BY-NC-SA 3.0 (iFixit) | AvertX HD810 with its snap-on paintable trim cover fitted. Good real-photo three-quarter: bubble highlights, LED collimators, pigtail leaving the base. |
| 18 | `18-avertx-hd810-trim-cover-lifted-off.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+IR+LED+Lightboard+Replacement/77967> | [image](<https://guide-images.cdn.ifixit.com/igi/s1g3En5PqmBva3k1.full>) | CC BY-NC-SA 3.0 (iFixit) | Trim cover lifted off: shows the cover is a separate thin cone and the bubble is held by its own white retaining ring underneath. |
| 19 | `19-avertx-hd810-closeup-through-bubble-torx-screw.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+IR+LED+Lightboard+Replacement/77967> | [image](<https://guide-images.cdn.ifixit.com/igi/eWCSMCpNuFXZBSj3.full>) | CC BY-NC-SA 3.0 (iFixit) | Macro through the bubble plus the recessed T10 security-Torx screw in its pocket. Shows bubble wall, internal reflections of the LEDs, lens front element with red IR-coating glint, photo-sensor at top. |
| 20 | `20-avertx-hd810-bubble-off-both-halves.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+IR+LED+Lightboard+Replacement/77967> | [image](<https://guide-images.cdn.ifixit.com/igi/IXvwHk5U5hEgjdwR.full>) | CC BY-NC-SA 3.0 (iFixit) | Bubble assembly off, both halves side by side. Bubble + white retaining ring + black gasket as one part; the camera body with shroud, LED ring and gimbal as the other. Bubble here has a light smoke tint. |
| 21 | `21-avertx-hd810-inner-shroud-removed.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+IR+LED+Lightboard+Replacement/77967> | [image](<https://guide-images.cdn.ifixit.com/igi/VqdWFOhZoDFoMBXu.full>) | CC BY-NC-SA 3.0 (iFixit) | Inner black shroud (lens cup) pulled off in the hand: a plain cylinder with a stepped front and a circular opening, plus the exposed lens, LED board and light sensor. |
| 22 | `22-avertx-hd810-ir-ring-board-top-view.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+IR+LED+Lightboard+Replacement/77967> | [image](<https://guide-images.cdn.ifixit.com/igi/XHlZS5wlIXnc4PZH.full>) | CC BY-NC-SA 3.0 (iFixit) | Top view of the IR board: C-shaped (open at the bottom) black PCB carrying 6 high-power LEDs under about 12 mm clear collimator lenses, the light sensor as a small dark barrel between the top two, the motorized lens in the middle. |
| 23 | `23-avertx-hd810-ir-ring-board-removed.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+IR+LED+Lightboard+Replacement/77967> | [image](<https://guide-images.cdn.ifixit.com/igi/mMQVaOYv6n41CQlY.full>) | CC BY-NC-SA 3.0 (iFixit) | IR board removed and held next to the camera: exact outline of the C-shaped board and its mounting ears. |
| 24 | `24-avertx-hd810-lens-module-on-gimbal.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+Camera+Replacement/77978> | [image](<https://guide-images.cdn.ifixit.com/igi/dPLOcoWACwDXYlCD.full>) | CC BY-NC-SA 3.0 (iFixit) | Lens module on its gimbal without the LED board: toothed zoom/focus gear rings, two small gear motors, flex cables, tilt cradle, pan platform, the cast base ring. |
| 25 | `25-avertx-hd810-gimbal-pan-ring-separated.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+Camera+Replacement/77978> | [image](<https://guide-images.cdn.ifixit.com/igi/QbMRAwoCKpmZFsb3.full>) | CC BY-NC-SA 3.0 (iFixit) | Pan ring separated from the tilt assembly: the pan axis is a plastic ring that rotates in the base with detents. |
| 26 | `26-avertx-hd810-tilt-yoke-and-sensor-board.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+Camera+Replacement/77978> | [image](<https://guide-images.cdn.ifixit.com/igi/XJuQZpDXXhwkRGOp.full>) | CC BY-NC-SA 3.0 (iFixit) | Tilt yoke in the hand: open black plastic cradle with pivot screw and brass standoff, sensor PCB on the back of the lens. |
| 27 | `27-avertx-hd810-motorized-varifocal-lens-gear-rings.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+Motherboard+Replacement/78172> | [image](<https://guide-images.cdn.ifixit.com/igi/gOXharLxMBJLnxx6.full>) | CC BY-NC-SA 3.0 (iFixit) | Motorized varifocal lens held up: barrel printed "Motorized IR" in red/white, CE mark, gear rings, wiring loom to the sensor board. (No manual levers on this unit: zoom/focus are motor-driven.) |
| 28 | `28-avertx-hd810-main-pcb-in-base.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+PoE+Cable+Replacement/78542> | [image](<https://guide-images.cdn.ifixit.com/igi/QFHMFxPYiCIIHVYM.full>) | CC BY-NC-SA 3.0 (iFixit) | Main PCB sitting in the cast aluminium base (round board, black solder mask, capacitors, SD slot). |
| 29 | `29-avertx-hd810-cast-base-plate-cable-gland.jpg` | <https://www.ifixit.com/Guide/AvertX+HD810+PoE+Cable+Replacement/78542> | [image](<https://guide-images.cdn.ifixit.com/igi/6MqmTRwQJnfjSUVN.full>) | CC BY-NC-SA 3.0 (iFixit) | Bare die-cast base plate: O-ring groove around the rim, pink thermal pad, screw bosses, rubber cable gland where the pigtail leaves through the side. |
| 30 | `30-vivotek-fd8169-side-profile-cover-screw.jpg` | <https://www.ifixit.com/Guide/Vivotek+FD8169+Dome+Cover+Replacement/146266> | [image](<https://guide-images.cdn.ifixit.com/igi/mtudHFdcwvZFL1wl.full>) | CC BY-NC-SA 3.0 (iFixit) | Vivotek FD8169 in the hand, side profile: single screw at the seam between base and cover, smoked bubble protruding. Good for the height : diameter silhouette and for scale against a hand. |
| 31 | `31-vivotek-fd8169-three-quarter-smoked-bubble.jpg` | <https://www.ifixit.com/Guide/Vivotek+FD8169+Dome+Cover+Replacement/146266> | [image](<https://guide-images.cdn.ifixit.com/igi/fPAquDoGD5YBXNyR.full>) | CC BY-NC-SA 3.0 (iFixit) | Vivotek FD8169 three-quarter with smoked bubble and the release latch on the cover. |
| 32 | `32-vivotek-fd8169-bubble-off-black-liner.jpg` | <https://www.ifixit.com/Guide/Vivotek+FD8169+LED++Replacement/146403> | [image](<https://guide-images.cdn.ifixit.com/igi/3UouUE24EO6mOmVb.full>) | CC BY-NC-SA 3.0 (iFixit) | Vivotek bubble/cover off: black liner around the lens, flat ring board with SMD IR LEDs around the lens on the module face, two Phillips screws, green main PCB in a white plastic base. |
| 33 | `33-vivotek-fd8169-camera-module-side-tilt-pivot.jpg` | <https://www.ifixit.com/Guide/Vivotek+FD8169+Camera+Module+Replacement/146622> | [image](<https://guide-images.cdn.ifixit.com/igi/kgXCnYtBtWc33GYV.full>) | CC BY-NC-SA 3.0 (iFixit) | Vivotek camera module side view showing the tilt pivot screw on the side of the cradle. |
| 34 | `34-vivotek-fd8169-yoke-ring-and-lens-module.jpg` | <https://www.ifixit.com/Guide/Vivotek+FD8169+Camera+Module+Replacement/146622> | [image](<https://guide-images.cdn.ifixit.com/igi/FrEI6MgtoMpWtTHi.full>) | CC BY-NC-SA 3.0 (iFixit) | Vivotek yoke ring next to the lens module (the module is a short black cylinder with the LED ring on its face). |
| 35 | `35-wild-parking-garage-wall-conduit.jpg` | <https://commons.wikimedia.org/wiki/File:Vandal_dome_style_security_camera_in_parking_garage.jpg> | [image](<https://upload.wikimedia.org/wikipedia/commons/8/8a/Vandal_dome_style_security_camera_in_parking_garage.jpg>) | CC BY-SA 4.0 | In the wild: wall-mounted vandal dome in a parking garage on a round back box fed by EMT conduit from above. Dark/blue sky reflection on the bubble, single tamper screw, green status LED, dirt line at the trim seam. |
| 36 | `36-wild-soffit-corner-ceiling-closeup.jpg` | <https://commons.wikimedia.org/wiki/File:Security_Camera-03-Vandal_Dome.jpg> | [image](<https://upload.wikimedia.org/wikipedia/commons/5/51/Security_Camera-03-Vandal_Dome.jpg>) | CC BY-SA 4.0 | In the wild: older vandal dome on a soffit. Flat flange trim with exposed tamper screws around the bubble (3 visible, pattern implies 4), strongly amber-tinted bubble under warm light, big specular hot-spots. |
| 37 | `37-wild-wall-with-bullet-and-conduit-box.jpg` | <https://commons.wikimedia.org/wiki/File:Bullet_camera_and_Vandal_Dome_camera.jpg> | [image](<https://upload.wikimedia.org/wikipedia/commons/3/36/Bullet_camera_and_Vandal_Dome_camera.jpg>) | CC BY-SA 4.0 | In the wild: small vandal dome on a wall next to a bullet camera, with a surface junction box and flexible conduit. Shows scale and that domes are often tiny next to their fittings. |
| 38 | `38-wild-train-ceiling-smoked-dome.jpg` | <https://commons.wikimedia.org/wiki/File:ITINO_VideoKamera_innen.jpg> | [image](<https://upload.wikimedia.org/wikipedia/commons/3/33/ITINO_VideoKamera_innen.jpg>) | CC0 | In the wild: heavily smoked dome on a train ceiling. With a dark tint the interior is unreadable and the dome is a black glossy hemisphere with one window reflection. |
| 39 | `39-wild-bus-ceiling-clear-dome.jpg` | <https://commons.wikimedia.org/wiki/File:MAN_Lion%27s_City_M_n%C2%B022_-_Thau_Agglo_Transport_(cam%C3%A9ra_de_vid%C3%A9osurveillance).jpg> | [image](<https://upload.wikimedia.org/wikipedia/commons/f/f0/MAN_Lion%27s_City_M_n%C2%B022_-_Thau_Agglo_Transport_%28cam%C3%A9ra_de_vid%C3%A9osurveillance%29.jpg>) | CC BY-SA 4.0 | In the wild: clear-bubble mini dome on a bus ceiling, beige housing with brand label; internals visible, yellowed housing plastic. |
| 40 | `40-wild-store-exterior-wall-next-to-sign.jpg` | <https://commons.wikimedia.org/wiki/File:Vandal_dome-style_security_camera_next_to_signage_on_exterior_of_Target_store.jpg> | [image](<https://upload.wikimedia.org/wikipedia/commons/3/30/Vandal_dome-style_security_camera_next_to_signage_on_exterior_of_Target_store.jpg>) | CC BY-SA 4.0 | In the wild: white dome on a red exterior wall beside a "security cameras in use" sign, with a surface cable. Useful for scale/placement and how the dome reads at a distance: white puck + dark bubble. |

## What real domes have that a from-memory model gets wrong

Ratios below were measured in pixels on the listed photos and cross-checked against two datasheet sizes (Dahua HAC-HDBW2501R-Z: Ø122 x 88.9 mm; Hikvision DS-2CD2742FWD-IZS: Ø140 x 99.9 mm). Treat them as plus or minus 5 %; the product shots are perspective views.

### 1. Overall proportions

| Quantity | Measured | Photos |
|---|---|---|
| Total height : base diameter | 0.71 to 0.73 (datasheets) | 10, 11, 14 |
| Bubble diameter : base diameter | 0.57 (Hanwha), 0.67 (Axis), 0.70 (Dahua), 0.71 (Avalonix), 0.76 (Hikvision) | 08, 02, 11, 12, 14 |
| Bubble protrusion below the trim : bubble diameter | 0.45 to 0.55 | 02, 08, 30 |
| White housing height : total height | about 0.50 to 0.55 | 02, 08, 30 |

- The camera is a **squat puck with a half-ball under it**, wider than it is tall. A from-memory model usually makes the bubble too big (nearly as wide as the base) and the base too thin. On a real unit a white shoulder 12 to 20 % of the base diameter is visible on each side of the bubble.
- The bubble is a **hemisphere on a short straight skirt**, not a flattened cap and not more than half a ball. The skirt is about 5 to 10 % of the bubble diameter and mostly hidden in the trim; a wide flat flange behind it is what the housing clamps (05, 20).
- Typical real size: base Ø120 to 150 mm, bubble Ø85 to 100 mm, height 90 to 110 mm.

### 2. Two housing families (pick one, do not blend)

- **Drum** (Axis 02/04, Hanwha 07/08, Hikvision 14): vertical cylindrical wall, then a chamfer or stepped cone down to the bubble opening. A visible horizontal seam separates the cover from the back box at roughly one third of the wall height.
- **Helmet** (Dahua 10/11, Avalonix 12/13): one die-cast cover shaped like a truncated sphere that curves continuously down to the bubble opening; no vertical wall, no chamfer.

### 3. Bubble: thickness, tint, reflections

- **Thickness:** about 3 mm polycarbonate on a 90 mm bubble, so roughly 3 % of the bubble diameter (rim visible in 05, 19, 20). It is thick enough that the edge shows a bright double line, thin enough that there is almost no lens distortion of the interior except in the last 10 % near the rim.
- **Tint:** modern IR models are **clear** (01, 02, 07, 12, 15). Smoked bubbles are a light 30 to 50 % grey on older or indoor models (20, 30, 31) and near-opaque only on transit and casino domes (38). Under warm light a clear bubble reads amber (36); outdoors it reads blue-black because it mirrors the sky (35).
- **Reflections:** one large soft highlight of the brightest thing in the room (window, sky, light panel) on the upper half, stretched along the curvature, plus a fainter, smaller copy from the inner surface offset toward the centre (16, 17, 35, 36). Bright IR collimators and the lens front element also reflect inside the bubble as ghost dots (19). A strong Fresnel rim: the last few millimetres at the edge go bright or mirror-like, then a thin black line where the bubble dives under the gasket.
- The bubble is never spotless in the wild: dust, a water line at the lower trim seam, fine scratches (35, 39).

### 4. Trim ring and how it meets the base

- The bubble never touches white paint directly. There is always a **black collar or gasket ring** 3 to 6 mm wide between bubble and housing (02, 04, 08, 20). Leaving it out is the quickest way to make the model look like a toy.
- Drum family: the trim is a chamfer of 30 to 45 degrees, sometimes with 3 to 4 fine concentric steps (Hanwha 07/08). Helmet family: the cover simply ends in a rounded lip.
- Some models add a thin snap-on cosmetic cover over the real retaining ring (AvertX 17 and 18).
- Outdoor installs often carry a **weathershield**, a visor like a cap brim over the top half (01, 03, 09).

### 5. Screws

- Tamper-resistant **Torx with centre pin** (T10 on AvertX, T20 on Axis and Hanwha), captive, always **recessed in a pocket**, never proud of the surface (19).
- Count and position: 3 at 120 degrees (Dahua and Avalonix, in deep vertical slots in the side of the helmet: 10 to 13) or 4 at 90 degrees (Axis, Hanwha, in round pockets on the chamfer: 01, 02, 08). Budget units use 2 opposite (AvertX 19) or 1 plus a latch (Vivotek 30, 31). Older units have 3 or 4 exposed on a flat flange around the bubble (36).
- Screw pocket diameter is about 8 to 10 mm, with the screw head 4 to 5 mm.

### 6. Inner liner (black shroud) and its opening

- Everything inside the bubble is **matte black**; the liner exists to hide the PCB and stop IR bouncing back into the lens.
- Three real shapes: a **ball-section "eyeball"** with a flat face (Dahua and Avalonix 10 to 13), a **plain cylindrical cup** with a stepped front (AvertX 20, 21), or a **short barrel with a rectangular lens hood** (Axis 02, Hanwha 08).
- The opening is about 40 to 45 % of the bubble diameter; the liner as a whole fills 80 to 90 % of the bubble's width. It moves with the lens, so when tilted it sits off-centre and a dark crescent of the base shows on one side (13).
- A soft foam or rubber ring around the lens touches the inside of the bubble on many IR models to block IR bleed (the usual cause of night-time haze). This is from vendor support notes (TRENDnet and Verkada foggy-dome bulletins), not visible in these photos.

### 7. Gimbal

- **Three axes on a varifocal vandal dome**, all manual, all friction or screw locked:
  1. **Pan:** a plastic ring or platform rotating in the base, about 355 degrees, with detents (25).
  2. **Tilt:** a U-shaped cradle (yoke) with one pivot screw each side, about 0 to 75 degrees (24, 26, 33). The pivot bosses are visible through the bubble as two knobs left and right of the lens (08).
  3. **Rotation:** the lens module turns about its own optical axis inside the cradle, about 355 degrees, so the horizon can be levelled on a wall mount.
- The yoke is black moulded plastic with ribs and open windows, not a neat metal fork. Wires (thin multi-colour looms, orange and red stand out) run loose through it (24, 26).
- It is not a motorized PTZ: there are no pan or tilt motors, and the lens does not sit at the centre of the sphere.

### 8. Lens module and its size relative to the bubble

- Visible lens barrel (front ring): 27 to 45 % of the bubble diameter. The actual front glass is much smaller: 14 to 20 % of the bubble diameter (08, 11, 12, 14). From-memory models make the glass far too big.
- Front element is deeply recessed in a black stepped barrel, strongly curved, with a magenta or red anti-reflection glint and a tiny bright pinpoint (19, 24, 27).
- Motorized varifocal (the norm since about 2015): two **toothed gear rings** on the barrel driven by small stepper gear motors on the side, barrel printed "Motorized" and "IR" in white and red (24, 27). Manual varifocal (older): the same barrel with two small **thumbscrew levers** marked T/W and N/F at different clock positions. No photo in this set shows the lever type; this line is from general knowledge, not from the references.
- Total module (lens + sensor board) is roughly 35 to 40 mm in diameter and 45 to 55 mm long on a 90 mm bubble.

### 9. IR LEDs: three real layouts

- **Horseshoe of many small LEDs** (2010 to 2016, the stereotype): roughly 30 through-hole 5 mm LEDs with clear water-drop lenses in one or two rows on a ring board that tilts with the lens, leaving a gap at the bottom for the light sensor (14).
- **A few high-power LEDs with collimators** (AvertX 19, 22, 23): 6 LEDs under about 12 mm clear dome lenses on a **C-shaped** black PCB, open at the bottom, fixed to the tilting assembly.
- **Two to four SMD emitters behind small windows** (modern Dahua, Hanwha, Axis: 08, 11, 12): the emitters sit in "ears" of the liner beside or under the lens behind 6 to 8 mm round diffused windows, or as tiny dots around the liner rim.
- LEDs look like clear glassy beads with a small yellow or dark die inside when off. They glow dull red (850 nm) only at night; a daytime model should show them unlit.

### 10. Light sensor

- A small photodiode or CdS cell, 3 to 5 mm across, in a short black barrel or behind a tiny dark red or dark window. It sits on the IR board in the gap between LEDs: at the top on AvertX (19, 22), at the bottom centre on Hikvision (14, the reddish dot), under the lens next to the IR windows on Dahua (12).
- Often joined by a small status LED (green, 35) and on audio models a pin-hole or mesh mic port (12).

### 11. Labels and markings

- One brand logo, pad-printed in **mid grey** (not black) on the white housing, about 20 to 25 % of the base diameter wide, on the side that faces the viewer when the cable exit is at the back (02, 08, 11, 13, 14). Axis puts it on a slightly recessed badge panel.
- Lens barrel: "Motorized", "IR", focal range (for example 2.8-12mm), CE mark (27).
- Compliance sticker with model, serial, MAC and QR code on the base underside or inside, not visible when installed. Small moulded "TOP" or arrow marks on the pan ring. Housing plastics on transit domes sometimes carry a visible brand sticker (39).

### 12. Cable exit and conduit entry

- A **pigtail** leaves either through the centre of the base (hidden when installed) or through a side notch: a U-shaped cut-out in the cover edge (11, 13) or a rubber gland in the base plate rim (29).
- Pigtail: black round cable about Ø6 mm, 200 to 300 mm long, ending in a chunky female RJ45 in a ribbed waterproof boot about Ø18 x 45 mm (15, 17, 20), often with a second lead for 12 V and alarm/audio.
- In the wild the camera usually sits on a **back box** of the same diameter, 30 to 40 mm deep, with a 3/4 inch threaded side entry taking metal conduit and a compression fitting (35), or next to a surface junction box with flexible conduit (37).
- Base plate: die-cast aluminium, bare silver inside, O-ring groove, thermal pad to the PCB (29).

### 13. Colour and finish

- Housing: slightly warm off-white (around RAL 9003 / 9010), **fine-textured matte powder coat** on die-cast aluminium. Not glossy, not pure #FFFFFF. It picks up broad soft shading and no sharp reflections (13, 16, 17). Plastic indoor housings are smoother and yellow with age (39).
- Internals: matte black ABS with a fine spark-eroded texture; PCBs black or green; fasteners bright zinc.
- Black gasket is rubber: dead matte, slightly dusty.

### 14. Mounting orientation

- **Ceiling or soffit, bubble down,** is the default and how every product shot is posed (02, 07, 08, 36, 38, 39). The lens is tilted 30 to 60 degrees off the vertical toward the scene, so from the hero angle you look partly into the lens, not at its side.
- **Wall mount, axis horizontal,** is common outdoors (01, 03, 09, 35, 37, 40): the lens tilts down and the module is rotated to level the horizon.
- A pendant or pole arm is the third option; nobody mounts a vandal dome bubble-up.

## Model this first

Ranked by how much each detail makes a layperson read "security camera" at a glance.

1. **The silhouette:** squat white puck, dark half-ball under it, bubble about two thirds of the base diameter, total height about 0.7 of the diameter, hung bubble-down.
2. **A dark interior behind a clear glossy bubble** with one big soft highlight and a bright rim. A dark ball under a white disc is already 80 % of the read.
3. **The lens looking back at you:** a small deeply recessed front element (15 to 20 % of bubble diameter) in a black stepped barrel, tilted toward the viewer, with a coloured coating glint.
4. **IR LEDs around the lens.** The horseshoe of clear beads (14) is the most recognisable variant; the six collimators (19) read well at small sizes too.
5. **The black gasket collar** between bubble and white housing.
6. **Recessed tamper screws** in pockets on the trim (3 or 4).
7. **Fine-matte off-white finish** with a mid-grey logo.
8. **The liner shape and gimbal knobs** (eyeball or hooded barrel, pivot bosses left and right).
9. **Light sensor dot, status LED, mic port.**
10. **Pigtail, cable notch, back box and conduit** (only if the mount is in shot).
11. Gear rings, wiring looms, PCBs: only for an exploded or bubble-off view (21 to 29).
