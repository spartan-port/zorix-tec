import { create } from 'zustand';
import type { FloorId, RoomId, ViewName } from '../types';

export type SceneMode = 'idle' | 'overview' | 'flying' | 'walk' | 'autowalk';
export type SceneCommand = { id: number; type: 'goto' | 'overview'; room?: RoomId };

interface AppState {
  view: ViewName;
  floorId: FloorId | null;
  /** Room chosen on the plan (target of the entry fly-in). */
  selectedRoom: RoomId | null;
  /** Room the visitor is physically standing in. */
  currentRoom: RoomId | null;
  mode: SceneMode;
  paused: boolean;
  scene3dRequested: boolean;
  fade: boolean;
  /** Floor shown last on the building view, used to animate the zoom back out. */
  returningFrom: FloorId | null;
  command: SceneCommand | null;
  hoverRoom: RoomId | null;
  enquiryOpen: boolean;
  setEnquiry: (open: boolean) => void;
  setHoverRoom: (r: RoomId | null) => void;
  openBuilding: () => void;
  goLanding: () => void;
  selectFloor: (f: FloorId) => void;
  backToBuilding: () => void;
  enterRoom: (r: RoomId) => void;
  exitWalkthrough: () => void;
  setCurrentRoom: (r: RoomId | null) => void;
  setMode: (m: SceneMode) => void;
  setPaused: (p: boolean) => void;
  setFade: (f: boolean) => void;
  request3d: () => void;
  sendCommand: (c: Omit<SceneCommand, 'id'>) => void;
}

let cmdId = 0;

export const useAppStore = create<AppState>((set) => ({
  view: 'landing',
  floorId: null,
  selectedRoom: null,
  currentRoom: null,
  mode: 'idle',
  paused: false,
  scene3dRequested: false,
  fade: false,
  returningFrom: null,
  command: null,
  hoverRoom: null,
  enquiryOpen: false,
  setEnquiry: (enquiryOpen) => { if (enquiryOpen && document.pointerLockElement) document.exitPointerLock(); set({ enquiryOpen }); },
  setHoverRoom: (hoverRoom) => set({ hoverRoom }),
  openBuilding: () => set({ view: 'building' }),
  goLanding: () => set({ view: 'landing', floorId: null, returningFrom: null }),
  selectFloor: (floorId) => set({ floorId, view: 'floorplan', returningFrom: null }),
  backToBuilding: () => set((s) => ({ view: 'building', returningFrom: s.floorId, mode: 'idle', paused: false })),
  enterRoom: (selectedRoom) => set({ selectedRoom, currentRoom: selectedRoom, view: 'walkthrough', scene3dRequested: true, paused: false, mode: 'idle', command: null }),
  exitWalkthrough: () => set({ view: 'floorplan', mode: 'idle', paused: false }),
  setCurrentRoom: (currentRoom) => set({ currentRoom }),
  setMode: (mode) => set({ mode }),
  setPaused: (paused) => set({ paused }),
  setFade: (fade) => set({ fade }),
  request3d: () => set({ scene3dRequested: true }),
  sendCommand: (c) => set({ command: { id: ++cmdId, ...c } }),
}));
