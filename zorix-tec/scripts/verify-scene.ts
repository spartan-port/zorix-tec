// Builds the render scene from the real optimised GLB in Node and reports draw calls.
import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { buildApartment } from '../src/lib/three/buildApartment';

const buf = readFileSync('public/assets/models/zorix_tec_apartment.glb');
await MeshoptDecoder.ready;
const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder as never);
const g: any = await new Promise((res, rej) => l.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', res, rej));
const apt = buildApartment(g.scene);
let meshes = 0, tris = 0, bad = 0;
apt.root.traverse((o: any) => { if (o.isMesh) { meshes++; const gm = o.geometry; tris += (gm.index ? gm.index.count : gm.attributes.position.count) / 3; if (!gm.attributes.position.count) bad++; } });
console.log({ drawCalls: meshes, triangles: Math.round(tris), roomFloors: apt.roomFloors.size, sliderPanels: apt.sliderPanels.length, roofChildren: apt.roof.children.length, colliders: apt.colliders.length, fixes: apt.appliedFixes.length, emptyMeshes: bad });
if (meshes > 120 || apt.roomFloors.size !== 15 || bad) { console.log('FAIL'); process.exit(1); }
console.log('scene build OK');
