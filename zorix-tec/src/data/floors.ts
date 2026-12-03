import type { FloorConfig, Vec2 } from '../types';
import { building } from './building';

/**
 * Hotspot calibration for /assets/building/building.png (1145 × 1374).
 * Each floor is a band between two horizontal lines. To fine-tune a floor, edit its
 * `polygon` below directly (points are image pixels, clockwise).
 */
export const BUILDING_BANDS = { x0: 292, x1: 832, top: 105, bottom: 1045 };

const n = building.floors;
const pitch = (BUILDING_BANDS.bottom - BUILDING_BANDS.top) / n;

function band(floorNumber: number): Vec2[] {
  // floor 10 is the top band, floor 1 the lowest
  const i = n - floorNumber;
  const y0 = Math.round(BUILDING_BANDS.top + i * pitch);
  const y1 = Math.round(BUILDING_BANDS.top + (i + 1) * pitch);
  return [[BUILDING_BANDS.x0, y0], [BUILDING_BANDS.x1, y0], [BUILDING_BANDS.x1, y1], [BUILDING_BANDS.x0, y1]];
}

export const floors: FloorConfig[] = Array.from({ length: n }, (_, k) => {
  const number = k + 1;
  return {
    id: `floor_${String(number).padStart(2, '0')}` as FloorConfig['id'],
    number,
    label: `Floor ${number}`,
    polygon: band(number),
    apartment: 'sample-3bhk',
    plan: 'sample-3bhk',
  };
}).reverse(); // top floor first (matches the picture)

export const floorById = (id: string | null) => floors.find((f) => f.id === id) ?? null;

export const polygonCentre = (p: Vec2[]): Vec2 => [
  p.reduce((s, q) => s + q[0], 0) / p.length,
  p.reduce((s, q) => s + q[1], 0) / p.length,
];
export const polygonBox = (p: Vec2[]) => {
  const xs = p.map((q) => q[0]); const ys = p.map((q) => q[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
