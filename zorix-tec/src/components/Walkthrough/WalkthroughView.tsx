import { Suspense, lazy, useEffect, useState } from 'react';
import { building } from '../../data/building';
import { floorById } from '../../data/floors';
import { roomById } from '../../data/rooms';
import { useAppStore } from '../../store/useAppStore';
import { ErrorBoundary, WebGLFallback, webglAvailable } from '../ui/ErrorBoundary';
import RoomInfoPanel from '../RoomInformation/RoomInfoPanel';
import RoomNavPanel from '../Navigation/RoomNavPanel';
import MiniMap from '../Navigation/MiniMap';
import MobileControls from './MobileControls';

const ApartmentCanvas = lazy(() => import('../Apartment3D/ApartmentCanvas'));

export default function WalkthroughView() {
  const view = useAppStore((s) => s.view);
  const requested = useAppStore((s) => s.scene3dRequested);
  const mode = useAppStore((s) => s.mode);
  const paused = useAppStore((s) => s.paused);
  const fade = useAppStore((s) => s.fade);
  const floorId = useAppStore((s) => s.floorId);
  const current = useAppStore((s) => s.currentRoom);
  const hover = useAppStore((s) => s.hoverRoom);
  const exit = useAppStore((s) => s.exitWalkthrough);
  const toBuilding = useAppStore((s) => s.backToBuilding);
  const send = useAppStore((s) => s.sendCommand);
  const active = view === 'walkthrough';
  const [gl] = useState(() => webglAvailable());
  const [hint, setHint] = useState(true);
  const floor = floorById(floorId);
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

  useEffect(() => { if (active) { setHint(true); const t = setTimeout(() => setHint(false), 9000); return () => clearTimeout(t); } }, [active]);
  if (!requested) return null;
  const walking = mode === 'walk' || mode === 'autowalk';

  return (
    <div className="absolute inset-0 bg-ink" style={{ visibility: active ? 'visible' : 'hidden', pointerEvents: active ? 'auto' : 'none' }}>
      {!gl ? <WebGLFallback onExit={exit} /> : (
        <ErrorBoundary onExit={exit}>
          <Suspense fallback={null}><ApartmentCanvas active={active} /></Suspense>
        </ErrorBoundary>
      )}

      {active && gl && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3 md:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="pointer-events-auto flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <button className="btn" onClick={exit}>← Floor plan</button>
                <button className="btn" onClick={toBuilding}>Building</button>
              </div>
              <div className="pl-1">
                <p className="text-xs text-stone">{building.projectName} · Floor {floor?.number}</p>
                <p className="font-display text-3xl leading-tight md:text-5xl" aria-live="polite">{mode === 'overview' && hover ? roomById(hover)?.name : mode === 'overview' ? 'Overview' : roomById(current)?.name}</p>
              </div>
            </div>
            <div className="pointer-events-none flex flex-col items-end gap-3">
              <div className="pointer-events-auto flex gap-2">
                <button className="btn" onClick={() => useAppStore.getState().setEnquiry(true)}>Enquire</button>
                <button className="btn" onClick={() => send({ type: 'overview' })} disabled={mode === 'overview'}>Overview</button>
                <button className="btn" onClick={exit} aria-label="Exit walkthrough">Exit ✕</button>
              </div>
              <RoomNavPanel />
            </div>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col items-start gap-3">
              {touch && walking && <MobileControls />}
              {mode !== 'overview' && <RoomInfoPanel />}
            </div>
            <MiniMap />
          </div>

          {hint && !paused && (
            <p className="glass absolute bottom-24 left-1/2 -translate-x-1/2 rounded-full px-5 py-2 text-center text-xs text-stone md:bottom-8">
              {mode === 'overview' ? 'Click a room to dive in' : touch ? 'Drag to look · joystick to walk' : 'Click the view to look around · WASD to walk · Shift to run · Esc to pause'}
            </p>
          )}
        </div>
      )}

      {active && paused && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 bg-ink/70 backdrop-blur-sm">
          <p className="font-display text-4xl">Paused</p>
          <p className="text-sm text-stone">Click anywhere to look around again. Press Esc again to leave.</p>
          <div className="flex gap-3">
            <button className="btn btn-solid" onClick={() => useAppStore.getState().setPaused(false)}>Keep exploring</button>
            <button className="btn" onClick={exit}>Back to floor plan</button>
          </div>
        </div>
      )}
      <div className={`pointer-events-none absolute inset-0 z-20 bg-ink transition-opacity duration-300 ${fade ? 'opacity-100' : 'opacity-0'}`} />
    </div>
  );
}
