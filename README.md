# Our home in 3D

An interactive 3D website of our family home: the house as it is today and the renovation plan.

- **Drone flight**: one smooth flight from the gate through every room and up the stairs, with a chapter bar to jump to any room, ½× / 1× / 2× speed and drag-to-look.
- **Dollhouse views**: open the ground floor, first floor or terrace as a cut-away model; click a room for its size, finishes and lighting.
- **Today / Renovation plan** and **Day / Night** switches.

Built with React, three.js and react-three-fiber (drei for orbit controls and labels, postprocessing for ambient occlusion, bloom and tone mapping). The house, furniture, trees and textures are all generated in code; there are no external model or image files.

## Open it

- `standalone/index.html` is the whole site in one file. Double-click it to open it in a browser (no server or internet needed), or send it to someone.
- `docs/` is the same site as two files (`index.html` + `app.js`); GitHub Pages serves it at https://tripathi789308.github.io/our-home-3d/

Handy links once hosted: `#plan` (renovation), `#today` (house today), `#fly` (start the drone flight).

## Code

| Path | What it is |
| --- | --- |
| `src/scene/kit.js` | Materials, procedural textures, walls, doors, curtains, furniture and light fittings |
| `src/scene/now.js` | The house as it is today |
| `src/scene/reno.js` | The renovation plan (rooms, walls, furniture, lighting, flight stops) |
| `src/scene/site.js` | Plot, compound wall, gate, trees, cows |
| `src/world.js` | Builds both versions; floors, cut-away, labels, flight path line, lights |
| `src/flight.js` | Drone path (Catmull-Rom curve through doorways), timing and camera direction |
| `src/Viewer.jsx` | The 3D canvas: lighting, effects, orbit camera, drone camera, minimap |
| `src/App.jsx` | Toolbar, flight bar, room card, side panel |
| `index.html` | Page template with styles and the side-panel text |

## Build

```sh
npm install
python3 build.py        # writes dist/ and dist-standalone/index.html; copy dist/* to docs/ and dist-standalone/index.html to standalone/ to publish
```

Coordinates: plot `x` across and `d` back from the road (metres); the house corner sits at `x=8.6, d=3.5`; floor levels are 0.45, 3.55 and 6.65 m.
