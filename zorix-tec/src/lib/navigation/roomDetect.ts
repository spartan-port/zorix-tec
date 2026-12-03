import { generatedPlan } from '../../data/rooms';
import type { RoomId } from '../../types';

const list = Object.entries(generatedPlan.rooms).map(([id, r]) => ({ id: id as RoomId, ...r, area: (r.maxX - r.minX) * (r.maxZ - r.minZ) }));

/** Room whose floor mesh contains (x,z); null inside wall thickness / doorway thresholds. */
export function roomAt(x: number, z: number, tol = 0.02): RoomId | null {
  let best: (typeof list)[number] | null = null;
  for (const r of list) {
    if (x >= r.minX - tol && x <= r.maxX + tol && z >= r.minZ - tol && z <= r.maxZ + tol) {
      if (!best || r.area < best.area) best = r;
    }
  }
  return best?.id ?? null;
}

export const roomCentre = (id: RoomId): [number, number] => [generatedPlan.rooms[id].cx, generatedPlan.rooms[id].cz];
