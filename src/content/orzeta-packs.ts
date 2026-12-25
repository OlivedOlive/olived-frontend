/**
 * The ORZETA tins and PET bottles that have a 3D model, smallest first. `key` names the model, its picture and its
 * address on the page (#pack-<key>); each model carries the label of one signature. The 3 L tin and PET bottle are
 * sold too, but have no model yet.
 */
export const orzetaPacks = [
  { key: "tin-250ml", page: "tins", material: "tin", ml: 250, signature: "grove", text: "tin250", model: "pack-tin-250ml" },
  { key: "tin-500ml", page: "tins", material: "tin", ml: 500, signature: "grove", text: "tin500", model: "pack-tin-500ml" },
  { key: "tin-750ml", page: "tins", material: "tin", ml: 750, signature: "organic", text: "tin750", model: "pack-tin-750ml" },
  { key: "tin-1l", page: "tins", material: "tin", ml: 1000, signature: "sun", text: "tin1000", model: "pack-tin-1l" },
  { key: "tin-2l", page: "tins", material: "tin", ml: 2000, signature: "grove", text: "tin2000", model: "pack-tin-2l" },
  { key: "tin-5l", page: "tins", material: "tin", ml: 5000, signature: "grove", text: "tin5000", model: "ORZETA-Tin" },
  { key: "pet-1l", page: "pet", material: "pet", ml: 1000, signature: "sun", text: "pet1000", model: "ORZETA-PET" },
  { key: "pet-5l", page: "pet", material: "pet", ml: 5000, signature: "grove", text: "pet5000", model: "pack-pet-5l" },
] as const;
export type OrzetaPack = (typeof orzetaPacks)[number];
export type OrzetaPackPage = OrzetaPack["page"];
