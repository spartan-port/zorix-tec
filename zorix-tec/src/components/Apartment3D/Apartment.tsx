import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { buildApartment, type Apartment as Apt } from '../../lib/three/buildApartment';

export const MODEL_URL = '/assets/models/zorix_tec_apartment.glb';

/** Loads (cached) GLB once and builds the optimised scene. */
export function useApartment(): Apt {
  const gltf = useGLTF(MODEL_URL); // meshopt-decoded automatically
  const apt = useMemo(() => buildApartment(gltf.scene), [gltf]);
  useEffect(() => () => {
    apt.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); });
  }, [apt]);
  useEffect(() => {
    const seen = new Set<THREE.Material>();
    apt.root.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh || seen.has(m.material as THREE.Material)) return;
      const mat = m.material as THREE.MeshStandardMaterial; seen.add(mat);
      if (!mat.transparent) mat.side = THREE.FrontSide;
      mat.envMapIntensity = mat.metalness > 0.5 ? 1.6 : 1;
      mat.needsUpdate = true;
    });
  }, [apt]);
  return apt;
}

export const preloadApartment = () => useGLTF.preload(MODEL_URL);
