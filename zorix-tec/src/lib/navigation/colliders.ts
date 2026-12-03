import * as THREE from 'three';

export interface Rect { minX: number; maxX: number; minZ: number; maxZ: number }

export const PLAYER_RADIUS = 0.2;
export const EYE_HEIGHT = 1.6;

/** Things you can walk through / that are not solid at body height. */
const IGNORE =
  /^(room_|CEIL_|SKIRT_|TILE_|SITE_|SLAB_|STRUCT_|ORBIT_|OPEN_.*_hd$|DOOR_living_slider)|(_leaf$|_leaf\d$|_rug$|_art_(canvas|frame)$|_handle$|_pull\d*$|_knob$|_glow$|_trim$)/;

/**
 * Builds 2D (plan-view) colliders from the real meshes. A mesh blocks if it occupies the
 * body height band, so lintels/ceiling lights (above head) and rugs/skirting (below knee)
 * do not block, while walls, window sills, furniture, rails and door jambs do.
 * Open door leaves are not solid. The main entrance is treated as a CLOSED door.
 */
export function extractColliders(root: THREE.Object3D): Rect[] {
  root.updateMatrixWorld(true);
  const out: Rect[] = [];
  const box = new THREE.Box3();
  const jambs: Record<string, THREE.Box3[]> = {};
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    box.setFromObject(m);
    const jam = /^DOOR_(main_entrance)_jamb_[ab]$/.exec(m.name);
    if (jam) (jambs[jam[1]] ??= []).push(box.clone());
    if (IGNORE.test(m.name)) return;
    if (box.max.y < 0.25 || box.min.y > 1.75) return;
    if (box.max.x - box.min.x < 0.03 && box.max.z - box.min.z < 0.03) return;
    out.push({ minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z });
  });
  // closed main entrance door: span between the jambs
  for (const list of Object.values(jambs)) {
    if (list.length < 2) continue;
    const u = list[0].clone().union(list[1]);
    out.push({ minX: u.min.x, maxX: u.max.x, minZ: u.min.z - 0.02, maxZ: u.max.z + 0.02 });
  }
  return out;
}

/** Pushes a circle out of all rects (iterative, gives wall sliding for free). */
export function resolveCircle(pos: { x: number; z: number }, r: number, rects: Rect[]) {
  for (let it = 0; it < 3; it++) {
    let moved = false;
    for (let i = 0; i < rects.length; i++) {
      const c = rects[i];
      if (pos.x < c.minX - r || pos.x > c.maxX + r || pos.z < c.minZ - r || pos.z > c.maxZ + r) continue;
      const cx = Math.max(c.minX, Math.min(pos.x, c.maxX));
      const cz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
      const dx = pos.x - cx, dz = pos.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      if (d2 > 1e-10) {
        const d = Math.sqrt(d2), k = (r - d) / d;
        pos.x += dx * k; pos.z += dz * k;
      } else {
        // centre is inside the rect: leave through the nearest face
        const l = pos.x - c.minX, rr = c.maxX - pos.x, t = pos.z - c.minZ, b = c.maxZ - pos.z;
        const m = Math.min(l, rr, t, b);
        if (m === l) pos.x = c.minX - r; else if (m === rr) pos.x = c.maxX + r;
        else if (m === t) pos.z = c.minZ - r; else pos.z = c.maxZ + r;
      }
      moved = true;
    }
    if (!moved) break;
  }
}

export function hitsAny(x: number, z: number, r: number, rects: Rect[]) {
  for (const c of rects) {
    const cx = Math.max(c.minX, Math.min(x, c.maxX));
    const cz = Math.max(c.minZ, Math.min(z, c.maxZ));
    if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return true;
  }
  return false;
}
