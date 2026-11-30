# Home Walkthrough

A first-person 3D walk around my house, built with [three.js](https://threejs.org/) from photos of every room.

Downstairs is the living room (Christmas tree, electric fire, alcove shelves, green velvet sofa, orange armchair), the hall and stairs, the dining room with the bikes, and the galley kitchen. Upstairs is the landing, the bathroom, the bedroom and the studio, with the real paintings leaning against the wall. Windows, the front door, the fire, the bookshelves, the kitchen tiles and the paintings use crops of the actual photos (in `src/textures/`).

(The repo started life as a zombie game; that version is still in the git history.)

## Run it

```bash
npm install
```

```bash
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

| Control | Action |
| --- | --- |
| WASD | Walk (hold Shift to go faster) |
| Mouse | Look around |
| Arrow keys | Turn and walk without a mouse |
| Stairs | Walk onto them to go up or down |
| E | Switch the room's light on or off |
| M | Show or hide the floor plan |
| Q | Fast mode (turns off ambient occlusion) for slower computers |
| Esc | Pause |
| Phone | Left thumb walks, right thumb looks |

## Build

```bash
npm run build
```

Outputs a static site to `dist/` that can be hosted anywhere.

```bash
npm run build:single
```

Bundles everything (three.js and the photos included) into one self-contained file at `dist-single/index.html` that opens straight from disk.

## How it's put together

| File | What it holds |
| --- | --- |
| `src/house.js` | The floor plan: rooms, doors, windows, furniture positions, lights, the stair path, collision and the painted floor textures. Positions are in plan pixels (100 = 1 metre). |
| `src/models.js` | 3D models for each piece of furniture, plus the photo textures. |
| `src/main.js` | Scene, lighting (a ceiling light per room, the one in your current room casts shadows), ambient occlusion, walking, stairs and the minimap. |
| `src/textures/` | Crops of the room photos: windows, front door, fire, bookshelves, tiles, paintings. |

To change the house, edit the arrays in `src/house.js`. Walls are worked out automatically from the room rectangles, so moving a room or a door only means changing its numbers.
