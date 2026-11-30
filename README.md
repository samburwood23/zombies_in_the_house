# Zombies in the House

A first-person zombie survival game set in my own house, built with [three.js](https://threejs.org/).

It's 3am, the tree lights are still on, and something is trying the front door. Every room is modelled on the real one: the living room with the Christmas tree, fireplace and green velvet sofa, the dining room with the bikes, the galley kitchen with its back door, the stairs, the blue landing, the bathroom, the bedroom and the paint-splattered studio.

## Play

```bash
npm install
```

```bash
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

| Control | Action |
| --- | --- |
| WASD | Move (Shift to run) |
| Mouse | Look and aim the flashlight |
| Click / Space | Shoot |
| Arrow keys | Turn and walk without a mouse |
| Stairs | Walk onto them to change floor |
| Esc | Pause |
| Phone | Left thumb moves, right thumb looks, red button fires |

There's a present under the Christmas tree with a shotgun in it, and a first aid kit in the bathroom. Zombies come in through the front door, the back door and the downstairs windows, and from wave 3 through the upstairs windows too. They follow you up the stairs.

The original top-down version is in `public/classic.html` (served at `/classic.html` by the dev server).

## Build

```bash
npm run build
```

Outputs a static site to `dist/` that can be hosted anywhere.

```bash
npm run build:single
```

Bundles everything, three.js included, into one self-contained file at `dist-single/index.html`. You can open it straight from disk or share it.

## Layout of the code

| File | What it holds |
| --- | --- |
| `src/house.js` | The floor plan: rooms, doors, windows, furniture positions, lamps, collision, zombie pathfinding and the painted floor textures. Positions are in plan pixels (100 = 1 metre). |
| `src/models.js` | Low-poly 3D models for every piece of furniture, the zombies, pickups and the gun. |
| `src/main.js` | Scene setup, lighting, input, the game loop, waves and shooting. |

To change the house, edit the arrays in `src/house.js`. The walls are worked out automatically from the room rectangles, so moving a room or a door only means changing its numbers.
