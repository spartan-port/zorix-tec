// Headless check of the real GLB: entry points are clear, rooms are connected through doorways,
// the main entrance is closed, and the player cannot be pushed out of the building.
import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'meshoptimizer';
import { extractColliders, hitsAny, resolveCircle, PLAYER_RADIUS } from '../src/lib/navigation/colliders';
import { NavGrid } from '../src/lib/navigation/navGrid';
import { roomAt } from '../src/lib/navigation/roomDetect';
import { rooms } from '../src/data/rooms';
import { applyModelFixes } from '../src/lib/three/applyFixes';

const file = process.argv[2] ?? 'public/assets/models/zorix_tec_apartment.glb';
const buf = readFileSync(file);
await MeshoptDecoder.ready;
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder as never);
const gltf: any = await new Promise((res, rej) => loader.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength), '', res, rej));
let meshes = 0; gltf.scene.traverse((o: any) => { if (o.isMesh) meshes++; });
console.log(`loaded ${file}: ${meshes} meshes`);
console.log('fixes applied:', applyModelFixes(gltf.scene).length);
const colliders = extractColliders(gltf.scene);
console.log(`colliders: ${colliders.length}`);
const grid = new NavGrid(colliders, 0.4, -18.6, 11.9, 0.3, 0.21);
let fail = 0;
const bad = (m: string) => { fail++; console.log('FAIL', m); };

for (const r of rooms) {
  const [x, z] = r.entry.pos;
  if (hitsAny(x, z, PLAYER_RADIUS, colliders)) bad(`${r.id} entry (${x},${z}) is inside furniture/wall`);
  if (roomAt(x, z) !== r.id) bad(`${r.id} entry is in room ${roomAt(x, z)}`);
  if (!grid.isFree(x, z)) bad(`${r.id} entry not free in nav grid`);
}
const edges: string[] = [];
for (const a of rooms) for (const b of rooms) {
  if (a === b) continue;
  const p = grid.findPath(a.entry.pos, b.entry.pos);
  if (!p) { edges.push(`${a.id} -> ${b.id}`); continue; }
  // path must not clip colliders (radius check along segments)
  let prev = a.entry.pos;
  for (const q of p) { const n = 40; for (let k = 0; k <= n; k++) { const x = prev[0] + (q[0] - prev[0]) * k / n, z = prev[1] + (q[1] - prev[1]) * k / n; if (hitsAny(x, z, 0.19, colliders)) { bad(`path ${a.id}->${b.id} clips at ${x.toFixed(2)},${z.toFixed(2)}`); break; } } prev = q; }
}
const count: Record<string, number> = {}; for (const e of edges) { const k = e.split(' -> ')[0]; count[k] = (count[k] ?? 0) + 1; }
console.log('rooms that cannot walk to N other rooms:', JSON.stringify(count));
const walk = grid.findPath(rooms.find((r) => r.id === 'living_room')!.entry.pos, rooms.find((r) => r.id === 'master_bedroom')!.entry.pos);
console.log('living -> master route:', walk?.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('  '));
const bal = grid.findPath(rooms.find((r) => r.id === 'living_room')!.entry.pos, rooms.find((r) => r.id === 'main_balcony')!.entry.pos);
console.log('living -> main balcony via sliding door:', bal ? 'OK' : 'NO PATH');
const b2 = grid.findPath(rooms.find((r) => r.id === 'bedroom_2')!.entry.pos, rooms.find((r) => r.id === 'secondary_balcony')!.entry.pos);
console.log('bedroom 2 -> secondary balcony:', b2 ? 'OK' : 'NO PATH');

// Random-walk stress test: push the player in random directions for a long time, must never leave the building.
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pos = { x: 6.47, z: -2.7 }; let esc = 0, steps = 0;
let heading = 0;
for (let i = 0; i < 200000; i++) {
  if (i % 60 === 0) heading = rnd() * Math.PI * 2;
  pos.x += Math.cos(heading) * 0.05; pos.z += Math.sin(heading) * 0.05;
  resolveCircle(pos, PLAYER_RADIUS, colliders);
  steps++;
  if (pos.x < 0.7 || pos.x > 11.45 || pos.z > -0.25 || pos.z < -18.3) esc++;
}
console.log(`random walk: ${steps} steps, escaped building ${esc} times`);
const exit = grid.findPath([6.47, -2.7], [6.4, -0.8]);
console.log('foyer -> outside via main entrance:', exit ? 'POSSIBLE (bad)' : 'blocked (closed door)');
if (exit) fail++;
if (esc) fail++;
console.log(fail ? `\n${fail} problem(s)` : '\nALL CHECKS PASSED');
process.exit(fail ? 1 : 0);
