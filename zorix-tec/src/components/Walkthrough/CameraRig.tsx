import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { Apartment } from '../../lib/three/buildApartment';
import { overviewPose } from '../../lib/three/buildApartment';
import { EYE_HEIGHT, PLAYER_RADIUS, resolveCircle } from '../../lib/navigation/colliders';
import { roomAt } from '../../lib/navigation/roomDetect';
import { input, player } from '../../lib/three/playerState';
import { roomById } from '../../data/rooms';
import { useAppStore } from '../../store/useAppStore';
import type { RoomId, Vec2 } from '../../types';

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const lookAngles = (from: Vec2, to: Vec2, h = 1.0) => {
  const dx = to[0] - from[0], dz = to[1] - from[1];
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(h - EYE_HEIGHT, Math.hypot(dx, dz)) };
};
const shortest = (a: number, b: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

type Fly = { t: number; dur: number; p0: THREE.Vector3; q0: THREE.Quaternion; p1: THREE.Vector3; q1: THREE.Quaternion; land?: { yaw: number; pitch: number } };

export function CameraRig({ apt, active }: { apt: Apartment; active: boolean }) {
  const { camera, gl, size } = useThree();
  const store = useAppStore;
  const fly = useRef<Fly | null>(null);
  const path = useRef<{ pts: Vec2[]; i: number; look: Vec2 } | null>(null);
  const hover = useRef<RoomId | null>(null);
  const roofShown = useRef<boolean | null>(null);
  const slider = useRef(0);
  const tmpE = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const lastLock = useRef(0);
  const roomTick = useRef(0);
  const raycaster = useRef(new THREE.Raycaster());
  const floors = useRef<THREE.Mesh[]>([]);
  floors.current = [...apt.roomFloors.values()];

  const qFromYawPitch = (yaw: number, pitch: number) => new THREE.Quaternion().setFromEuler(tmpE.current.set(pitch, yaw, 0, 'YXZ'));

  const overview = () => {
    const { cx, cz } = overviewPose();
    const a = size.width / size.height, fov = (camera as THREE.PerspectiveCamera).fov * Math.PI / 180;
    const h = Math.max(19.5 / 2 / Math.tan(fov / 2), 13 / 2 / (Math.tan(fov / 2) * a)) * 1.08;
    const pos = new THREE.Vector3(cx, h, cz);
    const m = new THREE.Matrix4().lookAt(pos, new THREE.Vector3(cx, 0, cz), new THREE.Vector3(0, 0, -1));
    return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(m) };
  };

  const flyTo = (pos: THREE.Vector3, quat: THREE.Quaternion, dur: number, land?: Fly['land']) => {
    fly.current = { t: 0, dur, p0: camera.position.clone(), q0: camera.quaternion.clone(), p1: pos, q1: quat, land };
    store.getState().setMode('flying');
  };
  const flyToRoom = (id: RoomId) => {
    const r = roomById(id)!; const [x, z] = r.entry.pos; const { yaw, pitch } = lookAngles(r.entry.pos, r.entry.look);
    flyTo(new THREE.Vector3(x, EYE_HEIGHT, z), qFromYawPitch(yaw, pitch), 2.6, { yaw, pitch });
    player.x = x; player.z = z;
  };
  const walkToRoom = (id: RoomId) => {
    const r = roomById(id)!;
    const pts = apt.grid.findPath([player.x, player.z], r.entry.pos);
    if (!pts) { // blocked in the model (walk-in wardrobe): fade-cut
      const s = store.getState(); s.setFade(true);
      setTimeout(() => {
        player.x = r.entry.pos[0]; player.z = r.entry.pos[1];
        const a = lookAngles(r.entry.pos, r.entry.look); player.yaw = a.yaw; player.pitch = a.pitch;
        store.getState().setFade(false);
      }, 320);
      return;
    }
    path.current = { pts, i: 0, look: r.entry.look };
    store.getState().setMode('autowalk');
  };

  // enter: start at overview, then dive into the chosen room
  useEffect(() => {
    if (!active) return;
    const s = store.getState();
    const o = overview();
    camera.position.copy(o.pos); camera.quaternion.copy(o.quat);
    path.current = null; hover.current = null;
    s.setMode('overview');
    const id = s.selectedRoom;
    const t = setTimeout(() => { if (id) flyToRoom(id); }, 650);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // commands from the HUD
  const command = useAppStore((s) => s.command);
  useEffect(() => {
    if (!active || !command) return;
    if (command.type === 'overview') { const o = overview(); path.current = null; flyTo(o.pos, o.quat, 1.8); setTimeout(() => store.getState().setMode('overview'), 1850); }
    else if (command.type === 'goto' && command.room) {
      const mode = store.getState().mode;
      if (mode === 'overview' || camera.position.y > 3) flyToRoom(command.room); else walkToRoom(command.room);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command]);

  // input listeners
  useEffect(() => {
    if (!active) return;
    const el = gl.domElement;
    let dragging = false;
    const kd = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (store.getState().enquiryOpen || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Escape') {
        if (performance.now() - lastLock.current < 300) return;
        if (!document.pointerLockElement) store.getState().exitWalkthrough();
        return;
      }
      input.keys.add(e.code);
      if (MOVE_KEYS.includes(e.code) && store.getState().mode === 'autowalk') { path.current = null; store.getState().setMode('walk'); }
      if (MOVE_KEYS.includes(e.code)) e.preventDefault();
    };
    const ku = (e: KeyboardEvent) => input.keys.delete(e.code);
    const blur = () => input.keys.clear();
    const down = (e: PointerEvent) => {
      const s = store.getState();
      if (s.mode === 'overview') {
        if (hover.current) { s.sendCommand({ type: 'goto', room: hover.current }); }
        return;
      }
      if (s.mode !== 'walk' && s.mode !== 'autowalk') return;
      dragging = true; el.setPointerCapture?.(e.pointerId);
      if (e.pointerType === 'mouse' && !document.pointerLockElement) el.requestPointerLock?.();
      if (s.paused) s.setPaused(false);
    };
    const move = (e: PointerEvent) => {
      const s = store.getState();
      if (s.mode === 'overview') {
        const r = el.getBoundingClientRect();
        const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        raycaster.current.setFromCamera(ndc, camera);
        const hit = raycaster.current.intersectObjects(floors.current, false)[0];
        const id = (hit?.object.userData.roomId as RoomId) ?? null;
        if (id !== hover.current) { hover.current = id; s.setHoverRoom(id); }
        el.style.cursor = id ? 'pointer' : 'default';
        return;
      }
      if (document.pointerLockElement === el || dragging) { input.lookDX += e.movementX; input.lookDY += e.movementY; }
    };
    const up = () => { dragging = false; };
    const lockChange = () => {
      lastLock.current = performance.now();
      const s = store.getState();
      if (document.pointerLockElement === el) s.setPaused(false);
      else if (s.view === 'walkthrough' && (s.mode === 'walk' || s.mode === 'autowalk')) s.setPaused(true);
    };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur);
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    document.addEventListener('pointerlockchange', lockChange);
    return () => {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur);
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerlockchange', lockChange);
      if (document.pointerLockElement === el) document.exitPointerLock();
      input.keys.clear(); el.style.cursor = 'default'; store.getState().setHoverRoom(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, gl]);

  // static shadows: only re-render the shadow map when the roof toggles
  useEffect(() => { gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; }, [gl]);

  // hover highlight
  const prevHover = useRef<RoomId | null>(null);
  const hoverRoom = useAppStore((s) => s.hoverRoom);
  useEffect(() => {
    const set = (id: RoomId | null, on: boolean) => {
      const m = id && apt.roomFloors.get(id)?.material as THREE.MeshStandardMaterial | undefined;
      if (m) { m.emissive.set(on ? '#e2b36b' : '#000000'); m.emissiveIntensity = on ? 0.55 : 0; }
    };
    set(prevHover.current, false); set(hoverRoom, true); prevHover.current = hoverRoom;
  }, [hoverRoom, apt]);

  useFrame((_, delta) => {
    if (!active) return;
    const dt = Math.min(delta, 0.05);
    const s = store.getState();
    let mode = s.mode;

    // ---- flight
    if (fly.current) {
      const f = fly.current; f.t = Math.min(1, f.t + dt / f.dur);
      const e = ease(f.t);
      camera.position.lerpVectors(f.p0, f.p1, e);
      camera.quaternion.slerpQuaternions(f.q0, f.q1, e);
      player.x = camera.position.x; player.z = camera.position.z;
      if (f.t >= 1) {
        fly.current = null;
        if (f.land) { player.yaw = f.land.yaw; player.pitch = f.land.pitch; player.x = f.p1.x; player.z = f.p1.z; s.setMode('walk'); }
        else s.setMode('overview');
      }
      mode = store.getState().mode;
    }

    // ---- walking / guided walking
    if (mode === 'walk' || mode === 'autowalk') {
      const k = input.keys;
      player.yaw -= input.lookDX * 0.0024; player.pitch -= input.lookDY * 0.0024;
      input.lookDX = 0; input.lookDY = 0;
      player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch));
      if (mode === 'walk') {
        let f = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) + input.joy.y;
        let r = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0) + input.joy.x;
        if (k.has('ArrowLeft')) player.yaw += 1.8 * dt; if (k.has('ArrowRight')) player.yaw -= 1.8 * dt;
        const mag = Math.hypot(f, r); if (mag > 1) { f /= mag; r /= mag; }
        const speed = (k.has('ShiftLeft') || k.has('ShiftRight') ? 3.2 : 1.7) * dt;
        if (mag > 0.01 && !s.paused) {
          const sx = -Math.sin(player.yaw), sz = -Math.cos(player.yaw);
          player.x += (sx * f + Math.cos(player.yaw) * r) * speed; player.z += (sz * f - Math.sin(player.yaw) * r) * speed;
          resolveCircle(player, PLAYER_RADIUS, apt.colliders);
        }
      } else if (path.current) {
        const p = path.current; const tgt = p.pts[p.i];
        const dx = tgt[0] - player.x, dz = tgt[1] - player.z, d = Math.hypot(dx, dz);
        const step = 2.0 * dt;
        if (d <= step) { player.x = tgt[0]; player.z = tgt[1]; p.i++; } else { player.x += (dx / d) * step; player.z += (dz / d) * step; }
        const last = p.i >= p.pts.length;
        const want = last ? lookAngles([player.x, player.z], p.look) : { yaw: Math.atan2(-dx, -dz), pitch: 0 };
        player.yaw += shortest(player.yaw, want.yaw) * Math.min(1, dt * 4);
        player.pitch += (want.pitch - player.pitch) * Math.min(1, dt * 4);
        if (last && Math.abs(shortest(player.yaw, want.yaw)) < 0.03) { path.current = null; s.setMode('walk'); }
      }
      camera.position.set(player.x, EYE_HEIGHT, player.z);
      camera.quaternion.copy(qFromYawPitch(player.yaw, player.pitch));
      roomTick.current += dt;
      if (roomTick.current > 0.1) {
        roomTick.current = 0;
        const id = roomAt(player.x, player.z);
        if (id && id !== s.currentRoom) s.setCurrentRoom(id);
      }
    }

    // ---- sliding glass door to the main balcony opens as you approach
    const dxs = camera.position.x - apt.sliderCentre.x, dzs = camera.position.z - apt.sliderCentre.z;
    const target = Math.hypot(dxs, dzs) < 2.3 && camera.position.y < 3 ? 1 : 0;
    slider.current += (target - slider.current) * Math.min(1, dt * 3);
    apt.sliderPanels.forEach((p) => { p.group.position.x = -0.9 * (p.index + 1) * slider.current; });

    // ---- ceilings only exist when you are under them
    const under = camera.position.y < 3.0;
    if (roofShown.current !== under) { roofShown.current = under; apt.roof.visible = under; gl.shadowMap.needsUpdate = true; }
    // overhead camera must also see through to the lit interior
    if (fly.current === null && mode === 'overview' && apt.roof.visible) { apt.roof.visible = false; gl.shadowMap.needsUpdate = true; roofShown.current = false; }
  });
  return null;
}
