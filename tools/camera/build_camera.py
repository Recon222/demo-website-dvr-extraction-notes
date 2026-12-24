"""Build the turret camera for the homepage and export it as GLB.

Run headless with the bpy module:

    python3 -m venv .venv-bpy && .venv-bpy/bin/pip install bpy pillow numpy
    .venv-bpy/bin/python tools/camera/build_camera.py

Writes tools/camera/out/camera.raw.glb and tools/camera/out/camera-ao.png.
tools/camera/optimize.sh compresses both into public/showcase/camera/.

The model is a fixed-lens IP turret, ceiling mounted. One unit is 10 cm.
Blender is Z up; the ceiling is the plane z = 0 and the camera hangs below it.
The lens axis of the ball is Blender -Y, which the glTF exporter turns into +Z,
so an unrotated ball looks straight at a three.js camera on the +Z axis.

Two empties carry the parts: `Mount` (fixed) and `Ball` (origin at the centre of
the sphere, so any rotation of it is a legal pose of the ball in its socket).
Every mesh is named after the material slot the site assigns to it. Materials
are built in three.js, so only names, UVs and geometry matter here. UV0 is for
tiling detail (u runs around the axis), UV1 is the shared ambient occlusion atlas.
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
BALL_R = 0.47      # 94 mm eyeball
BALL_Z = -0.66     # centre of the ball below the ceiling
FACE_A = 0.34      # distance of the flat face from the centre of the ball
FACE_R = math.sqrt(BALL_R ** 2 - FACE_A ** 2)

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
mount = bpy.data.objects.new("Mount", None)
ball = bpy.data.objects.new("Ball", None)
scene.collection.objects.link(mount)
scene.collection.objects.link(ball)
ball.parent = mount
ball.location = (0, 0, BALL_Z)

# ---------------------------------------------------------------- mount ----
# A thin ceiling plate, then the camera base down to the socket.
PLATE_R, PLATE_H = 0.625, 0.035
BASE_R = 0.585
RING_TOP, RING_BOT = BALL_Z + 0.32, BALL_Z + 0.14
SOCKET_R = math.sqrt(BALL_R ** 2 - 0.14 ** 2) + 0.004

bm = bmesh.new()
lathe(bm, [
    [(PLATE_R, 0.0), (PLATE_R, -PLATE_H + 0.008)],
    [(PLATE_R, -PLATE_H + 0.008), (PLATE_R - 0.008, -PLATE_H)],
    [(PLATE_R - 0.008, -PLATE_H), (BASE_R + 0.010, -PLATE_H)],
    arc(BASE_R + 0.010, -PLATE_H - 0.010, 0.010, 90, 180, 3),           # fillet into the wall
    [(BASE_R, -PLATE_H - 0.010), (BASE_R, -0.090)],
    [(BASE_R, -0.090), (BASE_R - 0.006, -0.095), (BASE_R - 0.006, -0.101), (BASE_R, -0.106)],  # parting line
    [(BASE_R, -0.106), (BASE_R, RING_TOP + 0.05)],
    arc(BASE_R - 0.05, RING_TOP + 0.05, 0.05, 0, -90, 8),               # shoulder
    [(BASE_R - 0.05, RING_TOP), (0.50, RING_TOP)],                      # seat for the locking ring
], u_rep=8, v_scale=4)
finish("body", bm, mount)

# Three countersunk screws through the ceiling plate.
bm = bmesh.new()
for k in range(3):
    ang = math.radians(-90 + 120 * k)
    part = bmesh.new()
    lathe(part, [
        [(0.016, -0.0015), (0.007, -0.0015)],
        [(0.007, -0.0015), (0.007, 0.006)],
        [(0.007, 0.006), (0.0, 0.006)],
    ], seg=6)
    spot = Matrix.Translation(((PLATE_R + BASE_R) / 2 * math.cos(ang), (PLATE_R + BASE_R) / 2 * math.sin(ang), -PLATE_H))
    bmesh.ops.transform(part, matrix=spot, verts=part.verts)
    tmp = bpy.data.meshes.new("t")
    part.to_mesh(tmp)
    part.free()
    bm.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)
finish("steel", bm, mount, smooth=False)

# Small true things on the base wall, facing the visitor.
def on_wall(angle, z, lift=0.0012):
    """A point on the base wall. Angle 0 faces the visitor, positive to their right."""
    phi = math.radians(angle)
    return Vector(((BASE_R + lift) * math.sin(phi), -(BASE_R + lift) * math.cos(phi), z))


def wall_strip(bm, points, width):
    """A flat ribbon of the given height along (angle, z) points on the base wall."""
    for (a0, z0), (a1, z1) in zip(points, points[1:]):
        across = Vector((z1 - z0, -(a1 - a0) * math.radians(1) * BASE_R)).normalized() * width / 2
        da, dz = math.degrees(across.y / BASE_R), across.x
        quad = [on_wall(a0 - da, z0 - dz), on_wall(a1 - da, z1 - dz), on_wall(a1 + da, z1 + dz), on_wall(a0 + da, z0 + dz)]
        bm.faces.new([bm.verts.new(v) for v in quad])


WALL_MID = (-0.106 + RING_TOP + 0.05) / 2

# 1. The rating label, laser-marked.
bm = bmesh.new()
curve = bpy.data.curves.new("label", "FONT")
curve.body = "DVREN T28    PoE 802.3af    IP67    12V DC 6.5W"
curve.font = font
curve.size = 0.030
curve.align_x = "CENTER"
curve.resolution_u = 3
temp = bpy.data.objects.new("label", curve)
scene.collection.objects.link(temp)
bpy.context.view_layer.update()
mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
bpy.data.objects.remove(temp)
bm.from_mesh(mesh)
bpy.data.meshes.remove(mesh)
for v in bm.verts:
    v.co = on_wall(math.degrees(v.co.x / BASE_R) - 14, WALL_MID - 0.008 + v.co.y)
# 2. A pan scale just above the locking ring: a long mark every thirty degrees.
for k in range(72):
    tall = 0.030 if k % 6 == 0 else 0.016
    wall_strip(bm, [(k * 5, RING_TOP + 0.062), (k * 5, RING_TOP + 0.062 + tall)], 0.004)
finish("engraving.base", bm, mount, smooth=False)

# 3. The reset and card hatch: a gasketed door with two screws.
HATCH_AT, HATCH_W, HATCH_H = 52, 17.0, 0.062
bm = bmesh.new()
corners = []
for cx, cz, start in ((HATCH_W / 2 - 1.6, HATCH_H / 2 - 0.016, 0), (-HATCH_W / 2 + 1.6, HATCH_H / 2 - 0.016, 90),
                      (-HATCH_W / 2 + 1.6, -HATCH_H / 2 + 0.016, 180), (HATCH_W / 2 - 1.6, -HATCH_H / 2 + 0.016, 270)):
    for step in range(5):
        ang = math.radians(start + 22.5 * step)
        corners.append((HATCH_AT + cx + 1.6 * math.cos(ang), WALL_MID + cz + 0.016 * math.sin(ang)))
wall_strip(bm, corners + corners[:1], 0.0035)
finish("groove", bm, mount, smooth=False)

bm = bmesh.new()
for side in (-1, 1):
    part = bmesh.new()
    lathe(part, [
        [(0.0, 0.004), (0.004, 0.004)],
        [(0.004, 0.004), (0.004, 0.0075)],
        [(0.004, 0.0075), (0.011, 0.0075)],
        arc(0.011, 0.0045, 0.003, 90, 0, 3),
        [(0.014, 0.0045), (0.014, 0.0)],
    ], seg=16)
    phi = math.radians(HATCH_AT + side * (HATCH_W / 2 - 2.6))
    outward = Vector((math.sin(phi), -math.cos(phi), 0))
    place = Matrix.Translation(on_wall(math.degrees(phi), WALL_MID, 0.0)) @ outward.to_track_quat("Z", "Y").to_matrix().to_4x4()
    bmesh.ops.transform(part, matrix=place, verts=part.verts)
    tmp = bpy.data.meshes.new("t")
    part.to_mesh(tmp)
    part.free()
    bm.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)
finish("steel.hatch", bm, mount)

# Locking ring: straight-knurled grip between two polished chamfers.
RING_R = 0.565
bm = bmesh.new()
lathe(bm, [
    [(0.50, RING_TOP), (RING_R - 0.014, RING_TOP)],
    [(RING_R - 0.014, RING_TOP), (RING_R, RING_TOP - 0.014)],
    [(RING_R, RING_BOT + 0.030), (RING_R - 0.016, RING_BOT + 0.012)],
    arc(RING_R - 0.028, RING_BOT + 0.012, 0.012, 0, -90, 4),
    [(RING_R - 0.028, RING_BOT), (SOCKET_R + 0.010, RING_BOT)],
    [(SOCKET_R + 0.010, RING_BOT), (SOCKET_R, RING_BOT + 0.010)],
    [(SOCKET_R, RING_BOT + 0.010), (SOCKET_R, RING_TOP)],
], u_rep=16, v_scale=4)
finish("metal", bm, mount)

bm = bmesh.new()
lathe(bm, [[(RING_R + 0.004, RING_TOP - 0.014), (RING_R + 0.004, RING_BOT + 0.030)]],
      seg=288, u_rep=16, v_scale=4, flute=(144, 0.009))
finish("metal.knurl", bm, mount, smooth=False)

# ----------------------------------------------------------------- ball ----
GLASS_R = FACE_R - 0.022
RECESS = 0.016                     # the front glass sits this far below the rim
GLASS_A = FACE_A - RECESS
PCB_A = GLASS_A - 0.052
BARREL_R = 0.150
LED_R = 0.245
front = dict(to_front=True)

bm = bmesh.new()
face_deg = math.degrees(math.asin(FACE_A / BALL_R))
seam = 3.0
lathe(bm, [
    [(GLASS_R + 0.004, GLASS_A - 0.004), (GLASS_R + 0.004, FACE_A - 0.004)],      # recess wall
    [(GLASS_R + 0.004, FACE_A - 0.004), (GLASS_R + 0.008, FACE_A)],
    [(GLASS_R + 0.008, FACE_A), (FACE_R - 0.006, FACE_A)],                        # rim land
    arc(FACE_R - 0.006, FACE_A - 0.006, 0.006, 90, 90 - (90 - face_deg), 3),      # rolled rim
    arc(0, 0, BALL_R, face_deg - 0.6, seam, 22),                                  # front shell
    [(BALL_R * math.cos(math.radians(seam)), BALL_R * math.sin(math.radians(seam))),
     (BALL_R - 0.008, 0.012), (BALL_R - 0.008, -0.012),
     (BALL_R * math.cos(math.radians(-seam)), BALL_R * math.sin(math.radians(-seam)))],  # shell seam
    arc(0, 0, BALL_R, -seam, -90, 28),                                            # rear shell
], u_rep=8, v_scale=4)
finish("body.ball", bm, ball, **front)

# Everything behind the front glass.
bm = bmesh.new()
lathe(bm, [[(BARREL_R + 0.034, PCB_A), (GLASS_R + 0.004, PCB_A)],
           [(GLASS_R + 0.004, PCB_A), (GLASS_R + 0.004, GLASS_A - 0.004)]], u_rep=1, v_scale=1)
finish("pcb", bm, ball, **front)

# Orange light-block gasket between the lens and the IR field.
bm = bmesh.new()
lathe(bm, flipped([
    [(BARREL_R + 0.034, PCB_A), (BARREL_R + 0.034, GLASS_A - 0.010)],
    arc(BARREL_R + 0.026, GLASS_A - 0.010, 0.008, 0, 90, 4),
    [(BARREL_R + 0.026, GLASS_A - 0.002), (BARREL_R + 0.010, GLASS_A - 0.002)],
    arc(BARREL_R + 0.010, GLASS_A - 0.010, 0.008, 90, 180, 4),
    [(BARREL_R + 0.002, GLASS_A - 0.010), (BARREL_R + 0.002, PCB_A)],
]), u_rep=1, v_scale=1)
finish("gasket", bm, ball, **front)

# Lens barrel: engraved bezel, ribbed outside, stepped baffle inside.
BEZEL_A = GLASS_A - 0.014
BEZEL_IN = 0.104
bm = bmesh.new()
steps = []
r, a = BEZEL_IN, BEZEL_A - 0.004
for k in range(5):
    steps.append([(r, a), (r, a - 0.012)])
    steps.append([(r, a - 0.012), (r - 0.012, a - 0.012)])
    r, a = r - 0.012, a - 0.012
STOP_A, STOP_R = a - 0.070, 0.022
lathe(bm, [
    [(BARREL_R, PCB_A), (BARREL_R, BEZEL_A - 0.005)],
    *flipped([
        [(BARREL_R, BEZEL_A - 0.005), (BARREL_R - 0.005, BEZEL_A)],
        [(BEZEL_IN + 0.004, BEZEL_A), (BEZEL_IN, BEZEL_A - 0.004)],
        *steps,
        [(r, a), (r, STOP_A)],
        [(r, STOP_A), (STOP_R, STOP_A)],                    # aperture stop
        [(STOP_R, STOP_A), (STOP_R, STOP_A - 0.05)],
    ]),
], u_rep=1, v_scale=1)
finish("lens_black", bm, ball, **front)

bm = bmesh.new()
lathe(bm, [[(BEZEL_IN + 0.004, BEZEL_A), (BARREL_R - 0.005, BEZEL_A)]], u_rep=1, v_scale=1)
finish("bezel", bm, ball, **front)

bm = bmesh.new()
ring_text(bm, "DVREN  T28   2.8mm  1:1.6   1/2.7\"  4MP   IR 30m   \u00d812",
          radius=0.1165, z=BEZEL_A + 0.0006, height=0.0200, font=font, spread=math.radians(322))
finish("engraving", bm, ball, **front, smooth=False)

bm = bmesh.new()
lathe(bm, [[(0.0, STOP_A - 0.05), (STOP_R, STOP_A - 0.05)]], seg=24)
finish("sensor", bm, ball, **front)


def element(name, aperture, sag, a_rim, back=False):
    """A spherical cap with the given semi-aperture and sag, convex toward +a."""
    roc = (aperture ** 2 + sag ** 2) / (2 * sag)
    half = math.degrees(math.asin(aperture / roc))
    centre = a_rim + sag - roc
    part = bmesh.new()
    lathe(part, [arc(0, centre, roc, 90, 90 - half, 12)], seg=64)
    if back:
        bmesh.ops.reverse_faces(part, faces=part.faces)
    return finish(name, part, ball, **front)


element("lens_glass", BEZEL_IN - 0.001, 0.030, BEZEL_A - 0.006 - 0.030 + 0.012)
element("lens_glass.2", steps[3][0][0], 0.014, steps[3][0][1] - 0.004)
element("lens_glass.3", steps[7][0][0], 0.010, steps[7][0][1] - 0.004)
element("lens_glass.4", steps[9][1][0], 0.006, steps[9][1][1] - 0.030)

# IR emitters: epoxy domes over a hot die, on bright solder pads.
LEDS = 12
dome, die, pad = bmesh.new(), bmesh.new(), bmesh.new()
for k in range(LEDS):
    ang = math.radians(90 - 360 * k / LEDS)
    c = Vector((LED_R * math.cos(ang), LED_R * math.sin(ang), 0))
    for target, strips, seg in (
        (dome, flipped([[(0.023, PCB_A + 0.004), (0.023, PCB_A + 0.024)], arc(0, PCB_A + 0.024, 0.023, 0, 90, 5)]), 20),
        (die, [[(0.0, PCB_A + 0.016), (0.011, PCB_A + 0.016)]], 20),
        (pad, [[(0.023, PCB_A + 0.0012), (0.031, PCB_A + 0.0012)]], 20),
    ):
        part = bmesh.new()
        lathe(part, strips, seg=seg)
        bmesh.ops.translate(part, verts=part.verts, vec=c)
        tmp = bpy.data.meshes.new("t")
        part.to_mesh(tmp)
        part.free()
        target.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)
finish("led_dome", dome, ball, **front)
finish("led_die", die, ball, **front)

# Photocell at six o'clock between two emitters, with its own pad ring.
part = bmesh.new()
lathe(part, [[(0.0, PCB_A + 0.010), (0.016, PCB_A + 0.010)], [(0.016, PCB_A + 0.010), (0.016, PCB_A)]], seg=20)
SENSOR_AT = Vector((LED_R * math.cos(math.radians(-105)), LED_R * math.sin(math.radians(-105)), 0)) * 1.0
bmesh.ops.translate(part, verts=part.verts, vec=SENSOR_AT)
finish("photocell", part, ball, **front)

# Surface-mount parts and a connector between the emitters, so the board reads as a board.
smd = bmesh.new()
for k in range(LEDS):
    ang = math.radians(90 - 360 * (k + 0.5) / LEDS)
    c = Vector((0.270 * math.cos(ang), 0.270 * math.sin(ang), PCB_A + 0.005))
    if k == 6:
        continue
    box(smd, (0.022, 0.011, 0.010), c, ang)
    box(pad, (0.007, 0.013, 0.006), c + Vector((0.013 * math.cos(ang), 0.013 * math.sin(ang), -0.001)), ang)
    box(pad, (0.007, 0.013, 0.006), c - Vector((0.013 * math.cos(ang), 0.013 * math.sin(ang), 0.001)), ang)
finish("smd", smd, ball, **front, smooth=False)
finish("steel.pad", pad, ball, **front, smooth=False)

# Front glass: clear over the lens, IR-pass smoked over the emitters.
bm = bmesh.new()
lathe(bm, [[(0.0, GLASS_A), (BARREL_R + 0.038, GLASS_A)]])
finish("glass_clear", bm, ball, **front)
bm = bmesh.new()
lathe(bm, [[(BARREL_R + 0.038, GLASS_A), (GLASS_R + 0.003, GLASS_A)]])
finish("glass_smoked", bm, ball, **front)

# Microphone port on the rim at five o'clock.
bm = bmesh.new()
lathe(bm, [[(0.0, FACE_A + 0.0008), (0.006, FACE_A + 0.0008)]], seg=12)
rim = (GLASS_R + 0.008 + FACE_R - 0.006) / 2
bmesh.ops.translate(bm, verts=bm.verts, vec=(rim * math.cos(math.radians(-60)), rim * math.sin(math.radians(-60)), 0))
finish("lens_black.mic", bm, ball, **front)

# ------------------------------------------------- ambient occlusion -------
meshes = [o for o in scene.objects if o.type == "MESH"]
NO_AO = ("glass_clear", "glass_smoked", "lens_glass", "engraving", "led_die", "groove")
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
