#!/usr/bin/env python
"""Procedural CCTV bullet camera (housing, IR ring, varifocal lens, boards,
bracket), taken apart on its optical axis and authored headless in Blender.

Run:  .venv-bpy/bin/python scripts/lens/build_lens.py

Writes (see README.md):
  scripts/lens/build/lens.raw.glb     uncompressed GLB, PNG textures embedded
  scripts/lens/build/tex/*.png        the generated texture maps
  scripts/lens/build/parts.json       the part contract consumed by the page
(`scripts/lens/optimize.sh --publish` compresses, verifies and copies the GLB
and the contract to public/showcase/lens/.)

Conventions
  * All geometry below is authored in MILLIMETRES in the "lens frame": the
    optical axis is +Z, z = 0 is the front face of the lens (front_ring) and
    the mount flange is at z = FLANGE_Z.
  * The GLB is written in METRES, exported without the Blender Y-up
    conversion, so glTF +Z is the optical axis and the sensor is at +Z.
    glTF +Y is "up" (engravings are centred on the +Y side of the barrel).
  * Every part is one empty node on the axis, at the centre of the part's
    axial extent, with pure translation.  Its meshes are children: `<part>_body`
    for everything opaque and one child per glass element.  The meshes are
    children (not the part node itself) because mesh quantisation rewrites the
    transform of whichever node holds a mesh.
"""
import json
import math
import os
from math import cos, pi, radians, sin, sqrt

import bpy  # isort: skip  (bpy must be imported before bmesh/mathutils)
import bmesh
import numpy as np
from mathutils import Matrix, Vector
from mathutils.geometry import delaunay_2d_cdt
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# =============================================================================
# Parameters
# =============================================================================
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
BUILD_DIR = os.path.join(HERE, "build")
TEX_DIR = os.path.join(BUILD_DIR, "tex")
RAW_GLB = os.path.join(BUILD_DIR, "lens.raw.glb")
PARTS_JSON = os.path.join(BUILD_DIR, "parts.json")    # optimize.sh --publish copies it to public/

MM = 0.001                 # millimetres -> glTF metres

# Radial segment counts (the triangle budget lives here).
SEG_BIG = 96               # barrels and rings: every large visible cylinder
SEG_MED = 48               # inner glass, inner cells, iris washers
SEG_HID = 64               # turned parts that are always small or nested: rear group, C/CS ring, iris ring, front cell
SEG_SMALL = 20             # thumbscrews, posts, screw heads
SEG_LED = 10               # LED bodies
BEVEL_SEG = 3              # segments per bevelled lathe corner
GLASS_RINGS = 6            # rings per spherical lens surface
SHARP_ANGLE = 50.0         # degrees; edges creased harder than this stay sharp

# Lens body (mm).  The barrel steps up towards the rear so that the front
# shoulder of each ring (which carries its scale) is visible end-on.
FRONT_RING_R = 17.0
ZOOM_R = 19.0              # knurled zoom ring, crest radius
FOCUS_R = 22.0             # knurled focus ring, crest radius
ZOOM_RIBS, FOCUS_RIBS = 100, 116     # straight-knurl rib counts (~1.2 mm pitch)
KNURL_DEPTH = 0.22
FLANGE_Z = 55.0            # lens is 55 mm from front face to mount flange
CS_RING_LEN = 5.0          # Back-focus ring (C/CS)
CS_FLANGE_FOCAL = 12.5     # CS flange-to-image distance (behind the ring)
CS_THREAD_R = 12.7         # 1"-32 UN thread, major radius
CS_THREAD_PITCH = 0.794
IRIS_BLADES = 7
IRIS_APOTHEM = 4.2         # half-width of the partly closed aperture polygon
ZOOM_KNOB_DEG = 135.0      # lock-knob angles, measured from +X towards +Y
FOCUS_KNOB_DEG = 45.0
LABEL_DEG = 90.0           # engravings are centred here (+Y, "top")
LABEL_COLS = 18            # barrel label arc in SEG_BIG columns (67.5 degrees)
LABEL_BAND = 3.2           # axial height of a barrel label band
TICK_SECTOR_COLS = 8       # one scale tile spans this many columns (30 degrees)

# Camera module (mm).
PCB_SIZE = 38.0            # 38 x 38 mm sensor board
PCB_THICK = 1.6
MAIN_PCB_SIZE = 46.0       # main board, stacked behind the sensor board on standoffs
MAIN_PCB_Z0 = 90.0

# Bullet housing (mm, lens frame: z = 0 is still the front face of the lens).
HOUSING_R = 40.0           # outer radius of the body tube -> 80 mm bullet
HOUSING_INNER_R = 36.8
HOUSING_Z0, HOUSING_Z1 = -6.0, 130.0
WINDOW_R = 37.0            # front glass
WINDOW_Z0, WINDOW_Z1 = -10.5, -8.0
IR_BOARD_R = 36.0
IR_BOARD_HOLE_R = 19.0
IR_BOARD_Z0 = 1.6          # LED side of the IR board
IR_OUTER_R, IR_OUTER_SLOTS = 32.0, 24      # outer LED ring; its bottom slot is the light sensor
IR_INNER_R, IR_INNER_SLOTS = 26.3, 12      # inner ring, staggered; two slots are the board screws
IR_SCREW_SLOTS = (5, 11)                   # both rings sit outside the middle 45 % of the housing
SHIELD_R = 42.0            # sunshield inner radius
SHIELD_HALF_ARC = 62.0     # degrees either side of the top
SHIELD_Z0, SHIELD_Z1 = -36.0, 82.0

# Textures.
METAL_TEX_W, METAL_TEX_H = 2048, 512   # metal_black atlas (colour/normal/MR)
PCB_TEX_W, PCB_TEX_H = 2048, 1024      # pcb base colour: front | back
PCB_AUX_SCALE = 2                      # pcb normal + MR are this much smaller
ENGRAVE_DEPTH = 0.07       # mm
ANODISED_METAL, ANODISED_ROUGH = 0.6, 0.38   # satin black anodise: dark, with a sheen
SUPERSAMPLE = 4            # text is drawn this much larger, then downsampled

# Ambient occlusion: baked per part (self-occlusion only, so an exploded part
# never carries a neighbour's shadow) into vertex colours.
AO_SAMPLES = 64
AO_DISTANCE = 6.0          # mm
AO_STRENGTH = 0.85
AO_FLOOR = 0.18

FONT_TEXT = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
FONT_SYMBOL = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"

WHITE = (1.0, 1.0, 1.0)

# =============================================================================
# Material contract: names are replaced by the page in three.js, the PBR
# values only make the GLB presentable on its own.
#   base colour (linear RGBA), metallic, roughness
# =============================================================================
MATERIALS = {
    "glass_front":        ((0.80, 0.88, 1.00, 0.16), 0.0, 0.03),
    "glass_inner":        ((0.78, 0.95, 0.88, 0.14), 0.0, 0.03),
    "glass_filter_cyan":  ((0.25, 0.80, 0.90, 0.45), 0.0, 0.05),
    "glass_filter_clear": ((0.95, 0.97, 1.00, 0.12), 0.0, 0.05),
    "glass_sensor":       ((0.90, 0.93, 1.00, 0.14), 0.0, 0.04),
    "metal_black":        ((1.00, 1.00, 1.00, 1.0), 1.0, 1.00),   # textured
    "metal_bare":         ((0.80, 0.80, 0.82, 1.0), 1.0, 0.24),
    "metal_brushed":      ((0.56, 0.56, 0.58, 1.0), 1.0, 0.40),
    "plastic_black":      ((0.014, 0.014, 0.016, 1.0), 0.0, 0.48),
    "plastic_grey":       ((0.050, 0.053, 0.057, 1.0), 0.0, 0.55),
    "pcb":                ((1.00, 1.00, 1.00, 1.0), 1.0, 1.00),   # textured
    "pcb_parts":          ((1.00, 1.00, 1.00, 1.0), 0.0, 0.45),   # vertex-tinted
    "sensor_die":         ((0.10, 0.16, 0.30, 1.0), 0.7, 0.16),
    "interior_black":     ((0.004, 0.004, 0.004, 1.0), 0.0, 0.88),
    "cable":              ((0.012, 0.012, 0.012, 1.0), 0.0, 0.62),
    "paint_white":        ((0.66, 0.645, 0.61, 1.0), 0.0, 0.42),     # warm off-white, satin
    "glass_window":       ((0.92, 0.95, 1.00, 0.10), 0.0, 0.03),
    "cable_white":        ((0.62, 0.61, 0.58, 1.0), 0.0, 0.50),      # pigtail jacket and moulded connectors
    "led_ir":             ((0.80, 0.84, 1.00, 0.35), 0.0, 0.05),     # water-clear LED epoxy
    "rubber":             ((0.010, 0.010, 0.010, 1.0), 0.0, 0.85),
}
BLENDED = {"glass_front", "glass_inner", "glass_filter_cyan", "glass_filter_clear", "glass_sensor",
           "glass_window", "led_ir"}

# Vertex tints (linear) used on pcb_parts, which has no texture.
T_CHIP = (0.012, 0.012, 0.014)
T_CERAMIC = (0.035, 0.032, 0.036)
T_CAP = (0.42, 0.30, 0.17)
T_RES = (0.02, 0.02, 0.022)
T_TIN = (0.72, 0.72, 0.70)
T_GOLD = (0.83, 0.58, 0.22)
T_TANT = (0.75, 0.50, 0.06)
T_CONN = (0.82, 0.78, 0.66)
T_COPPER = (0.42, 0.14, 0.04)
T_FLEX = (0.50, 0.24, 0.05)
T_PAPER = (0.78, 0.78, 0.74)
T_CAST = (0.55, 0.55, 0.56)       # bare die-cast alloy on metal_brushed

# =============================================================================
# Texture atlas layout.  Rects are pixel boxes (x0, y0, x1, y1), y down.
# metal_black atlas: two half-ring strips for the front bezel engraving, one
# strip per barrel label, one tile per ring scale, and a flat swatch that
# every un-engraved anodised surface collapses onto.
# =============================================================================
R_BEZEL_A = (0, 0, METAL_TEX_W, 144)        # +Y half of the bezel ring
R_BEZEL_B = (0, 144, METAL_TEX_W, 288)      # -Y half
R_ZOOM = (0, 288, 1024, 416)
R_FOCUS = (1024, 288, 2048, 416)
R_ZOOM_TICKS = (0, 416, 384, 512)
R_FOCUS_TICKS = (384, 416, 896, 512)
R_PLAIN = (1024, 416, 2048, 512)

BEZEL_R0, BEZEL_R1 = 13.25, 16.75    # engraved band on the front face (mm)
ZOOM_LABEL_R, FOCUS_LABEL_R = 17.5, 20.0
ZOOM_CONE = ((17.7, 8.8), (18.7, 9.5))       # scale shoulders: (r, z) inner, outer
FOCUS_CONE = ((19.7, 33.0), (21.6, 34.3))


def rect_uv(rect, w=METAL_TEX_W, h=METAL_TEX_H):
    """Pixel rect -> (u0, v0, u1, v1) with v up."""
    x0, y0, x1, y1 = rect
    return (x0 / w, 1.0 - y1 / h, x1 / w, 1.0 - y0 / h)


# pcb atlas: the IR board's LED face takes the left half (it is the face the
# page shows end-on); the sensor and main board faces share the right half.
PCB_MARGIN_PX = 12
PCB_FACES = {  # name: (x0, y0, size px, board half-extent mm, mirrored in x)
    "ir_front": (0, 0, 1024, IR_BOARD_R, True),
    "sensor_front": (1024, 0, 512, PCB_SIZE / 2, True),
    "sensor_back": (1536, 0, 512, PCB_SIZE / 2, False),
    "main_front": (1024, 512, 512, MAIN_PCB_SIZE / 2, True),
    "main_back": (1536, 512, 512, MAIN_PCB_SIZE / 2, False),
}

PLAIN_UV = {
    "metal_black": ((R_PLAIN[0] + R_PLAIN[2]) / 2 / METAL_TEX_W, 1 - (R_PLAIN[1] + R_PLAIN[3]) / 2 / METAL_TEX_H),
    "pcb": (0.5, 0.75),     # the gutter between board faces is FR4 edge colour
}
# Plain solder mask for the IR board's unseen back: a swatch painted inside
# the front face's centre hole.
IR_BACK_UV = (0.25, 0.5)


def board_px(face, x, y):
    """Board millimetres -> pcb atlas pixels.  A lens-side face is seen from
    -Z, where +X runs to the viewer's left, so x is mirrored there."""
    x0, y0, size, half, mirror = PCB_FACES[face]
    span = size - 2 * PCB_MARGIN_PX
    fx = (half - x) if mirror else (x + half)
    return (x0 + PCB_MARGIN_PX + fx / (2 * half) * span, y0 + PCB_MARGIN_PX + (half - y) / (2 * half) * span)


def board_uv(face):
    def f(x, y):
        px, py = board_px(face, x, y)
        return (px / PCB_TEX_W, 1.0 - py / PCB_TEX_H)
    return f


# =============================================================================
# Mesh accumulation.  Generators append to a MeshBuilder; one builder becomes
# one Blender mesh object (several materials -> several glTF primitives).
# =============================================================================
class MeshBuilder:
    def __init__(self):
        self.v, self.f, self.mat, self.uv, self.tint = [], [], [], [], []

    def add(self, verts, faces, mats, uvs=None, tints=WHITE, xf=None):
        verts = np.asarray(verts, float).reshape(-1, 3)
        if xf is not None:
            verts = verts @ xf[:3, :3].T + xf[:3, 3]
        base = len(self.v)
        self.v.extend(verts.tolist())
        for k, face in enumerate(faces):
            m = mats if isinstance(mats, str) else mats[k]
            self.f.append(tuple(base + i for i in face))
            self.mat.append(m)
            uv = uvs[k] if uvs is not None else None
            self.uv.append(uv if uv is not None else [PLAIN_UV.get(m, (0.5, 0.5))] * len(face))
            self.tint.append(tints[k] if isinstance(tints, list) else tints)


def frame(origin, zaxis, xhint=(1.0, 0.0, 0.0)):
    """Right-handed 4x4 placing a local frame at origin with local +Z = zaxis."""
    z = np.asarray(zaxis, float)
    z = z / np.linalg.norm(z)
    x = np.asarray(xhint, float)
    x = x - z * np.dot(x, z)
    if np.linalg.norm(x) < 1e-6:
        x = np.array([0.0, 1.0, 0.0]) - z * z[1]
    x /= np.linalg.norm(x)
    m = np.eye(4)
    m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, np.cross(z, x), z, origin
    return m


def shifted(xf, x=0.0, y=0.0, z=0.0):
    t = np.eye(4)
    t[:3, 3] = (x, y, z)
    return xf @ t


# -----------------------------------------------------------------------------
# Lathe: revolve a (r, z) profile.  Corners carry a bevel width and are
# rounded in the profile itself, so every shoulder catches a highlight.
# Traversal rule for outward normals: +z along outer surfaces, -r across the
# +z end, -z along bores, +r across the -z end.
# -----------------------------------------------------------------------------
def N(r, z, b=0.0, mat=None, uv=None):
    """Profile node.  `mat`/`uv` describe the segment that LEAVES this node;
    mat=None inherits the previous node's material."""
    return {"r": r, "z": z, "b": b, "mat": mat, "uv": uv}


def lathe(mb, nodes, seg, closed=True, xf=None, tint=WHITE, bseg=BEVEL_SEG):
    n = len(nodes)
    mats = []
    last = next(nd["mat"] for nd in reversed(nodes) if nd["mat"])
    for nd in nodes:
        last = nd["mat"] or last
        mats.append(last)
    P = [np.array([nd["r"], nd["z"]], float) for nd in nodes]

    pts, segs = [], []            # segs[k] = (material, uv function) for pts[k] -> pts[k+1]
    for k in range(n):
        b = nodes[k]["b"]
        has_prev, has_next = closed or k > 0, closed or k < n - 1
        arc = [P[k]]
        if b > 0 and has_prev and has_next:
            d1, d2 = P[k] - P[k - 1], P[(k + 1) % n] - P[k]
            l1, l2 = np.linalg.norm(d1), np.linalg.norm(d2)
            bb = min(b, 0.45 * l1, 0.45 * l2)
            a, c = P[k] - d1 / l1 * bb, P[k] + d2 / l2 * bb
            arc = [(1 - s) ** 2 * a + 2 * s * (1 - s) * P[k] + s * s * c for s in np.linspace(0, 1, bseg + 1)]
        for q, p in enumerate(arc):
            pts.append(p)
            if q < len(arc) - 1:
                segs.append((mats[k - 1], None))
        if has_next:
            segs.append((mats[k], nodes[k]["uv"]))

    verts, ring_start, ring_pole = [], [], []
    for (r, z) in pts:
        ring_start.append(len(verts))
        pole = r < 1e-6
        ring_pole.append(pole)
        for i in range(1 if pole else seg):
            t = 2 * pi * i / seg
            verts.append((r * cos(t), r * sin(t), z))

    def vid(j, i):
        return ring_start[j] if ring_pole[j] else ring_start[j] + (i % seg)

    faces, fmats, fuvs = [], [], []
    m = len(pts)
    for j in range(len(segs)):
        j2 = (j + 1) % m
        mat, uvf = segs[j]
        if ring_pole[j] and ring_pole[j2]:
            continue
        for i in range(seg):
            corners = [(j, i, 0, 0.0), (j, i + 1, 1, 0.0), (j2, i + 1, 1, 1.0), (j2, i, 0, 1.0)]
            if ring_pole[j]:
                corners = corners[1:]
            elif ring_pole[j2]:
                corners = corners[:3]
            faces.append([vid(jj, ii) for (jj, ii, _, _) in corners])
            fmats.append(mat)
            uv = None
            if uvf is not None and uvf(i, 0, 0.0, seg) is not None:
                uv = [uvf(i, a, t, seg) for (_, _, a, t) in corners]
            fuvs.append(uv)
    mb.add(verts, faces, fmats, fuvs, tint, xf)


def uv_barrel_label(rect):
    """Engraving strip on an outer cylinder.  Seen from outside with the lens
    front up, text reads towards decreasing theta and its top is at -z."""
    u0, v0, u1, v1 = rect_uv(rect)
    c0 = int(round((LABEL_DEG / 360.0) * SEG_BIG - LABEL_COLS / 2))

    def f(i, a, t, seg):
        k = (i - c0) % seg
        if k >= LABEL_COLS:
            return None
        return (u1 - (k + a) / LABEL_COLS * (u1 - u0), v1 - t * (v1 - v0))
    return f


def uv_bezel(ta, tb):
    """Front-face engraving ring: two half-ring strips, text tops outward,
    reading clockwise seen from the front.  (ta, tb) is the radial fraction of
    the band that this profile segment covers; the band is split radially so
    the text does not shear across each quad's diagonal."""
    rects = [rect_uv(R_BEZEL_A), rect_uv(R_BEZEL_B)]

    def f(i, a, t, seg):
        half = seg // 2
        u0, v0, u1, v1 = rects[(i % seg) // half]
        return (u0 + ((i % half) + a) / half * (u1 - u0), v0 + (ta + (tb - ta) * t) * (v1 - v0))
    return f


def uv_ticks(rect):
    """Scale tile repeated around a ring shoulder, one tile per 30 degrees."""
    u0, v0, u1, v1 = rect_uv(rect)

    def f(i, a, t, seg):
        return (u0 + ((i % TICK_SECTOR_COLS) + a) / TICK_SECTOR_COLS * (u1 - u0), v0 + t * (v1 - v0))
    return f


def knurl_ring(mb, r_crest, z0, z1, ribs, chamfer=0.28):
    """Straight knurl as real geometry: flat-topped axial ribs with sloped
    flanks that run out into a chamfer at both ends.  Four columns per rib
    (crest start, crest end, groove start, groove end); the shell is open at
    both ends, where the barrel's shoulders overlap it."""
    phases = (0.0, 0.52, 0.70, 0.82)
    r_root = r_crest - KNURL_DEPTH
    rows = [(r_root, z0, False), (r_crest, z0 + chamfer, True), (r_crest, z1 - chamfer, True), (r_root, z1, False)]
    cols = ribs * 4
    verts = []
    for (r, z, ribbed) in rows:
        for c in range(cols):
            t = 2 * pi * (c // 4 + phases[c % 4]) / ribs
            rr = r_root if (ribbed and c % 4 >= 2) else r
            verts.append((rr * cos(t), rr * sin(t), z))
    faces = []
    for j in range(len(rows) - 1):
        for c in range(cols):
            c2 = (c + 1) % cols
            faces.append([j * cols + c, j * cols + c2, (j + 1) * cols + c2, (j + 1) * cols + c])
    mb.add(verts, faces, MBK)


# -----------------------------------------------------------------------------
# Plate: extrude a 2D outline (with holes) along +Z, optionally rounding the
# cap edges.  Outlines are callables of an inset distance so that the bevel
# rings keep the same vertex count as the wall.
# -----------------------------------------------------------------------------
def rrect(cx, cy, w, h, r=0.0, n=3):
    r = min(r, 0.45 * w, 0.45 * h)
    def f(inset=0.0):
        ww, hh = w / 2 - inset, h / 2 - inset
        if r <= 0:
            return np.array([[cx - ww, cy - hh], [cx + ww, cy - hh], [cx + ww, cy + hh], [cx - ww, cy + hh]])
        rr = max(r - inset, 1e-4)
        out = []
        for sx, sy, a0 in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
            for k in range(n + 1):
                a = radians(a0 + 90.0 * k / n)
                out.append([cx + sx * (ww - rr) + rr * cos(a), cy + sy * (hh - rr) + rr * sin(a)])
        return np.array(out)
    return f


def circle(cx, cy, r, n, a0=0.0):
    def f(inset=0.0):
        return np.array([[cx + (r - inset) * cos(a0 + 2 * pi * k / n),
                          cy + (r - inset) * sin(a0 + 2 * pi * k / n)] for k in range(n)])
    return f


def polygon(points):
    """Arbitrary counter-clockwise outline; insets along the vertex normals."""
    pts = np.asarray(points, float)
    d = np.roll(pts, -1, axis=0) - np.roll(pts, 1, axis=0)
    nrm = np.stack([d[:, 1], -d[:, 0]], axis=1)
    nrm /= np.linalg.norm(nrm, axis=1)[:, None]
    return lambda inset=0.0: pts - nrm * inset


def dense_rrect(x0, x1, y0, y1, radii, step):
    """Rounded rectangle with one radius per corner (bottom-left, bottom-right,
    top-right, top-left) and edges subdivided every `step`, for sheets that
    are bent afterwards."""
    pts = []
    for (cx, cy, a0, r) in ((x0, y0, 180, radii[0]), (x1, y0, 270, radii[1]),
                            (x1, y1, 0, radii[2]), (x0, y1, 90, radii[3])):
        ox, oy = cx + (r if cx == x0 else -r), cy + (r if cy == y0 else -r)
        n = max(2, int(r * pi / 2 / step) + 2)
        for k in range(n + 1):
            a = radians(a0 + 90.0 * k / n)
            pts.append((ox + r * cos(a), oy + r * sin(a)))
    out = []
    for k, p in enumerate(pts):
        q = pts[(k + 1) % len(pts)]
        n = max(1, int(math.hypot(q[0] - p[0], q[1] - p[1]) / step + 0.5))
        out += [(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n) for i in range(n)]
    return out


def bend(radius, centre_deg):
    """Warp for plate(): wraps a flat sheet (x = arc length, y = lens z,
    extrusion = radial thickness) around the optical axis."""
    def f(s, z, t):
        a = radians(centre_deg) + s / radius
        return ((radius + t) * cos(a), (radius + t) * sin(a), z)
    return f


def _point_in_poly(p, poly):
    x, y, inside = p[0], p[1], False
    for k in range(len(poly)):
        x1, y1 = poly[k]
        x2, y2 = poly[(k + 1) % len(poly)]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            inside = not inside
    return inside


def _triangulate(loops, extra=()):
    """Constrained Delaunay of an outline (loops[0]) minus hole loops, with
    optional free interior points (indexed after the loop points)."""
    coords, edges, offs = [], [], []
    for lp in loops:
        offs.append(len(coords))
        for k, p in enumerate(lp):
            coords.append(Vector((float(p[0]), float(p[1]))))
            edges.append((offs[-1] + k, offs[-1] + (k + 1) % len(lp)))
    faces = [list(range(offs[0], offs[0] + len(loops[0])))]
    coords += [Vector((float(p[0]), float(p[1]))) for p in extra]
    _, _, ofaces, orig, _, _ = delaunay_2d_cdt(coords, edges, faces, 1, 1e-7)
    tris = []
    for face in ofaces:
        idx = [orig[i][0] for i in face]
        a, b, c = (np.array(coords[i]) for i in idx)
        if any(_point_in_poly((a + b + c) / 3, lp) for lp in loops[1:]):
            continue
        if (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0:
            idx = idx[::-1]
        tris.append(idx)
    return tris


def plate(mb, outer, z0, z1, mat, holes=(), bevel=0.0, bsteps=2, mat_z0=None, mat_z1=None,
          uv_z0=None, uv_z1=None, tint=WHITE, tint_z0=None, tint_z1=None, xf=None, interior=(), warp=None):
    """Holes are outlines too (counter-clockwise); they grow with the bevel.
    `interior` adds free points to both caps (needed before a `warp`)."""
    bevel = min(bevel, 0.49 * (z1 - z0))
    if bevel > 0:
        lv = [(bevel * (1 - sin(radians(90.0 * k / bsteps))),
               z0 + bevel * (1 - cos(radians(90.0 * k / bsteps)))) for k in range(bsteps + 1)]
        levels = lv + [(i, z0 + z1 - z) for (i, z) in reversed(lv)]
    else:
        levels = [(0.0, z0), (0.0, z1)]
    verts, faces, fmats, fuvs, ftints = [], [], [], [], []
    loops = [outer] + list(holes)
    index = []                    # index[level][loop] = (start, count)
    for inset, z in levels:
        row = []
        for li, fn in enumerate(loops):
            pts = fn(inset if li == 0 else -inset)
            row.append((len(verts), len(pts)))
            verts.extend([(p[0], p[1], z) for p in pts])
        index.append(row)
    for L in range(len(levels) - 1):
        for li in range(len(loops)):
            s0, cnt = index[L][li]
            s1, _ = index[L + 1][li]
            for k in range(cnt):
                k2 = (k + 1) % cnt
                q = [s0 + k, s0 + k2, s1 + k2, s1 + k]
                faces.append(q if li == 0 else [q[1], q[0], q[3], q[2]])
                fmats.append(mat)
                fuvs.append(None)
                ftints.append(tint)
    for L, flip, m, uvf, tn in ((0, True, mat_z0 or mat, uv_z0, tint_z0 or tint),
                                (len(levels) - 1, False, mat_z1 or mat, uv_z1, tint_z1 or tint)):
        inset = levels[L][0]
        pts2d = [fn(inset if li == 0 else -inset) for li, fn in enumerate(loops)]
        flat = np.concatenate(pts2d)
        ids = list(range(index[L][0][0], index[L][0][0] + len(flat)))
        if len(interior):
            ids += list(range(len(verts), len(verts) + len(interior)))
            verts.extend([(q[0], q[1], levels[L][1]) for q in interior])
            flat = np.concatenate([flat, np.asarray(interior, float)])
        for tri in _triangulate(pts2d, interior):
            order = tri[::-1] if flip else tri
            faces.append([ids[i] for i in order])
            fmats.append(m)
            fuvs.append([uvf(*flat[i]) for i in order] if uvf else None)
            ftints.append(tn)
    if warp:
        verts = [warp(*v) for v in verts]
    mb.add(verts, faces, fmats, fuvs, ftints, xf)


def box(mb, cx, cy, z0, z1, w, h, mat, r=0.0, bevel=0.0, tint=WHITE, xf=None):
    plate(mb, rrect(cx, cy, w, h, r, 2), z0, z1, mat, bevel=bevel, tint=tint, xf=xf)


# -----------------------------------------------------------------------------
# Helical V thread: a sleeve of real thread geometry (root -> crest) laid over
# a plain core cylinder.  Clamping the helix to the end planes gives the
# run-out a machined thread has.
# -----------------------------------------------------------------------------
def thread(mb, r_root, r_crest, z0, z1, pitch, seg, mat, core_r):
    rows = int(math.ceil((z1 - z0) / pitch) + 2) * 2 + 1
    verts, grid = [], {}
    for i in range(seg):
        t = 2 * pi * i / seg
        for j in range(rows):
            z = z0 - pitch + j * pitch / 2 + pitch * i / seg
            r = r_crest if j % 2 else r_root
            if z <= z0 or z >= z1:
                z, r = min(max(z, z0), z1), core_r
            grid[(i, j)] = len(verts)
            verts.append((r * cos(t), r * sin(t), z))

    def vid(i, j):
        return grid.get((i, j)) if i < seg else grid.get((0, j + 2))

    faces = []
    for i in range(seg):
        for j in range(rows - 1):
            q = [vid(i, j), vid(i + 1, j), vid(i + 1, j + 1), vid(i, j + 1)]
            if None in q or len({round(verts[k][2], 6) for k in q}) == 1:
                continue
            faces.append(q)
    mb.add(verts, faces, mat)


# -----------------------------------------------------------------------------
# Lens element: solid of revolution between two spherical caps.
#   rf > 0: front surface convex (bulges towards -z); rf < 0: concave.
#   rb > 0: rear surface convex (bulges towards +z);  rb < 0: concave.
#   None is a flat surface.  A concave surface may stop at a clear radius and
#   continue as a flat land.
# -----------------------------------------------------------------------------
def lens(mb, r, zf, rf, zb, rb, mat, clear_f=None, clear_b=None, seg=SEG_MED, rings=GLASS_RINGS):
    def sag(rho, rad):
        return 0.0 if rad is None else math.copysign(abs(rad) - sqrt(rad * rad - rho * rho), rad)

    cf, cb = clear_f or r, clear_b or r
    nodes = [N(cf * k / rings, zf + sag(cf * k / rings, rf), mat=mat) for k in range(rings + 1)]
    if cf < r:
        nodes.append(N(r, zf + sag(cf, rf)))
    if cb < r:
        nodes.append(N(r, zb - sag(cb, rb)))
    nodes += [N(cb * k / rings, zb - sag(cb * k / rings, rb)) for k in range(rings, -1, -1)]
    lathe(mb, nodes, seg, closed=False)


def tube(mb, path, radius, seg, mat):
    """Round cable swept along a polyline with a parallel-transported frame."""
    path = [np.asarray(p, float) for p in path]
    verts, faces = [], []
    ref = np.array([1.0, 0.0, 0.0])
    for k, p in enumerate(path):
        d = path[min(k + 1, len(path) - 1)] - path[max(k - 1, 0)]
        d /= np.linalg.norm(d)
        x = ref - d * np.dot(ref, d)
        x /= np.linalg.norm(x)
        y = np.cross(d, x)
        ref = x
        for i in range(seg):
            a = 2 * pi * i / seg
            verts.append(p + radius * (cos(a) * x + sin(a) * y))
    for k in range(len(path) - 1):
        for i in range(seg):
            i2 = (i + 1) % seg
            faces.append([k * seg + i, k * seg + i2, (k + 1) * seg + i2, (k + 1) * seg + i])
    mb.add(verts, faces, mat)


def bezier(p0, p1, p2, p3, n):
    p0, p1, p2, p3 = (np.asarray(p, float) for p in (p0, p1, p2, p3))
    return [(1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t * t * p2 + t ** 3 * p3
            for t in np.linspace(0, 1, n + 1)]


def ribbon(mb, path, half_w, thick, mat, tint=WHITE, across=(1.0, 0.0, 0.0)):
    """Flat flex cable: a thin rectangle swept along a polyline."""
    path = [np.asarray(q, float) for q in path]
    x = np.asarray(across, float)
    verts, faces = [], []
    for k, q in enumerate(path):
        d = path[min(k + 1, len(path) - 1)] - path[max(k - 1, 0)]
        nrm = np.cross(d / np.linalg.norm(d), x)
        nrm /= np.linalg.norm(nrm)
        for sx, sn in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            verts.append(q + sx * half_w * x + sn * thick / 2 * nrm)
    for k in range(len(path) - 1):
        for i in range(4):
            i2 = (i + 1) % 4
            faces.append([k * 4 + i, k * 4 + i2, (k + 1) * 4 + i2, (k + 1) * 4 + i])
    n = (len(path) - 1) * 4
    faces += [[3, 2, 1, 0], [n, n + 1, n + 2, n + 3]]
    mb.add(verts, faces, mat, tints=tint)


def cyl(mb, xf, r, z0, z1, seg, mat, bevel=0.0, tint=WHITE):
    """Capped cylinder along the local +Z of xf."""
    lathe(mb, [N(0, z0, mat=mat), N(r, z0, bevel), N(r, z1, bevel), N(0, z1)], seg, closed=False,
          xf=xf, tint=tint, bseg=2)


# =============================================================================
# Textures: height fields are generated procedurally, then turned into
# tangent-space normal maps (OpenGL convention, as glTF requires).
# =============================================================================
def normal_from_height(h, px_per_mm_x, px_per_mm_y):
    gx, gy = np.gradient(h, axis=1), np.gradient(h, axis=0)
    nx, ny, nz = -gx * px_per_mm_x, gy * px_per_mm_y, np.ones_like(h)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz)
    return np.stack([nx / ln, ny / ln, nz / ln], axis=-1)


def _font(path, px):
    return ImageFont.truetype(path, max(int(round(px)), 4))


def draw_run(draw, items, cx, cy, k, limit):
    """Draw a horizontal run of text and arrowheads centred on (cx, cy).
    Items: ("t", text, em_mm[, font]) | ("tri", "l"|"r", size_mm) | ("gap", mm)."""
    widths = []
    for it in items:
        if it[0] == "t":
            widths.append(draw.textlength(it[1], font=_font(it[3] if len(it) > 3 else FONT_TEXT, it[2] * k)))
        elif it[0] == "tri":
            widths.append(it[2] * k * 0.9)
        else:
            widths.append(it[1] * k)
    if sum(widths) > limit:
        raise ValueError(f"engraving does not fit its strip: {sum(widths) / k:.1f} mm > {limit / k:.1f} mm")
    x = cx - sum(widths) / 2
    for it, w in zip(items, widths):
        if it[0] == "t":
            draw.text((x, cy), it[1], font=_font(it[3] if len(it) > 3 else FONT_TEXT, it[2] * k),
                      fill=255, anchor="lm")
        elif it[0] == "tri":
            s = it[2] * k * 0.5
            if it[1] == "l":
                draw.polygon([(x, cy), (x + w, cy - s), (x + w, cy + s)], fill=255)
            else:
                draw.polygon([(x + w, cy), (x, cy - s), (x, cy + s)], fill=255)
        x += w


def engraving_mask(rect, w_mm, h_mm, items):
    """Paint-fill mask (0..1) for an engraving strip, drawn isotropically in
    millimetres and resampled onto the strip's texel rect."""
    w_px, h_px = rect[2] - rect[0], rect[3] - rect[1]
    k = SUPERSAMPLE * h_px / h_mm
    img = Image.new("L", (int(round(w_mm * k)), SUPERSAMPLE * h_px), 0)
    draw_run(ImageDraw.Draw(img), items, img.size[0] / 2, img.size[1] / 2, k, img.size[0])
    return np.asarray(img.resize((w_px, h_px), Image.LANCZOS), float) / 255.0


def tick_mask(rect, w_mm, line_mm=0.24):
    """One 30-degree scale tile: five graduations, the middle one long."""
    w_px, h_px = rect[2] - rect[0], rect[3] - rect[1]
    ss = SUPERSAMPLE
    img = Image.new("L", (w_px * ss, h_px * ss), 0)
    d = ImageDraw.Draw(img)
    lw = max(line_mm * w_px / w_mm * ss, 2)
    for k in range(5):
        x = (k + 0.5) / 5 * w_px * ss
        top, bottom = (0.14, 0.86) if k == 2 else (0.14, 0.52)     # image top = outer edge
        d.rectangle([x - lw / 2, top * h_px * ss, x + lw / 2, bottom * h_px * ss], fill=255)
    return np.asarray(img.resize((w_px, h_px), Image.LANCZOS), float) / 255.0


def to_srgb8(lin):
    lin = np.clip(lin, 0, 1)
    s = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * np.power(lin, 1 / 2.4) - 0.055)
    return (s * 255 + 0.5).astype(np.uint8)


def save_maps(prefix, base, normal, rough, metal, aux_scale=1):
    paths = {k: os.path.join(TEX_DIR, f"{prefix}_{k}.png") for k in ("basecolor", "normal", "mr")}
    Image.fromarray(to_srgb8(base)).save(paths["basecolor"])
    nimg = Image.fromarray(((normal * 0.5 + 0.5) * 255 + 0.5).astype(np.uint8))
    mr = np.stack([np.ones_like(rough), np.clip(rough, 0, 1), np.clip(metal, 0, 1)], axis=-1)
    mimg = Image.fromarray((mr * 255 + 0.5).astype(np.uint8))
    if aux_scale > 1:
        size = (nimg.size[0] // aux_scale, nimg.size[1] // aux_scale)
        nimg, mimg = nimg.resize(size, Image.LANCZOS), mimg.resize(size, Image.LANCZOS)
    nimg.save(paths["normal"])
    mimg.save(paths["mr"])
    return paths


def build_metal_textures():
    W, H = METAL_TEX_W, METAL_TEX_H
    anodised, paint = np.array([0.040, 0.040, 0.043]), np.array([0.82, 0.82, 0.78])
    base = np.tile(anodised, (H, W, 1))
    normal = np.zeros((H, W, 3))
    normal[..., 2] = 1.0
    rough = np.full((H, W), ANODISED_ROUGH)
    metal = np.full((H, W), ANODISED_METAL)

    em = 2.7
    sp = ("gap", 1.5)
    bezel_len = pi * (BEZEL_R0 + BEZEL_R1) / 2
    arc = 2 * pi * LABEL_COLS / SEG_BIG
    arrows = [("gap", 1.6), ("tri", "l", 1.5), ("gap", 2.4), ("tri", "r", 1.5), ("gap", 1.6)]
    strips = [
        (R_BEZEL_A, bezel_len, BEZEL_R1 - BEZEL_R0, engraving_mask,
         [("t", "2.8-12mm", em), sp, ("t", "1:1.4", em), sp, ("t", "1/2.7\"", em), sp, ("t", "CS", em)]),
        (R_BEZEL_B, bezel_len, BEZEL_R1 - BEZEL_R0, engraving_mask,
         [("t", "VARIFOCAL", em * 0.8), ("gap", 2.4), ("t", "DC AUTO IRIS", em * 0.8), ("gap", 2.4),
          ("t", "IR", em * 0.8)]),
        (R_ZOOM, ZOOM_LABEL_R * arc, LABEL_BAND, engraving_mask,
         [("t", "W", 2.3)] + arrows + [("t", "T", 2.3)]),
        (R_FOCUS, FOCUS_LABEL_R * arc, LABEL_BAND, engraving_mask,
         [("t", "N", 2.3)] + arrows + [("t", "\u221e", 2.9, FONT_SYMBOL)]),
    ]
    for rect, cone in ((R_ZOOM_TICKS, ZOOM_CONE), (R_FOCUS_TICKS, FOCUS_CONE)):
        (r0, z0), (r1, z1) = cone
        strips.append((rect, pi / 6 * (r0 + r1) / 2, math.hypot(r1 - r0, z1 - z0), tick_mask, None))
    for rect, w_mm, h_mm, fn, items in strips:
        x0, y0, x1, y1 = rect
        m = fn(rect, w_mm, h_mm, items) if items else fn(rect, w_mm)
        soft = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)),
                          float) / 255.0
        normal[y0:y1, x0:x1] = normal_from_height(-ENGRAVE_DEPTH * soft, (x1 - x0) / w_mm, (y1 - y0) / h_mm)
        base[y0:y1, x0:x1] = anodised + (paint - anodised) * m[..., None]
        rough[y0:y1, x0:x1] = ANODISED_ROUGH + (0.62 - ANODISED_ROUGH) * m
        metal[y0:y1, x0:x1] = ANODISED_METAL * (1.0 - m)
    return save_maps("metal_black", base, normal, rough, metal)


# -----------------------------------------------------------------------------
# Board layout.  One component list per board face drives BOTH the geometry
# and the pcb texture (pads, silkscreen, contact shadows), so parts always sit
# on their footprints.  Coordinates are board millimetres (world x, y).
#   (kind, x, y, rot90, refdes)
# -----------------------------------------------------------------------------
FOOT = {  # kind: (w, h, height) body size before rotation
    "c0603": (1.6, 0.8, 0.8), "r0603": (1.6, 0.8, 0.45), "tant": (3.2, 1.6, 1.6),
    "sot23": (2.9, 1.3, 1.0), "soic8": (4.9, 3.9, 1.5), "qfn": (9.0, 9.0, 0.9),
    "xtal": (3.2, 2.5, 0.8), "xtal_l": (5.0, 3.2, 1.0), "ind": (4.0, 4.0, 2.0), "ind_s": (3.0, 3.0, 1.5),
    "ffc": (13.0, 4.5, 2.0), "jst2": (6.0, 4.5, 5.0), "jst3": (8.0, 4.5, 5.0), "iris_socket": (7.5, 7.5, 5.5),
    "heatsink": (20.0, 20.0, 2.6), "can": (14.0, 10.0, 2.6), "elcap": (6.2, 6.2, 7.0), "magnetics": (12.0, 7.0, 6.0),
}
HOLDER_HOLES = [(-6.0, 12.7), (-6.0, -12.7)]
CORNER_HOLES = [(sx * 16.0, sy * 16.0) for sx in (-1, 1) for sy in (-1, 1)]
SENSOR_PKG = 12.0

BOARD_FRONT = [
    ("c0603", -8.2, 4.0, 1, "C1"), ("c0603", -8.2, 1.4, 1, "C2"), ("c0603", -8.2, -1.4, 1, "C3"),
    ("c0603", -8.2, -4.0, 1, "C4"), ("c0603", 8.2, 3.0, 1, "C5"), ("c0603", 8.2, -3.0, 1, "C6"),
    ("c0603", -3.0, 8.2, 0, "C7"), ("c0603", 3.0, 8.2, 0, "C8"), ("c0603", -3.0, -8.2, 0, "C9"),
    ("c0603", 3.0, -8.2, 0, "C10"), ("r0603", -12.5, 11.0, 0, "R1"), ("r0603", -15.5, 11.0, 0, "R2"),
    ("sot23", -14.5, 6.6, 0, "Q1"), ("xtal", -14.5, 2.4, 0, "Y1"), ("ind_s", -14.5, -2.6, 0, "L1"),
    ("tant", -14.5, -8.2, 1, "C11"), ("soic8", 8.5, 14.6, 0, "U2"), ("c0603", 1.0, 15.0, 1, "C12"),
    ("c0603", 3.4, 15.0, 1, "C13"), ("r0603", 1.0, -15.0, 1, "R3"), ("r0603", 3.4, -15.0, 1, "R4"),
    ("c0603", 5.8, -15.0, 1, "C14"), ("sot23", 11.6, -14.8, 0, "U3"), ("c0603", 15.6, 6.0, 1, "C15"),
    ("c0603", 15.6, -6.0, 1, "C16"), ("r0603", 15.6, 0.0, 1, "R5"),
]
BOARD_BACK = [
    ("qfn", -3.0, 2.0, 0, "U1"), ("soic8", 10.5, 8.0, 0, "U4"), ("iris_socket", 14.3, -3.0, 0, "J3"),
    ("xtal_l", 5.5, -5.6, 0, "Y2"), ("jst2", -14.0, -8.0, 0, "J2"), ("jst3", -14.0, 7.0, 1, "J1"),
    ("ffc", 5.5, -14.5, 0, "J4"), ("r0603", -12.0, 12.6, 0, "R6"), ("c0603", 2.0, 12.0, 1, "C17"),
    ("c0603", 4.5, 12.0, 1, "C18"), ("c0603", 7.0, 12.0, 1, "C19"), ("c0603", 3.5, 5.0, 0, "C20"),
    ("r0603", 3.5, 2.6, 0, "R7"), ("c0603", 3.5, 0.2, 0, "C21"), ("c0603", -3.0, -5.6, 1, "C22"),
    ("r0603", -0.6, -5.6, 1, "R8"), ("c0603", -10.0, -13.6, 1, "C23"), ("c0603", -12.4, -13.6, 1, "C24"),
    ("tant", -9.6, -4.6, 0, "C25"), ("ind", -13.0, -1.0, 0, "L2"), ("c0603", -9.5, 9.5, 0, "C26"),
    ("r0603", -5.0, 9.5, 0, "R9"), ("c0603", 0.5, 9.0, 0, "C27"),
]


MAIN_FRONT = [
    ("ffc", 5.5, -17.5, 0, "J5"), ("ind", -10.0, 8.0, 0, "L3"), ("tant", -10.0, -2.0, 0, "C40"),
    ("soic8", 8.0, 8.0, 0, "U7"), ("sot23", -12.0, -12.0, 0, "Q3"), ("c0603", -2.0, 12.0, 1, "C41"),
    ("c0603", 0.5, 12.0, 1, "C42"), ("r0603", 3.0, 0.0, 0, "R20"), ("r0603", 3.0, -2.4, 0, "R21"),
    ("c0603", -3.0, -8.0, 0, "C43"), ("c0603", 14.0, -4.0, 1, "C44"), ("xtal", 14.5, 1.5, 0, "Y3"),
]
MAIN_BACK = [
    ("heatsink", -2.0, 5.0, 0, "U5"), ("can", 13.5, 5.0, 1, "SH1"), ("magnetics", 5.0, -15.5, 0, "T1"),
    ("jst3", -17.5, -2.0, 1, "J6"), ("jst2", -17.5, 8.5, 1, "J7"), ("elcap", -9.0, -14.0, 0, "C50"),
    ("elcap", 14.0, -8.5, 0, "C51"), ("soic8", -4.5, -9.5, 0, "U6"), ("c0603", 10.0, -3.5, 0, "C52"),
    ("c0603", -9.0, -8.2, 1, "C53"), ("r0603", -11.5, -8.2, 1, "R22"),
]


def _ring(r, slots, phase_deg):
    return [(r * cos(radians(270.0 + phase_deg + k * 360.0 / slots)),
             r * sin(radians(270.0 + phase_deg + k * 360.0 / slots))) for k in range(slots)]


# Two concentric rings of 5 mm LEDs, the inner one staggered between the
# outer LEDs.  Bottom centre of the outer ring is the light sensor; two inner
# slots are the screws that hold the board (they show from the front).
_outer, _inner = _ring(IR_OUTER_R, IR_OUTER_SLOTS, 0.0), _ring(IR_INNER_R, IR_INNER_SLOTS, 180.0 / IR_OUTER_SLOTS)
IR_SENSOR = _outer[0]
IR_HOLES = [_inner[k] for k in IR_SCREW_SLOTS]
IR_LEDS = _outer[1:] + [q for k, q in enumerate(_inner) if k not in IR_SCREW_SLOTS]


def comp_size(kind, rot):
    w, h, t = FOOT[kind]
    return (h, w, t) if rot else (w, h, t)


class BoardPainter:
    """Paints one board face into the pcb atlas layers (millimetre inputs)."""

    def __init__(self, layers, face):
        self.L, self.face = layers, face
        _, _, size, self.half, self.mirror = PCB_FACES[face]
        self.s = (size - 2 * PCB_MARGIN_PX) / (2 * self.half)       # px per mm

    def px(self, x, y):
        return board_px(self.face, x, y)

    def rect(self, layer, x, y, w, h, grow=0.0, outline=False):
        ax, ay = self.px(x - w / 2 - grow, y + h / 2 + grow)
        bx, by = self.px(x + w / 2 + grow, y - h / 2 - grow)
        b = [min(ax, bx), min(ay, by), max(ax, bx), max(ay, by)]
        if outline:
            self.L[layer].rectangle(b, outline=255, width=max(int(self.s * 0.14), 1))
        else:
            self.L[layer].rectangle(b, fill=255)

    def disc(self, layer, x, y, r, fill=255, outline_mm=0.0):
        cx, cy = self.px(x, y)
        b = [cx - r * self.s, cy - r * self.s, cx + r * self.s, cy + r * self.s]
        if outline_mm:
            self.L[layer].ellipse(b, outline=255, width=max(int(round(outline_mm * self.s)), 1))
        else:
            self.L[layer].ellipse(b, fill=fill)

    def line(self, layer, pts, w_mm):
        self.L[layer].line([self.px(*p) for p in pts], fill=255, width=max(int(round(w_mm * self.s)), 1),
                           joint="curve")

    def text(self, layer, x, y, s, em_mm, anchor="mm"):
        self.L[layer].text(self.px(x, y), s, font=_font(FONT_MONO, em_mm * self.s), fill=255, anchor=anchor)

    def traces(self, rng, count, inside, pads):
        """45-degree routed traces ending in vias: enough structure to read
        as a routed board under the solder mask."""
        dirs = [(cos(radians(a)), sin(radians(a))) for a in range(0, 360, 45)]
        for k in range(count):
            p = np.array(pads[k % len(pads)] if k < len(pads) * 2 else rng.uniform(-self.half, self.half, 2), float)
            if not inside(*p):
                continue
            d = int(rng.integers(0, 8))
            path = [tuple(p)]
            for _ in range(int(rng.integers(2, 5))):
                q = p + np.array(dirs[d]) * rng.uniform(1.5, 7.0)
                if not inside(*q):
                    break
                path.append(tuple(q))
                p = q
                d = (d + int(rng.choice([-1, 1]))) % 8
            if len(path) > 1:
                self.line("trace", path, float(rng.choice([0.22, 0.28, 0.4])))
                self.disc("trace", *path[-1], 0.45)
                self.disc("via", *path[-1], 0.17)

    def footprint(self, kind, x, y, rot, ref):
        w, h, _ = comp_size(kind, rot)
        self.rect("shadow", x, y, w, h, grow=0.25)
        if kind in ("c0603", "r0603", "tant", "ind", "ind_s", "xtal", "xtal_l"):
            e = 0.32 * max(w, h)
            for sgn in (-1, 1):
                if w >= h:
                    self.rect("pad", x + sgn * (w / 2 - e / 2 + 0.15), y, e + 0.3, h + 0.3)
                else:
                    self.rect("pad", x, y + sgn * (h / 2 - e / 2 + 0.15), w + 0.3, e + 0.3)
        elif kind in ("soic8", "sot23", "qfn"):
            n = {"soic8": 4, "sot23": 2, "qfn": 12}[kind]
            pitch = (w - 1.0) / max(n - 1, 1)
            for i in range(n):
                o = -(w - 1.0) / 2 + i * pitch
                for sgn in (-1, 1):
                    self.rect("pad", x + o, y + sgn * (h / 2 + 0.55), 0.55 * min(pitch, 0.9) + 0.1, 1.1)
                    if kind == "qfn":
                        self.rect("pad", x + sgn * (w / 2 + 0.35), y + o, 0.9, 0.4)
        elif kind == "ffc":
            for i in range(20):
                self.rect("pad", x - 4.75 + i * 0.5, y + h / 2 + 0.5, 0.28, 1.1)
        else:
            self.rect("pad", x, y, w * 0.5, h * 0.5)
        self.rect("silk", x, y, w, h, grow=0.45, outline=True)
        if w >= h:
            self.text("silk", x, y + h / 2 + 1.25, ref, 1.05)
        else:
            self.text("silk", x + (w / 2 + 0.6) * (-1 if self.mirror else 1), y, ref, 1.05, anchor="lm")


def build_pcb_textures():
    W, H = PCB_TEX_W, PCB_TEX_H
    names = ("trace", "via", "pad", "silk", "shadow", "board", "dark")
    imgs = {n: Image.new("L", (W, H), 0) for n in names}
    layers = {n: ImageDraw.Draw(im) for n, im in imgs.items()}
    rng = np.random.default_rng(11)

    def square_board(face, comps, size):
        half = size / 2

        def inside(x, y):
            return abs(x) < half - 1.0 and abs(y) < half - 1.0 and all(
                (x - hx) ** 2 + (y - hy) ** 2 > 9.0 for hx, hy in CORNER_HOLES)

        bp = BoardPainter(layers, face)
        bp.rect("board", 0, 0, size, size)
        bp.traces(rng, 190, inside, [(c[1], c[2]) for c in comps])
        for hx, hy in CORNER_HOLES:
            bp.disc("pad", hx, hy, 2.3)
        for c in comps:
            bp.footprint(*c)
        return bp

    bp = square_board("sensor_front", BOARD_FRONT, PCB_SIZE)
    for hx, hy in HOLDER_HOLES:
        bp.disc("pad", hx, hy, 2.0)
    # Sensor land pattern: pads on all four sides of the package.
    bp.rect("shadow", 0, 0, SENSOR_PKG, SENSOR_PKG, grow=0.3)
    for i in range(14):
        o = -5.2 + i * 0.8
        for sgn in (-1, 1):
            bp.rect("pad", o, sgn * (SENSOR_PKG / 2 + 0.25), 0.42, 1.0)
            bp.rect("pad", sgn * (SENSOR_PKG / 2 + 0.25), o, 1.0, 0.42)
    bp.rect("silk", 0, 0, SENSOR_PKG, SENSOR_PKG, grow=1.1, outline=True)
    bp.text("silk", 6.5, -11.6, "1/2.7\" CMOS", 1.5)
    bp.text("silk", 11.2, 10.8, "CAM-38 V2.1", 1.15)
    bp = square_board("sensor_back", BOARD_BACK, PCB_SIZE)
    for hx, hy in HOLDER_HOLES:
        bp.disc("pad", hx, hy, 2.0)
    bp.text("silk", -8.0, -16.9, "DC12V VIDEO GND", 1.2)
    bp.text("silk", 6.0, 16.6, "IRIS  IR-CUT", 1.2)
    bp = square_board("main_front", MAIN_FRONT, MAIN_PCB_SIZE)
    bp.text("silk", 0.0, 19.5, "MAIN-46 V1.4", 1.5)
    bp = square_board("main_back", MAIN_BACK, MAIN_PCB_SIZE)
    bp.text("silk", 2.0, 19.5, "ETH  PWR  IR  ALM", 1.4)

    # IR board, LED face: black solder mask, one supply ring between the LED
    # rings, a silkscreen circle and two solder pads per LED, copper lands
    # around the screw holes.
    bp = BoardPainter(layers, "ir_front")
    for layer in ("board", "dark"):
        bp.disc(layer, 0, 0, IR_BOARD_R)
    bp.disc("board", 0, 0, IR_BOARD_HOLE_R - 0.3, fill=0)
    bp.disc("board", 0, 0, 13.0)                      # plain-mask swatch used by the back face
    bp.disc("trace", 0, 0, (IR_OUTER_R + IR_INNER_R) / 2, outline_mm=0.6)
    for hx, hy in IR_HOLES:
        bp.disc("pad", hx, hy, 2.5)
    for x, y in IR_LEDS + [IR_SENSOR]:
        rr = math.hypot(x, y)
        tx, ty = -y / rr, x / rr
        for sgn in (-1, 1):
            bp.disc("pad", x + sgn * 1.27 * tx, y + sgn * 1.27 * ty, 0.9)
            bp.disc("via", x + sgn * 1.27 * tx, y + sgn * 1.27 * ty, 0.3)
        bp.disc("shadow", x, y, 3.2)
        bp.disc("silk", x, y, 3.2, outline_mm=0.2)

    def arr(name, blur=0.0):
        im = imgs[name].filter(ImageFilter.GaussianBlur(blur)) if blur else imgs[name]
        return np.asarray(im, float) / 255.0

    trace, via, pad, silk, board, dark = (arr(n) for n in ("trace", "via", "pad", "silk", "board", "dark"))
    shadow = arr("shadow", blur=2.5)
    grain = np.asarray(Image.fromarray(rng.normal(0, 1, (H // 4, W // 4)).astype(np.float32)).resize((W, H), Image.BICUBIC))

    dk = dark[..., None]
    mask_c = np.array([0.006, 0.085, 0.030]) * (1 - dk) + np.array([0.010, 0.011, 0.013]) * dk
    trace_c = np.array([0.016, 0.170, 0.058]) * (1 - dk) + np.array([0.026, 0.028, 0.032]) * dk
    gold_c, silk_c = np.array([0.83, 0.56, 0.20]), np.array([0.84, 0.86, 0.82])
    fr4_c, hole_c = np.array([0.36, 0.30, 0.11]), np.array([0.02, 0.02, 0.02])
    col = mask_c * (1 + 0.05 * grain[..., None])
    col = col * (1 - trace[..., None]) + trace_c * trace[..., None]
    for layer, c in ((pad, gold_c), (via, hole_c), (silk * (1 - pad), silk_c)):
        col = col * (1 - layer[..., None]) + c * layer[..., None]
    col *= (1 - 0.6 * shadow * (1 - pad * 0.5))[..., None]
    col = col * board[..., None] + fr4_c * (1 - board[..., None])

    height = 0.035 * arr("trace", 0.8) + 0.02 * arr("silk", 0.8) - 0.03 * arr("pad", 0.8)
    px_per_mm = BoardPainter(layers, "sensor_front").s
    rough = (0.30 + 0.06 * trace + 0.40 * silk * (1 - pad) + 0.04 * pad + 0.02 * grain) * board + 0.8 * (1 - board)
    return save_maps("pcb", col, normal_from_height(height, px_per_mm, px_per_mm), rough,
                     pad * (1 - via) * board, PCB_AUX_SCALE)


# =============================================================================
# Blender materials
# =============================================================================
def make_materials(metal_tex, pcb_tex):
    mats = {}
    for name, (rgba, metallic, roughness) in MATERIALS.items():
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if name in BLENDED:
            bsdf.inputs["Alpha"].default_value = rgba[3]
            m.surface_render_method = "BLENDED"
        tex = {"metal_black": metal_tex, "pcb": pcb_tex}.get(name)
        if tex:
            def image(path, colour):
                n = nt.nodes.new("ShaderNodeTexImage")
                n.image = bpy.data.images.load(path)
                n.image.colorspace_settings.name = "sRGB" if colour else "Non-Color"
                return n
            nt.links.new(image(tex["basecolor"], True).outputs["Color"], bsdf.inputs["Base Color"])
            nm = nt.nodes.new("ShaderNodeNormalMap")
            nt.links.new(image(tex["normal"], False).outputs["Color"], nm.inputs["Color"])
            nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
            sep = nt.nodes.new("ShaderNodeSeparateColor")
            nt.links.new(image(tex["mr"], False).outputs["Color"], sep.inputs["Color"])
            nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])
            nt.links.new(sep.outputs["Blue"], bsdf.inputs["Metallic"])
        mats[name] = m
    return mats


# =============================================================================
# Parts.  Each builder returns (main MeshBuilder, {child name: MeshBuilder}).
# All z values are lens-frame millimetres (see module docstring).
# =============================================================================
MBK, BARE, BRUSH, INT = "metal_black", "metal_bare", "metal_brushed", "interior_black"
PBLK, PGREY, PARTS_MAT = "plastic_black", "plastic_grey", "pcb_parts"


def thumbscrew(mb, angle_deg, r_base, z):
    """Chrome lock knob: collar, stem and a fluted head, axis radial."""
    a = radians(angle_deg)
    xf = frame((r_base * cos(a), r_base * sin(a), z), (cos(a), sin(a), 0.0), (0, 0, 1))
    lathe(mb, [N(0, -0.6, mat=BARE), N(2.5, -0.6), N(2.5, 1.0, 0.25), N(1.5, 1.0), N(1.5, 2.8),
               N(2.7, 2.8), N(2.7, 3.2)], SEG_SMALL, closed=False, xf=xf, bseg=2)
    flutes = 18
    star = [[(3.3 if k % 2 == 0 else 2.95) * cos(pi * k / flutes),
             (3.3 if k % 2 == 0 else 2.95) * sin(pi * k / flutes)] for k in range(2 * flutes)]
    plate(mb, polygon(star), 3.2, 8.6, BARE, xf=xf)
    lathe(mb, [N(2.95, 8.6, mat=BARE), N(2.7, 9.05, 0.2), N(0, 9.3)], SEG_SMALL, closed=False, xf=xf, bseg=2)


def inner_group(mb, glass, z0, z1, r_out, r_in, zf, rf, zb, rb):
    """A moving lens group: a black carrier disc holding one glass element."""
    lathe(mb, [N(r_in, z0, 0.1, INT), N(r_out, z0), N(r_out, z1), N(r_in, z1, 0.1)], SEG_MED)
    lens(glass, r_in - 0.05, zf, rf, zb, rb, "glass_inner")


def build_front_ring():
    """Threaded retaining ring; its front face carries the focal engraving."""
    mb = MeshBuilder()
    third = (BEZEL_R1 - BEZEL_R0) / 3
    R = FRONT_RING_R
    nodes = [N(13.0, 0.0, 0.2, MBK), N(BEZEL_R0, 0.0, 0, uv=uv_bezel(0, 1 / 3)),
             N(BEZEL_R0 + third, 0.0, 0, uv=uv_bezel(1 / 3, 2 / 3)),
             N(BEZEL_R0 + 2 * third, 0.0, 0, uv=uv_bezel(2 / 3, 1)), N(BEZEL_R1, 0.0),
             N(R, 0.0, 0.3), N(R, 1.7, 0.1), N(R - 0.3, 1.7, 0.08), N(R - 0.3, 2.2, 0.08), N(R, 2.2, 0.1),
             N(R, 4.5, 0.25), N(15.28, 4.5), N(15.28, 7.5, 0.12),
             N(14.3, 7.5), N(14.3, 2.0, 0, INT), N(12.6, 2.0), N(12.6, 0.5, 0.1)]
    lathe(mb, nodes, SEG_BIG)
    thread(mb, 15.4, 15.9, 4.75, 7.4, 0.75, SEG_HID, MBK, core_r=15.28)
    return mb, {}


def build_front_group():
    """Front cell: a bulging negative meniscus and a positive element behind."""
    mb, g1, g2 = MeshBuilder(), MeshBuilder(), MeshBuilder()
    nodes = [N(12.4, 2.2, 0.1, MBK), N(14.0, 2.2, 0.25), N(14.0, 9.5, 0.25), N(9.0, 9.5, 0.1, INT),
             N(9.0, 8.6), N(9.6, 8.6), N(9.6, 7.3), N(12.4, 7.3)]
    lathe(mb, nodes, SEG_HID)
    lens(g1, 12.3, 0.9, 22.0, 2.4, -14.0, "glass_front", clear_b=10.5, seg=SEG_BIG, rings=GLASS_RINGS + 2)
    lens(g2, 9.5, 5.0, 25.0, 9.3, 40.0, "glass_inner")
    return mb, {"front_group_glass_front": g1, "front_group_glass_inner": g2}


def build_zoom_barrel():
    """Zoom section: `W <> T` engraving on the nose, a graduated shoulder, the
    knurled ring with its lock knob, the variator group inside."""
    mb, g = MeshBuilder(), MeshBuilder()
    (c0r, c0z), (c1r, c1z) = ZOOM_CONE
    nodes = [N(16.1, 4.7, 0.12, MBK), N(ZOOM_LABEL_R, 4.7, 0.3), N(ZOOM_LABEL_R, 5.2, 0, uv=uv_barrel_label(R_ZOOM)),
             N(ZOOM_LABEL_R, 5.2 + LABEL_BAND), N(ZOOM_LABEL_R, c0z, 0.08),
             N(c0r, c0z, 0.06, uv=uv_ticks(R_ZOOM_TICKS)), N(c1r, c1z, 0.1), N(c1r, 9.95),
             N(18.6, 9.95), N(18.6, 17.25), N(18.7, 17.25), N(18.7, 17.9, 0.15),
             N(18.1, 17.9, 0.1), N(18.1, 18.4, 0.1), N(18.4, 18.4, 0.12), N(18.4, 23.0, 0.3),
             N(16.6, 23.0, 0.12), N(16.6, 20.8), N(13.2, 20.8, 0, INT), N(13.2, 9.8),
             N(14.3, 9.8, 0, MBK), N(14.3, 7.8), N(16.1, 7.8)]
    lathe(mb, nodes, SEG_BIG)
    knurl_ring(mb, ZOOM_R, 9.8, 17.4, ZOOM_RIBS)
    thumbscrew(mb, ZOOM_KNOB_DEG, ZOOM_R - 0.3, 13.6)
    inner_group(mb, g, 13.0, 15.2, 13.19, 8.2, 13.6, -18.0, 14.6, -22.0)
    return mb, {"zoom_barrel_glass": g}


def build_iris_unit():
    """DC auto-iris: blade ring between two bare spigots, galvanometer box on
    the side, flying lead and the square 4-pin plug."""
    mb = MeshBuilder()
    nodes = [N(13.5, 21.0, 0.1, BARE), N(16.3, 21.0, 0.2), N(16.3, 23.2, 0, MBK), N(19.0, 23.2, 0.3),
             N(19.0, 26.3, 0.1), N(18.65, 26.3, 0.08), N(18.65, 26.8, 0.08), N(19.0, 26.8, 0.1),
             N(19.0, 30.8, 0.3), N(16.3, 30.8, 0, BARE), N(16.3, 33.0, 0.2), N(13.5, 33.0, 0.1, INT)]
    lathe(mb, nodes, SEG_HID, bseg=2)
    # Blade race: two black washers with the blades between them.
    for z0, z1 in ((25.95, 26.5), (27.7, 28.25)):
        lathe(mb, [N(10.8, z0, 0.08, INT), N(13.49, z0), N(13.49, z1), N(10.8, z1, 0.08)], SEG_MED)
    # Each blade is a disc segment cut by one chord and tilted about its own
    # radius, pinwheel fashion: neighbours overlap without ever intersecting.
    r_blade, tilt = 12.4, 0.034
    half = math.acos(IRIS_APOTHEM / r_blade)
    pts = [[r_blade * cos(t), r_blade * sin(t)] for t in np.linspace(-half, half, 14)]
    for k in range(IRIS_BLADES):
        a = 2 * pi * k / IRIS_BLADES + 0.2
        m = np.eye(4)
        m[:3, 0] = (cos(a), sin(a), 0.0)
        y = np.array((-sin(a), cos(a), tilt))
        m[:3, 1] = y / np.linalg.norm(y)
        m[:3, 2] = np.cross(m[:3, 0], m[:3, 1])
        m[:3, 3] = (0, 0, 27.1)
        plate(mb, polygon(pts), -0.03, 0.03, BRUSH, xf=m, tint=(0.45, 0.45, 0.47))

    # Motor box: a neck on the ring and a rounded body that overhangs the
    # focus section, clear of its knurled ring.
    plate(mb, rrect(20.2, 0, 5.4, 15.0, 1.2), 23.7, 30.3, PGREY, bevel=0.4)
    plate(mb, rrect(27.3, 0, 9.4, 18.0, 2.4, 4), 21.6, 40.0, PGREY, bevel=1.0, bsteps=3)
    top = frame((32.0, 0, 30.8), (1, 0, 0), (0, 0, 1))
    plate(mb, rrect(0, 0, 13.5, 12.0, 1.2), -0.2, 0.35, PGREY, bevel=0.2, xf=top)
    for sz in (-7.7, 7.7):
        lathe(mb, [N(0, -0.3, mat=BARE), N(1.0, -0.3), N(1.0, 0.3, 0.12), N(0, 0.3)], 10, closed=False,
              xf=shifted(top, sz, 0, 0), bseg=2)
    # Lead: strain-relief boot, cable looping back on itself, and the plug
    # with four pins lying alongside the barrel below the motor box, so the
    # whole unit stays inside the housing.
    cyl(mb, frame((27.5, 0, 0), (0, 0, 1)), 1.9, 39.6, 43.0, SEG_SMALL, PBLK, bevel=0.35)
    pa = radians(-38.0)
    px_, py_ = 28.5 * cos(pa), 28.5 * sin(pa)
    tube(mb, bezier((27.5, 0, 42.8), (27.5, 0, 52.0), (px_, py_, 58.0), (px_, py_, 48.4), 26), 1.1, 10, "cable")
    plug = frame((px_, py_, 48.0), (0, 0, -1), (cos(pa), sin(pa), 0))
    cyl(mb, plug, 2.0, -1.0, 1.4, SEG_SMALL, PBLK, bevel=0.3)
    plate(mb, rrect(0, 0, 9.0, 9.0, 1.3), 1.0, 11.5, PBLK, bevel=0.5, xf=plug)
    plate(mb, rrect(0, 4.6, 3.0, 0.9, 0.2), 3.0, 11.5, PBLK, bevel=0.2, xf=plug)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(mb, shifted(plug, sx * 2.1, sy * 2.1), 0.55, 11.4, 15.4, 8, BARE, bevel=0.2)
    return mb, {}


def build_focus_barrel():
    """Focus section: a graduated shoulder, the larger knurled ring with its
    lock knob, the `N <> inf` engraving on the tail, compensator group inside."""
    mb, g = MeshBuilder(), MeshBuilder()
    (c0r, c0z), (c1r, c1z) = FOCUS_CONE
    z_lab = 43.3
    nodes = [N(16.6, 31.2, 0.12, MBK), N(19.5, 31.2, 0.3), N(19.5, c0z, 0.08),
             N(c0r, c0z, 0.06, uv=uv_ticks(R_FOCUS_TICKS)), N(c1r, c1z, 0.1), N(c1r, 34.65),
             N(21.5, 34.65), N(21.5, 42.0), N(21.6, 42.0), N(21.6, 42.3, 0.15),
             N(FOCUS_LABEL_R, 43.0, 0.2), N(FOCUS_LABEL_R, z_lab, 0, uv=uv_barrel_label(R_FOCUS)),
             N(FOCUS_LABEL_R, z_lab + LABEL_BAND), N(FOCUS_LABEL_R, 47.0, 0.3),
             N(16.3, 47.0, 0.12), N(16.3, 44.8), N(13.0, 44.8, 0, INT), N(13.0, 33.4), N(16.6, 33.4, 0, MBK)]
    lathe(mb, nodes, SEG_BIG, bseg=2)
    knurl_ring(mb, FOCUS_R, 34.5, 42.15, FOCUS_RIBS)
    thumbscrew(mb, FOCUS_KNOB_DEG, FOCUS_R - 0.3, 38.3)
    inner_group(mb, g, 37.4, 39.4, 12.99, 7.7, 36.6, 16.0, 40.4, 30.0)
    return mb, {"focus_barrel_glass": g}


def build_rear_group():
    """Rear barrel, mount flange and the bare 1"-32 thread with the rear
    elements inside it."""
    mb, g1, g2 = MeshBuilder(), MeshBuilder(), MeshBuilder()
    nodes = [N(12.5, 45.0, 0.1, MBK), N(16.0, 45.0, 0.2), N(16.0, 47.2), N(18.0, 47.2, 0.3),
             N(18.0, 50.3, 0.4), N(15.5, 52.8, 0.15, BRUSH), N(15.5, FLANGE_Z, 0.25, BRUSH),
             N(12.12, FLANGE_Z, 0, BARE), N(12.12, 59.5, 0.12), N(8.2, 59.5, 0.1, INT), N(8.2, 58.95),
             N(9.0, 58.95), N(9.0, 50.0), N(12.5, 50.0)]
    lathe(mb, nodes, SEG_HID, bseg=2)
    thread(mb, 12.22, CS_THREAD_R, FLANGE_Z + 0.5, 59.4, CS_THREAD_PITCH, SEG_HID, BARE, core_r=12.12)
    lens(g1, 8.9, 56.0, 20.0, 58.8, None, "glass_inner")
    lens(g2, 8.9, 51.0, 25.0, 55.4, 18.0, "glass_inner")
    return mb, {"rear_group_glass_rear": g1, "rear_group_glass_inner": g2}


RING_Z0 = FLANGE_Z + 0.2                       # C/CS ring front face
RING_Z1 = RING_Z0 + CS_RING_LEN                # its shoulder; male thread behind
HOLDER_Z = RING_Z1 + 0.2                       # front of the lens-holder collar
IMAGE_Z = FLANGE_Z + CS_RING_LEN + CS_FLANGE_FOCAL     # sensor die surface
PCB_Z0 = IMAGE_Z + 1.0                         # board face on the lens side


def build_cs_ring():
    """C/CS 5 mm adapter ring: black body with a female thread for the lens,
    bare male thread for the camera, and a grub screw to lock back-focus."""
    mb = MeshBuilder()
    z0, z1 = RING_Z0, RING_Z1
    nodes = [N(12.85, z0, 0.15, MBK), N(15.5, z0, 0.3), N(15.5, z0 + 1.2, 0.08), N(15.25, z0 + 1.2, 0.06),
             N(15.25, z0 + 1.6, 0.06), N(15.5, z0 + 1.6, 0.08), N(15.5, z1, 0.3), N(12.12, z1, 0, BARE),
             N(12.12, z1 + 4.2, 0.12), N(10.6, z1 + 4.2, 0.1, INT), N(10.6, z1 - 0.4), N(12.85, z1 - 0.4, 0, BARE)]
    lathe(mb, nodes, SEG_HID, bseg=2)
    thread(mb, 12.22, CS_THREAD_R, z1 + 0.5, z1 + 4.1, CS_THREAD_PITCH, SEG_HID, BARE, core_r=12.12)
    screw = frame((0, 15.3, z0 + 3.3), (0, 1, 0), (1, 0, 0))
    lathe(mb, [N(0.55, 0.0, mat=BARE), N(1.0, 0.0), N(1.0, 0.45, 0.12), N(0.55, 0.45), N(0.55, 0.05, 0, INT)],
          12, xf=screw, bseg=2)
    plate(mb, circle(0, 0, 0.56, 6), 0.0, 0.06, INT, xf=screw)
    return mb, {}


def build_ir_cut():
    """IR-cut filter switcher moulded into the lens holder: threaded collar,
    a two-window carrier sliding between plates, solenoid coil."""
    mb, cy, cl = MeshBuilder(), MeshBuilder(), MeshBuilder()
    h = HOLDER_Z                    # everything below is measured from the collar front
    lathe(mb, [N(13.15, h, 0.15, PBLK), N(15.5, h, 0.3), N(15.5, h + 5.1), N(13.15, h + 5.1)], SEG_HID)
    fx, fw, fh = 4.5, 28.0, 22.0
    plate(mb, rrect(fx, 0, fw, fh, 1.6), h + 4.9, h + 6.4, PBLK, holes=[circle(0, 0, 6.0, 40)], bevel=0.3)
    for sy in (-1, 1):
        box(mb, fx, sy * 9.3, h + 6.35, h + 8.55, fw - 0.6, 3.2, PBLK, r=0.5)
    for x in (-8.6, 17.6):
        box(mb, x, 0, h + 6.35, h + 8.55, 1.6, 15.6, PBLK)
    plate(mb, rrect(fx, 0, fw, fh, 1.6), h + 8.5, h + 9.9, PBLK, holes=[rrect(4.25, 0, 17.6, 9.2, 1.0)], bevel=0.3)
    # Carrier: cyan (IR-cut) window on the axis, clear window parked beside it.
    plate(mb, rrect(4.25, 0, 17.0, 13.0, 0.8), h + 6.8, h + 8.1, PBLK,
          holes=[rrect(0, 0, 8.0, 8.0, 0.6), rrect(8.5, 0, 8.0, 8.0, 0.6)])
    box(cy, 0, 0, h + 7.1, h + 7.8, 7.96, 7.96, "glass_filter_cyan", r=0.58)
    box(cl, 8.5, 0, h + 7.1, h + 7.8, 7.96, 7.96, "glass_filter_clear", r=0.58)
    # Solenoid on the long end: copper coil between two cheeks on a steel yoke.
    for sy in (-1, 1):
        box(mb, 17.45, sy * 6.2, h + 2.2, h + 5.0, 3.0, 1.6, PBLK, r=0.3, bevel=0.2)
    box(mb, 17.45, 0, h + 4.5, h + 4.95, 3.0, 11.0, BRUSH)
    cyl(mb, frame((17.45, 0, h + 3.15), (0, 1, 0)), 1.25, -4.9, 4.9, 14, PARTS_MAT, bevel=0.25, tint=T_COPPER)
    # Mounting ears and posts down to the board.
    for hx, hy in HOLDER_HOLES:
        plate(mb, circle(hx, hy, 3.2, 20), h + 8.7, h + 9.7, PBLK, holes=[circle(hx, hy, 1.1, 12)], bevel=0.25)
        lathe(mb, [N(1.1, h + 9.6, mat=PBLK), N(2.2, h + 9.6), N(2.2, PCB_Z0 - 0.04), N(1.1, PCB_Z0 - 0.04)], 16,
              xf=frame((hx, hy, 0), (0, 0, 1)))
    return mb, {"ir_cut_filter_cyan": cy, "ir_cut_filter_clear": cl}


def smd(mb, kind, x, y, rot, z_surface, up):
    """One board component, built in a frame whose +Z leaves the board."""
    w, h, t = comp_size(kind, rot)
    xf = frame((x, y, z_surface), (0, 0, up), (1, 0, 0))
    P = PARTS_MAT
    lx = w >= h
    if kind in ("c0603", "r0603", "tant"):
        body = {"c0603": T_CAP, "r0603": T_RES, "tant": T_TANT}[kind]
        e = 0.22 * max(w, h)
        box(mb, 0, 0, 0.02, t, w - (2 * e if lx else 0) + 0.02, h - (0 if lx else 2 * e) + 0.02, P, tint=body, xf=xf)
        for s in (-1, 1):
            box(mb, s * (w / 2 - e / 2) if lx else 0, 0 if lx else s * (h / 2 - e / 2), 0.0, t + 0.03,
                e if lx else w + 0.04, h + 0.04 if lx else e, P, tint=T_TIN, xf=xf)
    elif kind in ("soic8", "sot23", "qfn"):
        box(mb, 0, 0, 0.08, t, w, h, P, r=0.15, bevel=0.12, tint=T_CHIP, xf=xf)
        if kind != "qfn":
            for s in (-1, 1):
                box(mb, 0, s * (h / 2 + 0.45), 0.0, 0.35, w - 0.9, 0.9, P, tint=T_TIN, xf=xf)
    elif kind in ("xtal", "xtal_l"):
        box(mb, 0, 0, 0.0, t, w, h, BRUSH, r=0.5, bevel=0.15, xf=xf)
    elif kind in ("ind", "ind_s"):
        box(mb, 0, 0, 0.0, t, w, h, P, r=0.5, bevel=0.2, tint=(0.05, 0.05, 0.05), xf=xf)
    elif kind == "ffc":
        box(mb, 0, 0.5, 0.0, t, w, h - 1.0, P, r=0.2, bevel=0.15, tint=T_CONN, xf=xf)
        box(mb, 0, -h / 2 + 0.75, 0.3, t - 0.2, w - 1.0, 1.5, P, bevel=0.1, tint=T_CHIP, xf=xf)
    elif kind in ("jst2", "jst3"):
        pins = 2 if kind == "jst2" else 3
        cw, ch = w - 1.4, h - 1.4
        plate(mb, rrect(0, 0, w, h, 0.4), 0.0, t, P, holes=[rrect(0, 0, cw, ch, 0.2)], bevel=0.15,
              tint=(0.80, 0.80, 0.76), xf=xf)
        box(mb, 0, 0, 0.0, 0.8, cw + 0.1, ch + 0.1, P, tint=(0.70, 0.70, 0.66), xf=xf)
        for i in range(pins):
            o = (i - (pins - 1) / 2) * 2.0
            box(mb, o if lx else 0, 0 if lx else o, 0.8, t - 0.9, 0.5, 0.5, BARE, xf=xf)
    elif kind == "heatsink":
        # Flat aluminium spreader over the SoC (real bullets sink heat into
        # plates and the casting, not into fins), with its barcode sticker.
        box(mb, 0, 0, 0.05, 0.9, w - 6.0, h - 6.0, P, tint=T_CHIP, xf=xf)
        box(mb, 0, 0, 0.9, t, w, h, BRUSH, r=1.2, bevel=0.25, xf=xf)
        box(mb, 1.5, -3.0, t - 0.02, t + 0.08, 13.0, 4.5, P, tint=T_PAPER, xf=xf)
    elif kind == "can":
        box(mb, 0, 0, 0.0, t, w, h, BRUSH, r=0.7, bevel=0.3, xf=xf)
    elif kind == "elcap":
        cyl(mb, xf, 3.0, 0.0, t - 0.1, 16, P, bevel=0.4, tint=T_CHIP)
        cyl(mb, xf, 2.45, t - 0.15, t, 16, BARE)
    elif kind == "magnetics":
        box(mb, 0, 0, 0.0, t, w, h, P, r=0.5, bevel=0.3, tint=T_CHIP, xf=xf)
    elif kind == "iris_socket":
        holes = [circle(sx * 1.9, sy * 1.9, 0.75, 10) for sx in (-1, 1) for sy in (-1, 1)]
        plate(mb, rrect(0, 0, w, h, 0.6), 0.0, t, PBLK, holes=holes, bevel=0.25, xf=xf)
        for hole in holes:
            plate(mb, hole, 0.0, t - 2.2, BARE, xf=xf)


def build_sensor_board():
    """38 mm camera board: CMOS in a ceramic package under cover glass on the
    lens side; ISP, flash, connectors and the DC-iris socket on the back."""
    mb, glass = MeshBuilder(), MeshBuilder()
    z0, z1 = PCB_Z0, PCB_Z0 + PCB_THICK
    holes = [circle(x, y, 1.25, 14) for x, y in CORNER_HOLES] + [circle(x, y, 1.1, 12) for x, y in HOLDER_HOLES]
    plate(mb, rrect(0, 0, PCB_SIZE, PCB_SIZE, 1.5, 4), z0, z1, "pcb", holes=holes,
          uv_z0=board_uv("sensor_front"), uv_z1=board_uv("sensor_back"))
    # Sensor: ceramic base, cavity wall, die with its bond-pad ring, cover glass.
    P = PARTS_MAT
    box(mb, 0, 0, z0 - 0.8, z0, SENSOR_PKG, SENSOR_PKG, P, r=0.4, tint=T_CERAMIC)
    plate(mb, rrect(0, 0, SENSOR_PKG, SENSOR_PKG, 0.4), z0 - 1.4, z0 - 0.79, P,
          holes=[rrect(0, 0, 9.2, 7.6, 0.3)], bevel=0.12, tint=T_CERAMIC)
    plate(mb, rrect(0, 0, 8.9, 7.3, 0.1), z0 - 0.92, z0 - 0.8, P, holes=[rrect(0, 0, 7.5, 5.9, 0.1)], tint=T_GOLD)
    box(mb, 0, 0, z0 - 0.99, z0 - 0.8, 7.5, 5.9, "sensor_die", tint=(0.22, 0.22, 0.25))
    box(mb, 0, 0, IMAGE_Z - 0.02, z0 - 0.98, 5.6, 4.2, "sensor_die")
    box(glass, 0, 0, z0 - 1.72, z0 - 1.4, 10.8, 9.4, "glass_sensor", r=0.3, bevel=0.08)
    for c in BOARD_FRONT:
        smd(mb, c[0], c[1], c[2], c[3], z0, -1)
    for c in BOARD_BACK:
        smd(mb, c[0], c[1], c[2], c[3], z1, 1)
    for hx, hy in HOLDER_HOLES:
        lathe(mb, [N(0, 0.0, mat=BARE), N(1.9, 0.0), N(1.9, 0.7, 0.3), N(0.9, 1.15, 0.1), N(0, 1.15)], 16,
              closed=False, xf=frame((hx, hy, z1), (0, 0, 1)), bseg=2)
    return mb, {"sensor_board_glass": glass}


# -----------------------------------------------------------------------------
# Bullet camera body around the lens module
# -----------------------------------------------------------------------------
PAINT = "paint_white"


def pan_screw(mb, xf, r=1.9, h=1.15):
    lathe(mb, [N(0, 0.0, mat=BARE), N(r, 0.0), N(r, h * 0.6, 0.3), N(r * 0.5, h, 0.1), N(0, h)], 14,
          closed=False, xf=xf, bseg=2)


def grid_points(x0, x1, y0, y1, sx, sy, keep):
    return [(x, y) for x in np.arange(x0 + sx, x1 - sx / 2, sx) for y in np.arange(y0 + sy, y1 - sy / 2, sy)
            if keep(x, y)]


def build_sunshield():
    """Sliding sun visor: one thin curved painted sheet, open underneath, that
    overhangs the front; a slot in an embossed oval takes the single screw."""
    mb = MeshBuilder()
    half = SHIELD_R * radians(SHIELD_HALF_ARC)
    step = 2.2
    outline = dense_rrect(-half, half, SHIELD_Z0, SHIELD_Z1, (8.0, 8.0, 4.0, 4.0), step)
    safe = polygon(outline)(1.6)
    slot = (0.0, 38.0, 5.0, 36.0)

    def keep(x, y):
        in_slot = abs(x - slot[0]) < slot[2] / 2 + 1.6 and abs(y - slot[1]) < slot[3] / 2 + 1.6
        return _point_in_poly((x, y), safe) and not in_slot

    pts = grid_points(-half, half, SHIELD_Z0, SHIELD_Z1, step, 9.0, keep)
    plate(mb, polygon(outline), 0.0, 1.6, PAINT, holes=[rrect(*slot, 2.4, 4)], bevel=0.45, interior=pts,
          warp=bend(SHIELD_R, 90.0))
    rim_o = dense_rrect(-9.0, 9.0, 11.0, 65.0, (8.9,) * 4, 1.5)
    rim_i = dense_rrect(-7.0, 7.0, 13.0, 63.0, (6.9,) * 4, 1.5)
    plate(mb, polygon(rim_o), 1.5, 2.1, PAINT, holes=[polygon(rim_i)], bevel=0.25, warp=bend(SHIELD_R, 90.0))
    screw = frame((0, SHIELD_R + 1.6, 30.0), (0, 1, 0), (1, 0, 0))
    lathe(mb, [N(0, 0.0, mat=BARE), N(5.2, 0.0), N(5.2, 0.7, 0.2), N(3.7, 0.7), N(3.7, 3.0, 0.9), N(0, 3.0)],
          SEG_SMALL, closed=False, xf=screw, bseg=2)
    cyl(mb, screw, 1.7, -3.6, 0.1, 10, BARE)
    return mb, {}


def build_front_bezel():
    """Front cap: black ring that clamps the flat window, with four front
    screws.  The window is clear all over: the black LED board and the lens
    collar behind it are what make the face black."""
    mb, g = MeshBuilder(), MeshBuilder()
    R = HOUSING_R + 1.2
    nodes = [N(34.5, -14.0, 0.5, PBLK), N(R, -14.0, 1.0), N(R, -10.6, 0.14), N(R - 0.4, -10.6),
             N(R - 0.4, -9.8), N(R, -9.8, 0.14), N(R, 0.0, 0.4), N(38.6, 0.0), N(38.6, -7.6),
             N(37.2, -7.6), N(37.2, -10.6), N(34.5, -10.6)]
    lathe(mb, nodes, SEG_BIG)
    for deg in (45.0, 135.0, 225.0, 315.0):
        xf = frame((38.0 * cos(radians(deg)), 38.0 * sin(radians(deg)), -14.0), (0, 0, -1))
        lathe(mb, [N(0, -0.5, mat=BARE), N(1.5, -0.5), N(1.5, 0.25, 0.15), N(0, 0.25)], 10, closed=False, xf=xf,
              tint=(0.35, 0.35, 0.36), bseg=1)
        lathe(mb, [N(1.5, -0.3, 0, INT), N(2.1, -0.3), N(2.1, 0.04), N(1.5, 0.04)], 12, xf=xf)
    lathe(g, [N(0, WINDOW_Z0, mat="glass_window"), N(WINDOW_R, WINDOW_Z0, 0.25), N(WINDOW_R, WINDOW_Z1, 0.25),
              N(0, WINDOW_Z1)], SEG_BIG, closed=False)
    lathe(mb, [N(35.6, WINDOW_Z1 + 0.2, 0.3, "rubber"), N(37.1, WINDOW_Z1 + 0.2, 0.3), N(37.1, HOUSING_Z0 - 0.15, 0.3),
               N(35.6, HOUSING_Z0 - 0.15, 0.3)], SEG_BIG, bseg=1)
    return mb, {"front_bezel_glass_window": g}


def ir_led(body, domes, x, y, z_surface):
    """5 mm through-hole IR LED: flanged water-clear body with its dome (in
    the see-through child mesh), anvil-and-post leadframe and reflector cup."""
    lead = frame((x, y, z_surface), (0, 0, -1), (-y, x, 0))
    nodes = [N(0, 0.0, mat="led_ir"), N(2.9, 0.0), N(2.9, 1.0, 0.12), N(2.5, 1.0), N(2.5, 6.1)]
    for k in range(1, 5):
        a = radians(90.0 * k / 4)
        nodes.append(N(2.5 * cos(a), 6.1 + 2.5 * sin(a)))
    lathe(domes, nodes, SEG_LED, closed=False, xf=lead, bseg=1)
    box(body, -0.75, 0, 0.1, 5.0, 1.5, 0.45, PARTS_MAT, tint=T_TIN, xf=lead)
    box(body, 1.0, 0, 0.1, 4.4, 0.6, 0.45, PARTS_MAT, tint=T_TIN, xf=lead)
    lathe(body, [N(0, 5.0, mat=PARTS_MAT), N(0.75, 5.0), N(1.1, 5.65), N(0, 5.3)], 8, closed=False,
          xf=shifted(lead, -0.75), tint=T_TIN)


def build_ir_board():
    """IR illuminator: black annular PCB around the lens with two rings of
    5 mm LEDs, the clear light sensor at bottom centre, the stepped collar
    that walls the lens off from the LEDs up to the window, two fixing
    screws that show from the front, feed connector and lead."""
    mb, domes = MeshBuilder(), MeshBuilder()
    z0, z1 = IR_BOARD_Z0, IR_BOARD_Z0 + PCB_THICK
    holes = [circle(0, 0, IR_BOARD_HOLE_R, SEG_BIG)] + [circle(hx, hy, 1.1, 12) for hx, hy in IR_HOLES]
    plate(mb, circle(0, 0, IR_BOARD_R, SEG_BIG), z0, z1, "pcb", holes=holes, uv_z0=board_uv("ir_front"),
          uv_z1=lambda x, y: IR_BACK_UV)
    for x, y in IR_LEDS:
        ir_led(mb, domes, x, y, z0)
    # Light sensor: a small clear bullet-shaped part with a dark chip inside.
    cell = frame((*IR_SENSOR, z0), (0, 0, -1))
    nodes = [N(0, 0.0, mat="led_ir"), N(2.2, 0.0), N(2.2, 0.8, 0.1), N(1.8, 0.8), N(1.8, 3.2)]
    nodes += [N(1.8 * cos(radians(a)), 3.2 + 1.8 * sin(radians(a))) for a in (30.0, 60.0, 90.0)]
    lathe(domes, nodes, SEG_LED, closed=False, xf=cell, bseg=1)
    box(mb, 0, 0, 0.1, 2.6, 1.5, 1.5, PARTS_MAT, tint=(0.02, 0.04, 0.16), xf=cell)
    for hx, hy in IR_HOLES:
        pan_screw(mb, frame((hx, hy, z0), (0, 0, -1)), 2.0, 1.2)
    lathe(mb, [N(20.0, -7.7, 0.4, "rubber"), N(22.0, -7.7, 0.4), N(22.0, -4.0, 0.2), N(23.3, -4.0, 0.3), N(23.3, z0),
               N(20.0, z0)], SEG_BIG, bseg=2)
    a = radians(232.0)
    jx, jy = 29.0 * cos(a), 29.0 * sin(a)
    ex, ey = 31.5 * cos(a + 0.25), 31.5 * sin(a + 0.25)
    smd(mb, "jst2", jx, jy, 0, z1, 1)
    tube(mb, bezier((jx, jy, z1 + 4.0), (jx, jy, z1 + 14.0), (ex, ey, 16.0), (ex, ey, 30.0), 14), 0.9, 8, "cable")
    box(mb, 0, 0, 0.0, 6.0, 5.0, 3.6, PARTS_MAT, r=0.4, bevel=0.3, tint=(0.80, 0.80, 0.76),
        xf=frame((ex, ey, 29.5), (0, 0, 1)))
    for deg in (20.0, 100.0, 160.0, 300.0, 340.0):
        rx, ry = 29.0 * cos(radians(deg)), 29.0 * sin(radians(deg))
        box(mb, rx, ry, z1, z1 + 0.55, 3.2, 1.6, PARTS_MAT, tint=T_RES)
    return mb, {"ir_board_leds": domes}


def build_housing():
    """Body tube: painted die-cast shell with a threaded nose for the bezel,
    a seam, cooling ribs towards the rear, a boss for the sunshield screw, the
    bracket foot underneath and a foil rating label."""
    mb = MeshBuilder()
    Ro, Ri = HOUSING_R, HOUSING_INNER_R
    nodes = [N(36.6, HOUSING_Z0, 0.15, PAINT), N(38.3, HOUSING_Z0, 0.25), N(38.3, 0.2), N(Ro, 0.2, 0.5),
             N(Ro, 58.0, 0.1), N(Ro - 0.4, 58.0, 0.08), N(Ro - 0.4, 58.9, 0.08), N(Ro, 58.9, 0.1),
             N(Ro, 100.0, 0.35), N(Ro - 1.0, 101.0, 0.2)]
    z = 102.5
    for _ in range(7):
        nodes += [N(Ro - 1.0, z, 0.18), N(Ro - 1.9, z), N(Ro - 1.9, z + 1.3), N(Ro - 1.0, z + 1.3, 0.18)]
        z += 3.0
    nodes += [N(Ro - 1.0, 125.0, 0.2), N(Ro, 125.8, 0.3), N(Ro, HOUSING_Z1, 0.45), N(37.4, HOUSING_Z1, 0, BRUSH),
              N(37.4, 124.0), N(Ri, 124.0), N(Ri, 5.0), N(34.5, 5.0), N(34.5, 3.4), N(36.6, 3.4)]
    lathe(mb, nodes, SEG_BIG, bseg=2)
    box(mb, 0, Ro + 0.1, 16.0, 44.0, 11.0, 3.0, PAINT, r=1.2, bevel=0.5)          # sunshield screw boss
    box(mb, 0, -(Ro + 1.0), 96.0, 118.0, 24.0, 8.0, PAINT, r=1.6, bevel=0.7)      # bracket foot
    label = dense_rrect(-10.0, 10.0, 66.0, 92.0, (1.5,) * 4, 2.0)
    pts = grid_points(-10.0, 10.0, 66.0, 92.0, 2.0, 6.5, lambda x, y: True)
    plate(mb, polygon(label), -0.05, 0.16, BRUSH, interior=pts, warp=bend(Ro, -14.0))
    return mb, {}


def build_main_board():
    """Main board, stacked behind the sensor board on four standoffs: SoC
    under a finned heatsink, shield can, Ethernet magnetics, bulk capacitors,
    connectors for the pigtail and the flat-flex up to the sensor board."""
    mb = MeshBuilder()
    z0, z1 = MAIN_PCB_Z0, MAIN_PCB_Z0 + PCB_THICK
    plate(mb, rrect(0, 0, MAIN_PCB_SIZE, MAIN_PCB_SIZE, 2.0, 4), z0, z1, "pcb",
          holes=[circle(x, y, 1.4, 12) for x, y in CORNER_HOLES],
          uv_z0=board_uv("main_front"), uv_z1=board_uv("main_back"))
    for c in MAIN_FRONT:
        smd(mb, c[0], c[1], c[2], c[3], z0, -1)
    for c in MAIN_BACK:
        smd(mb, c[0], c[1], c[2], c[3], z1, 1)
    zs = PCB_Z0 + PCB_THICK + 0.05
    for hx, hy in CORNER_HOLES:
        plate(mb, circle(hx, hy, 2.6, 6), zs, z0 - 0.02, BARE)
        pan_screw(mb, frame((hx, hy, z1), (0, 0, 1)))
    ribbon(mb, bezier((5.5, -17.5, z0 - 2.0), (5.5, -17.5, z0 - 8.0), (5.5, -14.5, zs + 9.0),
                      (5.5, -14.5, zs + 2.2), 12), 5.0, 0.2, PARTS_MAT, tint=T_FLEX)
    return mb, {}


def build_rear_cap():
    """Closed rear wall of the body with the cable grommet, the white pigtail
    that splits into an RJ45 socket (threaded waterproof collar) and a 12 V DC
    jack, and the desiccant sachet that lives in the empty rear of the tube."""
    mb = MeshBuilder()
    Z, Ro, CW = HOUSING_Z1, HOUSING_R, "cable_white"
    lathe(mb, [N(0, Z + 15.5, mat=BRUSH), N(34.0, Z + 15.5), N(34.0, Z - 5.5, 0, PAINT), N(37.2, Z - 5.5, 0.2),
               N(37.2, Z + 0.2), N(Ro, Z + 0.2, 0.4), N(Ro, Z + 7.0, 0.8), N(38.0, Z + 12.5, 1.6),
               N(30.0, Z + 18.0, 1.8), N(0, Z + 18.0)], SEG_BIG, closed=False, bseg=2)
    for deg in (90.0, 210.0, 330.0):
        pan_screw(mb, frame((24.0 * cos(radians(deg)), 24.0 * sin(radians(deg)), Z + 18.0), (0, 0, 1)), 2.2, 1.3)
    box(mb, 0.0, -29.5, 102.0, 122.0, 30.0, 7.0, PARTS_MAT, r=3.0, bevel=2.0, tint=T_PAPER)      # desiccant
    grommet = frame((14.0, -16.0, Z + 18.0), (0, 0, 1))
    lathe(mb, [N(0, -0.2, mat="rubber"), N(6.5, -0.2), N(6.5, 2.2, 0.6), N(4.4, 2.2), N(4.4, 6.0, 0.8), N(0, 6.0)],
          SEG_SMALL, closed=False, xf=grommet, bseg=2)
    sx, sy, sz = 32.0, -34.0, Z + 30.0                     # where the tail splits
    tube(mb, bezier((14.0, -16.0, Z + 23.5), (14.0, -16.0, Z + 31.0), (sx, sy + 15.0, sz), (sx, sy, sz), 22),
         2.9, 12, CW)
    split = frame((sx, sy, sz), (0, -1, 0), (1, 0, 0))
    ribs = [N(0, -0.5, mat=CW), N(3.6, -0.5, 0.5)]
    for k in range(4):
        ribs += [N(4.6, 1.0 + 2.6 * k, 0.3), N(4.6, 2.4 + 2.6 * k, 0.3), N(4.0, 2.6 + 2.6 * k), N(4.0, 3.4 + 2.6 * k)]
    ribs += [N(4.4, 12.0, 0.5), N(0, 12.0)]
    lathe(mb, ribs, 16, closed=False, xf=split, bseg=1)
    (rx, rj_z), (dx, dc_z) = (40.0, Z + 36.0), (22.0, Z + 21.0)      # clear of the bracket's arm and base
    tube(mb, bezier((sx, sy - 11.5, sz), (sx, sy - 17.0, sz), (rx, sy - 15.0, rj_z), (rx, sy - 22.5, rj_z), 10),
         2.0, 10, CW)
    tube(mb, bezier((sx, sy - 11.5, sz), (sx, sy - 17.0, sz), (dx, sy - 13.0, dc_z), (dx, sy - 20.5, dc_z), 10),
         1.7, 10, CW)
    rj = frame((rx, sy - 22.0, rj_z), (0, -1, 0), (1, 0, 0))
    lathe(mb, [N(0, 0.0, mat=CW), N(3.0, 0.0), N(4.6, 4.0, 0.5), N(9.0, 9.5, 1.0), N(9.0, 26.0, 0.5),
               N(7.6, 26.0, 0.2, INT), N(7.6, 21.0), N(0, 21.0)], 24, closed=False, xf=rj, bseg=2)
    flutes = 20
    star = [[(10.7 if k % 2 == 0 else 10.1) * cos(pi * k / flutes), (10.7 if k % 2 == 0 else 10.1) * sin(pi * k / flutes)]
            for k in range(2 * flutes)]
    plate(mb, polygon(star), 15.0, 23.0, CW, xf=rj)
    box(mb, 0, 0, 20.4, 21.1, 9.0, 7.0, BARE, r=0.6, tint=(0.5, 0.42, 0.2), xf=rj)       # socket contacts
    dc = frame((dx, sy - 20.0, dc_z), (0, -1, 0), (1, 0, 0))
    lathe(mb, [N(0, 0.0, mat=CW), N(2.6, 0.0), N(3.4, 3.0, 0.4), N(5.6, 7.0, 0.8), N(5.6, 22.0, 0.4),
               N(3.2, 22.0, 0.15, INT), N(3.2, 13.0), N(0, 13.0)], 18, closed=False, xf=dc, bseg=2)
    cyl(mb, dc, 1.0, 12.9, 20.5, 8, BARE, bevel=0.3)
    return mb, {}


def build_bracket():
    """Wall bracket, sized like the real thing (arm about a third of the body,
    base wider than the body): a clamp socket under the housing foot, a fork
    hinge with its cross screw, the arm, a domed pan joint with a knurled lock
    ring, and the round wall plate with three screw holes and a cable notch."""
    mb = MeshBuilder()
    Ro = HOUSING_R
    zc = 107.0
    box(mb, 0, -(Ro + 6.4), zc - 10.5, zc + 10.5, 23.0, 2.6, PAINT, r=1.5, bevel=0.5)
    socket = frame((0, -(Ro + 7.4), zc), (0, -1, 0), (1, 0, 0))
    cyl(mb, socket, 12.5, 0.0, 15.0, 36, PAINT, bevel=1.0)
    for dz in (4.5, 10.5):
        pan_screw(mb, frame((12.3, -(Ro + 7.4) - dz, zc), (1, 0, 0)), 2.1, 1.5)
    hy = -(Ro + 28.0)                                   # hinge axis and arm centre line
    cyl(mb, socket, 9.0, 14.0, -(hy) - (Ro + 7.4), 24, PAINT)
    hinge = frame((-15.0, hy, zc), (1, 0, 0))
    cyl(mb, hinge, 11.5, 0.0, 30.0, 36, PAINT, bevel=1.2)
    lathe(mb, [N(8.0, 4.9, 0, INT), N(11.6, 4.9), N(11.6, 5.5), N(8.0, 5.5)], 36, xf=hinge)
    lathe(mb, [N(8.0, 24.5, 0, INT), N(11.6, 24.5), N(11.6, 25.1), N(8.0, 25.1)], 36, xf=hinge)
    plate(mb, circle(0, 0, 4.6, 6), 29.9, 32.4, BARE, bevel=0.35, xf=hinge)
    pan_screw(mb, frame((-15.0, hy, zc), (-1, 0, 0)), 3.4, 2.0)
    base = frame((0, hy, 0), (0, 0, 1))
    z1 = zc + 66.0                                       # where the dome meets the lock ring
    lathe(mb, [N(0, zc + 6.0, mat=PAINT), N(11.0, zc + 6.0), N(11.0, z1 - 16.0, 2.0), N(15.0, z1 - 10.0, 3.0),
               N(22.0, z1 - 3.0, 2.0), N(22.0, z1 + 0.1)], 48, closed=False, xf=base)
    flutes = 30
    star = [[(24.6 if k % 2 == 0 else 23.7) * cos(pi * k / flutes), (24.6 if k % 2 == 0 else 23.7) * sin(pi * k / flutes)]
            for k in range(2 * flutes)]
    plate(mb, polygon(star), z1, z1 + 5.0, PAINT, xf=base)
    lathe(mb, [N(0, z1 + 4.9, mat=PAINT), N(27.0, z1 + 4.9), N(27.0, z1 + 7.6)], 48, closed=False, xf=base)
    R, notch = 42.0, 8.0
    outline = [(R * cos(radians(a)), hy + R * sin(radians(a))) for a in np.linspace(270 + notch, 630 - notch, 80)]
    outline += [(30.0 * cos(radians(a)), hy + 30.0 * sin(radians(a))) for a in np.linspace(270 - notch * 1.3, 270 + notch * 1.3, 5)]
    plate(mb, polygon(outline), z1 + 7.5, z1 + 12.5, PAINT, bevel=0.9,
          holes=[circle(34.0 * cos(radians(a)), hy + 34.0 * sin(radians(a)), 2.8, 16) for a in (90.0, 210.0, 330.0)])
    return mb, {}


PARTS = [
    # name, builder, trade label, side of the image plane, suggested gap (mm)
    # between this part and the previous one in the stack when exploded
    ("sunshield", build_sunshield, "Sunshield", "front", 0.0),
    ("front_bezel", build_front_bezel, "Front bezel, window", "front", 22.0),
    ("ir_board", build_ir_board, "IR LED ring", "front", 26.0),
    ("housing", build_housing, "Housing", "front", 30.0),
    ("front_ring", build_front_ring, "Retaining ring", "front", 150.0),
    ("front_group", build_front_group, "Front group", "front", 14.0),
    ("zoom_barrel", build_zoom_barrel, "Zoom ring (W\u2013T)", "front", 18.0),
    ("iris_unit", build_iris_unit, "DC auto-iris", "front", 20.0),
    ("focus_barrel", build_focus_barrel, "Focus ring (N\u2013\u221e)", "front", 16.0),
    ("rear_group", build_rear_group, "CS mount, rear group", "front", 18.0),
    ("cs_ring", build_cs_ring, "Back-focus ring (C/CS)", "front", 14.0),
    ("ir_cut", build_ir_cut, "IR-cut filter", "front", 14.0),
    ("sensor_board", build_sensor_board, "CMOS sensor board", "front", 14.0),
    ("main_board", build_main_board, "Main board", "rear", 26.0),
    ("rear_cap", build_rear_cap, "Rear cap, pigtail", "rear", 34.0),
    ("bracket", build_bracket, "Wall bracket", "rear", 30.0),
]


# =============================================================================
# Blender object creation, shading, AO, export
# =============================================================================
def make_part_node(name, node_z):
    ob = bpy.data.objects.new(name, None)
    ob.location = (0.0, 0.0, node_z * MM)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def make_object(name, mb, mats, centre_z, parent):
    v = np.array(mb.v)
    v[:, 2] -= centre_z
    me = bpy.data.meshes.new(name)
    me.from_pydata((v * MM).tolist(), [], mb.f)
    present = set(mb.mat)
    used = [m for m in MATERIALS if m in present]
    for m in used:
        me.materials.append(mats[m])
    me.polygons.foreach_set("material_index", [used.index(m) for m in mb.mat])
    me.uv_layers.new(name="UVMap")
    me.uv_layers[0].data.foreach_set("uv", [c for uv in mb.uv for p in uv for c in p])
    tint = me.color_attributes.new("tint", "FLOAT_COLOR", "CORNER")
    tint.data.foreach_set("color", [c for t, f in zip(mb.tint, mb.f) for _ in f for c in (*t, 1.0)])
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))

    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.dissolve_degenerate(bm, dist=1e-9, edges=bm.edges)
    limit = radians(SHARP_ANGLE)
    for e in bm.edges:
        e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(0.0) < limit
    bm.to_mesh(me)
    bm.free()
    me.update()

    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    # Face-area weighted normals keep large faces flat next to bevels (on glass
    # too: a window whose normals lean into its bevel reflects like a dome).
    mod = ob.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
    mod.keep_sharp = True
    mod.weight = 60
    return ob


def inward_shells(ob):
    """Count closed shells that enclose negative volume (faces pointing in)."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    seen, bad = set(), 0
    for f0 in bm.faces:
        if f0.index in seen:
            continue
        stack, island = [f0], []
        seen.add(f0.index)
        while stack:
            f = stack.pop()
            island.append(f)
            for e in f.edges:
                for g in e.link_faces:
                    if g.index not in seen:
                        seen.add(g.index)
                        stack.append(g)
        c = sum((f.calc_center_median() for f in island), Vector()) / len(island)
        if sum((f.calc_center_median() - c).dot(f.normal) * f.calc_area() for f in island) < 0:
            bad += 1
    bm.free()
    return bad


def bake_ao(solids, glasses):
    """Per-part self-occlusion baked by Cycles into a vertex colour layer."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = AO_SAMPLES
    if scene.world is None:
        scene.world = bpy.data.worlds.new("World")
    scene.world.light_settings.distance = AO_DISTANCE * MM
    for ob in solids + glasses:
        ob.hide_render = True
    ok = True
    for ob in solids:
        ao = ob.data.color_attributes.new("ao", "FLOAT_COLOR", "CORNER")
        ob.data.color_attributes.active_color = ao
        ob.hide_render = False
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        try:
            bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
        except RuntimeError as err:
            print("AO bake failed for", ob.name, err)
            ok = False
        ob.hide_render = True
    for ob in solids + glasses:
        ob.hide_render = False
    return ok


def finish_colours(ob, baked):
    """COLOR_0 = tint x AO.  AO is averaged per vertex (hides bake noise) and
    left out on see-through materials."""
    me = ob.data
    n = len(me.loops)
    tint = np.empty(n * 4)
    me.color_attributes["tint"].data.foreach_get("color", tint)
    tint = tint.reshape(n, 4)
    ao = np.ones(n)
    if baked and "ao" in me.color_attributes:
        raw = np.empty(n * 4)
        me.color_attributes["ao"].data.foreach_get("color", raw)
        raw = raw.reshape(n, 4)[:, 0]
        vi = np.empty(n, np.int64)
        me.loops.foreach_get("vertex_index", vi)
        nv = len(me.vertices)
        acc = np.bincount(vi, raw, nv) / np.maximum(np.bincount(vi, minlength=nv), 1)
        ao = np.clip(1.0 - AO_STRENGTH * (1.0 - acc[vi]), AO_FLOOR, 1.0)
        see_through = np.array([me.materials[p.material_index].name in BLENDED for p in me.polygons])
        ao[np.repeat(see_through, [p.loop_total for p in me.polygons])] = 1.0
    out = tint.copy()
    out[:, :3] = np.clip(tint[:, :3] * ao[:, None], 0, 1)
    for nm in ("tint", "ao"):
        if nm in me.color_attributes:
            me.color_attributes.remove(me.color_attributes[nm])
    col = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    col.data.foreach_set("color", out.ravel())
    me.color_attributes.active_color = col
    me.color_attributes.render_color_index = 0


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    os.makedirs(TEX_DIR, exist_ok=True)
    mats = make_materials(build_metal_textures(), build_pcb_textures())

    built = []
    for order, (name, builder, label, side, gap) in enumerate(PARTS, 1):
        mb, children = builder()
        allv = np.array(mb.v + [p for c in children.values() for p in c.v])
        built.append({"name": name, "label": label, "order": order, "side": side, "gap": gap, "mb": mb, "children": children,
                      "zmin": allv[:, 2].min(), "zmax": allv[:, 2].max(),
                      "radius": float(np.hypot(allv[:, 0], allv[:, 1]).max()),
                      "materials": [m for m in MATERIALS
                                    if m in set(mb.mat) | {x for c in children.values() for x in c.mat}]})
    # z = 0 of the exported scene is the middle of the assembled stack.
    z_lo, z_hi = min(b["zmin"] for b in built), max(b["zmax"] for b in built)
    z_mid = (z_lo + z_hi) / 2

    solids, glasses = [], []
    for b in built:
        zc = (b["zmin"] + b["zmax"]) / 2
        node = make_part_node(b["name"], zc - z_mid)
        solids.append(make_object(b["name"] + "_body", b["mb"], mats, zc, node))
        for cname, cmb in b["children"].items():
            glasses.append(make_object(cname, cmb, mats, zc, node))
    tris = 0
    for ob in solids + glasses:
        bad = inward_shells(ob)
        if bad:
            print(f"WARNING {ob.name}: {bad} inward-facing shell(s)")
        tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)

    baked = bake_ao(solids, glasses)
    for ob in solids + glasses:
        finish_colours(ob, baked)

    bpy.ops.export_scene.gltf(
        filepath=RAW_GLB, export_format="GLB", export_yup=False, export_apply=True,
        export_tangents=False, export_normals=True, export_texcoords=True,
        export_vertex_color="ACTIVE", export_all_vertex_colors=False,
        export_materials="EXPORT", export_image_format="AUTO",
        export_animations=False, export_cameras=False, export_lights=False, export_extras=False)

    def m(v):
        return round(float(v) * MM, 6)

    doc = {
        "unit": "metre",
        "axis": "+Z",
        "axisNote": "Optical axis is glTF +Z: scene side (sunshield, window) at -Z, image plane (sensor) at +Z, bracket furthest +Z. "
                    "+Y is up: sunshield and engravings on +Y, bracket and pigtail below (-Y), iris motor box on +X, "
                    "the lock knobs sit at 45 and 135 degrees.",
        "origin": "z = 0 is the middle of the assembled stack; each part node sits on the axis at the "
                  "centre of its own axial extent. Node translations are the assembled positions. "
                  "Part nodes are empty groups with translation only; their meshes are the listed children "
                  "(which carry the mesh-quantisation transform, so move the part node, not the children).",
        "assembledLength": m(z_hi - z_lo),
        "housingRadius": m(HOUSING_R),
        "lensFrontZ": m(-z_mid),
        "mountFlangeZ": m(FLANGE_Z - z_mid),
        "imagePlaneZ": m(IMAGE_Z - z_mid),
        "vertexColors": "COLOR_0 carries per-part baked ambient occlusion on every opaque mesh and, on "
                        "`pcb_parts`, the per-component colour as well. Replacement materials need "
                        "vertexColors = true.",
        "textures": {"metal_black": ["baseColor", "normal", "metallicRoughness"],
                     "pcb": ["baseColor", "normal", "metallicRoughness"]},
        "materials": list(MATERIALS),
        "parts": [{
            "name": b["name"], "label": b["label"], "order": b["order"], "side": b["side"],
            "assembledZ": m((b["zmin"] + b["zmax"]) / 2 - z_mid),
            "length": m(b["zmax"] - b["zmin"]),
            "radius": m(b["radius"]),
            "explodeGap": m(b["gap"]),
            "children": [b["name"] + "_body"] + list(b["children"]), "materials": b["materials"],
        } for b in built],
    }
    os.makedirs(os.path.dirname(PARTS_JSON), exist_ok=True)
    with open(PARTS_JSON, "w") as fh:
        json.dump(doc, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    print(f"triangles: {tris}  objects: {len(solids) + len(glasses)}  AO baked: {baked}")
    print("wrote", RAW_GLB, "and", PARTS_JSON)


if __name__ == "__main__":
    main()
