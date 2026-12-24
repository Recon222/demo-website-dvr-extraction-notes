"""Build the turret camera for the homepage and export it as GLB.

Run headless with the bpy module:

    python3 -m venv .venv-bpy && .venv-bpy/bin/pip install bpy pillow numpy
    .venv-bpy/bin/python tools/camera/build_camera.py

Writes tools/camera/out/camera.raw.glb and tools/camera/out/camera-ao.png.
tools/camera/optimize.sh compresses both into public/showcase/camera/.

The model is a fixed-lens IP turret, ceiling mounted, corrected against the
photographs listed in docs/concepts/housing/hardware-references.md. One unit
is 10 cm: the base is 110 mm across and the camera hangs 90 mm, as the real
ones do. It is three stacked parts with no neck: a base band, a shroud cut at
an angle, and a near-complete ball. The face is one disc of black glass with a
small lens in the middle and the IR emitters hidden behind its mask.

Blender is Z up; the ceiling is the plane z = 0. The lens axis of the ball is
Blender -Y, which the glTF exporter turns into +Z, so an unrotated ball looks
straight at a three.js camera on the +Z axis.

Three empties carry the parts. `Mount` is the base band and never moves.
`Pan` is the shroud: it turns about the vertical axis, as the real shroud does
on its base. `Ball` sits in the shroud with its origin at the centre of the
sphere and only tilts. Every mesh is named after the material slot the site
assigns to it. Materials are built in three.js, so only names, UVs and
geometry matter here. UV0 is for tiling detail (u runs around the axis), UV1
is the shared ambient occlusion atlas.
"""

import math
import os
import sys

import bpy  # must load first: it provides bmesh and mathutils
import bmesh
from mathutils import Matrix, Vector

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(OUT, exist_ok=True)

SEG = 96           # segments around the axis for large parts
BASE_R = 0.55      # 110 mm base
BAND_H = 0.12      # height of the base band
BALL_R = 0.40      # ball is 0.73 of the base
BALL_Z = -0.50     # centre of the ball below the ceiling
FACE_R = 0.328     # face with its bezel is 0.82 of the ball
FACE_A = math.sqrt(BALL_R ** 2 - FACE_R ** 2)   # where the face plane cuts the ball
SHROUD_TILT = math.radians(36)                  # the shroud's opening looks this far forward of straight down

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
materials = {}


def material(name):
    if name not in materials:
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        materials[name] = mat
    return materials[name]


def finish(name, bm, parent, to_front=False, smooth=True):
    """Turn a bmesh into an object named after its material and parent it."""
    mesh = bpy.data.meshes.new(name)
    bm.loops.layers.uv.verify()
    bm.to_mesh(mesh)
    bm.free()
    if to_front:
        # Lathe space has the lens axis on +Z. Turn it to Blender -Y.
        mesh.transform(Matrix.Rotation(math.radians(90), 4, "X"))
    for poly in mesh.polygons:
        poly.use_smooth = smooth
    mesh.materials.append(material(name.split(".")[0]))
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    obj.parent = parent
    return obj


def lathe(bm, strips, seg=SEG, u_rep=1.0, v_scale=1.0, flute=None):
    """Revolve profile strips around +Z.

    Each strip is a list of (radius, z) points and is smooth inside itself.
    Strips do not share vertices, so the join between two strips is a hard
    edge. A strip's surface normal is dr * z_hat - dz * r_hat: walk outward to
    face up, walk downward to face away from the axis.

    `flute` = (count, depth) cuts straight knurling into the strip by moving
    every other column of vertices toward the axis.
    """
    uv = bm.loops.layers.uv.verify()
    for strip in strips:
        length = [0.0]
        for (r0, z0), (r1, z1) in zip(strip, strip[1:]):
            length.append(length[-1] + math.hypot(r1 - r0, z1 - z0))
        cols = []
        for j in range(seg + 1):
            angle = 2 * math.pi * (j % seg) / seg
            cut = flute[1] if flute and j % 2 else 0.0
            cols.append([bm.verts.new(((r - cut) * math.cos(angle), (r - cut) * math.sin(angle), z))
                         for r, z in strip] if j < seg else cols[0])
        for j in range(seg):
            for i in range(len(strip) - 1):
                if strip[i][0] < 1e-6 and strip[i + 1][0] < 1e-6:
                    continue
                quad = [cols[j][i], cols[j][i + 1], cols[j + 1][i + 1], cols[j + 1][i]]
                corners = [(j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i)]
                # A point on the axis is one vertex per column: drop the duplicate.
                keep = [(v, c) for v, c in zip(quad, corners) if strip[c[1]][0] > 1e-6 or c[0] == j]
                try:
                    face = bm.faces.new([v for v, _ in keep])
                except ValueError:
                    continue
                for loop, (_, (cj, ci)) in zip(face.loops, keep):
                    loop[uv].uv = (cj / seg * u_rep, length[ci] * v_scale)
    bmesh.ops.remove_doubles(bm, verts=[v for v in bm.verts if abs(v.co.x) < 1e-7 and abs(v.co.y) < 1e-7], dist=1e-7)


def flipped(strips):
    """The same profile walked the other way, so its faces look the other way."""
    return [list(reversed(strip)) for strip in strips]


def arc(cx, cz, radius, start, end, steps):
    """Points on a circle in the (r, z) profile plane, angles in degrees from +r."""
    return [(cx + radius * math.cos(math.radians(start + (end - start) * i / steps)),
             cz + radius * math.sin(math.radians(start + (end - start) * i / steps))) for i in range(steps + 1)]


def box(bm, size, at, turn=0.0):
    geom = bmesh.ops.create_cube(bm, size=1.0)
    m = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Diagonal((*size, 1.0))
    bmesh.ops.transform(bm, matrix=m, verts=geom["verts"])


def ring_text(bm, body, radius, z, height, font, spread=None):
    """Lay text flat on a ring that faces +Z, reading clockwise from the top."""
    curve = bpy.data.curves.new("text", "FONT")
    curve.body = body
    curve.font = font
    curve.size = height
    curve.align_x = "CENTER"
    curve.resolution_u = 3
    temp = bpy.data.objects.new("text", curve)
    scene.collection.objects.link(temp)
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(temp)
    width = max(v.co.x for v in mesh.vertices) - min(v.co.x for v in mesh.vertices)
    squeeze = (spread * radius / width) if spread else 1.0
    start = len(bm.verts)
    bm.from_mesh(mesh)
    bm.verts.ensure_lookup_table()
    for v in bm.verts[start:]:
        rho, phi = radius + v.co.y, v.co.x * squeeze / radius
        v.co = Vector((rho * math.sin(phi), rho * math.cos(phi), z))
    bpy.data.meshes.remove(mesh)


font = bpy.data.fonts.load("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf")
bold = bpy.data.fonts.load("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
mount = bpy.data.objects.new("Mount", None)
pan = bpy.data.objects.new("Pan", None)
ball = bpy.data.objects.new("Ball", None)
for empty in (mount, pan, ball):
    scene.collection.objects.link(empty)
pan.parent = mount
ball.parent = pan
ball.location = (0, 0, BALL_Z)


def join(target, part):
    """Move a finished part into the mesh being collected."""
    tmp = bpy.data.meshes.new("t")
    part.to_mesh(tmp)
    part.free()
    target.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)


def on_wall(angle, z, radius=BASE_R, lift=0.0012):
    """A point on a vertical wall. Angle 0 faces the visitor, positive to their right."""
    phi = math.radians(angle)
    return Vector(((radius + lift) * math.sin(phi), -(radius + lift) * math.cos(phi), z))


# ----------------------------------------------------------- base band ----
bm = bmesh.new()
lathe(bm, [
    [(BASE_R - 0.008, 0.0), (BASE_R, -0.008)],
    [(BASE_R, -0.008), (BASE_R, -BAND_H)],
    [(BASE_R, -BAND_H), (BASE_R - 0.012, -BAND_H - 0.003)],
    [(BASE_R - 0.012, -BAND_H - 0.003), (BASE_R - 0.012, -BAND_H - 0.012)],                       # the one seam
], u_rep=8, v_scale=4)
finish("body", bm, mount)

# The maker's mark, a flat print that reads upright from below.
bm = bmesh.new()
curve = bpy.data.curves.new("logo", "FONT")
curve.body = "DVREN"
curve.font = bold
curve.size = 0.058
curve.align_x = "CENTER"
curve.space_character = 1.12
curve.resolution_u = 4
temp = bpy.data.objects.new("logo", curve)
scene.collection.objects.link(temp)
bpy.context.view_layer.update()
mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
bpy.data.objects.remove(temp)
bm.from_mesh(mesh)
bpy.data.meshes.remove(mesh)
for v in bm.verts:
    v.co = on_wall(math.degrees(v.co.x / BASE_R) - 20, -BAND_H / 2 - 0.022 + v.co.y)
finish("print", bm, mount, smooth=False)

# The lock screw that holds the pan, on the band to the visitor's right.
bm = bmesh.new()
part = bmesh.new()
lathe(part, [
    [(0.0, 0.003), (0.009, 0.003)],
    [(0.009, 0.003), (0.009, 0.0065)],
    [(0.009, 0.0065), (0.016, 0.0065)],
    arc(0.016, 0.0035, 0.003, 90, 0, 3),
    [(0.019, 0.0035), (0.019, 0.0)],
], seg=6)
phi = math.radians(38)
outward = Vector((math.sin(phi), -math.cos(phi), 0))
place = Matrix.Translation(on_wall(38, -BAND_H / 2, lift=0.0)) @ outward.to_track_quat("Z", "Y").to_matrix().to_4x4()
bmesh.ops.transform(part, matrix=place, verts=part.verts)
join(bm, part)
finish("steel", bm, mount, smooth=False)

# -------------------------------------------------------------- shroud ----
# A slightly tapered skirt cut by a tilted plane through the centre of the
# ball. The short side faces the visitor, the long side hides the back of the
# ball, and a dark gap is left around it.
SKIRT_TOP = -BAND_H - 0.012
SLOPE = math.tan(SHROUD_TILT)


def skirt(t):
    """Radius and height along the skirt's generator, t from 0 at the seam."""
    return BASE_R - 0.004 - 0.16 * t ** 1.5, SKIRT_TOP - 0.78 * t


def cut_at(theta):
    """How far down the generator the cutting plane is, at angle theta around the axis."""
    lo, hi = 0.03, 1.0
    for _ in range(40):
        mid = (lo + hi) / 2
        r, z = skirt(mid)
        if z > BALL_Z - 0.013 - SLOPE * r * math.sin(theta):
            lo = mid
        else:
            hi = mid
    return lo


bm = bmesh.new()
gap = bmesh.new()
uv = bm.loops.layers.uv.verify()
ROWS = 14
outer, lips, deeps = [], [], []
for j in range(SEG):
    theta = 2 * math.pi * j / SEG
    stop = cut_at(theta)
    column = []
    for i in range(ROWS + 1):
        r, z = skirt(stop * i / ROWS)
        column.append(Vector((r * math.cos(theta), r * math.sin(theta), z)))
    rim = column[-1]
    centre = Vector((0, 0, BALL_Z - 0.013))
    inward = (centre - rim).normalized()
    # The cut face is solid up to a narrow dark gap around the ball.
    lip = centre - inward * (BALL_R + 0.016)
    normal = Vector((0, -math.sin(SHROUD_TILT), -math.cos(SHROUD_TILT)))
    outer.append(column)
    lips.append(lip)
    deeps.append(lip - normal * 0.14)
for j in range(SEG):
    k = (j + 1) % SEG
    cols = [[bm.verts.new(p) for p in outer[j]], [bm.verts.new(p) for p in outer[k]]]
    for i in range(ROWS):
        face = bm.faces.new([cols[0][i], cols[0][i + 1], cols[1][i + 1], cols[1][i]])
        for loop, (cj, ci) in zip(face.loops, [(j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i)]):
            loop[uv].uv = (cj / SEG * 8, ci / ROWS * 2.4)
    edge = bm.faces.new([bm.verts.new(outer[j][-1]), bm.verts.new(lips[j]), bm.verts.new(lips[k]), bm.verts.new(outer[k][-1])])
    edge.smooth = False
    gap.faces.new([gap.verts.new(lips[j]), gap.verts.new(deeps[j]), gap.verts.new(deeps[k]), gap.verts.new(lips[k])])
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
finish("body.shroud", bm, pan)
finish("gap", gap, pan)

# ----------------------------------------------------------------- ball ----
BEZEL_OUT = FACE_A + 0.034             # the bezel stands this proud of the ball
GLASS_R = FACE_R - 0.030
GLASS_A = BEZEL_OUT - 0.008            # the glass sits just below the bezel's edge
PCB_A = GLASS_A - 0.040
BARREL_R = 0.112
LED_R = 0.205
front = dict(to_front=True)

bm = bmesh.new()
face_deg = math.degrees(math.asin(FACE_A / BALL_R))
seam = 2.4
lathe(bm, [
    arc(0, 0, BALL_R, face_deg, seam, 22),                                        # front shell
    [(BALL_R * math.cos(math.radians(seam)), BALL_R * math.sin(math.radians(seam))),
     (BALL_R - 0.006, 0.010), (BALL_R - 0.006, -0.010),
     (BALL_R * math.cos(math.radians(-seam)), BALL_R * math.sin(math.radians(-seam)))],  # shell seam
    arc(0, 0, BALL_R, -seam, -90, 28),                                            # rear shell
], u_rep=8, v_scale=4)
finish("body.ball", bm, ball, **front)

# The bezel: a short ribbed collar around the glass, in the body colour.
bm = bmesh.new()
lathe(bm, [
    [(FACE_R - 0.004, BEZEL_OUT), (FACE_R, BEZEL_OUT - 0.004)],
    [(GLASS_R + 0.004, BEZEL_OUT), (FACE_R - 0.004, BEZEL_OUT)],                  # land
    *flipped([[(GLASS_R + 0.004, GLASS_A - 0.006), (GLASS_R + 0.004, BEZEL_OUT)]]),  # inner wall
], u_rep=8, v_scale=4)
finish("body.bezel", bm, ball, **front)
bm = bmesh.new()
lathe(bm, [[(FACE_R + 0.003, BEZEL_OUT - 0.004), (FACE_R + 0.003, FACE_A - 0.012)]],
      seg=144, u_rep=8, v_scale=4, flute=(72, 0.0035))
finish("body.ribs", bm, ball, **front, smooth=False)

# Everything behind the glass.
bm = bmesh.new()
lathe(bm, [[(BARREL_R + 0.012, PCB_A), (GLASS_R + 0.004, PCB_A)]], u_rep=1, v_scale=1)
finish("pcb", bm, ball, **front)

# Lens barrel: engraved bezel, stepped matte baffle inside.
BEZEL_A = GLASS_A - 0.010
BEZEL_IN = 0.074
bm = bmesh.new()
steps = []
r, a = BEZEL_IN, BEZEL_A - 0.004
for k in range(5):
    steps.append([(r, a), (r, a - 0.011)])
    steps.append([(r, a - 0.011), (r - 0.008, a - 0.011)])
    r, a = r - 0.008, a - 0.011
STOP_A, STOP_R = a - 0.060, 0.016
lathe(bm, [
    [(BARREL_R + 0.012, PCB_A), (BARREL_R + 0.012, BEZEL_A - 0.012)],
    arc(BARREL_R, BEZEL_A - 0.012, 0.012, 0, 90, 4),
    *flipped([
        [(BEZEL_IN + 0.004, BEZEL_A), (BEZEL_IN, BEZEL_A - 0.004)],
        *steps,
        [(r, a), (r, STOP_A)],
        [(r, STOP_A), (STOP_R, STOP_A)],                    # aperture stop
        [(STOP_R, STOP_A), (STOP_R, STOP_A - 0.05)],
    ]),
], u_rep=1, v_scale=1)
finish("lens_black", bm, ball, **front)

bm = bmesh.new()
lathe(bm, [[(BEZEL_IN + 0.004, BEZEL_A), (BARREL_R, BEZEL_A)]], u_rep=1, v_scale=1)
finish("bezel", bm, ball, **front)

bm = bmesh.new()
ring_text(bm, "2.8mm  1:1.6   1/2.7\"   4MP   IR", radius=0.0875, z=BEZEL_A + 0.0006,
          height=0.0135, font=font, spread=math.radians(300))
finish("engraving", bm, ball, **front, smooth=False)

bm = bmesh.new()
lathe(bm, [[(0.0, STOP_A - 0.05), (STOP_R, STOP_A - 0.05)]], seg=24)
finish("sensor", bm, ball, **front)


def element(name, aperture, sag, a_rim):
    """A spherical cap with the given semi-aperture and sag, convex toward +a."""
    roc = (aperture ** 2 + sag ** 2) / (2 * sag)
    half = math.degrees(math.asin(aperture / roc))
    centre = a_rim + sag - roc
    part = bmesh.new()
    lathe(part, [arc(0, centre, roc, 90, 90 - half, 12)], seg=64)
    return finish(name, part, ball, **front)


element("lens_glass", BEZEL_IN - 0.001, 0.020, BEZEL_A - 0.006 - 0.020 + 0.006)
element("lens_glass.2", steps[3][0][0], 0.011, steps[3][0][1] - 0.004)
element("lens_glass.3", steps[7][0][0], 0.008, steps[7][0][1] - 0.004)
element("lens_glass.4", steps[9][1][0], 0.005, steps[9][1][1] - 0.026)

# IR emitters behind the mask: epoxy domes over a die. Unlit, the glass hides them.
LEDS = 10
dome, die = bmesh.new(), bmesh.new()
for k in range(LEDS):
    ang = math.radians(90 - 360 * (k + 0.5) / LEDS)
    c = Vector((LED_R * math.cos(ang), LED_R * math.sin(ang), 0))
    for target, strips, seg in (
        (dome, flipped([[(0.020, PCB_A + 0.002), (0.020, PCB_A + 0.012)], arc(0, PCB_A + 0.012, 0.020, 0, 90, 5)]), 20),
        (die, [[(0.0, PCB_A + 0.010), (0.010, PCB_A + 0.010)]], 20),
    ):
        part = bmesh.new()
        lathe(part, strips, seg=seg)
        bmesh.ops.translate(part, verts=part.verts, vec=c)
        join(target, part)
finish("led_dome", dome, ball, **front)
finish("led_die", die, ball, **front)

# One disc of glass: clear over the lens, masked black over everything else.
bm = bmesh.new()
lathe(bm, [[(0.0, GLASS_A), (BARREL_R + 0.004, GLASS_A)]])
finish("glass_clear", bm, ball, **front)
bm = bmesh.new()
lathe(bm, [[(BARREL_R + 0.004, GLASS_A), (GLASS_R + 0.004, GLASS_A)]])
finish("glass_smoked", bm, ball, **front)

# The light sensor: a glassy dot low on the face. The microphone: a pinhole in the bezel at the top.
bm = bmesh.new()
lathe(bm, [[(0.0, GLASS_A + 0.0006), (0.011, GLASS_A + 0.0006)]], seg=16)
bmesh.ops.translate(bm, verts=bm.verts, vec=(0, -0.262, 0))
finish("photocell", bm, ball, **front)
bm = bmesh.new()
lathe(bm, [[(0.0, BEZEL_OUT + 0.0006), (0.0045, BEZEL_OUT + 0.0006)]], seg=12)
bmesh.ops.translate(bm, verts=bm.verts, vec=(0, (GLASS_R + FACE_R) / 2, 0))
finish("lens_black.mic", bm, ball, **front)

# ------------------------------------------------- ambient occlusion -------
meshes = [o for o in scene.objects if o.type == "MESH"]
NO_AO = ("glass_clear", "glass_smoked", "lens_glass", "engraving", "led_die", "print", "photocell")
baked = [o for o in meshes if not o.name.startswith(NO_AO)]
for obj in meshes:
    obj.data.uv_layers[0].name = "detail"
    obj.data.uv_layers.new(name="ao")
    obj.data.uv_layers["ao"].active = True
    obj.hide_render = obj not in baked

bpy.ops.object.select_all(action="DESELECT")
for obj in baked:
    obj.select_set(True)
bpy.context.view_layer.objects.active = baked[0]
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.004, scale_to_bounds=False)
bpy.ops.uv.pack_islands(margin=0.004)
bpy.ops.object.mode_set(mode="OBJECT")

AO_SIZE = int(os.environ.get("AO_SIZE", 1024))
image = bpy.data.images.new("camera-ao", AO_SIZE, AO_SIZE, alpha=False)
image.generated_color = (1, 1, 1, 1)
for mat in materials.values():
    node = mat.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = image
    mat.node_tree.nodes.active = node

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = int(os.environ.get("AO_SAMPLES", 96))
scene.render.bake.margin = 6
world = bpy.data.worlds.new("w")
scene.world = world
world.light_settings.distance = 0.6
bpy.ops.object.bake(type="AO", use_clear=True)
image.filepath_raw = os.path.join(OUT, "camera-ao.png")
image.file_format = "PNG"
image.save()

for mat in materials.values():
    for node in [n for n in mat.node_tree.nodes if n.type == "TEX_IMAGE"]:
        mat.node_tree.nodes.remove(node)
for obj in meshes:
    obj.hide_render = False
    obj.data.uv_layers["detail"].active = True

# ------------------------------------------------------------ export -------
tris = sum(len(p.vertices) - 2 for o in meshes for p in o.data.polygons)
print(f"camera: {len(meshes)} meshes, {tris} triangles")
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(
    filepath=os.path.join(OUT, "camera.raw.glb"),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
    export_texcoords=True,
    export_normals=True,
    export_tangents=False,
    export_materials="EXPORT",
    export_image_format="NONE",
    export_yup=True,
    export_animations=False,
    export_cameras=False,
    export_lights=False,
)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "camera.blend"))
sys.stdout.flush()
