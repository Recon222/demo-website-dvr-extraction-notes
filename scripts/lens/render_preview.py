#!/usr/bin/env python
"""Studio stills of the lens GLB, rendered headless in Cycles.

Run:  .venv-bpy/bin/python scripts/lens/render_preview.py [--views exploded,assembled,front]

The stills are rendered from the exported raw GLB (not from the build scene),
and the exploded view is laid out from parts.json, so they judge exactly what
the page receives: geometry, UVs, textures, vertex colours and the contract.
Only the see-through materials are swapped for real refractive glass.
"""
import argparse
import json
import os
from math import radians

import bpy  # isort: skip
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))

ap = argparse.ArgumentParser()
ap.add_argument("--glb", default=os.path.join(HERE, "build", "lens.raw.glb"))
ap.add_argument("--parts", default=os.path.join(HERE, "build", "parts.json"))
ap.add_argument("--out", default=os.path.join(REPO, "docs", "concepts", "playback", "preview"))
ap.add_argument("--views", default="exploded,assembled,front")
ap.add_argument("--samples", type=int, default=96)
ap.add_argument("--width", type=int, default=1600)
ap.add_argument("--height", type=int, default=900)
ap.add_argument("--custom", help="ad-hoc view: exploded(0|1);camX,camY,camZ;targetX,targetY,targetZ;focal;file.png "
                                 "(Blender metres: lens front faces +Y, up is +Z)")
args = ap.parse_args()

GLASS = {  # name: (transmission colour, ior, anti-reflection coating thickness in nm or 0)
    "glass_front": ((0.97, 0.98, 1.0), 1.52, 150.0),
    "glass_inner": ((0.96, 1.0, 0.97), 1.6, 190.0),
    "glass_filter_cyan": ((0.45, 0.92, 0.95), 1.5, 0.0),
    "glass_filter_clear": ((1.0, 1.0, 1.0), 1.5, 0.0),
    "glass_sensor": ((1.0, 1.0, 1.0), 1.5, 0.0),
    "glass_window": ((1.0, 1.0, 1.0), 1.5, 0.0),
    "led_ir": ((0.93, 0.95, 1.0), 1.55, 0.0),
}

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=args.glb)
scene = bpy.context.scene
parts = json.load(open(args.parts))
# The glTF importer turns glTF +Y-up into Blender +Z-up: the optical axis
# (glTF +Z) runs along Blender -Y, so the lens front faces +Y.
AXIS = Vector((0.0, -1.0, 0.0))
nodes = {p["name"]: bpy.data.objects[p["name"]] for p in parts["parts"]}

# ---- materials: keep what the GLB carries, add vertex colour and real glass --
for mat in bpy.data.materials:
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        continue
    base = mat.name.split(".")[0]
    if base in GLASS:
        colour, ior, coating = GLASS[base]
        for link in list(bsdf.inputs["Base Color"].links) + list(bsdf.inputs["Alpha"].links):
            nt.links.remove(link)
        bsdf.inputs["Base Color"].default_value = (*colour, 1.0)
        bsdf.inputs["Alpha"].default_value = 1.0
        bsdf.inputs["Transmission Weight"].default_value = 1.0
        bsdf.inputs["Roughness"].default_value = 0.0
        bsdf.inputs["IOR"].default_value = ior
        bsdf.inputs["Thin Film Thickness"].default_value = coating     # tinted coating reflections
        bsdf.inputs["Thin Film IOR"].default_value = 1.38
        # Let light through to the iris and the interior (no caustics needed).
        out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
        path, clear, mix = (nt.nodes.new(t) for t in ("ShaderNodeLightPath", "ShaderNodeBsdfTransparent",
                                                      "ShaderNodeMixShader"))
        clear.inputs["Color"].default_value = (*colour, 1.0)
        nt.links.new(path.outputs["Is Shadow Ray"], mix.inputs["Fac"])
        nt.links.new(bsdf.outputs["BSDF"], mix.inputs[1])
        nt.links.new(clear.outputs["BSDF"], mix.inputs[2])
        nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
        continue
    if any(n.type == "VERTEX_COLOR" or n.type == "ATTRIBUTE" for n in nt.nodes):
        continue                      # importer already multiplied COLOR_0 in
    attr = nt.nodes.new("ShaderNodeVertexColor")
    attr.layer_name = "Color"
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    socket = bsdf.inputs["Base Color"]
    if socket.links:
        nt.links.new(socket.links[0].from_socket, mix.inputs["A"])
    else:
        mix.inputs["A"].default_value = socket.default_value
    nt.links.new(attr.outputs["Color"], mix.inputs["B"])
    nt.links.new(mix.outputs["Result"], socket)

for ob in bpy.data.objects:
    if ob.type == "MESH" and ob.data.color_attributes:
        ob.data.color_attributes[0].name = "Color"

# ---- dark studio: floor, softboxes, dim gradient world ------------------------
def emission_plane(name, size, location, target, strength, colour=(1, 1, 1)):
    light = bpy.data.lights.new(name, "AREA")
    light.shape = "RECTANGLE"
    light.size, light.size_y = size
    light.energy = strength
    light.color = colour
    ob = bpy.data.objects.new(name, light)
    ob.location = location
    ob.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)
    return ob


floor_mesh = bpy.data.meshes.new("floor")
floor_mesh.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)])
floor = bpy.data.objects.new("floor", floor_mesh)
floor.location = (0, 0, -0.14)
fm = bpy.data.materials.new("floor")
fm.use_nodes = True
fb = next(n for n in fm.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
fb.inputs["Base Color"].default_value = (0.003, 0.003, 0.004, 1)
fb.inputs["Roughness"].default_value = 0.7
fb.inputs["Specular IOR Level"].default_value = 0.15
floor_mesh.materials.append(fm)
scene.collection.objects.link(floor)

world = bpy.data.worlds.new("studio")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.010, 0.011, 0.014, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0
scene.world = world

emission_plane("key", (1.3, 0.7), (0.25, 0.5, 1.0), (0, 0, 0), 60.0)
emission_plane("strip_left", (0.3, 1.6), (-1.0, 0.1, 0.4), (0, 0, 0), 34.0, (0.85, 0.92, 1.0))
emission_plane("strip_right", (0.3, 1.6), (1.05, -0.25, 0.45), (0, 0, 0), 24.0, (1.0, 0.95, 0.9))
emission_plane("front_fill", (0.7, 0.7), (-0.5, 1.2, 0.7), (0, 0, 0), 14.0)
emission_plane("rim", (0.9, 0.5), (-0.35, -1.2, 0.7), (0, 0, 0), 40.0)
# Small near-axis lamp: reaches the LEDs, the iris and the inner elements through the glass.
emission_plane("into_lens", (0.10, 0.10), (0.30, 1.6, 0.30), (0, 0, 0), 14.0)

cam_data = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam_data.clip_start, cam_data.clip_end = 0.005, 10.0

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = args.samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 24
scene.cycles.transmission_bounces = 24
scene.cycles.glossy_bounces = 8
scene.cycles.transparent_max_bounces = 24
scene.cycles.caustics_reflective = False
scene.cycles.caustics_refractive = False
scene.render.resolution_x, scene.render.resolution_y = args.width, args.height
scene.render.image_settings.file_format = "PNG"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"


def layout(exploded):
    """Place each part at its assembledZ, plus the cumulative explodeGap."""
    extra, lo, hi = 0.0, 1e9, -1e9
    for p in parts["parts"]:
        extra += p["explodeGap"] if exploded else 0.0
        z = p["assembledZ"] + extra
        nodes[p["name"]].location = AXIS * z
        lo, hi = min(lo, z - p["length"] / 2), max(hi, z + p["length"] / 2)
    for p in parts["parts"]:                 # re-centre the stack on the origin
        nodes[p["name"]].location -= AXIS * (lo + hi) / 2
    return hi - lo


def aim(location, target, lens_mm):
    cam.location = location
    cam.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    cam_data.lens = lens_mm


VIEWS = {
    # name: (exploded, camera location, target, focal length mm, file name)
    "exploded": (True, (1.05, 0.80, 0.42), (0.0, 0.0, -0.02), 70, "lens-blender-exploded.png"),
    "assembled": (False, (0.36, 0.50, 0.17), (0.0, 0.0, -0.03), 70, "lens-blender-assembled.png"),
    "front": (False, (0.0, 1.0, -0.03), (0.0, 0.0, -0.03), 110, "lens-blender-front.png"),
}
os.makedirs(args.out, exist_ok=True)
names = args.views.split(",")
if args.custom:
    ex, c, t, f, fn = args.custom.split(";")
    VIEWS["custom"] = (ex == "1", tuple(map(float, c.split(","))), tuple(map(float, t.split(","))), float(f), fn)
    names = ["custom"]
for name in names:
    exploded, loc, target, focal, fname = VIEWS[name]
    layout(exploded)
    floor.hide_render = abs(loc[2] - target[2]) < 0.02      # no horizon line in level views
    aim(loc, target, focal)
    scene.render.filepath = os.path.join(args.out, fname)
    bpy.ops.render.render(write_still=True)
    print("wrote", scene.render.filepath)
