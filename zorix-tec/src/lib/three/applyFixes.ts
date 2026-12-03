import type * as THREE from 'three';
import fixesJson from '../../data/modelFixes.json';

export const modelFixes = fixesJson;

/** Applies the walkability nudges to top-level nodes (all furniture nodes are scene children). */
export function applyModelFixes(root: THREE.Object3D, enabled = modelFixes.enabled) {
  if (!enabled) return [] as string[];
  const rules = modelFixes.fixes.map((f) => ({ ...f, re: new RegExp(f.pattern) }));
  const moved = new Set<string>();
  root.traverse((o) => {
    if (!o.name) return;
    for (const r of rules) if (r.re.test(o.name)) { o.position.x += r.dx; o.position.z += r.dz; moved.add(r.reason); }
  });
  return [...moved];
}
