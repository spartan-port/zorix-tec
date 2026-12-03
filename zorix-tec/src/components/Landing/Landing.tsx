import { useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { intro } from '../../data/intro';
import ScrollFrames from './ScrollFrames';
import { building } from '../../data/building';
import { useAppStore } from '../../store/useAppStore';

export default function Landing() {
  const open = useAppStore((s) => s.openBuilding);
  const warm = () => { void import('../Apartment3D/ApartmentCanvas'); };
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ container: scroller, target: track, offset: ['start start', 'end end'] });
  const still = useMotionValue(1);
  const p = reduced ? still : scrollYProgress;
  const [done, setDone] = useState(!!reduced);
  useMotionValueEvent(p, 'change', (v) => setDone(v > 0.93));

  const cap = (a: number, b: number, c: number, d: number) => useTransform(p, [a, b, c, d], [0, 1, 1, 0]);
  const c1 = cap(0.0, 0.04, 0.16, 0.22), c2 = cap(0.27, 0.33, 0.45, 0.51), c3 = cap(0.55, 0.61, 0.71, 0.78);
  const caps = [c1, c2, c3];
  const hint = useTransform(p, [0, 0.05], [1, 0]);
  const photoOpacity = useTransform(p, [0.8, 0.95], [0, 1]);
  const photoScale = useTransform(p, [0.8, 1], [1.14, 1]);
  const heroOpacity = useTransform(p, [0.9, 0.99], [0, 1]);
  const heroY = useTransform(p, [0.9, 1], [36, 0]);
  const scrim = useTransform(p, [0.75, 0.9], [1, 0]);
  const skip = () => { const el = scroller.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }); };
  const toResidence = () => { const el = scroller.current, t = track.current; if (el && t) el.scrollTo({ top: t.offsetHeight, behavior: 'smooth' }); };

  return (
    <div ref={scroller} className="h-full overflow-y-auto">
      <div ref={track} style={{ height: reduced ? '100svh' : `${intro.scrollScreens * 100}svh` }} className="relative">
        <div className="sticky top-0 h-[100svh] overflow-hidden bg-ink">
          <ScrollFrames progress={p} />
          <motion.div style={{ opacity: scrim }} className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-ink/50" />

          <motion.img
            src={building.image.src} alt={building.image.alt}
            style={{ opacity: photoOpacity, scale: photoScale }}
            className="absolute inset-0 h-full w-full object-cover object-[50%_28%] md:object-[70%_30%]"
          />
          <motion.div style={{ opacity: photoOpacity }} className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/45 to-transparent md:via-ink/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/50" />
          </motion.div>

          <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 py-6 md:px-12">
            <span className="font-display text-xl tracking-wide">{building.developer}</span>
            {!done && !reduced && <button className="btn py-2 text-xs" onClick={skip}>Skip intro</button>}
            {done && <span className="hidden text-sm text-stone md:block">Interactive real estate demo</span>}
          </header>

          {!reduced && caps.map((o, i) => (
            <motion.p key={i} style={{ opacity: o }} className="pointer-events-none absolute inset-x-0 top-[38%] z-10 px-8 text-center font-display text-4xl leading-tight drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)] md:text-7xl">
              {intro.captions[i]}
            </motion.p>
          ))}
          {!reduced && (
            <motion.div style={{ opacity: hint }} className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex flex-col items-center gap-2 text-sm text-paper/80">
              Scroll
              <span className="h-10 w-px animate-pulse bg-paper/60" />
            </motion.div>
          )}

          <motion.div style={{ opacity: heroOpacity, y: heroY, pointerEvents: done ? 'auto' : 'none' }}
            className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end px-6 pb-12 md:px-12 md:pb-16">
            <h1 className="font-display text-[clamp(3.6rem,11vw,9rem)] font-medium leading-[0.9]">{building.projectName}</h1>
            <p className="mt-5 max-w-md font-display text-2xl text-paper/90 md:text-3xl">{building.tagline}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <button className="btn btn-solid px-7 py-3.5 text-base" onClick={open} onPointerEnter={warm} onFocus={warm}>Explore the building →</button>
              <button className="btn px-6 py-3.5 text-base" onClick={() => useAppStore.getState().setEnquiry(true)}>Enquire</button>
              <dl className="flex gap-8 text-sm text-stone">
                <div><dt className="text-xs">Floors</dt><dd className="font-display text-2xl text-paper">{building.floors}</dd></div>
                <div><dt className="text-xs">Configuration</dt><dd className="font-display text-2xl text-paper">{building.configuration}</dd></div>
                <div><dt className="text-xs">Built-up</dt><dd className="font-display text-2xl text-paper">1,850 sq. ft.</dd></div>
              </dl>
              <button className="text-sm text-stone underline-offset-4 hover:text-paper hover:underline" onClick={toResidence}>The residence ↓</button>
            </div>
          </motion.div>
        </div>
      </div>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-[1fr_1.2fr] md:px-12">
        <div>
          <h2 className="font-display text-5xl leading-tight">One residence,<br />every room explorable.</h2>
          <p className="mt-6 max-w-sm text-stone">Pick a floor on the building, read the plan, then stand inside any room of the apartment in real-time 3D. Every floor currently opens the same sample 3 BHK.</p>
        </div>
        <dl className="divide-y divide-line border-y border-line text-[0.95rem]">
          {[
            ['Plot size', building.facts.plot],
            ['Built-up area', building.facts.builtUp],
            ['Bedrooms', 'Three, with an attached bath to the master'],
            ['Living', 'Living room and dining area, open to the foyer'],
            ['Kitchen', 'Modular kitchen with utility space'],
            ['Outdoors', 'Two balconies'],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[9rem_1fr] gap-4 py-4"><dt className="text-stone">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </section>
      <footer className="px-6 pb-10 text-center text-xs text-stone md:px-12">Figures from the project brochure floor plan. {building.developer} interactive demo.</footer>
    </div>
  );
}
