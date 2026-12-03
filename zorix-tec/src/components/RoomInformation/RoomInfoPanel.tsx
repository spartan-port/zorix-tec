import { useState } from 'react';
import { modelDims, roomById } from '../../data/rooms';
import { useAppStore } from '../../store/useAppStore';

export default function RoomInfoPanel() {
  const id = useAppStore((s) => s.currentRoom);
  const [open, setOpen] = useState(() => !matchMedia('(pointer: coarse)').matches);
  const room = roomById(id); if (!room) return null;
  const d = modelDims(room.id);
  return (
    <section className="glass pointer-events-auto w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl" aria-label="Room information">
      <button className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="font-display text-2xl leading-none">{room.name}</span>
        <span className="text-xs text-stone">{open ? 'Hide' : 'Details'}</span>
      </button>
      {open && (
        <div className="space-y-3 border-t border-line px-4 pb-4 pt-3 text-sm">
          <p><span className="text-stone">Dimensions </span>{d.text}<br /><span className="text-stone">Area </span>{d.areaSqFt} sq. ft.{room.brochure && <><br /><span className="text-stone">Brochure </span>{room.brochure.dims}</>}</p>
          <div><p className="text-stone">In this room</p><ul className="mt-1 list-disc space-y-0.5 pl-4">{room.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
          <div><p className="text-stone">Connects to</p><p>{room.access.join(' · ')}</p></div>
          {room.note && <p className="text-xs text-lamp">{room.note}</p>}
        </div>
      )}
    </section>
  );
}
