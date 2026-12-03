import { useRef } from 'react';
import { input } from '../../lib/three/playerState';

/** On-screen joystick (left thumb). Looking is done by dragging anywhere on the 3D view. */
export default function MobileControls() {
  const knob = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const id = useRef<number | null>(null);
  const R = 48;
  const set = (e: React.PointerEvent) => {
    const b = base.current!.getBoundingClientRect();
    let dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
    const d = Math.hypot(dx, dy); if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
    knob.current!.style.transform = `translate(${dx}px, ${dy}px)`;
    input.joy.x = dx / R; input.joy.y = -dy / R;
  };
  const end = () => { id.current = null; input.joy.x = 0; input.joy.y = 0; if (knob.current) knob.current.style.transform = 'translate(0,0)'; };
  return (
    <div ref={base} role="application" aria-label="Movement joystick"
      className="glass pointer-events-auto relative h-32 w-32 touch-none rounded-full md:hidden"
      onPointerDown={(e) => { id.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); set(e); }}
      onPointerMove={(e) => { if (id.current === e.pointerId) set(e); }} onPointerUp={end} onPointerCancel={end}>
      <div ref={knob} className="absolute left-1/2 top-1/2 -ml-7 -mt-7 h-14 w-14 rounded-full bg-lamp/80 shadow-lg" />
    </div>
  );
}
