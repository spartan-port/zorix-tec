import { useState } from 'react';
import { brochurePlan, rooms } from '../../data/rooms';
import { RoomTooltip } from './RoomTooltip';
import type { RoomId } from '../../types';

/** Your uploaded brochure image with one independent hotspot polygon per room. */
export default function BrochurePlan({ onSelect }: { onSelect: (id: RoomId) => void }) {
  const [hover, setHover] = useState<{ id: RoomId; x: number; y: number } | null>(null);
  return (
    <div className="relative mx-auto" style={{ maxWidth: `min(100%, calc((100svh - 14rem) * ${brochurePlan.width / brochurePlan.height}))` }}
      onPointerLeave={() => setHover(null)}>
      <img src={brochurePlan.src} alt="Brochure floor plan of the 3 BHK apartment" className="block w-full rounded-md" draggable={false} />
      <svg viewBox={`0 0 ${brochurePlan.width} ${brochurePlan.height}`} className="absolute inset-0 h-full w-full">
        {rooms.filter((r) => r.brochure).map((r) => (
          <polygon key={r.id} className="floor-poly" tabIndex={0} role="button" aria-label={`${r.name}, open in 3D`}
            data-active={hover?.id === r.id}
            points={r.brochure!.hotspot.map((p) => p.join(',')).join(' ')}
            onPointerMove={(e) => { const b = e.currentTarget.ownerSVGElement!.parentElement!.getBoundingClientRect(); setHover({ id: r.id, x: e.clientX - b.left, y: e.clientY - b.top }); }}
            onClick={() => onSelect(r.id)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(r.id); } }} />
        ))}
      </svg>
      {hover && <RoomTooltip {...hover} />}
    </div>
  );
}
