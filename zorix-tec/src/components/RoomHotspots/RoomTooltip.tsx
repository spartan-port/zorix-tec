import { generatedPlan, modelDims, roomById } from '../../data/rooms';
import type { RoomId } from '../../types';

export function RoomTooltip({ id, x, y }: { id: RoomId; x: number; y: number }) {
  const r = roomById(id)!; const d = modelDims(id);
  const known = !!generatedPlan.rooms[id];
  return (
    <div className="glass pointer-events-none absolute z-30 w-56 rounded-xl px-4 py-3 text-sm shadow-2xl" style={{ left: x + 16, top: y + 16 }}>
      <p className="font-display text-xl leading-tight">{r.name}</p>
      {known && <p className="mt-1 text-stone">{d.text} · {d.areaSqFt} sq. ft.</p>}
      {r.brochure && <p className="text-xs text-stone">Brochure: {r.brochure.dims}</p>}
      <p className="mt-2 text-xs text-lamp">Click to walk in →</p>
    </div>
  );
}
