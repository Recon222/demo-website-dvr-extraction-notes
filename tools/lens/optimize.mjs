// Compresses tools/lens/build/<name>.raw.glb into public/showcase/lens/<name>.glb.
//
//   node tools/lens/optimize.mjs [lens|dome]
//
// Meshopt geometry compression (decoded at runtime by the decoder bundled with
// three-stdlib, no network fetch) with quantised attributes. The scene graph is left
// alone: LensModel drives nodes by name, so nothing is flattened, joined or instanced,
// and unused-looking attributes (UVs with no texture in the file, AO vertex colours)
// are kept because the runtime materials use them.
import { execFileSync } from "node:child_process";
import { readFileSync, mkdirSync } from "node:fs";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
// `node tools/lens/optimize.mjs` does the lens, `node tools/lens/optimize.mjs dome` the dome.
const name = process.argv[2] ?? "lens";
const input = resolve(here, `build/${name}.raw.glb`);
const output = resolve(here, `../../public/showcase/lens/${name}.glb`);
const cli = ["--yes", "@gltf-transform/cli@4.5.1"];

mkdirSync(dirname(output), { recursive: true });

execFileSync(
  "npx",
  [
    ...cli,
    "optimize",
    input,
    output,
    "--compress", "meshopt",
    "--meshopt-level", "high",
    "--flatten", "false",
    "--join", "false",
    "--instance", "false",
    "--palette", "false",
    "--simplify", "false",
    "--prune-attributes", "false",
    "--weld", "true",
  ],
  { stdio: "inherit" },
);

execFileSync("npx", [...cli, "inspect", output], { stdio: "inherit" });

const bytes = readFileSync(output);
console.log(
  `${name}.glb ${bytes.length} bytes, gzip ${gzipSync(bytes, { level: 9 }).length}, brotli ${brotliCompressSync(bytes).length}`,
);
