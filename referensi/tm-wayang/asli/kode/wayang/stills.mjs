// Bundel sekali, lalu render beberapa still pemeriksaan SATU PER SATU
// (lebih dari 3 still sekaligus bisa menghasilkan frame putih di mesin lemah).
//   node src/styles/wayang/stills.mjs 120 300 450        -> Contoh, out/wayang/c120.png ...
//   node src/styles/wayang/stills.mjs Gaya:250            -> Gaya,   out/wayang/f250.png
//   node src/styles/wayang/stills.mjs sampul              -> Sampul, out/wayang/sampul.png
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const entry = join(root, "src/styles/wayang/entry.tsx");
const outDir = join(root, "out/wayang");
mkdirSync(outDir, { recursive: true });
const args = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: entry, rootDir: root });
const chromiumOptions = { gl: "angle" };

for (const a of args) {
  let id = "Contoh";
  let frame = 0;
  let name;
  if (a === "sampul") {
    id = "Sampul";
    name = "sampul.png";
  } else if (a.includes(":")) {
    const [c, n] = a.split(":");
    id = c;
    frame = Number(n);
    name = `${c === "Gaya" ? "f" : c.toLowerCase().slice(0, 1)}${String(frame).padStart(3, "0")}.png`;
  } else {
    frame = Number(a);
    name = `c${String(frame).padStart(3, "0")}.png`;
  }
  const comp = await selectComposition({ serveUrl, id, chromiumOptions });
  const output = join(outDir, name);
  await renderStill({ serveUrl, composition: comp, frame, output, chromiumOptions });
  console.log("ok", output);
}
