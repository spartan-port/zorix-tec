export type Vec2 = [number, number];
export type ViewName = 'landing' | 'building' | 'floorplan' | 'walkthrough';
export type FloorId = `floor_${string}`;

export type RoomId =
  | 'master_bedroom' | 'bedroom_2' | 'bedroom_3' | 'living_room' | 'dining_area' | 'kitchen'
  | 'master_bathroom' | 'common_bathroom' | 'utility' | 'main_balcony' | 'secondary_balcony'
  | 'foyer' | 'corridor' | 'dressing' | 'walkin_wardrobe';

export interface FloorConfig {
  id: FloorId;
  number: number;
  label: string;
  /** Polygon on the building image, in image pixel coordinates. */
  polygon: Vec2[];
  /** Which apartment GLB this floor uses (all floors share the sample apartment for now). */
  apartment: string;
  /** Which floor-plan this floor uses. */
  plan: string;
}

export interface BuildingConfig {
  projectName: string;
  developer: string;
  tagline: string;
  floors: number;
  configuration: string;
  image: { src: string; width: number; height: number; alt: string };
  facts: { plot: string; builtUp: string };
  highlights: string[];
}

export interface BrochureRoom {
  label: string;
  dims: string;
  /** Polygon in brochure floor-plan pixels. */
  hotspot: Vec2[];
}

export interface RoomConfig {
  id: RoomId;
  name: string;
  short: string;
  /** primary = in the brochure room list; extra = exists in the 3D model only. */
  group: 'primary' | 'extra';
  /** Where the camera stands when entering, and what it looks at (x, z in metres). */
  entry: { pos: Vec2; look: Vec2 };
  brochure?: BrochureRoom;
  /** Only things that exist as geometry in the Blender model. */
  features: string[];
  access: string[];
  note?: string;
}

export interface PlanRect { x: number; y: number; w: number; h: number }
export interface GeneratedRoom { x: number; y: number; w: number; h: number; minX: number; maxX: number; minZ: number; maxZ: number; cx: number; cz: number }
export interface GeneratedPlan {
  rooms: Record<string, GeneratedRoom>;
  walls: PlanRect[];
  windows: PlanRect[];
  doors: (PlanRect & { name: string })[];
  furniture: (PlanRect & { name: string })[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}
