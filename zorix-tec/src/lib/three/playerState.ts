/** Mutable, non-reactive player state (read every frame by the rig, minimap, etc.). */
export const player = { x: 6.47, z: -2.7, yaw: Math.PI, pitch: 0 };
export const input = {
  keys: new Set<string>(),
  joy: { x: 0, y: 0 },       // mobile joystick, -1..1 (y>0 = forward)
  lookDX: 0, lookDY: 0,      // accumulated look deltas (px) consumed per frame
};
