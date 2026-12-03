import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { applyModelFixes } from './applyFixes';
import { extractColliders, type Rect } from '../navigation/colliders';
import { NavGrid } from '../navigation/navGrid';
import { generatedPlan } from '../../data/rooms';
import type { RoomId } from '../../types';

export interface Apartment {
  root: THREE.Group;
  /** floor meshes, one per room, for 3D picking / highlighting */
  roomFloors: Map<RoomId, THREE.Mesh>;
  /** ceilings + roof slab + parapets: hidden in overview */
  roof: THREE.Group;
  sliderPanels: { group: THREE.Group; baseX: number; index: number }[];
  sliderCentre: THREE.Vector3;
  colliders: Rect[];
  grid: NavGrid;
  appliedFixes: string[];
}

const floatGeo = (src: THREE.BufferGeometry) => {
  const g = src.index ? src.toNonIndexed() : src.clone();
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal'] as const) {
    const a = g.getAttribute(name);
    const arr = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) { arr[i * 3] = a.getX(i); arr[i * 3 + 1] = a.getY(i); arr[i * 3 + 2] = a.getZ(i); }
    out.setAttribute(name, new THREE.BufferAttribute(arr, 3));
  }
  return out;
};

/**
 * Turns the loaded GLB (841 tiny meshes) into a render-friendly scene:
 *  - room floors stay separate (picking/highlight), cloned materials
 *  - ceilings/roof grouped so they can be hidden for the overview
 *  - sliding-door panels kept separate so they can animate
 *  - everything else is merged per material (~45 draw calls instead of ~800)
 * Colliders are extracted from the original meshes first.
 */
export function buildApartment(source: THREE.Object3D): Apartment {
  const scene = source.clone(true);
  const appliedFixes = applyModelFixes(scene);
  scene.updateMatrixWorld(true);
  const colliders = extractColliders(scene);
  const grid = new NavGrid(colliders, 0.4, -18.6, 11.9, 0.3, 0.21);

  const root = new THREE.Group(); root.name = 'apartment';
  const roof = new THREE.Group(); roof.name = 'roof';
  const floorsGroup = new THREE.Group(); floorsGroup.name = 'floors';
  const roomFloors = new Map<RoomId, THREE.Mesh>();
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const sliderParts: Record<number, THREE.Mesh[]> = { 0: [], 1: [], 2: [] };
  const roofMeshes: THREE.Mesh[] = [];
  const statics: THREE.Mesh[] = [];

  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const n = m.name;
    if (n.startsWith('room_')) {
      const id = n.slice(5) as RoomId;
      const mesh = m.clone(); mesh.material = (m.material as THREE.Material).clone();
      mesh.matrixAutoUpdate = false; mesh.matrix.copy(m.matrixWorld); mesh.matrixWorldNeedsUpdate = true;
      mesh.receiveShadow = true; mesh.userData.roomId = id;
      floorsGroup.add(mesh); roomFloors.set(id, mesh);
    } else if (/^CEIL_/.test(n) || n === 'STRUCT_roof_slab' || /^STRUCT_parapet/.test(n)) {
      roofMeshes.push(m);
    } else if (/^DOOR_living_slider_(frame|glass)(\d)$/.test(n)) {
      const idx = Number(/(\d)$/.exec(n)![1]); sliderParts[idx].push(m);
    } else statics.push(m);
  });

  const addToBucket = (m: THREE.Mesh, bucket: Map<THREE.Material, THREE.BufferGeometry[]>) => {
    const g = floatGeo(m.geometry); g.applyMatrix4(m.matrixWorld);
    const mat = m.material as THREE.Material;
    if (!bucket.has(mat)) bucket.set(mat, []);
    bucket.get(mat)!.push(g);
  };
  const flush = (bucket: Map<THREE.Material, THREE.BufferGeometry[]>, parent: THREE.Object3D, cast: boolean) => {
    for (const [mat, geos] of bucket) {
      const merged = mergeGeometries(geos, false); geos.forEach((g) => g.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, mat);
      const transparent = (mat as THREE.MeshStandardMaterial).transparent;
      mesh.castShadow = cast && !transparent; mesh.receiveShadow = true;
      if (transparent) { mesh.renderOrder = 2; (mat as THREE.MeshStandardMaterial).depthWrite = false; }
      mesh.name = `merged_${mat.name}`;
      parent.add(mesh);
    }
  };
  statics.forEach((m) => addToBucket(m, buckets));
  flush(buckets, root, true);

  const roofBuckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  roofMeshes.forEach((m) => addToBucket(m, roofBuckets));
  flush(roofBuckets, roof, true);

  const sliderPanels: Apartment['sliderPanels'] = [];
  for (const idx of [0, 1, 2]) {
    const grp = new THREE.Group(); grp.name = `slider_panel_${idx}`;
    const b = new Map<THREE.Material, THREE.BufferGeometry[]>();
    sliderParts[idx].forEach((m) => addToBucket(m, b));
    flush(b, grp, false);
    root.add(grp);
    sliderPanels.push({ group: grp, baseX: 0, index: idx });
  }
  root.add(floorsGroup, roof);

  // static scene: freeze matrices
  root.traverse((o) => { o.matrixAutoUpdate = false; o.updateMatrix(); });
  sliderPanels.forEach((p) => { p.group.matrixAutoUpdate = true; });

  return { root, roomFloors, roof, sliderPanels, sliderCentre: new THREE.Vector3(3.05, 1.2, -1.94), colliders, grid, appliedFixes };
}

export const overviewPose = () => {
  const b = generatedPlan.bounds;
  return { cx: (b.minX + b.maxX) / 2, cz: -(b.minY + b.maxY) / 2 };
};
