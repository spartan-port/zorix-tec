import { Suspense, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { preloadApartment, useApartment } from './Apartment';
import { LoadingOverlay } from '../ui/LoadingOverlay';
import { Env, Lights, SkyDome } from './SceneEnvironment';
import { CameraRig } from '../Walkthrough/CameraRig';
import { useAppStore } from '../../store/useAppStore';

function Contents({ active, mobile }: { active: boolean; mobile: boolean }) {
  const apt = useApartment();
  useEffect(() => { useAppStore.getState().request3d(); }, []);
  return (
    <>
      <SkyDome />
      <Env />
      <Lights mobile={mobile} />
      <primitive object={apt.root} />
      <CameraRig apt={apt} active={active} />
    </>
  );
}

preloadApartment(); // start fetching the GLB as soon as this lazy chunk loads

/** Mounted once (lazy) and then kept alive; paused when not in the walkthrough, so the model never reloads. */
export default function ApartmentCanvas({ active }: { active: boolean }) {
  const mobile = useMemo(() => matchMedia('(pointer: coarse)').matches, []);
  return (
    <>
    <Canvas
      frameloop={active ? 'always' : 'never'}
      shadows="soft"
      dpr={[1, mobile ? 1.5 : 1.75]}
      camera={{ fov: 68, near: 0.05, far: 160, position: [6, 30, -9] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'none' }}
    >
      <Suspense fallback={null}>
        <Contents active={active} mobile={mobile} />
      </Suspense>
    </Canvas>
    {active && <LoadingOverlay />}
    </>
  );
}
