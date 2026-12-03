/** Differences between the brochure plan image and the Blender model (found by inspecting the GLB). */
export const layoutNotes = {
  intro: 'The brochure plan and the Blender model describe the same 3 BHK but are not identical. The interactive "3D model plan" is generated from the GLB, so it always matches what you can walk through.',
  differences: [
    'Room positions differ. Brochure: Bedroom 3 is bottom-left, living room mid-left, main balcony top-left, utility and a 6×8 balcony bottom-right. Model: living room is bottom-left, Bedroom 3 mid-left, main balcony at the front of the living room, utility mid-right and a small balcony off Bedroom 2.',
    'Room sizes differ in places (brochure → model): master 14×14 → 15.5×14 ft, Bedroom 2 13×14 → 13×15, Bedroom 3 13×13 → 15.5×12, living 16×16 → 15.5×15, dining 12×14 → 13×14, kitchen 10×12 → 13×10, foyer 6×8 → 5×8, secondary balcony 6×8 → 6×4. Matching: common bath 6×8, main balcony 12×5, attached bath 6×9.',
    'The model has rooms the brochure does not label: a passage, a dressing area and a walk-in wardrobe.',
  ],
  modelIssues: [
    'Master bedroom: a plant stood in front of the master door and the dressing-area door.',
    'Bedroom 2: the bed and wardrobe left an 18 cm gap, sealing the door pocket.',
    'Balcony lantern floated in mid-air next to its table.',
    'Walk-in wardrobe: its door is blocked by the wardrobe itself (jump-cut used).',
    'Dressing area: only a 53 cm aisle between the island and the wall.',
  ],
  fixNote: 'The first three are nudged at runtime (src/data/modelFixes.json) so every room can be walked; the .blend/.glb are untouched.',
};
