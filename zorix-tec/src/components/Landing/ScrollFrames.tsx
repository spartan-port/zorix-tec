import { useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import { intro } from '../../data/intro';

/** Draws the image sequence on a canvas, driven by a 0..1 progress value. */
export default function ScrollFrames({ progress, onReady }: { progress: MotionValue<number>; onReady?: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<(HTMLImageElement | null)[]>(Array(intro.frameCount).fill(null));
  const wanted = useRef(0);
  const drawn = useRef(-1);
  const [loaded, setLoaded] = useState(0);

  const draw = () => {
    const c = canvas.current; if (!c) return;
    let i = wanted.current;
    while (i > 0 && !frames.current[i]) i--; // nearest loaded frame at or before the target
    const img = frames.current[i]; if (!img) return;
    if (drawn.current === i && c.dataset.sized === '1') return;
    const ctx = c.getContext('2d'); if (!ctx) return;
    const s = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    drawn.current = i; c.dataset.sized = '1';
  };

  const target = (p: number) => Math.round(Math.min(1, Math.max(0, p / 0.82)) * (intro.frameCount - 1));
  useMotionValueEvent(progress, 'change', (p) => { wanted.current = target(p); requestAnimationFrame(draw); });

  useEffect(() => {
    const c = canvas.current!;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      c.width = Math.round(c.clientWidth * dpr); c.height = Math.round(c.clientHeight * dpr);
      c.dataset.sized = '0'; draw();
    };
    size(); window.addEventListener('resize', size);
    return () => window.removeEventListener('resize', size);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let alive = true, count = 0;
    wanted.current = target(progress.get());
    const load = (i: number) => {
      const img = new Image(); img.decoding = 'async';
      img.onload = () => { if (!alive) return; frames.current[i] = img; count++; if (i === 0) onReady?.(); setLoaded(count); requestAnimationFrame(draw); };
      img.src = intro.frameUrl(i);
    };
    load(0); for (let i = 1; i < intro.frameCount; i++) load(i);
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
      {loaded < intro.frameCount && (
        <div className="absolute bottom-0 left-0 h-0.5 bg-lamp/70 transition-[width]" style={{ width: `${(loaded / intro.frameCount) * 100}%` }} />
      )}
    </>
  );
}
