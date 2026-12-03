import type { Rect } from './colliders';
import type { Vec2 } from '../../types';

/**
 * Occupancy grid built from the same colliders. A* + line-of-sight smoothing gives routes
 * that go through the real door openings (used by "walk me to ..." in the room panel).
 */
export class NavGrid {
  readonly cell: number;
  readonly w: number;
  readonly h: number;
  private blocked: Uint8Array;
  constructor(rects: Rect[], readonly minX: number, readonly minZ: number, maxX: number, maxZ: number, radius = 0.26, cell = 0.1) {
    this.cell = cell;
    this.w = Math.ceil((maxX - minX) / cell);
    this.h = Math.ceil((maxZ - minZ) / cell);
    this.blocked = new Uint8Array(this.w * this.h);
    for (const r of rects) {
      const x0 = Math.max(0, Math.floor((r.minX - radius - minX) / cell));
      const x1 = Math.min(this.w - 1, Math.ceil((r.maxX + radius - minX) / cell));
      const z0 = Math.max(0, Math.floor((r.minZ - radius - minZ) / cell));
      const z1 = Math.min(this.h - 1, Math.ceil((r.maxZ + radius - minZ) / cell));
      for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
        const cx = minX + (i + 0.5) * cell, cz = minZ + (j + 0.5) * cell;
        const nx = Math.max(r.minX, Math.min(cx, r.maxX)), nz = Math.max(r.minZ, Math.min(cz, r.maxZ));
        if ((cx - nx) ** 2 + (cz - nz) ** 2 < radius * radius) this.blocked[j * this.w + i] = 1;
      }
    }
  }
  private idx(x: number, z: number): [number, number] {
    return [Math.floor((x - this.minX) / this.cell), Math.floor((z - this.minZ) / this.cell)];
  }
  isFree(x: number, z: number) {
    const [i, j] = this.idx(x, z);
    return i >= 0 && j >= 0 && i < this.w && j < this.h && !this.blocked[j * this.w + i];
  }
  lineFree(a: Vec2, b: Vec2) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.ceil(d / (this.cell * 0.5)));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      if (!this.isFree(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false;
    }
    return true;
  }
  private nearestFree(x: number, z: number): [number, number] | null {
    const [ci, cj] = this.idx(x, z);
    for (let rad = 0; rad < 14; rad++) {
      let best: [number, number] | null = null, bd = Infinity;
      for (let j = cj - rad; j <= cj + rad; j++) for (let i = ci - rad; i <= ci + rad; i++) {
        if (i < 0 || j < 0 || i >= this.w || j >= this.h || this.blocked[j * this.w + i]) continue;
        const d = (i - ci) ** 2 + (j - cj) ** 2;
        if (d < bd) { bd = d; best = [i, j]; }
      }
      if (best) return best;
    }
    return null;
  }
  /** Returns waypoints (excluding the start) or null when unreachable. */
  findPath(from: Vec2, to: Vec2): Vec2[] | null {
    const s = this.nearestFree(from[0], from[1]); const g = this.nearestFree(to[0], to[1]);
    if (!s || !g) return null;
    const W = this.w, N = W * this.h;
    const gScore = new Float32Array(N).fill(Infinity);
    const parent = new Int32Array(N).fill(-1);
    const closed = new Uint8Array(N);
    const open: number[] = [];
    const f = new Float32Array(N);
    const sI = s[1] * W + s[0], gI = g[1] * W + g[0];
    const hfn = (i: number) => { const x = i % W, y = (i / W) | 0; return Math.hypot(x - g[0], y - g[1]); };
    gScore[sI] = 0; f[sI] = hfn(sI); open.push(sI);
    const push = (i: number) => { open.push(i); let c = open.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (f[open[p]] <= f[open[c]]) break; [open[p], open[c]] = [open[c], open[p]]; c = p; } };
    const pop = () => { const top = open[0]; const last = open.pop()!; if (open.length) { open[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < open.length && f[open[l]] < f[open[m]]) m = l; if (r < open.length && f[open[r]] < f[open[m]]) m = r; if (m === c) break; [open[m], open[c]] = [open[c], open[m]]; c = m; } } return top; };
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    let found = false;
    while (open.length) {
      const cur = pop();
      if (closed[cur]) continue;
      closed[cur] = 1;
      if (cur === gI) { found = true; break; }
      const cx = cur % W, cy = (cur / W) | 0;
      for (const [dx, dy] of nb) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= this.h) continue;
        const ni = ny * W + nx;
        if (this.blocked[ni] || closed[ni]) continue;
        if (dx && dy && (this.blocked[cy * W + nx] || this.blocked[ny * W + cx])) continue;
        const ng = gScore[cur] + (dx && dy ? 1.4142 : 1);
        if (ng < gScore[ni]) { gScore[ni] = ng; parent[ni] = cur; f[ni] = ng + hfn(ni); push(ni); }
      }
    }
    if (!found) return null;
    const cells: Vec2[] = [];
    for (let i = gI; i !== -1; i = parent[i]) cells.push([this.minX + ((i % W) + 0.5) * this.cell, this.minZ + (((i / W) | 0) + 0.5) * this.cell]);
    cells.reverse();
    // string pulling
    const out: Vec2[] = [];
    let anchor: Vec2 = [from[0], from[1]];
    let k = 0;
    while (k < cells.length) {
      let far = k;
      for (let m = cells.length - 1; m >= k; m--) { if (this.lineFree(anchor, cells[m])) { far = m; break; } }
      out.push(cells[far]); anchor = cells[far]; k = far + 1;
    }
    out.push([to[0], to[1]]);
    return out;
  }
}
