import plan from './plan.generated.json';
import type { GeneratedPlan, RoomConfig, RoomId } from '../types';

export const generatedPlan = plan as unknown as GeneratedPlan;

/** Brochure floor-plan image + its pixel size (hotspots below are in these pixels). */
export const brochurePlan = { src: '/assets/floor-plans/floor-plan-3bhk.png', width: 1024, height: 1536 };

const rect = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/**
 * Room data. Dimensions/areas come from the GLB automatically (see plan.generated.json);
 * `brochure.dims` are the labels printed on the brochure plan. `entry` is where the camera
 * lands (x, z in metres, eye height is added automatically).
 * Features list ONLY what exists as geometry in the Blender file.
 */
export const rooms: RoomConfig[] = [
  {
    id: 'master_bedroom', name: 'Master Bedroom', short: 'Master Bedroom', group: 'primary',
    entry: { pos: [4.5, -13.7], look: [2.4, -15.9] },
    brochure: { label: 'Master Bedroom', dims: '14\'0" × 14\'0"', hotspot: rect(128, 182, 482, 525) },
    features: ['Bed with headboard and two bedside tables (about 6.5 × 6.6 ft)', 'Three-door wardrobe', 'Dresser with mirror and stool', 'Bench at the foot of the bed', 'Rug, plant and wall art'],
    access: ['Attached bathroom', 'Dressing area', 'Walk-in wardrobe (see layout notes)'],
  },
  {
    id: 'bedroom_2', name: 'Bedroom 2', short: 'Bedroom 2', group: 'primary',
    entry: { pos: [10.5, -14.9], look: [9.4, -13.1] },
    brochure: { label: 'Bedroom 2', dims: '13\'0" × 14\'0"', hotspot: rect(640, 88, 930, 492) },
    features: ['Bed with two bedside tables (about 5 × 6.5 ft)', 'Four-door wardrobe', 'Desk with chair and drawers', 'TV unit with TV', 'Rug and plant'],
    access: ['Secondary balcony'],
  },
  {
    id: 'bedroom_3', name: 'Bedroom 3', short: 'Bedroom 3', group: 'primary',
    entry: { pos: [4.3, -7.6], look: [2.0, -9.4] },
    brochure: { label: 'Bedroom 3', dims: '13\'0" × 13\'0"', hotspot: rect(128, 896, 440, 1186) },
    features: ['Bed with bedside table (about 4.5 × 6.3 ft)', 'Three-door wardrobe', 'Desk with chair', 'Wall shelf', 'Rug and plant'],
    access: ['Passage'],
  },
  {
    id: 'living_room', name: 'Living Room', short: 'Living Room', group: 'primary',
    entry: { pos: [5.0, -4.4], look: [2.6, -4.2] },
    brochure: { label: 'Living Room', dims: '16\'0" × 16\'0"', hotspot: rect(128, 538, 445, 888) },
    features: ['Three-seat sofa with side table and lamp', 'Coffee table with lower shelf', 'TV cabinet with TV', 'Console and two plants', 'Rug and wall art'],
    access: ['Entrance foyer', 'Main balcony (sliding glass door)'],
  },
  {
    id: 'dining_area', name: 'Dining Area', short: 'Dining', group: 'primary',
    entry: { pos: [8.0, -5.5], look: [9.8, -3.6] },
    brochure: { label: 'Dining Area', dims: '12\'0" × 14\'0"', hotspot: rect(445, 538, 775, 890) },
    features: ['Six-seat dining table', 'Sideboard', 'Pendant light', 'Plant, rug and wall art'],
    access: ['Entrance foyer (open)', 'Kitchen (open)'],
  },
  {
    id: 'kitchen', name: 'Kitchen', short: 'Kitchen', group: 'primary',
    entry: { pos: [8.9, -7.2], look: [9.9, -9.0] },
    brochure: { label: 'Kitchen', dims: '10\'0" × 12\'0"', hotspot: [[778, 678], [935, 678], [935, 952], [695, 952], [695, 905], [878, 905], [878, 745], [778, 745]] },
    features: ['L-shaped counter with hob, hood and sink', 'Upper cabinets with LED strips', 'Refrigerator', 'Pantry unit'],
    access: ['Dining area (open)', 'Utility area'],
  },
  {
    id: 'master_bathroom', name: 'Master Bathroom', short: 'Master Bath', group: 'primary',
    entry: { pos: [2.5, -11.7], look: [1.3, -11.1] },
    brochure: { label: 'Attached Bath', dims: '6\'0" × 9\'0"', hotspot: rect(486, 86, 634, 380) },
    features: ['Vanity with basin and mirror', 'WC', 'Glass-enclosed shower', 'Towel'],
    access: ['Master bedroom'],
  },
  {
    id: 'common_bathroom', name: 'Common Bathroom', short: 'Common Bath', group: 'primary',
    entry: { pos: [8.1, -10.9], look: [9.0, -11.0] },
    brochure: { label: 'Common Bath', dims: '6\'0" × 8\'0"', hotspot: rect(776, 508, 930, 675) },
    features: ['Vanity with basin and mirror', 'WC', 'Glass-enclosed shower', 'Towel', 'Ventilation window'],
    access: ['Passage'],
  },
  {
    id: 'utility', name: 'Utility Area', short: 'Utility', group: 'primary',
    entry: { pos: [10.2, -10.3], look: [10.9, -11.2] },
    brochure: { label: 'Utility', dims: '6\'0" × 8\'0"', hotspot: rect(626, 968, 776, 1182) },
    features: ['Washing machine and dryer', 'Sink with cabinet', 'Water heater', 'Two shelves'],
    access: ['Kitchen'],
  },
  {
    id: 'main_balcony', name: 'Main Balcony', short: 'Main Balcony', group: 'primary',
    entry: { pos: [3.05, -1.55], look: [3.05, -0.2] },
    brochure: { label: 'Balcony', dims: '12\'0" × 5\'0"', hotspot: rect(128, 88, 490, 180) },
    features: ['Glass railing', 'Table with lantern and two chairs', 'Two planters and two potted plants'],
    access: ['Living room (sliding glass door)'],
  },
  {
    id: 'secondary_balcony', name: 'Secondary Balcony', short: 'Balcony 2', group: 'primary',
    entry: { pos: [10.06, -17.2], look: [10.06, -18.3] },
    brochure: { label: 'Balcony', dims: '6\'0" × 8\'0"', hotspot: rect(790, 968, 946, 1192) },
    features: ['Glass railing', 'Small table with two chairs', 'Plant and planter'],
    access: ['Bedroom 2'],
  },
  {
    id: 'foyer', name: 'Entrance Foyer', short: 'Foyer', group: 'primary',
    entry: { pos: [6.47, -2.7], look: [6.47, -6.5] },
    brochure: { label: 'Foyer', dims: '6\'0" × 8\'0"', hotspot: rect(446, 890, 612, 1146) },
    features: ['Console with mirror', 'Shoe cabinet', 'Plant and wall art'],
    access: ['Main entrance', 'Living room (open)', 'Dining area (open)', 'Passage to bedrooms'],
  },
  {
    id: 'corridor', name: 'Passage', short: 'Passage', group: 'extra',
    entry: { pos: [6.47, -5.2], look: [6.47, -10.5] },
    features: ['Console with two framed artworks', 'Downlights'],
    access: ['Foyer', 'Bedroom 3', 'Master bedroom', 'Bedroom 2', 'Common bathroom'],
    note: 'In the 3D model only (the brochure plan has no separate passage).',
  },
  {
    id: 'dressing', name: 'Dressing Area', short: 'Dressing', group: 'extra',
    entry: { pos: [4.75, -12.15], look: [4.2, -11.2] },
    features: ['Three-door wardrobe with mirror', 'Island with counter top'],
    access: ['Master bedroom'],
    note: 'In the 3D model only.',
  },
  {
    id: 'walkin_wardrobe', name: 'Walk-in Wardrobe', short: 'Walk-in', group: 'extra',
    entry: { pos: [6.8, -15.33], look: [6.0, -15.3] },
    features: ['Five-door wardrobe', 'Dresser with mirror', 'Bench'],
    access: ['Master bedroom (door is blocked by the wardrobe in the model)'],
    note: 'In the 3D model only. Its door is blocked by the wardrobe, so you jump here with a cut instead of walking.',
  },
];

export const roomById = (id: string | null | undefined) => rooms.find((r) => r.id === id) ?? null;
export const primaryRooms = rooms.filter((r) => r.group === 'primary');

const FT = 3.28084;
const halfFt = (m: number) => Math.round(m * FT * 2) / 2;
const fmt = (v: number) => (Number.isInteger(v) ? `${v}` : v.toFixed(1));

/** Size measured from the actual GLB room floor mesh. */
export function modelDims(id: RoomId) {
  const g = generatedPlan.rooms[id];
  const a = halfFt(g.maxX - g.minX); const b = halfFt(g.maxZ - g.minZ);
  const long = Math.max(a, b), short = Math.min(a, b);
  const area = Math.round((g.maxX - g.minX) * (g.maxZ - g.minZ) * FT * FT);
  return { text: `${fmt(a)} × ${fmt(b)} ft`, areaSqFt: area, a, b, long, short };
}
