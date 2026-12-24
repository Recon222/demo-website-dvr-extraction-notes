"""Procedural CS-mount varifocal CCTV lens (2.8-12 mm F1.4, DC auto-iris).

Run headless with Blender-as-a-module:

    .venv-bpy/bin/python tools/lens/build_lens.py

Writes tools/lens/build/lens.raw.glb (uncompressed, vertex-colour AO baked in).
`node tools/lens/optimize.mjs` then turns that into public/showcase/lens/lens.glb.

Coordinates are authored directly in glTF space and exported without the Y-up
conversion: +Z is the optical axis out of the front element, +Y is up, the origin
is the centre of the iris plane, the fattest ring has radius 1.0 (about 21 mm).

Materials in the file are placeholders; components/showcase/lens/LensModel.tsx
replaces them by name. Vertex colours carry baked ambient occlusion.
"""

from __future__ import annotations

import math
import os
import sys

import bpy  # isort: skip  (bpy must load before bmesh and mathutils)
import bmesh
import numpy as np
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "build", "lens.raw.glb")

FONT_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
FONT_SYMBOL = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

SKIP_AO = "--no-ao" in sys.argv
AO_SAMPLES = 96
AO_FLOOR = 0.22

TAU = math.tau

# --------------------------------------------------------------------------------------
# Layout (units: 1.0 = largest barrel radius). Front is +Z.
# --------------------------------------------------------------------------------------
Z_FRONT = 1.50
Z_THREAD_END = -1.40
FOCUS_Z = (0.795, 1.225)
ZOOM_Z = (0.135, 0.525)
FOCUS_SCREW_ANGLE = math.radians(74)
ZOOM_SCREW_ANGLE = math.radians(106)
POD_ANGLE = math.radians(203)

# Front name ring: a flat printed annulus; the glass sits below it in stepped baffles.
Z_NAME = 1.478
NAME_R = (0.66, 0.915)

# DC auto-iris: two galvanometer-driven plates, each with a 90 degree V notch, sliding
# in opposite directions along Y. Their overlap is a square "diamond" on the axis.
# `IRIS_OPEN`/`IRIS_CLOSED` are the diamond's half-diagonal; each blade travels the
# difference. Blade_A (rear plate) moves +Y to close, Blade_B (front plate) moves -Y.
IRIS_CLEAR = 0.30  # clear radius of the housing plates either side of the blades
IRIS_OPEN = 0.435  # in-circle 0.307, just outside the housing aperture
IRIS_CLOSED = 0.05
IRIS_TRAVEL = IRIS_OPEN - IRIS_CLOSED
IRIS_HALF_W = 0.345
IRIS_Z = 0.02
IRIS_THICK = 0.006

# name -> placeholder base colour (also keeps gltf-transform from merging them)
MATERIAL_COLOURS = {
    "Anodised": (0.020, 0.020, 0.022),  # bead-blasted black body
    "RingMetal": (0.030, 0.030, 0.034),  # turned black rings
    "Chrome": (0.80, 0.81, 0.83),  # CS mount
    "Nickel": (0.70, 0.68, 0.64),  # thumbscrews, grub screws, plug pins
    "Interior": (0.004, 0.004, 0.004),  # matte black inner walls and baffles
    "NameRing": (0.012, 0.012, 0.013),  # semi-gloss black front ring
    "PaintWhite": (0.85, 0.84, 0.80),
    "PaintOrange": (1.0, 0.22, 0.03),
    "PodPlastic": (0.016, 0.016, 0.017),
    "Rubber": (0.010, 0.010, 0.010),
    "Blade": (0.018, 0.018, 0.026),  # must differ from every other placeholder or dedup merges it
    "IrisND": (0.10, 0.10, 0.11),
    "Glass": (0.5, 0.6, 0.7),
}
MATERIALS = list(MATERIAL_COLOURS)


# --------------------------------------------------------------------------------------
# Mesh accumulation
# --------------------------------------------------------------------------------------
class Builder:
    """Collects faces for one node; each face carries its material and per-corner UVs."""

    def __init__(self) -> None:
        self.verts: list[tuple[float, float, float]] = []
        self.faces: list[tuple[int, ...]] = []
        self.face_mat: list[int] = []
        self.face_uv: list[tuple[tuple[float, float], ...]] = []
        self.face_smooth: list[bool] = []

    def add(self, verts, faces, uvs, mat: str, matrix: Matrix | None = None, smooth=True):
        base = len(self.verts)
        for v in verts:
            p = Vector(v)
            if matrix is not None:
                p = matrix @ p
            self.verts.append((p.x, p.y, p.z))
        flip = matrix is not None and matrix.determinant() < 0
        mi = MATERIALS.index(mat)
        for f in faces:
            idx = tuple(reversed(f)) if flip else tuple(f)
            self.faces.append(tuple(base + i for i in idx))
            self.face_mat.append(mi)
            self.face_uv.append(tuple(uvs[i] if uvs is not None else (0.0, 0.0) for i in idx))
            self.face_smooth.append(smooth)

    def to_object(self, name: str, parent=None, location=(0, 0, 0), sharp_deg=38.0):
        me = bpy.data.meshes.new(name)
        loc = Vector(location)
        me.from_pydata([tuple(Vector(v) - loc) for v in self.verts], [], self.faces)
        for m in MATERIALS:
            me.materials.append(bpy.data.materials[m])
        me.polygons.foreach_set("material_index", self.face_mat)
        me.polygons.foreach_set("use_smooth", self.face_smooth)
        uv = me.uv_layers.new(name="UVMap")
        flat = [c for f in self.face_uv for pair in f for c in pair]
        uv.data.foreach_set("uv", flat)
        me.update()
        me.set_sharp_from_angle(angle=math.radians(sharp_deg))
        # Drop the material slots this node never uses so the exporter does not emit them.
        used = sorted(set(self.face_mat))
        remap = {old: new for new, old in enumerate(used)}
        me.materials.clear()
        for old in used:
            me.materials.append(bpy.data.materials[MATERIALS[old]])
        me.polygons.foreach_set("material_index", [remap[i] for i in self.face_mat])
        ob = bpy.data.objects.new(name, me)
        ob.location = loc
        bpy.context.scene.collection.objects.link(ob)
        if parent is not None:
            ob.parent = parent
        return ob


def empty(name, parent=None, location=(0, 0, 0)):
    ob = bpy.data.objects.new(name, None)
    ob.location = location
    bpy.context.scene.collection.objects.link(ob)
    if parent is not None:
        ob.parent = parent
    return ob


# --------------------------------------------------------------------------------------
# Profiles and lathes
# --------------------------------------------------------------------------------------
def fillet(points, closed=False, segs=3):
    """Round the corners of an (r, z[, cut]) polyline. `cut` is the length taken off each
    side of the corner; 0 or missing keeps it sharp."""
    pts = [(p[0], p[1], p[2] if len(p) > 2 else 0.0) for p in points]
    n = len(pts)
    out = []
    for i, (r, z, c) in enumerate(pts):
        first, last = i == 0, i == n - 1
        if c <= 0 or (not closed and (first or last)):
            out.append((r, z))
            continue
        a = Vector(pts[(i - 1) % n][:2])
        b = Vector((r, z))
        d = Vector(pts[(i + 1) % n][:2])
        u, v = (a - b), (d - b)
        cu, cv = min(c, u.length * 0.45), min(c, v.length * 0.45)
        p0, p1 = b + u.normalized() * cu, b + v.normalized() * cv
        for k in range(segs + 1):
            t = k / segs
            q = (1 - t) ** 2 * p0 + 2 * (1 - t) * t * b + t * t * p1
            out.append((q.x, q.y))
    return out


def lathe(profile, seg=96, closed=False, rmod=None, u_tiles=6, theta0=0.0, theta1=TAU):
    """Revolve an (r, z) polyline about Z. Walking the profile, the surface normal is on
    the right-hand side in the (r, z) plane, so a solid traced counter-clockwise (r to
    the right, z up) faces outwards. Returns verts, quad faces and per-vertex UVs with
    u running around the axis (u_tiles repeats per turn) and v the arc length."""
    prof = list(profile)
    if closed:
        prof.append(prof[0])
    full = abs((theta1 - theta0) - TAU) < 1e-9
    vs, uvs, faces = [], [], []
    arc = 0.0
    for i, (r, z) in enumerate(prof):
        if i:
            arc += math.hypot(r - prof[i - 1][0], z - prof[i - 1][1])
        for j in range(seg + 1):
            th = theta0 + (theta1 - theta0) * j / seg
            rr = r + (rmod(r, z, j % seg if full else j) if rmod else 0.0)
            vs.append((rr * math.cos(th), rr * math.sin(th), z))
            uvs.append((u_tiles * j / seg, arc))
    w = seg + 1
    for i in range(len(prof) - 1):
        if prof[i][0] < 1e-9 and prof[i + 1][0] < 1e-9:
            continue
        for j in range(seg):
            a, b, c, d = i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j
            if prof[i][0] < 1e-9:
                faces.append((a, c, d))
            elif prof[i + 1][0] < 1e-9:
                faces.append((a, b, c))
            else:
                faces.append((a, b, c, d))
    return vs, faces, uvs


def radial_frame(angle, r, z):
    """Local +Z points radially outwards at `angle`, local +X along the optical axis."""
    n = Vector((math.cos(angle), math.sin(angle), 0))
    x = Vector((0, 0, 1))
    y = n.cross(x)
    m = Matrix((
        (x.x, y.x, n.x, n.x * r),
        (x.y, y.y, n.y, n.y * r),
        (x.z, y.z, n.z, z),
        (0, 0, 0, 1),
    ))
    return m


# --------------------------------------------------------------------------------------
# Text and marks (real geometry, floated a hair above the surface)
# --------------------------------------------------------------------------------------
_FONTS: dict[str, bpy.types.VectorFont] = {}


def text_mesh(body: str, size: float, font_path: str = FONT_BOLD, spacing=1.0):
    """2D triangles for a line of text, horizontally centred, baseline at y = 0."""
    if font_path not in _FONTS:
        _FONTS[font_path] = bpy.data.fonts.load(font_path)
    cu = bpy.data.curves.new("txt", "FONT")
    cu.body = body
    cu.font = _FONTS[font_path]
    cu.size = size
    cu.space_character = spacing
    cu.align_x = "CENTER"
    cu.resolution_u = 3
    ob = bpy.data.objects.new("txt", cu)
    bpy.context.scene.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    verts = [(v.co.x, v.co.y) for v in bm.verts]
    tris = []
    for f in bm.faces:
        i, j, k = (v.index for v in f.verts)
        (ax, ay), (bx, by), (cx, cy) = verts[i], verts[j], verts[k]
        area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if abs(area) < 1e-12:
            continue
        tris.append((i, j, k) if area > 0 else (i, k, j))
    bm.free()
    bpy.data.objects.remove(ob)
    bpy.data.curves.remove(cu)
    bpy.data.meshes.remove(me)
    return verts, tris


def poly2d(points):
    """Fan-triangulated convex polygon (CCW) as a 2D mesh."""
    return list(points), [(0, i, i + 1) for i in range(1, len(points) - 1)]


def arrow2d(length, head, shaft, direction=1):
    """A flat arrow centred on the origin pointing along +x (direction=1) or -x."""
    h = length / 2
    pts = [(-h, -shaft / 2), (h - head, -shaft / 2), (h - head, shaft / 2), (-h, shaft / 2)]
    tri = [(h - head, -head * 0.62), (h, 0), (h - head, head * 0.62)]
    verts = [(direction * x, y) for x, y in pts + tri]
    faces = [(0, 1, 2), (0, 2, 3), (4, 5, 6)]
    if direction < 0:
        faces = [(a, c, b) for a, b, c in faces]
    return verts, faces


def on_cylinder(mesh2d, radius, angle, z, lift=0.0025):
    """Wrap 2D marks round a cylinder so someone standing behind the lens reads them:
    x runs round the barrel (towards +theta), glyph tops point at the front (+Z)."""
    verts, tris = mesh2d
    rr = radius + lift
    out = []
    for x, y in verts:
        th = angle + x / radius
        out.append((rr * math.cos(th), rr * math.sin(th), z + y))
    return out, tris


def on_cone(mesh2d, r_base, angle, cone, lift=0.0025):
    """Lay 2D marks on the front name ring, reading clockwise seen from the front with
    glyph tops pointing outwards. `cone` maps a radius to (z, normal_r, normal_z)."""
    verts, tris = mesh2d
    out = []
    for x, y in verts:
        r = r_base + y
        th = angle - x / r_base
        z, nr, nz = cone(r)
        out.append(((r + nr * lift) * math.cos(th), (r + nr * lift) * math.sin(th), z + nz * lift))
    return out, tris


# --------------------------------------------------------------------------------------
# Parts
# --------------------------------------------------------------------------------------
def name_plane(r):
    """Surface of the name ring at radius r: (z, normal_r, normal_z). It is flat."""
    return Z_NAME, 0.0, 1.0


def sawtooth(r0, z0, r1, z1, steps, depth=0.022):
    """Baffle ridges along an inner wall running from (r0, z0) back to (r1, z1): each
    step is a short ledge facing the front and a longer ramp, which traps stray light."""
    pts = []
    for k in range(steps):
        ta, tb = k / steps, (k + 1) / steps
        ra, za = r0 + (r1 - r0) * ta, z0 + (z1 - z0) * ta
        rb, zb = r0 + (r1 - r0) * tb, z0 + (z1 - z0) * tb
        pts.append((ra, za))
        pts.append((ra - depth, za - (za - zb) * 0.18))
        pts.append((rb, zb + (za - zb) * 0.02))
    pts.append((r1, z1))
    return pts


def build_barrel(root):
    b = Builder()

    # --- exterior, rear collar to front lip (travelling +z faces outwards) ---
    ext = fillet([
        (0.76, -1.165),
        (0.76, -1.135, 0.008),
        (0.842, -1.105, 0.008),
        (0.842, -0.985, 0.012),
        (0.905, -0.985, 0.014),
        (0.905, -0.86, 0.012),
        (0.885, -0.84, 0.006),
        (0.885, -0.815, 0.006),
        (0.905, -0.795, 0.012),
        (0.905, 0.045, 0.006),
        (0.888, 0.062, 0.004),
        (0.888, 0.076, 0.004),
        (0.905, 0.093, 0.006),
        (0.905, 0.118, 0.016),
        (0.80, 0.118),
        (0.80, 0.542),
        (0.905, 0.542, 0.016),
        (0.905, 0.778, 0.016),
        (0.83, 0.778),
        (0.83, 1.242),
        (0.958, 1.242, 0.016),
        (0.958, Z_FRONT, 0.022),
        (0.93, Z_FRONT, 0.006),
        (NAME_R[1], Z_NAME),
    ])
    b.add(*lathe(ext, seg=128), "Anodised")

    # flat name ring
    b.add(*lathe([(NAME_R[1], Z_NAME), (0.79, Z_NAME), (NAME_R[0], Z_NAME)], seg=128), "NameRing")

    # stepped baffles down to the small front dome, then its retaining lip and seat
    steps = fillet([
        (NAME_R[0], Z_NAME),
        (NAME_R[0], 1.428, 0.004),
        (0.585, 1.428, 0.005),
        (0.585, 1.368, 0.004),
        (0.505, 1.368, 0.005),
        (0.505, 1.302, 0.004),
        (0.438, 1.302, 0.005),
        (0.438, 1.262, 0.004),
        (0.407, 1.262, 0.004),
        (0.407, 1.13),
    ], segs=2)
    b.add(*lathe(steps, seg=96), "Interior")

    # --- interior, front to rear (travelling -z faces the axis) ---
    inner = sawtooth(0.407, 1.13, 0.385, 0.78, 5, depth=0.018)
    inner += fillet([
        (0.385, 0.78),
        (0.385, 0.745),
        (0.345, 0.745, 0.004),
        (0.345, 0.715, 0.004),
        (0.362, 0.715),
        (0.362, 0.60),
    ])[1:]
    inner += sawtooth(0.362, 0.60, 0.338, 0.34, 4, depth=0.016)[1:]
    inner += fillet([
        (0.338, 0.34),
        (0.316, 0.34, 0.004),
        (0.316, 0.315, 0.004),
        (0.332, 0.315),
        (0.332, 0.13),
        (0.312, 0.13),
        (0.312, 0.085),
        (IRIS_CLEAR, 0.085, 0.004),
        (IRIS_CLEAR, 0.070),
        (0.79, 0.070),
        (0.79, -0.070),
        (IRIS_CLEAR, -0.070),
        (IRIS_CLEAR, -0.085, 0.004),
        (0.362, -0.085),
        (0.362, -0.13),
    ])[1:]
    inner += sawtooth(0.362, -0.13, 0.362, -1.05, 12, depth=0.02)[1:]
    inner += fillet([
        (0.362, -1.05),
        (0.362, -1.075),
        (0.328, -1.075, 0.004),
        (0.328, -1.105, 0.004),
        (0.346, -1.105),
        (0.346, -1.225),
        (0.330, -1.225),
        (0.330, -1.250, 0.004),
        # rear cell: flares out behind the rear dome, then stands proud inside the thread
        (0.385, -1.345, 0.006),
        (0.445, -1.345, 0.008),
        (0.445, -1.225),
        (0.545, -1.225),
        (0.545, Z_THREAD_END),
    ])[1:]
    b.add(*lathe(inner, seg=96), "Interior")

    # --- CS mount: chromed 1"-32 thread (helical) and its seating shoulder ---
    R_ROOT, R_CREST = 0.615, 0.637
    b.add(*lathe(fillet([(0.545, Z_THREAD_END), (R_ROOT - 0.012, Z_THREAD_END, 0.006), (R_ROOT, Z_THREAD_END + 0.014)], segs=2), seg=128, u_tiles=8), "Chrome")
    pitch = 0.0397  # 1/32 inch at 20 mm per unit
    z0, z1, seg_t, rows = Z_THREAD_END + 0.014, -1.165, 128, 60
    tv, tuv, tf = [], [], []
    for i in range(rows + 1):
        z = z0 + (z1 - z0) * i / rows
        for j in range(seg_t + 1):
            th = TAU * j / seg_t
            phase = ((z - z0) / pitch - j / seg_t) % 1.0
            tri = 1.0 - abs(phase * 2 - 1)  # 0 at the root, 1 at the crest
            fade = min(1.0, (z - z0) / 0.03, (z1 - z) / 0.02)
            r = R_ROOT + (R_CREST - R_ROOT) * tri * max(0.0, fade)
            tv.append((r * math.cos(th), r * math.sin(th), z))
            tuv.append((8 * j / seg_t, z - z0))
    w = seg_t + 1
    for i in range(rows):
        for j in range(seg_t):
            tf.append((i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j))
    b.add(tv, tf, tuv, "Chrome")
    b.add(*lathe([(R_ROOT, -1.165), (0.69, -1.165), (0.76, -1.165)], seg=128, u_tiles=8), "Chrome")

    # --- markings on the static barrel ---
    def mark(mesh2d, radius, angle, z, mat="PaintWhite"):
        v, f = on_cylinder(mesh2d, radius, angle, z)
        b.add(v, f, None, mat, smooth=False)

    # index line between the rings on top of the barrel, and the one orange mark on the lip
    mark(poly2d([(-0.006, 0), (0.006, 0), (0.006, 0.20), (-0.006, 0.20)]), 0.905, math.radians(90), 0.56)
    mark(poly2d([(-0.011, 0), (0.011, 0), (0.011, 0.19), (-0.011, 0.19)]), 0.958, math.radians(90), 1.262, "PaintOrange")

    mark(text_mesh("2.8-12mm  1:1.4", 0.072), 0.905, math.radians(138), 0.625)
    mark(text_mesh("DC AUTO IRIS", 0.060), 0.905, math.radians(112), -0.33)
    mark(text_mesh("1/3\"  CS   IR", 0.060), 0.905, math.radians(112), -0.43)
    mark(text_mesh("No. 2608731", 0.046), 0.905, math.radians(112), -0.52)
    mark(text_mesh("CS", 0.085), 0.905, math.radians(68), -0.93)

    # --- name ring print ---
    def ring_text(body, size, angle, r, spacing=1.06):
        v, f = on_cone(text_mesh(body, size, FONT_BOLD, spacing), r, angle, name_plane)
        b.add(v, f, None, "PaintWhite", smooth=False)

    ring_text("2.8-12mm   1:1.4   1/3\" CS   IR", 0.094, math.radians(90), 0.752)
    ring_text("DVREN   VARIFOCAL   DC AUTO IRIS", 0.074, math.radians(270), 0.760)
    for a in (0, 180):
        dv, df = on_cone(poly2d([(0.014 * math.cos(TAU * k / 16), 0.03 + 0.014 * math.sin(TAU * k / 16)) for k in range(16)]), 0.752, math.radians(a), name_plane)
        b.add(dv, df, None, "PaintWhite", smooth=False)

    # --- three back-focus grub screws on the rear collar ---
    for k in range(3):
        ang = math.radians(30 + 120 * k)
        m = radial_frame(ang, 0.0, -0.925)
        hole = [(0.0, 0.868), (0.020, 0.868), (0.028, 0.885), (0.044, 0.885), (0.044, 0.9055), (0.058, 0.9065)]
        b.add(*lathe(list(reversed(hole)), seg=20, u_tiles=1), "Nickel", m)

    return b.to_object("Barrel", root)


def build_ring(name, root, z_range, r_body, r_grip, screw_angle, screw_z, grip_z, labels, flutes=132):
    z0, z1 = z_range
    b = Builder()
    r_in = 0.815 if name == "ZoomRing" else 0.845
    body = fillet([
        (r_in, z0),
        (r_body, z0, 0.014),
        (r_body, grip_z[0] - 0.012, 0.004),
        (r_body - 0.02, grip_z[0] - 0.004),
        (r_body - 0.02, grip_z[1] + 0.004),
        (r_body, grip_z[1] + 0.012, 0.004),
        (r_body, z1, 0.014),
        (r_in, z1),
    ])
    b.add(*lathe(body, seg=128), "RingMetal")

    depth = 0.014
    pattern = (0.0, 0.0, -depth, -depth)

    def groove(r, z, j):
        return pattern[j % 4] if r > r_grip - 1e-6 else 0.0

    grip = [
        (r_body - 0.021, grip_z[0]),
        (r_grip, grip_z[0] + 0.012),
        (r_grip, grip_z[1] - 0.012),
        (r_body - 0.021, grip_z[1]),
    ]
    b.add(*lathe(grip, seg=flutes * 4, rmod=groove, u_tiles=flutes), "RingMetal")

    for mesh2d, offset in labels:
        v, f = on_cylinder(mesh2d, r_body, screw_angle + offset, screw_z - 0.028)
        b.add(v, f, None, "PaintWhite", smooth=False)

    # The animated node is a bare transform with the mesh beneath it: mesh quantisation
    # rewrites the transform of whichever node holds a mesh, and the runtime must be free
    # to overwrite this one.
    ring = empty(name, root)
    b.to_object(f"{name}_Mesh", ring)

    # thumbscrew: knurled nickel head on a collar, child of the ring
    s = Builder()
    m = radial_frame(screw_angle, 0.0, screw_z)
    base = r_body - 0.004
    collar = fillet([
        (0.078, base),
        (0.078, base + 0.024, 0.006),
        (0.050, base + 0.034, 0.004),
        (0.050, base + 0.075),
    ])
    s.add(*lathe(collar, seg=32, u_tiles=2), "Nickel", m)
    teeth = 28
    kn = (0.0, -0.009)

    def knurl(r, z, j):
        return kn[j % 2] if r > 0.0895 else 0.0

    head = fillet([
        (0.050, base + 0.075),
        (0.080, base + 0.075, 0.004),
        (0.090, base + 0.086),
        (0.090, base + 0.285),
        (0.080, base + 0.298, 0.004),
        (0.034, base + 0.298, 0.004),
        (0.026, base + 0.288),
        (0.0, base + 0.288),
    ], segs=2)
    s.add(*lathe(head, seg=teeth * 2, rmod=knurl, u_tiles=2), "Nickel", m)
    s.to_object(name.replace("Ring", "Screw"), ring, sharp_deg=30)
    return ring


def spherical_surface(radius_clear, z_vertex, curvature_radius, facing, rings=14, seg=72):
    """One refracting surface: a spherical cap whose vertex sits on the axis at z_vertex.
    curvature_radius > 0 bulges towards +Z. `facing` (+1/-1) is the side the normal
    points to."""
    prof = []
    for i in range(rings + 1):
        r = radius_clear * math.sin(math.pi / 2 * i / rings) if i else 0.0
        sag = abs(curvature_radius) - math.sqrt(curvature_radius**2 - r * r)
        z = z_vertex - sag if curvature_radius > 0 else z_vertex + sag
        prof.append((r, z))
    # the lathe faces the right-hand side of travel: travelling outwards faces -z
    if facing > 0:
        prof.reverse()
    return lathe(prof, seg=seg, u_tiles=1)


# element, clear radius, (front vertex z, curvature), (rear vertex z, curvature)
GLASS = [
    ("Glass_Front", 0.405, (1.400, 0.50), (1.290, 0.62)),
    ("Glass_Inner1", 0.360, (0.705, 0.90), (0.575, -1.50)),
    ("Glass_Inner2", 0.330, (0.270, -1.30), (0.215, 0.75)),
    ("Glass_Rear", 0.344, (-1.150, 1.00), (-1.330, -0.62)),
]


def build_glass(root):
    """Each element is an empty with two children, `<name>_F` and `<name>_R`: its front
    and rear refracting surfaces as separate shells, each with its origin at its own
    vertex so the runtime can order them along the axis."""
    for name, rc, (zf, cf), (zr, cr) in GLASS:
        node = empty(name, root, location=(0, 0, (zf + zr) / 2))
        for suffix, z, c, facing in (("F", zf, cf, +1), ("R", zr, cr, -1)):
            b = Builder()
            b.add(*spherical_surface(rc, z, c, facing), "Glass")
            ob = b.to_object(f"{name}_{suffix}", None, location=(0, 0, z), sharp_deg=80)
            ob.parent = node
            ob.location = (0, 0, z - (zf + zr) / 2)
            # Read by LensModel to rebuild exact sphere normals: quantised normals are far
            # too coarse for a mirror-like surface.
            ob["vertex_z"] = z
            ob["curvature"] = c
            ob["facing"] = facing


def blade_outline(sign):
    """Plate with a 90 degree V notch whose apex is IRIS_OPEN from the axis. sign=+1 is
    the plate below the axis (notch opening towards +Y)."""
    y = -IRIS_OPEN
    w = IRIS_HALF_W
    pts = [(-w, y - 0.25), (w, y - 0.25), (w, y + w), (0.0, y), (-w, y + w)]
    if sign < 0:
        pts = [(-x, -yy) for x, yy in pts]
    return pts


def build_iris(root):
    iris = empty("Iris", root)
    iris["blade_travel"] = IRIS_TRAVEL
    for name, sign, z in (("Blade_A", +1, -IRIS_Z), ("Blade_B", -1, IRIS_Z)):
        outline = blade_outline(sign)
        b = Builder()
        # the notch makes the outline concave: fan from the apex (index 3)
        order = [3, 4, 0, 1, 2]
        top = [(outline[i][0], outline[i][1], z + IRIS_THICK / 2) for i in order]
        bot = [(outline[i][0], outline[i][1], z - IRIS_THICK / 2) for i in order]
        uv = [(outline[i][0] * 4, outline[i][1] * 4) for i in order]
        fan = [(0, k, k + 1) for k in range(1, 4)]
        b.add(top, fan, uv, "Blade", smooth=False)
        b.add(bot, [(a, c, bb) for a, bb, c in fan], uv, "Blade", smooth=False)
        n = 5
        b.add(top + bot, [(k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)], uv + uv, "Blade", smooth=False)
        if name == "Blade_B":
            # neutral-density spot bridging the notch apex, so the last stop is gradual
            ya = IRIS_OPEN
            d = 0.085
            zz = z + IRIS_THICK / 2 + 0.002
            nd = [(0.0, ya, zz), (-d, ya - d, zz), (d, ya - d, zz)]
            b.add(nd, [(0, 1, 2)], None, "IrisND", smooth=False)
            b.add([(x, yy, zz - 0.001) for x, yy, _ in nd], [(0, 2, 1)], None, "IrisND", smooth=False)
        node = empty(name, iris)  # animated transform; see build_ring
        b.to_object(f"{name}_Mesh", node)
    return IRIS_TRAVEL


def box(size, bevel, segs=3):
    """Rounded box centred on the origin as (verts, faces)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z *= size[2]
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=segs, profile=0.5, affect="EDGES")
    bm.normal_update()
    bm.verts.index_update()
    verts = [tuple(v.co) for v in bm.verts]
    faces = [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    return verts, faces


def box_uv(verts, scale=1.0):
    return [(v[0] * scale + v[2] * scale * 0.5, v[1] * scale) for v in verts]


def build_pod(barrel):
    """DC auto-iris galvanometer pod: a moulded box saddled on the barrel beside the
    iris, a round motor cap, a cover plate with two screws and a cable gland at the back."""
    b = Builder()
    zc = -0.44
    m = radial_frame(POD_ANGLE, 0.0, zc)  # local x = optical axis, y = tangent, z = radial
    # saddle plinth and body
    v, f = box((0.74, 0.60, 0.50), 0.03)
    b.add(v, f, box_uv(v), "PodPlastic", m @ Matrix.Translation((0, 0, 0.80)))
    v, f = box((0.64, 0.50, 0.40), 0.055, 4)
    b.add(v, f, box_uv(v), "PodPlastic", m @ Matrix.Translation((0, 0, 1.07)))
    # cover plate, recessed look comes from the step and AO
    v, f = box((0.50, 0.36, 0.03), 0.012, 2)
    b.add(v, f, box_uv(v), "Anodised", m @ Matrix.Translation((0, 0, 1.278)))
    # galvo motor cap, a short cylinder standing off the front half
    cap = fillet([(0.0, 1.39), (0.0, 1.39)])
    _ = cap
    for sx, sy in ((-0.205, -0.135), (0.205, 0.135)):
        head = fillet([
            (0.030, 1.290),
            (0.030, 1.302, 0.004),
            (0.012, 1.306),
            (0.008, 1.298),
            (0.0, 1.298),
        ], segs=2)
        b.add(*lathe(head, seg=16, u_tiles=1), "Nickel", m @ Matrix.Translation((sx, sy, 0)))
    # label
    tv, tf = text_mesh("DC IRIS", 0.055)
    b.add([(x, y - 0.03, 1.2955) for x, y in tv], tf, None, "PaintWhite", m @ Matrix.Rotation(math.pi, 4, "Z"), smooth=False)
    tv, tf = text_mesh("4-PIN  DC DRIVE", 0.030)
    b.add([(x, y + 0.06, 1.2955) for x, y in tv], tf, None, "PaintWhite", m @ Matrix.Rotation(math.pi, 4, "Z"), smooth=False)
    return b.to_object("IrisPod", barrel)


def catmull(points, samples=10):
    pts = [Vector(p) for p in points]
    pts = [pts[0] * 2 - pts[1]] + pts + [pts[-1] * 2 - pts[-2]]
    out = []
    for i in range(1, len(pts) - 2):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[i + 1], pts[i + 2]
        for k in range(samples):
            t = k / samples
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t**3))
    out.append(pts[-2])
    return out


def sweep(path, radius_at, seg=12, u_tiles=1):
    """Tube along a polyline using parallel-transport frames."""
    tang = []
    for i in range(len(path)):
        a = path[max(i - 1, 0)]
        c = path[min(i + 1, len(path) - 1)]
        tang.append((c - a).normalized())
    n = tang[0].orthogonal().normalized()
    frames = []
    for i, t in enumerate(tang):
        if i:
            axis = tang[i - 1].cross(t)
            if axis.length > 1e-8:
                n = Matrix.Rotation(tang[i - 1].angle(t), 3, axis.normalized()) @ n
        n = (n - t * n.dot(t)).normalized()
        frames.append((n, t.cross(n)))
    vs, uvs, faces = [], [], []
    arc = 0.0
    for i, p in enumerate(path):
        if i:
            arc += (p - path[i - 1]).length
        r = radius_at(i / (len(path) - 1), arc)
        n, bnorm = frames[i]
        for j in range(seg + 1):
            th = TAU * j / seg
            q = p + (n * math.cos(th) + bnorm * math.sin(th)) * r
            vs.append(tuple(q))
            uvs.append((u_tiles * j / seg, arc))
    w = seg + 1
    for i in range(len(path) - 1):
        for j in range(seg):
            faces.append((i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j))
    return vs, faces, uvs, frames, tang


def build_cable(barrel):
    b = Builder()
    n = Vector((math.cos(POD_ANGLE), math.sin(POD_ANGLE), 0))
    down = Vector((0, -1, 0))
    back = Vector((0, 0, -1))
    start = n * 1.04 + back * 0.76
    ctrl = [
        start,
        start + back * 0.22,
        start + back * 0.48 + down * 0.05 + n * 0.02,
        start + back * 0.74 + down * 0.24 + n * 0.02,
        start + back * 0.90 + down * 0.56 - n * 0.06,
        start + back * 1.02 + down * 0.86 - n * 0.20,
        start + back * 1.22 + down * 1.04 - n * 0.36,
        start + back * 1.46 + down * 1.10 - n * 0.50,
    ]
    path = catmull(ctrl, samples=9)

    boot_len, rib = 0.34, 0.034

    def radius(t, arc):
        if arc < boot_len:
            taper = 0.075 - 0.030 * (arc / boot_len)
            ribs = 0.007 * (1 if int(arc / rib) % 2 == 0 else 0) if arc > 0.05 else 0.012
            return taper + ribs
        return 0.036

    # densify the boot so its ribs have edges to sit on
    dense = [path[0]]
    for i in range(1, len(path)):
        a, c = path[i - 1], path[i]
        steps = 6 if (path[0] - a).length < boot_len + 0.1 else 1
        for k in range(1, steps + 1):
            dense.append(a.lerp(c, k / steps))
    vs, faces, uvs, frames, tang = sweep(dense, radius, seg=14)
    b.add(vs, faces, uvs, "Rubber")

    # 4-pin square iris plug at the free end
    end, t = dense[-1], tang[-1]
    nrm, bn = frames[-1]
    m = Matrix((
        (nrm.x, bn.x, t.x, end.x),
        (nrm.y, bn.y, t.y, end.y),
        (nrm.z, bn.z, t.z, end.z),
        (0, 0, 0, 1),
    ))
    grip = fillet([(0.036, -0.02), (0.07, 0.0, 0.01), (0.07, 0.13, 0.01), (0.10, 0.15)], segs=2)
    b.add(*lathe(grip, seg=20, u_tiles=1), "Rubber", m)
    v, f = box((0.22, 0.22, 0.20), 0.03, 3)
    b.add(v, f, box_uv(v), "PodPlastic", m @ Matrix.Translation((0, 0, 0.24)))
    v, f = box((0.17, 0.17, 0.10), 0.012, 2)
    b.add(v, f, box_uv(v), "Nickel", m @ Matrix.Translation((0, 0, 0.375)))
    for sx in (-0.042, 0.042):
        for sy in (-0.042, 0.042):
            pin = fillet([(0.012, 0.42), (0.012, 0.50, 0.004), (0.0, 0.50)], segs=2)
            b.add(*lathe(pin, seg=10, u_tiles=1), "Nickel", m @ Matrix.Translation((sx, sy, 0)))
    return b.to_object("Cable", barrel)


# --------------------------------------------------------------------------------------
# Ambient occlusion -> vertex colours
# --------------------------------------------------------------------------------------
def set_white(ob):
    me = ob.data
    attr = me.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    attr.data.foreach_set("color", [1.0] * (len(me.vertices) * 4))
    me.color_attributes.active_color = attr
    me.color_attributes.render_color_index = 0


def bake_ao(objects, skip):
    """Cycles AO into per-vertex colours. Per-vertex (not per-corner) values weld and
    compress far better, and are quantised to 32 levels for the same reason."""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = AO_SAMPLES
    world = bpy.data.worlds.new("w")
    scene.world = world
    world.light_settings.distance = 0.9
    for ob in skip:
        ob.hide_render = True
    for ob in objects:
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
        me = ob.data
        col = np.zeros(len(me.vertices) * 4, dtype=np.float32)
        attr = me.color_attributes["Color"]
        attr.data.foreach_get("color", col)
        col = col.reshape(-1, 4)
        ao = np.clip(col[:, 0], 0, 1) ** 1.25
        # Paint floats a hair above the metal and would pick up its own contact shadow.
        paint = [i for i, m in enumerate(me.materials) if m.name.startswith("Paint")]
        for p in me.polygons:
            if p.material_index in paint:
                ao[list(p.vertices)] = 1.0
        ao = np.round((AO_FLOOR + (1 - AO_FLOOR) * ao) * 31) / 31
        col[:, 0] = col[:, 1] = col[:, 2] = ao
        col[:, 3] = 1.0
        attr.data.foreach_set("color", col.ravel())
        print(f"AO {ob.name}: {len(me.vertices)} verts, mean {ao.mean():.3f}", flush=True)
    for ob in skip:
        ob.hide_render = False


# --------------------------------------------------------------------------------------
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for name, rgb in MATERIAL_COLOURS.items():
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb, 1.0)

    root = empty("Lens")
    barrel = build_barrel(root)
    pod = build_pod(barrel)
    cable = build_cable(barrel)

    def label(body, font=FONT_BOLD, size=0.07):
        return text_mesh(body, size, font)

    arrow_l = arrow2d(0.085, 0.036, 0.013, -1)
    arrow_r = arrow2d(0.085, 0.036, 0.013, 1)
    lift_y = lambda mesh, dy: ([(x, y + dy) for x, y in mesh[0]], mesh[1])
    focus = build_ring(
        "FocusRing", root, FOCUS_Z, 0.975, 1.0, FOCUS_SCREW_ANGLE, 0.862, (0.935, 1.20),
        [
            (label("∞", FONT_SYMBOL, 0.095), 0.30),
            (lift_y(arrow_r, 0.028), 0.185),
            (lift_y(arrow_l, 0.028), -0.185),
            (label("N"), -0.30),
        ],
    )
    zoom = build_ring(
        "ZoomRing", root, ZOOM_Z, 0.94, 0.965, ZOOM_SCREW_ANGLE, 0.458, (0.16, 0.385),
        [
            (label("T"), 0.30),
            (lift_y(arrow_r, 0.028), 0.185),
            (lift_y(arrow_l, 0.028), -0.185),
            (label("W"), -0.30),
        ],
    )
    closed = build_iris(root)
    build_glass(root)

    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    for ob in meshes:
        set_white(ob)
    glass = [o for o in meshes if o.name.startswith("Glass_")]
    blades = [o for o in meshes if o.name.startswith("Blade_")]
    if not SKIP_AO:
        bake_ao([o for o in meshes if o not in glass and o not in blades], glass + blades)

    tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes)
    print(f"triangles: {tris}")
    print(f"blade travel: {closed:.4f}")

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
    _ = (pod, cable, focus, zoom)


if __name__ == "__main__":
    main()
