// Reads the ORIGINAL Blender export and writes src/data/plan.generated.json
// (room bounds, walls, furniture footprints, windows, doors) so the 2D plan is generated
// from the same geometry as the 3D walkthrough. Units: metres. X east, Z south(+)/north(-).
import { readFileSync, writeFileSync } from 'node:fs';
const SRC = process.argv[2] ?? 'source-assets/apartment.source.glb';
const buf = readFileSync(SRC);
const jl = buf.readUInt32LE(12);
const g = JSON.parse(buf.slice(20, 20 + jl).toString());
const r = (n) => Math.round(n * 1000) / 1000;
const fx = JSON.parse(readFileSync('src/data/modelFixes.json', 'utf8'));
const rules = fx.enabled ? fx.fixes.map((f) => ({ ...f, re: new RegExp(f.pattern) })) : [];
for (const n of g.nodes) { const t = (n.translation ??= [0, 0, 0]); for (const f of rules) if (f.re.test(n.name ?? '')) { t[0] += f.dx; t[2] += f.dz; } }

function quatMul() {}
function boxOf(node) {
  if (node.mesh == null) return null;
  const a = g.accessors[g.meshes[node.mesh].primitives[0].attributes.POSITION];
  const s = node.scale ?? [1, 1, 1], t = node.translation ?? [0, 0, 0], q = node.rotation ?? [0, 0, 0, 1];
  // rotation is only ever about Y in this file
  const yaw = 2 * Math.atan2(q[1], q[3]);
  const c = Math.cos(yaw), sn = Math.sin(yaw);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const x of [a.min[0], a.max[0]]) for (const y of [a.min[1], a.max[1]]) for (const z of [a.min[2], a.max[2]]) {
    const px = x * s[0], py = y * s[1], pz = z * s[2];
    const wx = c * px + sn * pz + t[0], wz = -sn * px + c * pz + t[2], wy = py + t[1];
    min[0] = Math.min(min[0], wx); max[0] = Math.max(max[0], wx);
    min[1] = Math.min(min[1], wy); max[1] = Math.max(max[1], wy);
    min[2] = Math.min(min[2], wz); max[2] = Math.max(max[2], wz);
  }
  return { min, max };
}
const out = { rooms: {}, walls: [], windows: [], doors: [], furniture: [], bounds: null };
const mat = (n) => g.materials[g.meshes[n.mesh].primitives[0].material]?.name;
let bmin = [Infinity, Infinity], bmax = [-Infinity, -Infinity];
for (const n of g.nodes) {
  const b = boxOf(n); if (!b) continue;
  const name = n.name;
  const rect = { x: r(b.min[0]), y: r(-b.max[2]), w: r(b.max[0] - b.min[0]), h: r(b.max[2] - b.min[2]) }; // svg-space: y = -z
  if (name.startsWith('room_')) {
    const id = name.slice(5);
    out.rooms[id] = { ...rect, minX: r(b.min[0]), maxX: r(b.max[0]), minZ: r(b.min[2]), maxZ: r(b.max[2]), cx: r((b.min[0]+b.max[0])/2), cz: r((b.min[2]+b.max[2])/2), floorMat: mat(n) };
  } else if ((name.startsWith('EXT_wall') || name.startsWith('INT_wall')) && !/lintel|sill/.test(name)) {
    out.walls.push(rect); bmin = [Math.min(bmin[0], b.min[0]), Math.min(bmin[1], -b.max[2])]; bmax = [Math.max(bmax[0], b.max[0]), Math.max(bmax[1], -b.min[2])];
  } else if (/^WIN_.*_glass$/.test(name) || /^DOOR_living_slider_glass/.test(name)) {
    out.windows.push(rect);
  } else if (/^DOOR_.*_leaf$/.test(name)) {
    out.doors.push({ name: name.replace(/^DOOR_|_leaf$/g, ''), ...rect, yMin: r(b.min[1]) });
  } else if (/^RAIL_.*_glass$/.test(name)) {
    out.windows.push(rect);
  } else if (/^(LIV|DIN|KIT|MBR|B2|B3|CB|MB|UTL|FOY|COR|DRS|WK|BALM|BALS)_/.test(name)
      && !/(spot|glow|trim|art_|pull|knob|handle|tap|_led|mirror|rug|leaf\d|stem|soil|vase|mug|jug|towel_towel|burner|hob|drain|sink_hole|gap|drawer|door\d|chimney|hood|cush|pillow|throw|duvet|mattress|base|_legs?\d|leg\d|panel|back|arm_|frame|shelf|top$|_top|cord|pendant|lamp|shade|stool)/.test(name) || /(_bed_base|_sofa_base|DIN_table_top|LIV_coffee_top|KIT_counter_.*_counter|_wardrobe_body|_tv_cabinet|_tv_unit|_dresser$|_desk_top|_island$|_console$|BALM_table$|BALS_table$|_shoe_cab|_pantry|_fridge_body|_washer$|_dryer$|_sink_cab|_vanity_cab|_wc_base|_shower_tray$|_ns\d?_body|_sideboard$|_side_table|_bench$)/.test(name)) {
    if (rect.w > 0.2 && rect.h > 0.2 && !/(shower_head|_tray_in|basin_in|washer_drum|_counter$|_plinth|_upper_|_pad$|sink_bowl|_seat$|CB_wc_seat|MB_wc_seat)/.test(name) || /DIN_table_chair.*_seat/.test(name)) out.furniture.push({ name, ...rect });
  }
}
out.bounds = { minX: r(bmin[0]), minY: r(bmin[1]), maxX: r(bmax[0]), maxY: r(bmax[1]) };
writeFileSync('src/data/plan.generated.json', JSON.stringify(out));
console.log('rooms', Object.keys(out.rooms).length, 'walls', out.walls.length, 'windows', out.windows.length, 'doors', out.doors.length, 'furniture', out.furniture.length, out.bounds);
