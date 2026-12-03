import { useState } from 'react';
import { rooms } from '../../data/rooms';
import { useAppStore } from '../../store/useAppStore';

export default function RoomNavPanel() {
  const current = useAppStore((s) => s.currentRoom);
  const go = useAppStore((s) => s.sendCommand);
  const [open, setOpen] = useState(() => !matchMedia('(pointer: coarse)').matches);
  return (
    <nav className="glass pointer-events-auto w-48 rounded-2xl text-sm" aria-label="Rooms">
      <button className="flex w-full items-center justify-between px-4 py-3" onClick={() => setOpen(!open)} aria-expanded={open}><span>Rooms</span><span className="text-xs text-stone">{open ? 'Hide' : 'Show'}</span></button>
      {open && (
        <ul className="max-h-[50svh] overflow-y-auto border-t border-line py-1">
          {rooms.map((r) => (
            <li key={r.id}><button onClick={() => go({ type: 'goto', room: r.id })}
              className={`flex w-full items-center gap-2 px-4 py-1.5 text-left transition hover:bg-lamp/10 ${current === r.id ? 'text-lamp' : ''}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${current === r.id ? 'bg-lamp' : 'bg-line'}`} />{r.short}</button></li>
          ))}
        </ul>
      )}
    </nav>
  );
}
