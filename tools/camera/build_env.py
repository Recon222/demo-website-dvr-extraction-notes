"""Render the studio environment the camera is lit by.

    .venv-bpy/bin/python tools/camera/build_env.py

Writes public/showcase/camera/studio.hdr, a small equirectangular HDR. Every
light is an emissive card seen directly by the panoramic camera, so the render
is noise free at a handful of samples.

The set, in Blender axes (the visitor stands at -Y, up is +Z):
a four-pane key softbox high on the visitor's left (kept modest: at full
strength its mirror image whites out the front glass as the ball turns through it), a broad low fill on the
right, two tall rim strips behind the camera, and a dim floor bounce. Above is
left dark: the camera hangs from a ceiling.
"""

import math
import os

import bpy
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, *os.environ.get("CAMERA_OUT", "public/showcase/camera").split("/"), "studio.hdr")
os.makedirs(os.path.dirname(OUT), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def card(name, at, size, strength, color=(1, 1, 1)):
    """An emissive rectangle at `at` that faces the origin."""
    bpy.ops.mesh.primitive_plane_add(size=1, location=at)
    obj = bpy.context.object
    obj.name = name
    obj.scale = (size[0], size[1], 1)
    obj.rotation_euler = (Vector((0, 0, 0)) - Vector(at)).to_track_quat("Z", "Y").to_euler()
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    nodes.clear()
    emit = nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = (*color, 1)
    emit.inputs["Strength"].default_value = strength
    out = nodes.new("ShaderNodeOutputMaterial")
    mat.node_tree.links.new(emit.outputs[0], out.inputs[0])
    obj.data.materials.append(mat)
    return obj


# Key: four panes with a dark cross between them, so glass shows a window.
key_at = Vector((-2.6, -3.2, 2.1))
right = Vector((1, -0.8, 0)).normalized()
up = Vector((0, 0, 1))
for dx in (-0.62, 0.62):
    for dz in (-0.52, 0.52):
        card("key", key_at + right * dx + up * dz, (1.14, 0.94), 11, (1.0, 0.97, 0.93))
card("fill", (3.6, -2.2, 0.2), (3.2, 2.4), 2.4, (0.86, 0.92, 1.0))
card("rim.l", (-3.4, 2.6, -0.2), (0.5, 4.6), 34, (0.92, 0.96, 1.0))
card("rim.r", (3.0, 3.0, 0.4), (0.4, 4.2), 22, (1.0, 0.95, 0.9))
card("floor", (0.4, -0.6, -3.4), (7.0, 7.0), 1.1, (1.0, 0.93, 0.86))
# A broad, dim card behind the visitor so surfaces that face them never go black.
card("front", (0.8, -4.6, -1.0), (5.5, 3.0), 1.5, (0.95, 0.97, 1.0))
card("kick", (0.2, -3.6, -1.6), (2.4, 0.5), 7, (1.0, 0.98, 0.96))

world = bpy.data.worlds.new("w")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.012, 0.012, 0.014, 1)
scene.world = world

cam_data = bpy.data.cameras.new("pano")
cam_data.type = "PANO"
cam_data.panorama_type = "EQUIRECTANGULAR"
cam = bpy.data.objects.new("pano", cam_data)
cam.rotation_euler = (math.radians(90), 0, 0)
scene.collection.objects.link(cam)
scene.camera = cam

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 8
scene.cycles.use_denoising = False
scene.render.resolution_x = int(os.environ.get("ENV_WIDTH", 1024))
scene.render.resolution_y = scene.render.resolution_x // 2
scene.render.image_settings.file_format = "HDR"
scene.view_settings.view_transform = "Raw"
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("wrote", OUT)
