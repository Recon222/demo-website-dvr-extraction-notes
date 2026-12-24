"""Procedural vandal-dome CCTV camera that carries the varifocal lens as its module.

    .venv-bpy/bin/python tools/lens/build_dome.py
    node tools/lens/optimize.mjs dome

Writes tools/lens/build/dome.raw.glb. Everything is authored in THE LENS FRAME (origin at
the lens's iris plane, +Z out of its front element, 1.0 = focus-ring radius) so the
runtime mounts dome.glb and lens.glb in the same group with no transform between them.
The housing (drum, bubble, liner) is built round its own axis and then placed tilted:
the module sits on a gimbal, so the dome axis leans away from the lens axis.

Modelled against docs/concepts/glass/hardware-references.md, drum family (Axis P32,
AvertX HD810): bubble 0.70 of the base diameter, a hemisphere on a short skirt, total
height about 0.72 of the base diameter, a black gasket collar, four pocketed security
screws on the chamfer, and the AvertX IR board: a C-shaped black board with six
collimated emitters and the light sensor.

The lens itself is not in this file. Materials are named placeholders replaced by
components/showcase/lens/domeMaterials.ts; vertex colours carry baked AO.
"""

from __future__ import annotations

import math
import os
import sys

import bpy  # isort: skip  (bpy must load before mathutils)
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_lens as L  # noqa: E402

OUT = os.path.join(L.HERE, "build", "dome.raw.glb")
TAU = math.tau

# --------------------------------------------------------------------------------------
# Layout
# --------------------------------------------------------------------------------------
# Bubble centre on the lens axis (lens frame) and the direction of the dome's own axis,
# base -> apex: 32 degrees off the lens axis, leaning to -X and a little up.
BUBBLE_CENTRE = Vector((0.0, 0.0, 0.25))
TILT = math.radians(32)
TILT_AZIMUTH = math.radians(160)  # direction the apex leans, round the lens axis
APEX = Vector((math.sin(TILT) * math.cos(TILT_AZIMUTH), math.sin(TILT) * math.sin(TILT_AZIMUTH), math.cos(TILT)))

# Dome frame: origin at the bubble centre, +Z to the apex, z = 0 is the bubble's equator.
BUBBLE_R = 2.80
BUBBLE_WALL = 0.16  # about 3 % of the diameter, as on a 3 mm / 90 mm bubble
BUBBLE_SKIRT = 0.36  # straight skirt below the equator, mostly hidden by the gasket

DRUM_R = 4.0
COVER_Z = (-2.50, -0.30)  # the cover: wall, chamfer, lip
CHAMFER_Z = -1.15  # where the wall turns into the chamfer
LIP_R = 3.10
BACK_Z = -3.25  # mounting face of the back box
FLOOR_Z = -3.10

# IR board, lens frame
BOARD_Z = (1.47, 1.51)
BOARD_R = (1.07, 2.10)
BOARD_GAP = (math.radians(232), math.radians(308))  # the C is open at six o'clock
LED_RING_R = 1.56
LED_ANGLES = (40, 72, 128, 160, 205, 340)  # degrees: two pairs up top, one each side low
SENSOR_ANGLE = 100  # light sensor in the gap between the top pairs
COLLIMATOR_R = 0.30  # 12 mm clear collimator
LED_TIP = 0.50

# Camera block and gimbal, lens frame
BLOCK_Z = (-2.10, -1.45)
BLOCK_HALF = 0.85
PIVOT_Z = -0.30  # tilt axis: its bosses show left and right of the lens inside the bubble
PIVOT_R = 1.56

L.MATERIAL_COLOURS.update({
    "CastBody": (0.72, 0.71, 0.68),  # powder-coated die-cast housing, warm off-white
    "ScrewSteel": (0.62, 0.62, 0.60),
    "ScrewRecess": (0.004, 0.004, 0.004),
    "Liner": (0.008, 0.008, 0.009),  # matte black inner mask
    "GimbalMetal": (0.022, 0.022, 0.024),  # black moulded gimbal plastic
    "Pcb": (0.010, 0.010, 0.011),
    "Smd": (0.015, 0.015, 0.015),
    "CdS": (0.75, 0.20, 0.03),
    "StatusLed": (0.05, 0.5, 0.1),
    "LedEpoxy": (0.9, 0.9, 0.95),
    "LedCeramic": (0.80, 0.80, 0.76),
    "LedDie": (0.6, 0.02, 0.02),
    "LedGlow": (1.0, 0.05, 0.05),
    "BubbleGlass": (0.4, 0.45, 0.5),
    "Sensor": (0.02, 0.05, 0.06),
    "LogoGrey": (0.30, 0.30, 0.31),
    "Foam": (0.006, 0.006, 0.006),
    "Wire": (1.0, 1.0, 1.0),
})
L.MATERIALS[:] = list(L.MATERIAL_COLOURS)


def housing_matrix() -> Matrix:
    """Dome frame (origin at the bubble centre, +Z towards the apex) -> lens frame."""
    q = Vector((0, 0, 1)).rotation_difference(APEX)
    return Matrix.Translation(BUBBLE_CENTRE) @ q.to_matrix().to_4x4()


H = housing_matrix()


def to_dome(p: Vector) -> Vector:
    return H.inverted() @ p


def frame_matrix(x: Vector, y: Vector, z: Vector, origin: Vector) -> Matrix:
    return Matrix((
        (x.x, y.x, z.x, origin.x),
        (x.y, y.y, z.y, origin.y),
        (x.z, y.z, z.z, origin.z),
        (0, 0, 0, 1),
    ))


def box_part(b, size, bevel, mat, m, segs=2):
    v, f = L.box(size, bevel, segs)
    b.add(v, f, L.box_uv(v), mat, m)


def view_azimuth() -> float:
    """Angle round the dome axis that faces a front-right three-quarter camera."""
    view = to_dome(BUBBLE_CENTRE + Vector((0.6, 0.3, 0.74))).normalized()
    return math.atan2(view.y, view.x)


# --------------------------------------------------------------------------------------
def torx_star(r_outer, r_inner, lobes=6, steps=4):
    pts = []
    for k in range(lobes * steps * 2):
        t = k / (lobes * steps * 2)
        r = r_inner + (r_outer - r_inner) * (0.5 + 0.5 * math.cos(TAU * lobes * t))
        pts.append((r * math.cos(TAU * t), r * math.sin(TAU * t)))
    verts = [(0.0, 0.0)] + pts
    n = len(pts)
    return verts, [(0, 1 + k, 1 + (k + 1) % n) for k in range(n)]


def security_screw(b, m, radius):
    """Pan-head Torx-pin screw, local +Z out of the surface, seated at z = 0."""
    head = L.fillet([(radius, 0.0), (radius, 0.035, 0.02), (radius * 0.62, 0.05), (0.0, 0.05)], segs=2)
    b.add(*L.lathe(head, seg=24, u_tiles=1), "ScrewSteel", m)
    sv, sf = torx_star(radius * 0.52, radius * 0.33)
    b.add([(x, y, 0.052) for x, y in sv], sf, None, "ScrewRecess", m, smooth=False)
    pv, pf = L.poly2d([(radius * 0.12 * math.cos(TAU * k / 10), radius * 0.12 * math.sin(TAU * k / 10)) for k in range(10)])
    b.add([(x, y, 0.054) for x, y in pv], pf, None, "ScrewSteel", m, smooth=False)


def cut_pockets(casing, cutters):
    """Boolean the screw pockets out of the cover, then restore shading."""
    for c in cutters:
        bpy.context.scene.collection.objects.link(c) if c.name not in bpy.context.scene.collection.objects else None
        mod = casing.modifiers.new("pocket", "BOOLEAN")
        mod.operation = "DIFFERENCE"
        mod.solver = "EXACT"
        mod.object = c
        bpy.context.view_layer.objects.active = casing
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(c)
    # the boolean leaves n-gons, which the exporter cannot compute tangents for
    bpy.ops.object.select_all(action="DESELECT")
    casing.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.quads_convert_to_tris()
    bpy.ops.object.mode_set(mode="OBJECT")
    me = casing.data
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.update()
    me.set_sharp_from_angle(angle=math.radians(38))


def build_housing(root):
    z0, z1 = COVER_Z
    # --- cover: drum wall, chamfer down to the bubble opening, lip. A closed solid so
    # the pockets can be cut out of it. ---
    cover = L.fillet([
        (DRUM_R - 0.07, z0),
        (DRUM_R, z0, 0.012),
        (DRUM_R, CHAMFER_Z, 0.09),
        (LIP_R + 0.14, z1 - 0.04, 0.03),
        (LIP_R + 0.12, z1, 0.012),
        (LIP_R, z1, 0.012),
        (LIP_R, z1 - 0.14),
        (LIP_R + 0.02, z1 - 0.16),
        (DRUM_R - 0.16, CHAMFER_Z - 0.06),
        (DRUM_R - 0.16, z0),
    ], closed=True)
    b = L.Builder()
    b.add(*L.lathe(cover, seg=128, closed=True, u_tiles=26), "CastBody", H)
    casing = b.to_object("Casing", root)

    # four pocketed Torx-pin screws on the chamfer
    slope = Vector((DRUM_R - (LIP_R + 0.14), 0, CHAMFER_Z - (z1 - 0.04)))  # along the chamfer, outwards
    normal = Vector((-slope.z, 0, slope.x)).normalized()
    mid_r, mid_z = (DRUM_R + LIP_R + 0.14) / 2 + 0.03, (CHAMFER_Z + z1 - 0.04) / 2 - 0.03
    screws = L.Builder()
    cutters = []
    for k in range(4):
        rot = Matrix.Rotation(math.radians(45 + 90 * k), 4, "Z")
        tilt = Vector((0, 0, 1)).rotation_difference(normal).to_matrix().to_4x4()
        m = H @ rot @ Matrix.Translation((mid_r, 0, mid_z)) @ tilt
        cb = L.Builder()
        pocket = [(0.0, -0.19), (0.24, -0.19), (0.24, 0.6), (0.0, 0.6)]
        cb.add(*L.lathe(pocket, seg=28, u_tiles=1), "CastBody", m)
        cutters.append(cb.to_object(f"cut{k}", None))
        security_screw(screws, m @ Matrix.Translation((0, 0, -0.19)), 0.13)
    cut_pockets(casing, cutters)
    screws.to_object("Screws", root)

    b = L.Builder()
    # --- back box below the seam ---
    back = L.fillet([
        (0.0, BACK_Z),
        (DRUM_R - 0.04, BACK_Z, 0.03),
        (DRUM_R, BACK_Z + 0.05),
        (DRUM_R, z0 - 0.065, 0.012),
        (DRUM_R - 0.06, z0 - 0.045),
        (DRUM_R - 0.12, z0 - 0.045),
    ])
    b.add(*L.lathe(back, seg=96, u_tiles=26), "CastBody", H)

    # --- black rubber gasket collar between bubble and cover ---
    collar = L.fillet([
        (LIP_R, z1 - 0.02),
        (LIP_R - 0.03, -0.15, 0.03),
        (2.88, -0.105, 0.03),
        (BUBBLE_R + 0.004, -0.14, 0.01),
        (BUBBLE_R + 0.004, -0.30),
    ])
    b.add(*L.lathe(collar, seg=128, u_tiles=20), "Rubber", H)

    # --- matte liner under the bubble: lip, sloping deck, the well the gimbal stands in ---
    inner_r = BUBBLE_R - BUBBLE_WALL
    liner = L.fillet([
        (inner_r, -0.32),
        (inner_r - 0.04, -0.42),
        (2.52, -0.78, 0.03),
        (2.24, -0.93, 0.02),
        (2.16, -0.98, 0.012),
        (2.16, -1.22),
        (DRUM_R - 0.2, -1.26),
        (DRUM_R - 0.2, FLOOR_Z),
        (0.0, FLOOR_Z),
    ])
    b.add(*L.lathe(liner, seg=56, u_tiles=18), "Liner", H)

    front = view_azimuth()
    # --- rubber gland where the pigtail leaves the back box ---
    zk = (BACK_Z + z0) / 2 - 0.02
    m = H @ L.radial_frame(front + math.radians(115), 0.0, zk)
    gland = L.fillet([(0.30, DRUM_R - 0.05), (0.30, DRUM_R + 0.05, 0.02), (0.24, DRUM_R + 0.07)], segs=2)
    b.add(*L.lathe(gland, seg=28, u_tiles=2), "Rubber", m)

    # --- pad-printed logo, mid grey, upright when the camera hangs bubble-down ---
    lv, lf = L.text_mesh("DVREN", 0.46, spacing=1.12)
    flipped = ([(-x, -y) for x, y in lv], lf)
    v, f = L.on_cylinder(flipped, DRUM_R, front - math.radians(6), -1.62)
    b.add(v, f, None, "LogoGrey", H, smooth=False)

    return b.to_object("Housing", root)


def build_bubble(root):
    """Outer and inner surface of the polycarbonate as two reflection shells: a
    hemisphere on a short straight skirt. The sphere and axis are recorded on the node
    so the runtime can rebuild exact normals."""
    for name, radius in (("Bubble_Outer", BUBBLE_R), ("Bubble_Inner", BUBBLE_R - BUBBLE_WALL)):
        rings = 22
        prof = [(radius, -BUBBLE_SKIRT)]
        for i in range(rings + 1):
            a = (math.pi / 2) * i / rings
            prof.append((radius * math.cos(a) if i < rings else 0.0, radius * math.sin(a)))
        b = L.Builder()
        # normals are rebuilt exactly at runtime, so the shells only need enough
        # segments for a round silhouette
        b.add(*L.lathe(prof, seg=80, u_tiles=1), "BubbleGlass", H)
        ob = b.to_object(name, root, sharp_deg=80)
        ob["sphere_centre"] = list(BUBBLE_CENTRE)
        ob["sphere_axis"] = list(APEX)
        ob["sphere_radius"] = radius


def build_camera_block(root):
    b = L.Builder()
    depth = BLOCK_Z[1] - BLOCK_Z[0]
    box_part(b, (BLOCK_HALF * 2, BLOCK_HALF * 2, depth), 0.05, "GimbalMetal", Matrix.Translation((0, 0, sum(BLOCK_Z) / 2)), 3)
    # CS mount collar the lens screws into; its bore is what the dolly ends inside
    collar = L.fillet([
        (0.0, BLOCK_Z[1] + 0.004),
        (0.66, BLOCK_Z[1] + 0.004),
        (0.66, -1.17),
        (0.80, -1.17, 0.012),
        (0.97, -1.25, 0.012),
        (0.97, BLOCK_Z[1]),
    ])
    b.add(*L.lathe(list(reversed(collar)), seg=64, u_tiles=4), "GimbalMetal")
    # image sensor on its board, facing the lens
    z = BLOCK_Z[1] + 0.008
    for size, mat, dz in (((0.86, 0.86), "Pcb", 0.0), ((0.50, 0.40), "Smd", 0.004), ((0.36, 0.27), "Sensor", 0.008)):
        w, h = size[0] / 2, size[1] / 2
        v, f = L.poly2d([(-w, -h), (w, -h), (w, h), (-w, h)])
        b.add([(x, y, z + dz) for x, y in v], f, [(x, y) for x, y in v], mat, smooth=False)
    return b.to_object("CameraBlock", root)


def build_gimbal(root):
    """Three-axis manual gimbal in black moulded plastic: a pan ring on the floor of the
    base, a yoke whose two arms rise to the tilt pivots beside the lens (the bosses that
    show left and right of the lens through the bubble), and a cradle that carries the
    camera block from those pivots."""
    b = L.Builder()
    ring = L.fillet([
        (1.62, FLOOR_Z),
        (1.62, FLOOR_Z + 0.14, 0.02),
        (2.12, FLOOR_Z + 0.14, 0.02),
        (2.12, FLOOR_Z),
    ])
    b.add(*L.lathe(list(reversed(ring)), seg=32, u_tiles=8), "GimbalMetal", H)

    tilt_axis = APEX.cross(Vector((0, 0, 1))).normalized()
    width_axis = APEX.cross(tilt_axis).normalized()
    lens_axis = Vector((0, 0, 1))
    pivot = Vector((0, 0, PIVOT_Z))
    drop = to_dome(pivot).z - (FLOOR_Z + 0.14)
    for side in (-1, 1):
        out = tilt_axis * side
        q = pivot + out * PIVOT_R
        # yoke arm: pan ring up to the pivot, with a stiffening rib and a round boss
        centre = q + out * 0.07 - APEX * drop / 2
        box_part(b, (0.46, 0.07, drop), 0.02, "GimbalMetal", frame_matrix(width_axis, tilt_axis, APEX, centre))
        box_part(b, (0.09, 0.07, drop - 0.3), 0.02, "GimbalMetal", frame_matrix(width_axis, tilt_axis, APEX, centre + out * 0.06 - APEX * 0.15))
        x = APEX.cross(out).normalized()
        pm = frame_matrix(x, out.cross(x), out, q + out * 0.02)
        boss = L.fillet([(0.30, 0.0), (0.30, 0.13, 0.03), (0.17, 0.16, 0.012), (0.15, 0.15)], segs=2)
        b.add(*L.lathe(boss, seg=32, u_tiles=2), "GimbalMetal", pm)
        screw = L.fillet([(0.15, 0.15), (0.15, 0.13), (0.125, 0.13), (0.125, 0.185, 0.02), (0.05, 0.195), (0.035, 0.175), (0.0, 0.175)], segs=2)
        b.add(*L.lathe(screw, seg=20, u_tiles=1), "ScrewSteel", pm)
        # cradle: side rail from the pivot back along the lens axis to the camera block
        rail_front, rail_back = PIVOT_Z + 0.14, BLOCK_Z[0] + 0.15
        rc = Vector((0, 0, (rail_front + rail_back) / 2)) + out * (PIVOT_R - 0.07)
        box_part(b, (0.36, 0.07, rail_front - rail_back), 0.02, "GimbalMetal", frame_matrix(width_axis, tilt_axis, lens_axis, rc))
        web = PIVOT_R - 0.035 - BLOCK_HALF
        wc = Vector((0, 0, BLOCK_Z[0] + 0.33)) + out * (BLOCK_HALF + web / 2)
        box_part(b, (0.36, web, 0.36), 0.02, "GimbalMetal", frame_matrix(width_axis, tilt_axis, lens_axis, wc))
    # bridge of the yoke across the pan ring
    d = to_dome(pivot)
    tilt_d = (H.inverted().to_3x3() @ tilt_axis).normalized()
    foot = H @ Matrix.Translation((d.x, d.y, FLOOR_Z + 0.19)) @ Matrix.Rotation(math.atan2(tilt_d.y, tilt_d.x), 4, "Z")
    box_part(b, ((PIVOT_R + 0.12) * 2, 0.5, 0.1), 0.02, "GimbalMetal", foot)
    return b.to_object("Gimbal", root)


def build_ir_board(root):
    """C-shaped black IR board round the lens, the rubber light shield on the lens front,
    and the light sensor (a dark barrel with a green status LED beside it)."""
    b = L.Builder()
    z0, z1 = BOARD_Z
    r0, r1 = BOARD_R
    t0, t1 = BOARD_GAP[1] - TAU, BOARD_GAP[0]
    plate = [(r0, z0), (r1, z0), (r1, z1), (r0, z1)]
    b.add(*L.lathe(plate, seg=84, closed=True, u_tiles=12, theta0=t0, theta1=t1), "Pcb")
    for th, flip in ((t0, False), (t1, True)):
        c, sn = math.cos(th), math.sin(th)
        quad = [(r0 * c, r0 * sn, z0), (r1 * c, r1 * sn, z0), (r1 * c, r1 * sn, z1), (r0 * c, r0 * sn, z1)]
        b.add(quad, [(3, 2, 1, 0) if flip else (0, 1, 2, 3)], None, "Pcb", smooth=False)

    shield = L.fillet([
        (0.975, 1.50),
        (1.068, 1.50),
        (1.068, 1.90, 0.02),
        (0.975, 1.90, 0.02),
    ], closed=True)
    # foam, not moulded rubber: its cut edge is slightly ragged
    def ragged(r, z, j):
        return 0.006 * math.sin(j * 1.7) * math.sin(j * 0.37 + z * 40) if z > 1.6 else 0.0

    b.add(*L.lathe(shield, seg=96, closed=True, rmod=ragged, u_tiles=8), "Foam")

    ang = math.radians(SENSOR_ANGLE)
    m = Matrix.Translation((1.46 * math.cos(ang), 1.46 * math.sin(ang), z1))
    barrel = L.fillet([(0.13, 0.0), (0.13, 0.26, 0.03), (0.085, 0.28), (0.085, 0.25)], segs=2)
    b.add(*L.lathe(barrel, seg=24, u_tiles=1), "Smd", m)
    b.add(*L.lathe([(0.085, 0.25), (0.0, 0.25)], seg=24, u_tiles=1), "CdS", m)
    a2 = math.radians(SENSOR_ANGLE + 13)
    m = Matrix.Translation((1.50 * math.cos(a2), 1.50 * math.sin(a2), z1))
    status = [(0.06, 0.0), (0.06, 0.10), (0.045, 0.14), (0.0, 0.155)]
    b.add(*L.lathe(status, seg=14, u_tiles=1), "StatusLed", m)
    # board screws and a few SMD parts
    for a_deg in (15, 180, 225, 318):
        a = math.radians(a_deg)
        m = Matrix.Translation((1.86 * math.cos(a), 1.86 * math.sin(a), z1))
        head = L.fillet([(0.07, 0.0), (0.07, 0.03, 0.012), (0.03, 0.042), (0.02, 0.03), (0.0, 0.03)], segs=2)
        b.add(*L.lathe(head, seg=14, u_tiles=1), "ScrewSteel", m)
    for a_deg in (56, 144, 190, 355):
        a = math.radians(a_deg)
        m = Matrix.Translation((1.24 * math.cos(a), 1.24 * math.sin(a), z1 + 0.02)) @ Matrix.Rotation(a + math.pi / 2, 4, "Z")
        box_part(b, (0.13, 0.065, 0.04), 0.006, "Smd", m, 1)
    return b.to_object("IrBoard", root)


def build_leds(root):
    """Six high-power IR emitters under clear 12 mm collimators. Collimator bodies, the
    emitters with their dies, and a glow card per LED are three meshes."""
    clear, metal, glow = L.Builder(), L.Builder(), L.Builder()
    r = COLLIMATOR_R
    body = [(r + 0.03, 0.0), (r + 0.03, 0.05), (r, 0.05), (r, 0.36)]
    for i in range(1, 7):
        a = math.pi / 2 * i / 6
        body.append((r * math.cos(a) if i < 6 else 0.0, 0.36 + (LED_TIP - 0.36) * math.sin(a)))
    # inner cavity of the collimator: the well that sits over the emitter
    well = [(0.0, 0.27), (0.16, 0.27), (0.16, 0.04)]
    # moulded Fresnel steps under the dome: two shallow rings that catch the light
    steps = [(0.27, 0.33), (0.235, 0.36), (0.235, 0.335), (0.195, 0.365), (0.195, 0.34), (0.16, 0.27)]
    for deg in LED_ANGLES:
        ang = math.radians(deg)
        c = Vector((LED_RING_R * math.cos(ang), LED_RING_R * math.sin(ang), BOARD_Z[1]))
        m = Matrix.Translation(c) @ Matrix.Rotation(ang, 4, "Z")
        clear.add(*L.lathe(body, seg=24, u_tiles=1), "LedEpoxy", m)
        clear.add(*L.lathe(well, seg=16, u_tiles=1), "LedEpoxy", m)
        clear.add(*L.lathe(steps, seg=20, u_tiles=1), "LedEpoxy", m)
        box_part(metal, (0.22, 0.22, 0.05), 0.01, "LedCeramic", m @ Matrix.Translation((0, 0, 0.025)), 1)
        dome = [(0.085, 0.05), (0.075, 0.085), (0.045, 0.108), (0.0, 0.116)]
        metal.add(*L.lathe(dome, seg=12, u_tiles=1), "LedDie", m)
        s = 0.46
        z = LED_TIP + 0.012
        glow.add([(-s, -s, z), (s, -s, z), (s, s, z), (-s, s, z)], [(0, 1, 2, 3)], [(0, 0), (1, 0), (1, 1), (0, 1)], "LedGlow", Matrix.Translation(c), smooth=False)
    clear.to_object("IrLedLenses", root, sharp_deg=50)
    metal.to_object("IrLeds", root)
    glow.to_object("IrGlow", root)


WIRES = ((0.75, 0.04, 0.03), (0.9, 0.32, 0.03), (0.85, 0.7, 0.05), (0.02, 0.02, 0.02), (0.7, 0.7, 0.66))


def build_loom(root):
    """Wire loom from the camera block to the IR board: five thin leads (red, orange,
    yellow, black, white) running forward along the far upper flank of the barrel, clear of
    the rings, to a connector on the back of the board. The colours are painted into
    vertex colours, so the loom is one draw call and is left out of the AO bake."""
    b = L.Builder()
    ranges = []
    # Upper +X flank, 48 degrees round: beyond the barrel's horizon as the tour sees it (the
    # viewer stands at about 174 degrees), outside the thumbscrews' reach, clear of the pod.
    a0 = math.radians(48)
    radial = Vector((math.cos(a0), math.sin(a0), 0))
    tangent = Vector((-math.sin(a0), math.cos(a0), 0))
    for k, colour in enumerate(WIRES):
        off = (k - 2) * 0.07
        sag = 0.05 * math.sin(k * 2.1)
        ctrl = [
            radial * 0.80 + tangent * off * 0.6 + Vector((0, 0, BLOCK_Z[1] - 0.25)),
            radial * 1.20 + tangent * off + Vector((0, 0, BLOCK_Z[1] + 0.05)),
            radial * (1.42 + sag) + tangent * off + Vector((0, 0, -0.75)),
            radial * (1.50 + sag) + tangent * (off + 0.05) + Vector((0, 0, 0.0)),
            radial * (1.46 - sag) + tangent * off + Vector((0, 0, 0.75)),
            radial * 1.50 + tangent * off * 0.7 + Vector((0, 0, 1.25)),
            radial * 1.56 + tangent * off * 0.5 + Vector((0, 0, BOARD_Z[0] - 0.02)),
        ]
        path = L.catmull(ctrl, samples=5)
        start = len(b.verts)
        vs, faces, uvs, _f, _t = L.sweep(path, lambda _t, _arc: 0.03, seg=6)
        b.add(vs, faces, uvs, "Wire")
        ranges.append((start, len(b.verts), colour))
    # connector on the back of the board
    m = Matrix.Translation(radial * 1.56 + Vector((0, 0, BOARD_Z[0] - 0.06))) @ Matrix.Rotation(a0 + math.pi / 2, 4, "Z")
    start = len(b.verts)
    box_part(b, (0.44, 0.16, 0.12), 0.015, "Wire", m, 1)
    ranges.append((start, len(b.verts), (0.72, 0.70, 0.62)))
    ob = b.to_object("Loom", root)
    return ob, ranges


def paint_loom(ob, ranges):
    attr = ob.data.color_attributes["Color"]
    flat = [1.0] * (len(ob.data.vertices) * 4)
    for a, bb, (r, g, bl) in ranges:
        for i in range(a, bb):
            flat[i * 4 : i * 4 + 3] = (r, g, bl)
    attr.data.foreach_set("color", flat)


def build_pigtail(root):
    """PoE pigtail leaving the rubber gland on the back box: about 6 mm cable ending in a
    ribbed waterproof RJ45 boot. Its own node so a composition can hide it."""
    b = L.Builder()
    ang = view_azimuth() + math.radians(115)
    n = Vector((math.cos(ang), math.sin(ang), 0))
    t = Vector((-math.sin(ang), math.cos(ang), 0))
    zk = (BACK_Z + COVER_Z[0]) / 2 - 0.02
    start = n * (DRUM_R - 0.05) + Vector((0, 0, zk))
    ctrl = [
        start,
        start + n * 0.5,
        start + n * 1.1 - t * 0.25,
        start + n * 1.6 - t * 0.9 + Vector((0, 0, -0.1)),
        start + n * 1.7 - t * 1.9 + Vector((0, 0, -0.25)),
        start + n * 1.45 - t * 2.9 + Vector((0, 0, -0.3)),
        start + n * 1.2 - t * 3.6 + Vector((0, 0, -0.3)),
    ]
    path = [H @ p for p in L.catmull(ctrl, samples=8)]

    def radius(_t, arc):
        if arc < 0.3:
            return 0.24 - 0.09 * (arc / 0.3) + (0.02 if int(arc / 0.05) % 2 == 0 else 0.0)
        return 0.15

    dense = [path[0]]
    for k in range(1, len(path)):
        a, c = path[k - 1], path[k]
        steps = 6 if (path[0] - a).length < 0.5 else 1
        for q in range(1, steps + 1):
            dense.append(a.lerp(c, q / steps))
    vs, faces, uvs, frames, tang = L.sweep(dense, radius, seg=10)
    b.add(vs, faces, uvs, "Rubber")
    nrm, bn = frames[-1]
    m = frame_matrix(nrm, bn, tang[-1], dense[-1])
    boot = L.fillet([
        (0.15, -0.05), (0.26, 0.10, 0.03), (0.30, 0.45, 0.03), (0.44, 0.75, 0.04), (0.44, 1.55, 0.02),
        (0.47, 1.57), (0.47, 2.0), (0.44, 2.02), (0.44, 2.3, 0.03), (0.36, 2.32), (0.36, 2.2), (0.0, 2.2),
    ], segs=2)

    def ribs(r, z, j):
        return 0.02 if (1.6 < z < 1.98 and j % 2 == 0) else 0.0

    b.add(*L.lathe(boot, seg=20, rmod=ribs, u_tiles=2), "Rubber", m)
    return b.to_object("Pigtail", root)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for name, rgb in L.MATERIAL_COLOURS.items():
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb, 1.0)

    root = L.empty("Dome")
    build_housing(root)
    build_bubble(root)
    build_camera_block(root)
    build_gimbal(root)
    build_ir_board(root)
    build_leds(root)
    build_pigtail(root)
    loom, loom_ranges = build_loom(root)

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    for ob in meshes:
        L.set_white(ob)
    paint_loom(loom, loom_ranges)
    skip = [o for o in meshes if o.name.startswith("Bubble_") or o.name in ("IrLedLenses", "IrGlow", "Loom")]
    if not L.SKIP_AO:
        L.bake_ao([o for o in meshes if o not in skip], skip)

    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes)
    print(f"triangles: {tris}")
    print("apex direction", tuple(round(c, 4) for c in APEX))
    for label, z in (("apex", BUBBLE_R), ("equator", 0), ("lip", COVER_Z[1]), ("chamfer", CHAMFER_Z), ("seam", COVER_Z[0]), ("back", BACK_Z)):
        print(label, tuple(round(c, 4) for c in H @ Vector((0, 0, z))))
    pts = [o.matrix_world @ Vector(v.co) for o in meshes if o.name != "Pigtail" for v in o.data.vertices]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    centre = (lo + hi) / 2
    print("bounding sphere (without pigtail)", tuple(round(c, 3) for c in centre), round(max((p - centre).length for p in pts), 3))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=OUT,
        export_format="GLB",
        export_yup=False,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
        export_vertex_color="ACTIVE",
        export_all_vertex_colors=False,
        export_active_vertex_color_when_no_material=True,
        export_extras=True,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
    )
    print("wrote", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
