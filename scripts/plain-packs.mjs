/**
 * Makes the unbranded PET bottle and tin of the Studio and the private label pages from the ORZETA models:
 * the printed label and its picture are taken out, so the client's own label is the only one on the pack.
 *
 * The newer tins and the 5 L PET bottle have their own script: scripts/new-packs.mjs.
 *
 *   node scripts/plain-packs.mjs        (only when public/models/orzeta/ORZETA-PET.glb or -Tin.glb change)
 */
import { readFileSync, writeFileSync } from "node:fs";

const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;

function read(path) {
  const file = readFileSync(path);
  const length = file.readUInt32LE(12);
  return { gltf: JSON.parse(file.subarray(20, 20 + length).toString("utf8")), bin: file.subarray(28 + length) };
}

/** Writes the model with only the buffer views that are still used. */
function write(path, gltf, bin) {
  const meshes = gltf.nodes.filter((node) => node.mesh !== undefined).map((node) => {
    const mesh = gltf.meshes[node.mesh];
    return { node, mesh };
  });
  const views = [];
  const parts = [];
  let offset = 0;
  const viewMap = new Map();
  const view = (index) => {
    if (viewMap.has(index)) return viewMap.get(index);
    const old = gltf.bufferViews[index];
    const start = old.byteOffset ?? 0;
    const bytes = bin.subarray(start, start + old.byteLength);
    parts.push(bytes, Buffer.alloc((4 - (bytes.length % 4)) % 4));
    views.push({ ...old, buffer: 0, byteOffset: offset });
    offset += Math.ceil(bytes.length / 4) * 4;
    viewMap.set(index, views.length - 1);
    return views.length - 1;
  };
  const accessors = [];
  const accessorMap = new Map();
  const accessor = (index) => {
    if (!accessorMap.has(index)) {
      const old = gltf.accessors[index];
      accessors.push({ ...old, bufferView: view(old.bufferView) });
      accessorMap.set(index, accessors.length - 1);
    }
    return accessorMap.get(index);
  };
  gltf.meshes = meshes.map(({ node, mesh }, index) => {
    node.mesh = index;
    return { ...mesh, primitives: mesh.primitives.map((p) => ({
      ...p, ...(p.indices === undefined ? {} : { indices: accessor(p.indices) }),
      attributes: Object.fromEntries(Object.entries(p.attributes).filter(([name]) => name !== "TEXCOORD_0").map(([name, i]) => [name, accessor(i)])),
    })) };
  });
  gltf.accessors = accessors;
  gltf.bufferViews = views;
  gltf.buffers = [{ byteLength: offset }];
  for (const key of ["images", "textures", "samplers"]) delete gltf[key];
  const body = Buffer.concat(parts);
  const text = Buffer.from(JSON.stringify(gltf));
  const json = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(20);
  head.write("glTF", 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(28 + json.length + body.length, 8);
  head.writeUInt32LE(json.length, 12);
  head.writeUInt32LE(JSON_CHUNK, 16);
  const binHead = Buffer.alloc(8);
  binHead.writeUInt32LE(body.length, 0);
  binHead.writeUInt32LE(BIN_CHUNK, 4);
  writeFileSync(path, Buffer.concat([head, json, binHead, body]));
  console.log(`${path}: ${Math.round((28 + json.length + body.length) / 1024)} KB`);
}

const material = (gltf, name) => {
  const found = gltf.materials.find((m) => m.name === name);
  if (!found) throw new Error(`No material "${name}"`);
  return found;
};

// PET: the orange wrap label goes. "body" in a material's name marks the wall the label is stuck on.
const pet = read("public/models/orzeta/ORZETA-PET.glb");
const wrap = pet.gltf.nodes.findIndex((node) => node.name === "Orange wrap label");
if (wrap !== pet.gltf.nodes.length - 1) throw new Error("The PET label is not where it was expected.");
pet.gltf.nodes.pop();
pet.gltf.nodes[0] = { ...pet.gltf.nodes[0], name: "PET bottle 1 L", children: pet.gltf.nodes[0].children.filter((n) => n !== wrap) };
// Real refraction needs a picture behind the bottle, and the viewer has none: a thin see-through shell over
// solid golden oil reads as clear PET instead.
Object.assign(material(pet.gltf, "Clear PET plastic"), {
  name: "Clear PET body", alphaMode: "BLEND", extensions: undefined,
  pbrMetallicRoughness: { baseColorFactor: [.62, .66, .55, .2], metallicFactor: 0, roughnessFactor: .08 },
});
Object.assign(material(pet.gltf, "Golden olive oil"), {
  extensions: undefined, pbrMetallicRoughness: { baseColorFactor: [.46, .25, .01, 1], metallicFactor: 0, roughnessFactor: .3 },
});
delete pet.gltf.extensionsUsed;
pet.gltf.materials = pet.gltf.materials.filter((m) => m.name !== "Orange printed label");
write("public/studio/models/pet-1l.glb", pet.gltf, pet.bin);

// Tin: its print becomes plain tinplate.
const tin = read("public/models/orzeta/ORZETA-Tin.glb");
tin.gltf.nodes[0].name = "Tin 5 L";
const print = material(tin.gltf, "Photo-printed deep green tinplate");
print.name = "Plain tin body";
print.pbrMetallicRoughness = { baseColorFactor: [.55, .54, .47, 1], metallicFactor: .8, roughnessFactor: .32 };
write("public/studio/models/tin-5l.glb", tin.gltf, tin.bin);
