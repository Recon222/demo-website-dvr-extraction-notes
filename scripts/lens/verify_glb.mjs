// Loads the optimised GLB with three.js GLTFLoader (+ meshopt decoder) in Node
// and checks the contract: part nodes, their translations, material names.
// Run from the repo root:  node scripts/lens/verify_glb.mjs
import { readFileSync } from "node:fs";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

// Node has no image decoder; a 1x1 stand-in is enough to let textures resolve.
globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });

const contract = JSON.parse(readFileSync("public/showcase/lens/parts.json", "utf8"));
const glb = readFileSync("public/showcase/lens/lens.glb");
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const gltf = await loader.parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength), "");

let failed = false;
const fail = (msg) => { failed = true; console.error("FAIL", msg); };
const materials = new Set();
let drawCalls = 0, triangles = 0, withColor = 0, meshes = 0;
gltf.scene.traverse((o) => {
  if (!o.isMesh) return;
  meshes++; drawCalls++;
  materials.add(o.material.name);
  triangles += o.geometry.index.count / 3;
  if (o.geometry.attributes.color) withColor++;
});
for (const part of contract.parts) {
  const node = gltf.scene.getObjectByName(part.name);
  if (!node) { fail(`missing node ${part.name}`); continue; }
  if (node.parent !== gltf.scene) fail(`${part.name} is not a root node`);
  if (Math.abs(node.position.z - part.assembledZ) > 1e-5 || Math.abs(node.position.x) + Math.abs(node.position.y) > 1e-6)
    fail(`${part.name} translation ${node.position.toArray()} != assembledZ ${part.assembledZ}`);
  if (node.scale.distanceTo({ x: 1, y: 1, z: 1 }) > 1e-6 || Math.abs(node.quaternion.w) < 1 - 1e-6)
    fail(`${part.name} carries scale or rotation`);
  for (const child of part.children) if (!node.getObjectByName(child)) fail(`missing child ${child} under ${part.name}`);
}
for (const name of contract.materials) if (!materials.has(name)) fail(`material ${name} not in GLB`);
for (const name of materials) if (!contract.materials.includes(name)) fail(`unexpected material ${name}`);
console.log(`root nodes: ${gltf.scene.children.map((c) => c.name).join(", ")}`);
console.log(`materials (${materials.size}): ${[...materials].sort().join(", ")}`);
console.log(`three.js meshes / draw calls: ${drawCalls}, triangles: ${triangles}, meshes with vertex colour: ${withColor}/${meshes}`);
console.log(`textures: ${gltf.parser.json.textures.length}, images: ${gltf.parser.json.images.map((i) => i.name + " " + i.mimeType).join(", ")}`);
console.log(`extensionsRequired: ${gltf.parser.json.extensionsRequired.join(", ")}`);
process.exit(failed ? 1 : 0);
