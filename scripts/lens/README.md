# Lens model

A 2.8-12 mm varifocal CS-mount CCTV lens with DC auto-iris and the box-camera
module behind it, taken apart on one optical axis. The whole model is generated
by `build_lens.py` (Blender as a Python module, no `.blend` file) and shipped as
`public/showcase/lens/lens.glb` with its contract `public/showcase/lens/parts.json`.

## Regenerate

```bash
# 1. Geometry, UVs, textures, per-part AO, raw GLB, parts.json   (~10 s)
.venv-bpy/bin/python scripts/lens/build_lens.py

# 2. Raw GLB -> public/showcase/lens/lens.glb (WebP textures, meshopt) + validate
scripts/lens/optimize.sh

# 3. Contract check: loads the optimised GLB with three.js GLTFLoader in Node
node scripts/lens/verify_glb.mjs

# 4. Cycles stills in docs/concepts/playback/preview/   (~5 min on 4 CPU cores)
.venv-bpy/bin/python scripts/lens/render_preview.py
```

`build_lens.py` writes `scripts/lens/build/lens.raw.glb` and
`scripts/lens/build/tex/*.png` (ignored by git) and overwrites `parts.json`.
All dimensions, segment counts and texture sizes are parameters at the top of
the script. `render_preview.py` renders the **raw** GLB (Blender cannot import
meshopt) and lays out the exploded view from `parts.json`; `--custom
"1;camX,camY,camZ;tx,ty,tz;focal;name.png"` renders an ad-hoc view, `--glb`
points it at another file (for example the optimised GLB after
`gltf-transform dequantize`).

## Contract

- Unit: metres, real scale. Optical axis = glTF `+Z`, sensor at `+Z`, `+Y` up
  (engravings centred on `+Y`, iris motor box on `+X`, lock knobs at 45° / 135°).
- Nine root nodes, front to image plane: `front_ring`, `front_group`,
  `zoom_barrel`, `iris_unit`, `focus_barrel`, `rear_group`, `cs_ring`, `ir_cut`,
  `sensor_board`. Each is an empty node with translation only, on the axis at
  the centre of the part's axial extent, at its **assembled** position.
- Meshes are children of the part node: `<part>_body` (everything opaque) and
  one child per glass element. Move the part node, never the children: mesh
  quantisation stores its decode transform on the mesh-holding child nodes.
- Materials (15, replaced by name on the page): `glass_front`, `glass_inner`,
  `glass_filter_cyan`, `glass_filter_clear`, `glass_sensor`, `metal_black`,
  `metal_bare`, `metal_brushed`, `plastic_black`, `plastic_grey`, `pcb`,
  `pcb_parts`, `sensor_die`, `interior_black`, `cable`.
- `COLOR_0` on every mesh: ambient occlusion baked per part in Cycles
  (self-occlusion only, so exploded parts carry no neighbour shadows), and on
  `pcb_parts` also the component colour. Replacement materials need
  `vertexColors: true`. Glass meshes carry white.
- One UV set (`TEXCOORD_0`). Only `metal_black` and `pcb` are textured, each with
  base colour, normal (OpenGL convention, no tangents exported) and
  metallic-roughness maps. No texture transform is used; UVs stay in 0..1.
- Loader: `GLTFLoader` needs `setMeshoptDecoder(MeshoptDecoder)`; WebP textures
  and quantised attributes need nothing.

## What is geometry and what is texture

- Geometry: every bevel (lathe corners are rounded in the profile), the straight
  knurl on both rings (4 columns per rib, 100 and 116 ribs), the helical threads
  (retaining ring, lens mount, C/CS ring), iris blades, lock knobs, lead and plug.
- Texture (`metal_black` atlas, 2048x512): the paint-filled engraving on the
  front bezel (two half-ring strips, about 41 px/mm), `W ◂ ▸ T`, `N ◂ ▸ ∞`, and
  the graduation tiles on the two ring shoulders. Everything un-engraved maps to
  one flat swatch.
- Texture (`pcb` atlas, 2048x1024 colour, 1024x512 normal and MR): traces, pads,
  silkscreen and painted contact shadows, generated from the same component
  list that places the board geometry.

## Numbers (current build)

| | |
|---|---|
| Triangles | 97,064 (budget 150k) |
| Meshes / primitives (draw calls) | 18 / 42 |
| Materials / textures | 15 / 6 |
| `lens.glb` | 1,089,992 bytes (620 KB gzipped), raw GLB 5.0 MB |
| `metal_black` base / normal / MR | 22.0 / 24.0 / 19.5 KB (WebP, 2048x512) |
| `pcb` base / normal / MR | 176.6 / 56.7 / 67.8 KB (WebP, 2048x1024 and 1024x512) |
| Assembled length | 80.6 mm (lens front to board connectors); lens 55 mm front to flange |
| Largest barrel | 44 mm (focus ring), zoom ring 38 mm |

`optimize.sh` runs `dedup`, `weld`, `prune`, `webp --quality 85`, then `meshopt`
last with 14-bit positions and UVs and 10-bit normals (8-bit normals band in the
highlights of the turned surfaces). Flatten, join, instance and simplify are
not run, so node names and triangle counts survive.
