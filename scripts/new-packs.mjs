/**
 * Makes the web models of the ORZETA tins and of the 5 L PET bottle, from public/models/orzeta/ORZETA_tin_*.glb:
 *   public/models/orzeta/pack-*.glb   the ORZETA pack for the brand page, with lighter pictures
 *   public/studio/models/*.glb        the same shape without its label, for the client's own label in the Studio
 * Points are stored as whole numbers (KHR_mesh_quantization), precise to about 0.01 mm.
 *
 *   node scripts/new-packs.mjs        (only when the source models change)
 */
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

/** "ORZETA_tin_5L_grove.glb" is the PET bottle, despite its name. */
const PACKS = [
  { from: "ORZETA_tin_250ml_grove", to: "tin-250ml" },
  { from: "ORZETA_tin_500ml_grove", to: "tin-500ml" },
  { from: "ORZETA_tin_750ml_organic", to: "tin-750ml" },
  { from: "ORZETA_tin_1L_sun", to: "tin-1l" },
  { from: "ORZETA_tin_2L_grove", to: "tin-2l" },
  { from: "ORZETA_tin_5L_grove", to: "pet-5l" },
];
const FLOAT = 5126, USHORT = 5123, SHORT = 5122, BYTE = 5120, UINT = 5125;
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3 };

function read(path) {
  const file = readFileSync(path);
  const length = file.readUInt32LE(12);
  return { gltf: JSON.parse(file.subarray(20, 20 + length).toString("utf8")), bin: file.subarray(28 + length) };
}

/** The numbers of an accessor, tightly packed. */
function numbers({ gltf, bin }, index) {
  const a = gltf.accessors[index];
  const v = gltf.bufferViews[a.bufferView];
  if (v.byteStride) throw new Error("Interleaved points are not expected.");
  const start = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  const size = a.count * WIDTH[a.type];
  const read = { [FLOAT]: [4, "readFloatLE"], [USHORT]: [2, "readUInt16LE"], [UINT]: [4, "readUInt32LE"] }[a.componentType];
  return Array.from({ length: size }, (_, i) => bin[read[1]](start + i * read[0]));
}

async function build(source, plain, path) {
  const { gltf } = source;
  const accessors = [], views = [], parts = [], images = [], materials = [], materialMap = new Map();
  let offset = 0;
  const view = (bytes, extra = {}) => {
    const pad = (4 - (bytes.length % 4)) % 4;
    parts.push(bytes, Buffer.alloc(pad));
    views.push({ buffer: 0, byteOffset: offset, byteLength: bytes.length, ...extra });
    offset += bytes.length + pad;
    return views.length - 1;
  };
  const picture = async (texture, size, quality) => {
    const image = gltf.images[gltf.textures[texture.index].source];
    let found = images.findIndex((i) => i.name === image.name);
    if (found < 0) {
      const v = gltf.bufferViews[image.bufferView];
      const bytes = source.bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);
      const light = await sharp(bytes).resize(size, size, { fit: "inside", withoutEnlargement: true }).webp({ quality }).toBuffer();
      images.push({ name: image.name, mimeType: "image/webp", bufferView: view(light) });
      found = images.length - 1;
    }
    return { index: found };
  };
  const material = async (index, wall) => {
    const key = `${index}${wall}`;
    if (materialMap.has(key)) return materialMap.get(key);
    const m = structuredClone(gltf.materials[index]);
    const pbr = m.pbrMetallicRoughness;
    if (/oil/i.test(m.name)) {
      // Refraction needs a picture behind the bottle, which the Studio does not have, and it is slow on phones:
      // solid golden-green oil behind the clear wall reads the same.
      m.extensions = undefined;
      Object.assign(pbr, { baseColorFactor: [.15, .1, .001, 1], roughnessFactor: .22 });
    }
    if (/^PET/.test(m.name)) Object.assign(pbr, { baseColorFactor: [.1, .16, .04, .16] });
    if (plain) {
      if (pbr.metallicRoughnessTexture) Object.assign(pbr, { metallicRoughnessTexture: undefined, metallicFactor: .9, roughnessFactor: .34 });
      // "body" in a material's name marks the wall the label is stuck on.
      if (wall) m.name = `${m.name} body`;
    } else {
      if (pbr.baseColorTexture) pbr.baseColorTexture = await picture(pbr.baseColorTexture, 2048, 88);
      if (pbr.metallicRoughnessTexture) pbr.metallicRoughnessTexture = await picture(pbr.metallicRoughnessTexture, 512, 80);
    }
    materials.push(m);
    materialMap.set(key, materials.length - 1);
    return materials.length - 1;
  };

  // The PET bottle has no wall or oil behind its printed label. Without the label, a plain sleeve closes the gap.
  const sleeve = plain && gltf.nodes.find((n) => /^ORZETA_Label_5L/.test(n.name));
  const closed = (node, points, normals, list) => {
    const inset = /^Bottle_PET/.test(node.name) ? 1 : /^Bottle_Oil/.test(node.name) ? .985 : 0;
    if (!sleeve || !inset) return;
    const label = gltf.meshes[sleeve.mesh].primitives[0];
    const first = points.length / 3;
    numbers(source, label.attributes.POSITION).forEach((v, i) => points.push(i % 3 === 1 ? v : v * inset));
    normals.push(...numbers(source, label.attributes.NORMAL));
    list.push(...numbers(source, label.indices).map((i) => i + first));
  };

  const nodes = [], meshes = [];
  for (const node of gltf.nodes) {
    if (node.mesh === undefined || (plain && /label/i.test(node.name))) continue;
    if (node.translation || node.rotation || node.scale || node.matrix) throw new Error(`${node.name} is not at its place.`);
    const shapes = gltf.meshes[node.mesh].primitives;
    const points = shapes.map((p) => numbers(source, p.attributes.POSITION));
    const normals = shapes.map((p) => numbers(source, p.attributes.NORMAL));
    const lists = shapes.map((p) => numbers(source, p.indices));
    shapes.forEach((_, n) => closed(node, points[n], normals[n], lists[n]));
    const scale = points.flat().reduce((most, v) => Math.max(most, Math.abs(v)), 0);
    const primitives = [];
    for (const [n, p] of shapes.entries()) {
      const count = points[n].length / 3;
      const position = Buffer.alloc(count * 8);
      const min = [32767, 32767, 32767], max = [-32767, -32767, -32767];
      points[n].forEach((v, i) => {
        const whole = Math.round(v / scale * 32767);
        position.writeInt16LE(whole, Math.floor(i / 3) * 8 + (i % 3) * 2);
        min[i % 3] = Math.min(min[i % 3], whole);
        max[i % 3] = Math.max(max[i % 3], whole);
      });
      const normal = Buffer.alloc(count * 4);
      normals[n].forEach((v, i) => normal.writeInt8(Math.round(Math.max(-1, Math.min(1, v)) * 127), Math.floor(i / 3) * 4 + (i % 3)));
      const list = lists[n];
      const wide = count > 65535;
      const index = Buffer.alloc(list.length * (wide ? 4 : 2));
      list.forEach((v, i) => (wide ? index.writeUInt32LE(v, i * 4) : index.writeUInt16LE(v, i * 2)));
      const add = (accessor) => accessors.push(accessor) - 1;
      const m = gltf.materials[p.material];
      const pictured = m.pbrMetallicRoughness.baseColorTexture || m.pbrMetallicRoughness.metallicRoughnessTexture;
      const attributes = {
        POSITION: add({ bufferView: view(position, { byteStride: 8, target: 34962 }), componentType: SHORT, normalized: true, count, type: "VEC3", min, max }),
        NORMAL: add({ bufferView: view(normal, { byteStride: 4, target: 34962 }), componentType: BYTE, normalized: true, count, type: "VEC3" }),
      };
      if (!plain && pictured) {
        const uv = Buffer.from(new Float32Array(numbers(source, p.attributes.TEXCOORD_0)).buffer);
        attributes.TEXCOORD_0 = add({ bufferView: view(uv, { target: 34962 }), componentType: FLOAT, count, type: "VEC2" });
      }
      primitives.push({
        attributes,
        indices: add({ bufferView: view(index, { target: 34963 }), componentType: wide ? UINT : USHORT, count: list.length, type: "SCALAR" }),
        material: await material(p.material, /^(Tin_Body|Bottle_PET)/.test(node.name)),
      });
    }
    meshes.push({ name: node.name, primitives });
    nodes.push({ name: node.name.replace(/_(Sun|Grove|Organic)$/, ""), mesh: meshes.length - 1, scale: [scale, scale, scale] });
  }
  nodes.push({ name: path.split("/").at(-1).replace(".glb", ""), children: nodes.map((_, i) => i) });
  const extensions = ["KHR_mesh_quantization"];
  const used = [...extensions, ...(images.length ? ["EXT_texture_webp"] : [])];
  const out = {
    asset: { version: "2.0", generator: "olived scripts/new-packs.mjs" },
    extensionsUsed: used, extensionsRequired: used.slice(0, images.length ? 2 : 1),
    scene: 0, scenes: [{ nodes: [nodes.length - 1] }], nodes, meshes, materials, accessors, bufferViews: views, buffers: [{ byteLength: offset }],
    ...(images.length ? { images, samplers: [{ magFilter: 9729, minFilter: 9987 }], textures: images.map((_, i) => ({ sampler: 0, extensions: { EXT_texture_webp: { source: i } } })) } : {}),
  };
  const text = Buffer.from(JSON.stringify(out));
  const json = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
  const body = Buffer.concat(parts);
  const head = Buffer.alloc(20), binHead = Buffer.alloc(8);
  head.write("glTF", 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(28 + json.length + body.length, 8);
  head.writeUInt32LE(json.length, 12);
  head.writeUInt32LE(0x4e4f534a, 16);
  binHead.writeUInt32LE(body.length, 0);
  binHead.writeUInt32LE(0x004e4942, 4);
  writeFileSync(path, Buffer.concat([head, json, binHead, body]));
  console.log(`${path}: ${Math.round((28 + json.length + body.length) / 1024)} KB`);
}

for (const { from, to } of PACKS) {
  const source = read(`public/models/orzeta/${from}.glb`);
  await build(source, false, `public/models/orzeta/pack-${to}.glb`);
  await build(source, true, `public/studio/models/${to}.glb`);
}
