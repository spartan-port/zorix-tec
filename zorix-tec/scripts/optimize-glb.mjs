// Optimises source-assets/apartment.source.glb -> public/assets/models/zorix_tec_apartment.glb
// Node names are preserved on purpose: the app relies on them (room_*, CEIL_*, DOOR_*, ...).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, weld, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import { statSync } from 'node:fs';

const SRC = process.argv[2] ?? 'source-assets/apartment.source.glb';
const DST = process.argv[3] ?? 'public/assets/models/zorix_tec_apartment.glb';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder,
});
const doc = await io.read(SRC);
await doc.transform(
  dedup(),            // 842 identical unit-cube meshes collapse to a handful
  weld(),
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'high' }),
);
await io.write(DST, doc);
const kb = (p) => (statSync(p).size / 1024).toFixed(0) + ' KB';
console.log(`optimised ${SRC} (${kb(SRC)}) -> ${DST} (${kb(DST)})`);
