# ZORIX_TEC – Interactive Real Estate Demo (Sky Homes)

Building → floor → floor plan → room → real-time 3D walkthrough, built on your three assets.
Stack: Vite · React 18 · TypeScript · Tailwind 4 · Framer Motion · three.js · React Three Fiber · drei · Zustand.

## Run it
```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build in dist/ (serve with `npm run preview`)
npm run verify       # headless checks against the real GLB (collisions, routes, scene build)
```
Node 18+ recommended.

## The journey
0. **Scroll intro** – on first load, scrolling plays your construction video (empty plot → finished building) frame by frame, forwards and backwards. At the end it dissolves into the Sky Homes photo with the title and *Explore the building*. *Skip intro* is always available; visitors with reduced-motion set see the photo directly.
1. **Landing** – your building photo, project facts from the brochure, *Explore the building*.
2. **Building** – 10 independent SVG hotspots on your photo (hover highlight + floor label; keyboard and the floor list also work). Click → the photo zooms into that floor, then the plan opens. Back returns with a reverse zoom.
3. **Floor plan** – two tabs: **3D model plan** (generated from the GLB, always consistent with the walkthrough) and **Brochure plan** (your image with one polygon per room). Each room is its own hotspot with hover name/dimensions.
4. **Walkthrough** – click a room: the camera starts above the apartment, dives through the roof into that room at eye height (1.6 m), and first-person control begins.

### Controls
| | Desktop | Mobile |
|---|---|---|
| Look | click view (pointer lock) + mouse, or drag | drag on the 3D view |
| Move | W A S D / arrows, Shift = run | on-screen joystick |
| Pause / leave | Esc (releases mouse), Esc again leaves | **Exit** button |
| Other | **Rooms** panel walks you there through the real doorways; **Overview** shows the roofless dollhouse where you can hover/click room floors; mini-map shows where you are | same |

Collision: 462 colliders are extracted from the actual meshes (walls, window sills, furniture, rails, door jambs); the main entrance is treated as a closed door, the living-room sliding glass door opens as you approach. Guided walking uses A* over the same colliders, so you pass through real door openings.

## What I found in your Blender/GLB file (please read)
The file is clean: 842 named objects in metres, `room_*` floors, `CEIL_*`, `DOOR_*`, `INT_/EXT_` walls, ~45 flat PBR materials, no textures, no cameras, no lights, no Blender collections (so room camera positions are defined in `src/data/rooms.ts`).

**Brochure plan vs model – they are not the same layout** (the app does not hide this; see "Layout notes" in the UI):
- Room positions differ (e.g. brochure: Bedroom 3 bottom-left, main balcony top-left; model: living room bottom-left, Bedroom 3 mid-left, main balcony at the front of the living room, a small balcony off Bedroom 2).
- Sizes differ in places (brochure → model): master 14×14 → 15.5×14 ft, Bedroom 2 13×14 → 13×15, Bedroom 3 13×13 → 15.5×12, living 16×16 → 15.5×15, dining 12×14 → 13×14, kitchen 10×12 → 13×10, foyer 6×8 → 5×8, secondary balcony 6×8 → 6×4. Matching: common bath 6×8, main balcony 12×5, attached bath 6×9.
- The model has a passage, dressing area and walk-in wardrobe that the brochure does not label.
- **Recommendation:** decide which is the source of truth and update the other. Until then the 3D model plan is the consistent one.

**Defects in the model that blocked walking** (fix them in Blender when convenient):
1. Master bedroom plant stands in front of the master door and the dressing door.
2. Bedroom 2: bed and wardrobe leave an 18 cm gap – the door opens into a sealed pocket.
3. Balcony lantern floats ~46 cm off its table.
4. Walk-in wardrobe door is blocked by its own wardrobe (the app uses a fade-cut to show it, it cannot be walked into).
5. Dressing area has only a 53 cm aisle.

Items 1–3 are nudged **at runtime only** via `src/data/modelFixes.json` (`"enabled": false` shows the original). Your .blend/.glb are not changed.

Every floor uses this one sample apartment – the UI says so; it does not pretend floors differ.

## Replace assets later
- **Building image:** put it in `public/assets/building/`, edit `src/data/building.ts` (src, width, height, text). Tune hotspots in `src/data/floors.ts` (`BUILDING_BANDS`, or edit any floor's `polygon`, in image pixels).
- **Floor plan image:** replace `public/assets/floor-plans/floor-plan-3bhk.png`; update `brochurePlan` size and each room's `brochure.hotspot` polygon in `src/data/rooms.ts`.
- **3D model:** re-export from Blender as GLB → `source-assets/apartment.source.glb`, then
  `npm run assets:optimize` (dedupe + meshopt → `public/assets/models/zorix_tec_apartment.glb`, 1.27 MB → 244 KB) and
  `npm run assets:extract` (regenerates `src/data/plan.generated.json` for the 2D plan) and `npm run verify`.
  Keep the naming (`room_<id>`, `CEIL_`, `INT_wall_`, `EXT_wall_`, `DOOR_*_leaf`…) – the app keys off it. New rooms need an entry in `src/data/rooms.ts` (camera `entry`, features, brochure polygon).
- **Different apartment per floor:** give floors different `apartment` ids in `floors.ts` and load matching GLBs in `Apartment.tsx` (currently one shared model).

## Performance notes
Lazy 3D chunk (not in first page load) and GLB preloaded while you read the plan; model parsed once and kept alive (no reload when re-entering); 841 meshes merged into ~64 draw calls (~16.6k triangles); static shadow map re-rendered only when the roof toggles; 4 pooled point lights (no shader recompiles); DPR capped (1.5 on touch). WebGL missing → fallback screen; load/render errors → error screen with retry.

## Project map
`src/data` (building, floors, rooms, notes, modelFixes, generated plan) · `src/components/{Landing,BuildingViewer,FloorPlan,RoomHotspots,Apartment3D,Walkthrough,Navigation,RoomInformation,ui}` · `src/lib/{three,navigation}` · `src/store` · `scripts/` (optimize, extract, verify).

## Scroll intro (video)
- Source: `source-assets/intro-construction.mp4` → 96 WebP frames in `public/assets/intro/frames/` (~2 MB). Frames, not the video file, are scrubbed so it is smooth in both scroll directions on every browser.
- Replace the video, then run `npm run assets:intro` (needs ffmpeg) and set `frameCount` in `src/data/intro.ts`.
- Tune in `src/data/intro.ts`: `scrollScreens` (length/speed) and `captions`. Layout and timings are in `src/components/Landing/Landing.tsx` (progress ranges).
- Note: the video shows a generic building, not Sky Homes; the dissolve to your photo happens at the end of the scroll.

## Enquiry form -> Google Sheets
Visitors tap **Enquire** (landing, building, floor plan and walkthrough) and give name, phone, optional email, **3 BHK / 4 BHK**, **timeline (within 5 months / 1 year / 5 years)** and a message. The floor and room they were viewing are added automatically.
1. Make a Google Sheet; row 1 headers exactly: `Time | Name | Phone | Email | Configuration | Timeline | Floor | Room | Message | Source`.
2. Extensions -> Apps Script -> paste `apps-script/Code.gs` -> Deploy -> New deployment -> Web app (Execute as: Me, Access: Anyone) -> copy the URL.
3. Local: copy `.env.example` to `.env` and set `VITE_SHEETS_URL`. Vercel: Settings -> Environment Variables -> add `VITE_SHEETS_URL` -> redeploy.
4. Download as Excel any time: File -> Download -> Microsoft Excel (.xlsx).
Options (3/4 BHK, timelines) are in `src/data/enquiry.ts`. The browser cannot read Apps Script's reply (no CORS), so the form shows success once the request is sent; always test once and check the sheet. After editing Code.gs, create a New version in Manage deployments.
