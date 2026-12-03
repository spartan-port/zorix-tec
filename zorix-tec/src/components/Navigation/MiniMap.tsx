import { useEffect, useRef } from 'react';
import { generatedPlan, rooms } from '../../data/rooms';
import { player } from '../../lib/three/playerState';
import { useAppStore } from '../../store/useAppStore';

const P = generatedPlan;

/** Live position map. Updates by mutating one SVG node each frame (no React re-renders). */
export default function MiniMap() {
  const dot = useRef<SVGGElement>(null);
  const current = useAppStore((s) => s.currentRoom);
  const go = useAppStore((s) => s.sendCommand);
  useEffect(() => {
    let raf = 0;
    const tick = () => { dot.current?.setAttribute('transform', `translate(${player.x} ${-player.z}) rotate(${(player.yaw * 180) / Math.PI + 180})`); raf = requestAnimationFrame(tick); };
    tick(); return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="glass pointer-events-auto hidden rounded-2xl p-2 md:block" aria-label="Mini map">
      <svg viewBox="0 -0.4 12.6 19.2" className="h-64 w-auto">
        {rooms.map((r) => { const g = P.rooms[r.id]; return <rect key={r.id} x={g.x} y={g.y} width={g.w} height={g.h} fill={current === r.id ? 'rgba(226,179,107,.45)' : 'rgba(236,229,216,.08)'} style={{ cursor: 'pointer' }} onClick={() => go({ type: 'goto', room: r.id })}><title>{r.name}</title></rect>; })}
        {P.walls.map((w, i) => <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} fill="#ece5d8" pointerEvents="none" />)}
        <g ref={dot} pointerEvents="none"><circle r={0.45} fill="rgba(226,179,107,.35)" /><path d="M0 -0.55 L0.32 0.3 L0 0.12 L-0.32 0.3 Z" fill="#e2b36b" stroke="#0d0f15" strokeWidth={0.05} /></g>
      </svg>
    </div>
  );
}
