import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { building } from '../../data/building';
import { floors, floorById, polygonBox, polygonCentre } from '../../data/floors';
import { useAppStore } from '../../store/useAppStore';
import type { FloorConfig } from '../../types';

/** Transform that centres a floor band on the stage and magnifies it. */
function zoomFor(f: FloorConfig, box: DOMRect, stage: DOMRect) {
  const { image: img } = building;
  const c = polygonCentre(f.polygon), b = polygonBox(f.polygon);
  const k = box.width / img.width;
  const ox = c[0] * k, oy = c[1] * k;
  const s = Math.max(2, Math.min(4.2, (stage.width * 0.78) / ((b.x1 - b.x0) * k)));
  return { s, ox, oy, x: stage.left + stage.width / 2 - box.left - ox, y: stage.top + stage.height / 2 - box.top - oy };
}

export default function BuildingViewer() {
  const { image: img } = building;
  const stageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const didReturn = useRef(false);
  const [hover, setHover] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [origin, setOrigin] = useState('50% 50%');
  const [fit, setFit] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = stageRef.current; if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect(); const pad = 16;
      const k = Math.min((r.width - pad) / img.width, (r.height - pad) / img.height);
      setFit({ w: Math.floor(img.width * k), h: Math.floor(img.height * k) });
    });
    ro.observe(el); return () => ro.disconnect();
  }, [img.width, img.height]);
  const selectFloor = useAppStore((s) => s.selectFloor);
  const returningFrom = useAppStore((s) => s.returningFrom);
  const back = useAppStore((s) => s.goLanding);

  // returning from a floor plan: start zoomed in and zoom back out
  useLayoutEffect(() => {
    const f = floorById(returningFrom);
    if (didReturn.current || !fit.w) return;
    if (!f || !boxRef.current || !stageRef.current) return;
    const z = zoomFor(f, boxRef.current.getBoundingClientRect(), stageRef.current.getBoundingClientRect());
    didReturn.current = true;
    setOrigin(`${z.ox}px ${z.oy}px`);
    controls.set({ scale: z.s, x: z.x, y: z.y });
    controls.start({ scale: 1, x: 0, y: 0, transition: { duration: 1, ease: [0.65, 0, 0.35, 1] } });
  }, [returningFrom, controls, fit.w]);

  const choose = useCallback((f: FloorConfig) => {
    if (picked || !boxRef.current || !stageRef.current) return;
    setPicked(f.id);
    const z = zoomFor(f, boxRef.current.getBoundingClientRect(), stageRef.current.getBoundingClientRect());
    setOrigin(`${z.ox}px ${z.oy}px`);
    void import('../Apartment3D/ApartmentCanvas'); // warm the lazy 3D chunk while we zoom
    requestAnimationFrame(() => controls.start({ scale: z.s, x: z.x, y: z.y, transition: { duration: 1.15, ease: [0.65, 0, 0.35, 1] } }).then(() => selectFloor(f.id)));
  }, [picked, controls, selectFloor]);

  const active = picked ?? hover;
  const activeFloor = floorById(active);
  const fade = picked ? 'opacity-0 pointer-events-none' : 'opacity-100';

  return (
    <div className="relative flex h-full flex-col bg-ink">
      <header className={`z-20 flex items-center justify-between px-5 py-4 transition-opacity duration-500 md:px-10 ${fade}`}>
        <button className="btn" onClick={back}>← {building.projectName}</button>
        <button className="btn" onClick={() => useAppStore.getState().setEnquiry(true)}>Enquire</button>
      </header>

      <div ref={stageRef} className="relative min-h-0 flex-1 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center p-2 md:p-4">
          <motion.div ref={boxRef} animate={controls} style={{ transformOrigin: origin, width: fit.w, height: fit.h }} className="relative will-change-transform">
            <img src={img.src} alt={img.alt} draggable={false} className="h-full w-full select-none rounded-sm object-contain" />
            <svg viewBox={`0 0 ${img.width} ${img.height}`} className="absolute inset-0 h-full w-full" role="group" aria-label="Select a floor">
              {floors.map((f) => (
                <polygon
                  key={f.id} className="floor-poly" tabIndex={0} role="button" aria-label={f.label}
                  data-active={active === f.id} data-selected={picked === f.id}
                  points={f.polygon.map((p) => p.join(',')).join(' ')}
                  onPointerEnter={() => setHover(f.id)} onPointerLeave={() => setHover((h) => (h === f.id ? null : h))}
                  onFocus={() => setHover(f.id)} onBlur={() => setHover(null)}
                  onClick={() => choose(f)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(f); } }}
                />
              ))}
              {activeFloor && !picked && (
                <text x={building.image.width * 0.16} y={polygonCentre(activeFloor.polygon)[1] + 14} fontSize="44" fill="#ffe2aa" fontFamily="Cormorant Garamond, serif" textAnchor="start" pointerEvents="none">
                  Floor {activeFloor.number}
                </text>
              )}
            </svg>
          </motion.div>
        </div>

        <div className={`pointer-events-none absolute bottom-5 left-5 max-w-[16rem] transition-opacity duration-500 md:bottom-10 md:left-10 ${fade}`}>
          <p className="font-display text-4xl leading-none md:text-6xl">{activeFloor ? `Floor ${activeFloor.number}` : 'Pick a floor'}</p>
          <p className="mt-2 text-sm text-stone">{activeFloor ? `${building.configuration} · tap to open the plan` : 'Hover the building, then click the floor you want to see.'}</p>
        </div>

        <nav aria-label="Floors" className={`absolute right-3 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1 transition-opacity duration-500 md:right-8 ${fade}`}>
          {floors.map((f) => (
            <button key={f.id} onClick={() => choose(f)} onPointerEnter={() => setHover(f.id)} onPointerLeave={() => setHover(null)}
              className={`h-8 w-10 rounded-md border text-sm transition ${active === f.id ? 'border-lamp bg-lamp text-ink' : 'border-paper/25 bg-ink/60 hover:border-lamp'}`}>
              {f.number}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
