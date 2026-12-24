# Lens asset pipeline

The hero model for the Varifocal concept: a CS-mount 2.8-12 mm 1:1.4 DC auto-iris CCTV
lens, generated entirely from code. No downloaded meshes, no textures in the file.

## Regenerate

```bash
# once: Blender as a Python module (about 1.1 GB, ignored by git)
python3 -m venv .venv-bpy && .venv-bpy/bin/pip install bpy

.venv-bpy/bin/python tools/lens/build_lens.py   # -> tools/lens/build/lens.raw.glb (ignored)
node tools/lens/optimize.mjs                    # -> public/showcase/lens/lens.glb
```

`build_lens.py --no-ao` skips the Cycles ambient-occlusion bake (about 10 s on CPU) for
quick shape iterations. `optimize.mjs` runs `@gltf-transform/cli` through `npx` (needs
network the first time), prints the `inspect` tables and the raw / gzip / brotli sizes.

Look at the result at `/lens-lab` (`pnpm dev`), for example
`/lens-lab?cam=-3.6,2.6,-6.2&target=0.2,-0.45,-0.2&fov=28` for the rear three-quarter
view or `/lens-lab?cam=0,0,-0.8&target=0,0,2&fov=55&iris=0.3&backdrop=1` from inside.

## What is in the GLB

- Units: 1.0 = focus-ring radius (about 20 mm). +Z out of the front element, +Y up,
  origin at the centre of the iris plane. The numbers the page needs are mirrored in
  `components/showcase/lens/lensSpec.ts`; change them together with the constants at the
  top of `build_lens.py`.
- Nodes: `Lens` > `Barrel` (> `IrisPod`, `Cable`), `ZoomRing` and `FocusRing` (bare
  transforms; each holds `*_Mesh` and its `*Screw`), `Iris` > `Blade_A`, `Blade_B` (bare
  transforms holding `*_Mesh`), and `Glass_Front`, `Glass_Inner1`, `Glass_Inner2`,
  `Glass_Rear`, each with one shell per refracting surface (`*_F`, `*_R`).
- Animated nodes are bare transforms on purpose: meshopt quantisation rewrites the
  transform of every node that holds a mesh, so the runtime only ever writes to nodes
  that hold none.
- Vertex colours are baked ambient occlusion (per vertex, 32 levels). UVs run round the
  axis (u) and along the surface (v) so the runtime's generated grain and brushing
  textures, and anisotropy, have a direction. Tangents are exported for the same reason.
- Materials in the file are named placeholders (`Anodised`, `RingMetal`, `Chrome`,
  `Nickel`, `Interior`, `NameRing`, `PaintWhite`, `PaintOrange`, `PodPlastic`, `Rubber`,
  `Blade`, `IrisND`, `Glass`). `lensMaterials.ts` replaces every one by name.
- Glass shells carry `vertex_z`, `curvature` and `facing` in their extras; the runtime
  rebuilds exact sphere normals from them, because 8-bit normals wobble a mirror.
- `Iris` carries `blade_travel`: how far each plate slides along Y from open to closed.

## Compression

Meshopt (`EXT_meshopt_compression` + `KHR_mesh_quantization`), decoded by the decoder
bundled in three-stdlib through drei's `useGLTF(url, false, true)`: no CDN fetch, no
Draco. `optimize.mjs` deliberately disables flatten, join, instance, palette, simplify
and attribute pruning, all of which would break the node contract or drop the UVs and AO
that only the runtime materials use.
