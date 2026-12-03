import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Environment, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { roomCentre } from '../../lib/navigation/roomDetect';
import { generatedPlan } from '../../data/rooms';
import { player } from '../../lib/three/playerState';
import type { RoomId } from '../../types';

/** Dusk gradient dome (matches the building photo) - visible through windows. */
export function SkyDome() {
  const mat = useMemo(
    () => new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color('#5d73ad') }, mid: { value: new THREE.Color('#f2c79a') }, bot: { value: new THREE.Color('#2c3142') } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 bot; void main(){ float h = vP.y; vec3 c = h>0. ? mix(mid, top, pow(h, .55)) : mix(mid, bot, pow(-h, .45)); gl_FragColor = vec4(c,1.); }',
    }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh scale={100} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[1, 24, 16]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}

/** Procedural image-based lighting (no network request): warm ceiling bounce + cool window light. */
export function Env() {
  const scene = useThree((s) => s.scene);
  useEffect(() => { scene.environmentIntensity = 0.75; }, [scene]);
  return (
    <Environment resolution={128} frames={1}>
      <color attach="background" args={['#2a2a30']} />
      <Lightformer form="rect" intensity={2.4} color="#ffe3bd" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 14, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#a9bfee" position={[-7, 2, 0]} rotation-y={Math.PI / 2} scale={[12, 4, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#ffd2a1" position={[7, 2, 0]} rotation-y={-Math.PI / 2} scale={[12, 4, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#fff0dc" position={[0, 2, 7]} rotation-y={Math.PI} scale={[12, 4, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#fff0dc" position={[0, 2, -7]} scale={[12, 4, 1]} />
    </Environment>
  );
}

const ROOM_IDS = Object.keys(generatedPlan.rooms) as RoomId[];
const LIGHT_POS = ROOM_IDS.map((id) => ({ id, p: roomCentre(id) }));

/** Sun + ambient + a pool of 4 warm point lights that follow the visitor room to room (fixed light count = no shader recompiles). */
export function Lights({ mobile }: { mobile: boolean }) {
  const pool = useMemo(() => [0, 1, 2, 3].map(() => new THREE.PointLight('#ffd9ab', 14, 8, 2)), []);
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffe6c4', 2.2);
    l.position.set(20, 16, 10); l.target.position.set(6, 0, -9);
    l.castShadow = true;
    const s = mobile ? 1024 : 2048; l.shadow.mapSize.set(s, s);
    const c = l.shadow.camera; c.left = -16; c.right = 16; c.top = 16; c.bottom = -16; c.near = 1; c.far = 70;
    l.shadow.bias = -0.0004; l.shadow.normalBias = 0.04;
    return l;
  }, [mobile]);
  const camera = useThree((s) => s.camera);
  let acc = 0;
  useFrame((_, d) => {
    acc += d; if (acc < 0.25) return; acc = 0;
    const x = camera.position.x, z = camera.position.z;
    const sorted = [...LIGHT_POS].sort((a, b) => (a.p[0] - x) ** 2 + (a.p[1] - z) ** 2 - ((b.p[0] - x) ** 2 + (b.p[1] - z) ** 2));
    pool.forEach((l, i) => l.position.set(sorted[i].p[0], 2.6, sorted[i].p[1]));
    void player;
  });
  return (
    <>
      <hemisphereLight args={['#dfe7ff', '#8a7a68', 0.9]} />
      <primitive object={sun} /><primitive object={sun.target} />
      {pool.map((l, i) => <primitive key={i} object={l} />)}
    </>
  );
}
