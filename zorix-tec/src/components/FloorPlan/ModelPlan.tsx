import { useState } from 'react';
import { generatedPlan, modelDims, rooms } from '../../data/rooms';
import { RoomTooltip } from '../RoomHotspots/RoomTooltip';
import type { RoomId } from '../../types';

const P = generatedPlan;
const pad = 0.6;
const VB = { x: 0.6 - pad, y: 0.2 - pad, w: 11.0 + pad * 2, h: 18.3 + pad * 2 };
const tone = (id: RoomId) => (/balcony/.test(id) ? 'rgba(126,160,120,0.16)' : /bath/.test(id) ? 'rgba(127,147,196,0.16)' : id === 'corridor' || id === 'foyer' ? 'rgba(236,229,216,0.05)' : 'rgba(236,229,216,0.09)');

/** Top-down plan generated from the GLB geometry (rooms, walls, windows, furniture). */
export default function ModelPlan({ onSelect }: { onSelect: (id: RoomId) => void }) {
  const [hover, setHover] = useState<{ id: RoomId; x: number; y: number } | null>(null);
  return (
    <div className="relative mx-auto" style={{ maxWidth: `min(100%, calc((100svh - 14rem) * ${VB.w / VB.h}))` }} onPointerLeave={() => setHover(null)}>
      <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="block w-full" role="group" aria-label="Floor plan generated from the 3D model">
        {rooms.map((r) => { const g = P.rooms[r.id]; return (
          <rect key={r.id} x={g.x} y={g.y} width={g.w} height={g.h} fill={hover?.id === r.id ? 'rgba(226,179,107,0.42)' : tone(r.id)} style={{ transition: 'fill .2s' }} />
        ); })}
        {P.furniture.map((f, i) => <rect key={i} x={f.x} y={f.y} width={f.w} height={f.h} rx={0.05} fill="rgba(236,229,216,0.06)" stroke="rgba(236,229,216,0.38)" strokeWidth={0.025} pointerEvents="none" />)}
        {P.windows.map((w, i) => <rect key={i} x={w.x} y={w.y} width={Math.max(w.w, 0.07)} height={Math.max(w.h, 0.07)} fill="#8fb3e0" opacity={0.9} pointerEvents="none" />)}
        {P.walls.map((w, i) => <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} fill="#ece5d8" pointerEvents="none" />)}
        {rooms.map((r) => { const g = P.rooms[r.id]; const d = modelDims(r.id); const tall = g.h > g.w * 3; return (
          <g key={r.id} pointerEvents="none" textAnchor="middle" fill="#ece5d8" transform={`translate(${g.cx} ${-g.cz})`}>
            <text y={tall ? -0.2 : -0.02} fontSize={tall ? 0.22 : 0.27} fontFamily="Cormorant Garamond, serif" fontWeight={600}>{r.short}</text>
            {!tall && <text y={0.28} fontSize={0.19} fill="#b9b0a0">{d.text}</text>}
          </g>
        ); })}
        {rooms.map((r) => { const g = P.rooms[r.id]; return (
          <rect key={r.id} x={g.x} y={g.y} width={g.w} height={g.h} fill="transparent" tabIndex={0} role="button" aria-label={`${r.name}, open in 3D`} style={{ cursor: 'pointer', outline: 'none' }}
            onPointerMove={(e) => { const b = e.currentTarget.ownerSVGElement!.parentElement!.getBoundingClientRect(); setHover({ id: r.id, x: e.clientX - b.left, y: e.clientY - b.top }); }}
            onClick={() => onSelect(r.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(r.id); } }}
            onFocus={() => setHover({ id: r.id, x: 20, y: 20 })} onBlur={() => setHover(null)} />
        ); })}
      </svg>
      {hover && <RoomTooltip {...hover} />}
    </div>
  );
}
