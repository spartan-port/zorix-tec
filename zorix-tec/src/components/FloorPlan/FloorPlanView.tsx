import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { building } from '../../data/building';
import { floorById } from '../../data/floors';
import { layoutNotes } from '../../data/notes';
import { modelDims, primaryRooms, rooms } from '../../data/rooms';
import { useAppStore } from '../../store/useAppStore';
import ModelPlan from './ModelPlan';
import BrochurePlan from '../RoomHotspots/BrochurePlan';
import type { RoomId } from '../../types';

export default function FloorPlanView() {
  const floorId = useAppStore((s) => s.floorId);
  const back = useAppStore((s) => s.backToBuilding);
  const enter = useAppStore((s) => s.enterRoom);
  const [tab, setTab] = useState<'model' | 'brochure'>('model');
  const floor = floorById(floorId);

  // start fetching the 3D chunk + GLB while the visitor reads the plan
  useEffect(() => { void import('../Apartment3D/ApartmentCanvas'); }, []);
  const pick = (id: RoomId) => enter(id);

  return (
    <motion.div initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="flex h-full flex-col overflow-y-auto bg-night lg:overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 md:px-10">
        <div className="flex items-center gap-4">
          <button className="btn" onClick={back}>← Back to building</button>
          <div>
            <h1 className="font-display text-3xl leading-none md:text-4xl">Floor {floor?.number}</h1>
            <p className="text-xs text-stone">{building.projectName} · {building.configuration} · {building.facts.builtUp}</p>
          </div>
        </div>
        <div className="flex items-center gap-3"><button className="btn" onClick={() => useAppStore.getState().setEnquiry(true)}>Enquire</button>
        <div role="tablist" className="flex rounded-full border border-line p-1 text-sm">
          {([['model', '3D model plan'], ['brochure', 'Brochure plan']] as const).map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-full px-4 py-1.5 transition ${tab === k ? 'bg-lamp text-ink' : 'text-stone hover:text-paper'}`}>{label}</button>
          ))}
        </div>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 gap-6 p-5 md:p-8 lg:grid-cols-[1fr_20rem]">
        <div className="min-h-0 lg:overflow-y-auto">
          {tab === 'model' ? <ModelPlan onSelect={pick} /> : <BrochurePlan onSelect={pick} />}
          <p className="mx-auto mt-3 max-w-xl text-center text-xs text-stone">
            {tab === 'model' ? 'Generated from the 3D model, so every room here is one you can walk into.' : 'Your brochure image. Rooms open the matching room of the 3D model, whose layout differs slightly (see notes).'}
          </p>
        </div>

        <aside className="flex min-h-0 flex-col gap-5 lg:overflow-y-auto">
          <div>
            <h2 className="font-display text-2xl">Choose a room</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {primaryRooms.map((r) => (
                <li key={r.id}><button onClick={() => pick(r.id)} className="flex w-full items-baseline justify-between gap-3 py-2.5 text-left transition hover:text-lamp">
                  <span>{r.name}</span><span className="text-xs text-stone">{modelDims(r.id).text}</span></button></li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-stone">Also in the 3D model</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {rooms.filter((r) => r.group === 'extra').map((r) => <li key={r.id}><button className="btn py-1.5 text-xs" onClick={() => pick(r.id)}>{r.name}</button></li>)}
            </ul>
          </div>
          <details className="rounded-xl border border-line p-4 text-sm text-stone">
            <summary className="cursor-pointer text-paper">Layout notes: brochure vs. model</summary>
            <p className="mt-3">{layoutNotes.intro}</p>
            <ul className="mt-3 list-disc space-y-2 pl-4">{layoutNotes.differences.map((d) => <li key={d}>{d}</li>)}</ul>
            <p className="mt-3 text-paper">Issues found in the model</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">{layoutNotes.modelIssues.map((d) => <li key={d}>{d}</li>)}</ul>
            <p className="mt-3">{layoutNotes.fixNote}</p>
          </details>
        </aside>
      </div>
    </motion.div>
  );
}
