# Building a set

A set is data: its room, its holes in the walls, its seats and marks, its lamps, and one `build` function that places parts. The type is `SetDef` in `src/world/rich/set.ts`. There are five worked examples: `src/sets/kitchen.ts`, people seated at a table; `src/sets/classroom.ts`, people on their feet, an open doorway and a yard; `src/sets/shop.ts`, a counter with someone on each side, a whole wall open to the road and a lit sign outside; `src/sets/street.ts`, an outdoor place with no walls at all; and `src/sets/palms.ts`, a planted palm garden with leaves that move in the wind. One set serves any rig, so a room can be sunny in one beat and pitch dark in the next.

Stories are not always indoors, and outdoor scenes matter as much as indoor ones. Everything below applies to both. The differences are in Outdoor places.

## Steps

1. Copy the closer example to `src/sets/<room>.ts` and rename its export. Most parts in `kitchen.ts` are kitchen items (see Parts), so for another room start from `classroom.ts` or `shop.ts`, for a street or built-up place outdoors start from `street.ts`, and for planted or wild ground from `palms.ts`.
2. Change `ROOM`, the openings, `SEATS`, `PRACTICALS`, the palette and the list of parts in `build`.
3. List it in `SETS` in `<story>/index.ts`, under the name the shots use in their `set` field.
4. Stills under one bright rig and one dark rig. A set that only works in one is not finished. `RigTest` shows a set under any rig before any shot exists:

   ```bash
   npx remotion still src/index.ts RigTest out/t.png --scale=0.4 --gl=angle --log=error --props='{"set":"shop","rig":"DUSK","people":{"ani":{"seat":"keeper","standing":true}}}'
   ```

   `rig` is a name from `PRESET` or the story's `RIGS`, `light` overrides single fields, `cam` is `{ pos, look, fov }`. Only sets listed in `SETS` of `<story>/index.ts` can be drawn.

A story can reuse a set and add to it, as the starter does: `{ ...KITCHEN, practicals: [...KITCHEN.practicals, { id: "phone", kind: "torch", at: [0, 0, 0], onColor: "#E8F0FF" }] }`.

## Geometry

A figure is drawn 2.25 world units tall (`HEIGHT` in `people.ts`), but the top of the head is lower than that:

| | Head centre y | Top of head y | Soles y |
|---|---|---|---|
| Standing | 1.55 | 1.87 | 0.03 |
| Seated | 1.31 | 1.63 | below the floor, behind the bench |

The world origin is the middle of the table. The table has to sit there: both `check-shots` and the hand reach assume it.

```ts
const ROOM: RoomDef = { x: 3.9, left: -3.1, back: -4.9, front: 6, ceiling: 3.75, wall: 0.22 };
// x is the right wall, left the left wall, back and front along z, wall the thickness
```

**Size the room for the lens.** At fov 80 the camera must stand 6.5 units or less from the wall it looks at, or the ceiling and floor bands cannot be met from any pitch. `check-shots` warns when fewer than 60% of interior frames have ceiling 15-30% and floor 28-40% of the centre column.

The example kitchen is 10.9 units long and only reaches 56%. Floor over 45% was the main reason the room shell row missed its goal (`references/known-gaps.md`). Build shorter rooms, or close a long one with a partition in `shot.build`.

**Calm surfaces with a job.** The bottom third of the frame stays calm, because a caption sits there. The top third carries detail, at least four nameable things. Put hue in the light, not the albedo: keep plaster and tile near neutral, or a shadow can never change colour by material.

## Openings

An opening is a hole in a wall. Its numbers feed three things that must always agree: the shadow map, the light in the air, and the bands of light across figures. So change it in the set only.

```ts
const WINDOW: Opening = {
  wall: "left", y0: 0.92, y1: 3.25,
  a0: -2.6, a1: -0.4,             // along the wall: z on left and right, x on back and front
  bars: [0.17, 0.33, 0.5, 0.67, 0.83], barWidth: 0.038,    // fractions of the width
  rails: [0.32, 0.64], railWidth: 0.05,                    // fractions of the height
  curtainNear: 0.11, curtainFar: 0.24,                     // share of width each curtain covers, top and bottom. 0 for none
  curtainLow: 0.652,                                       // share of the height covered by a half curtain. 0 for none
};
```

- `boarded: true` keeps the hole and frame but lets no sky through.
- **An opening with `y0` near 0 is a doorway.** `doorway(k, room, o, trim, palette, { leaf: "out" })` draws it with the door standing open. The sun and the sky come through it like a window.
- The first opening that is not boarded is the main one. Dust and air depth follow it.
- `skyFrom` is the horizontal direction toward the main opening or the sun's side. The rig's `skyElev` sets its height, so the same set works for noon and dusk.
- `skyCard` is what you see through the window. Put it outside the opening and make it big enough to fill the view through it from every camera. The example's stands 2 units past the wall.
- **Painting the card.** A set has two paintings for it, and the rig's `skyDay` picks between them: 1 shows `paintDaySky`, 0 shows `paint.sky`. Both are `(ctx, w, h)` on a 512 x 1024 canvas, and the whole canvas maps onto the card, so the card's width and height set its aspect. Size the card 1 by 2 or the picture stretches. `shop.ts` has a helper that turns world positions into canvas pixels. Unpainted, `paintDaySky` is a blue day with trees and `paint.sky` is a grey ramp the rig tints. See `references/light-rigs.md` for the brightness range.
- **What stands outside is lit by the sky only if it is on the sun's side.** The building's walls cast real shadows, so a yard behind the building sits in shade. Point `skyFrom` so the sun also reaches the side you can see out of. In `classroom.ts` it leans a little toward the back wall for that reason. `yard(k, room, wall, opts)` draws earth, a fence, trees and a sky card past any wall.
- `skyStops` are boxes only the sky's shadow pass sees, for stopping a beam that lands somewhere wrong. `skyShadow` overrides its frustum, default half 9 by 8, far 32.

## Practicals, seats and marks

A practical is a lamp the camera can see: `{ id, kind, at, onColor?, offColor?, glowPx? }` and a few fields by kind. Its glow is `light.lit[id] * light.power`, so an id missing from the rig's `lit` stays dark glass. The ids must match. A practical is only what shows: the light it throws is the rig's point source.

| Kind | Draws | Notes |
|---|---|---|
| `flame` | A flame sprite and halo | `at` is where the glow sits, about 0.42 above the base. `chimney` defaults to false, because glass around a flame read as a pale card |
| `bulb` | Glass, a glint and a halo | `hangingBulb` only draws the cord and holder, so a bulb with no practical shows no glass |
| `tube` | A horizontal cylinder 1.2 long, along x | Fixed shape |
| `screen` | Only a halo | Put the body in the set |
| `torch` | A small hot core at the rig's `pointAt` | `at` is not used. See the torch recipe in `references/light-rigs.md` |
| `sign` | A panel, glowing letters and a halo | `text`, `size` (default 2.1 by 0.86), `yaw` (0 faces +z), `body` |

A `sign` is real 3D, so it stands anywhere, outside the room too, and the camera sees it through the opening. Off, the letters are dead glass in `offColor` on a panel that takes the room's light, so the same sign works at dusk. On, they glow in `onColor` and take the rig's `power`, so a flicker reaches them. Add a pole in `build`. In `shop.ts`:

```ts
practicals: [{ id: "sign", kind: "sign", at: [-0.32, 2.05, -5.2], text: "BUKA", size: [2.1, 0.86], onColor: "#5CCBFF" }],
```

`seats` are head centres, by name, used in a shot's `blocking`. A seat is only a place: nobody is there unless a shot's blocking puts someone there, and `check-shots` treats only those people as solid. Zigzag two rows, so that no head sits straight behind the next from either end of the table. A seat's height only aims looks, and whether the body is on a bench or the floor comes from `standing` in the blocking.

`marks` are things to look at and point at. Any seat, mark or person id works as a `look`, `toward` or `eyes` target.

A blocking's `seat` can also be a mark's name or a world point `[x, y, z]`.

`table` is `{ halfX, halfZ, top, reach, handSpread, bowlShare? }`, or `null` for no table. A counter is a table too, so hands land on its edge and legs behind it stop warning `check-shots`. `seatContact` places the smudges where a seated figure meets table and bench. Leave it out if there is no bench.

## Parts

All in `src/world/rich/parts.ts`. Each takes the kit, then the room and palette where it needs them, then an options object. Defaults suit a room about 8 wide around a table at the origin. A new room passes its own numbers, and never edits the defaults.

Any room: the first group below. Kitchens: the second group, which is glazed tile, a cloth table, cooking things and fixed positions, so check them in a still and do not reach for them first.

| Part | Options |
|---|---|
| `shellWalls(k, room, palette, openings)`, `skyCard(k, at, size)` | Walls with holes. Sky outside |
| `floor(k, room, palette, opts)`, `ceiling(k, room, palette, opts)` | `tile`. `beams` |
| `opening(k, room, o, trim, palette)`, `boards(k, room, o, palette)` | Frame, bars, curtains. Planks |
| `doorway(k, room, o, trim, palette, opts)` | An opening with its door open. `leaf` `out`, `in` or `none`, `hinge` `a0` or `a1` |
| `dado(k, room, palette, openings, opts)` | A plain painted band and skirting, broken at doors and low windows. `height`, `walls` |
| `bareTable(k, palette, opts)`, `drawerDesk(k, palette, opts)`, `schoolDesk(k, palette, x, z, opts)` | Furniture with no cloth. `at`, `halfX`, `halfZ`, `top` |
| `yard(k, room, wall, opts)` | Outdoors past a wall. `centre`, `width`, `fence` |
| `hangingBulb(k, at, ceilingY)`, `standFan(k, at)`, `foreground(k, at)`, `oilLamp(k, at)` | Positions. `hangingBulb` is only the cord and holder |
| **Kitchen group** | |
| `door(k, room, palette, opts)` | A closed door, back wall only. `x0`, `x1`, `top` |
| `counterRun(k, palette, opts)`, `gasBottle(k, at)` | `z`, `x0`, `x1` |
| `shelves(k, room, palette, opts)`, `dishRack(k, room, palette, opts)` | `rows`. `x0`, `y`, `wide` |
| `wainscot(k, room, palette, openings, opts)` | Glazed tile and boards. `railBreak` and others in `WainscotOpts` |
| `hanging(k, room, palette)`, `waterAndCorner(k, room)`, `overhead(k, room, opts)` | `beamZ` |
| `table(k, palette, opts)`, `benches(k, palette, opts)`, `benchRail(k, palette, opts)` | A cloth table, always with its pink skirt. `halfX`, `halfZ`, `top`. `xs`, `top`, `length`. `x`, `from`, `to` |
| `tableClutter(k, opts)`, `ware(k, spots, opts)` | `top`. `top`, `hero` |
| **Outdoor group** | They take numbers and colours directly and read no palette. A road surface is y 0 |
| `groundPlane(k, opts)` | The ground under everything, out past the haze. `centre` `[x, z]`, default `[0, -20]`, `size` default 170, `colour` |
| `roadStrip(k, area, colour)` | A strip of road along z. `area` is `{ x0, x1, z0, z1 }`. Its top is y 0 |
| `roadDrain(k, opts)`, `plankBridge(k, opts)` | An open drain, and planks over it. `x`, `z0`, `z1`, `width`, `concrete`, `bed`. `x`, `z`, `width`, `length`, `colour` |
| `pebbles(k, area, count, seed, colours)`, `weeds(k, area, count, seed, colours)`, `fallenLeaves(k, area, count, seed, colours)` | Ground detail, the same every render |
| `blockWall(k, opts)` | A low wall along z. `x`, `z0`, `z1`, `height`, `colour`, `cap`, `bay`, `roster` (bays in open blockwork, the sun comes through them), `gaps` (`[z0, z1]` left open) |
| `houseFront(k, opts)` | A house facing the road, in plaster with a tiled roof, windows and a door. `side` (-1 or 1), `x`, `z0`, `z1`, `depth`, `wallH`, `rise`, `ridge` (`along` or `across`), `wall`, `trim`, `door`, `roof`, `windows`, `doorAt`, `porch` |
| `farHouse(k, at, opts)` | A plain box with a pitched roof, for the distance. `width`, `depth`, `wallH`, `wall`, `roof`, `turn` |
| `leafyTree(k, at, opts)` | A trunk and soft masses of leaves that throw a real shadow. `height`, `spread`, `seed`, `leaves`, `bark`, `detail` |
| `utilityPole(k, at, opts)`, `poleWires(at, height)`, `cable(k, a, b, sag, opts)` | A power pole, the three points its wires leave from, and a sagging wire between any two points |
| `horizonRing(k, opts)` | Hazy hills and trees all the way round the edge of the world, 40 to 73 units out. `seed`, `hills`, `trees`, `clear(x, z)` to keep a corridor open |

`hanging`, `waterAndCorner` and `overhead` carry fixed positions from the example, so check them in a still when the room changes.

The palette keys the indoor parts read: `band batten beam beamWorn ceiling curtain floorA floorB iron plank rod roof slab steel tile tileA tileB wall wood woodDark woodWarm`.

## The kit, for anything else

`k.box(mat, center, size, colour, opts)`, `k.cyl(mat, center, rTop, rBottom, height, colour, opts)` and `k.geo(mat, geometry, center, colour, opts)` in `src/world/rich/kit.ts`.

- Materials: `wood plaster floor glaze metal plastic cloth curtain paper decal1 decal2 decal3 ware sky glass ground road roof`. `ground` and `road` tile by world position, so a huge plane needs no uvs and does not show a repeat. `roof` is clay tile. All three take their colour from the part.
- `line` sets the ink weight: `LINE.none`, `LINE.seam` (surface hue, about 60% luma), `LINE.ridge` (plum, 4-5 px), `LINE.hero` (plum, 9-14 px, for one or two near props per shot).
- `id` shares one outline between parts. `tile: true` maps a whole texture per face. `tex` is repeats per world unit.

`paint` replaces a material's painter. Floors in `src/world/rich/textures.ts`: `paintFloorTile` (patterned cement tile), `paintFloorTerrazzo` (plain speckle) and `paintFloorBoards`. Use a different one per place, or every room looks like the same house. Outdoor surfaces in `src/world/rich/outdoorPaint.ts`: `paintGround`, `paintRoad` and `paintRoofTiles`, near white with the detail in value only, so the same earth can be a yellow road or a grey one.

The three decal slots are portrait canvases, 290x416, 200x280 and 288x400. A landscape one, like a blackboard, sets `decalSize: { decal1: [640, 240] }` so its painter draws at the right shape.

`matOpts` tunes wear and grime. Its `quiet` flattens a pattern: `{ near, far, amount, base, away, mean }`. Use it on floors and table cloths until they stop being the loudest pattern below the caption.

`contacts` are baked dark patches where things meet the floor. `steam` lists where steam rises.

## Near objects and partitions, per shot

A shot's `build: (k, first) => { ... }` adds parts for that shot only, built once from its first pose. Use it for near props and for a closer wall.

To put a prop at a screen position, use `atScreen(first, ndcX, ndcY, depth)` from `src/world/camera.ts`, with `ndcX` and `ndcY` from -1 to 1 and `depth` in world units along the view. `nearCrate` in the starter's `shots.ts` is a worked example.

Target: an object nearer than the subject touching a frame edge on at least 65% of shots, covering 8-20% of the frame, usually in focus, never over a face or an acting hand. It may sit behind a caption. Keep its motion under 110 px/s inside a hold. A prop just in front of a billboard's plane hides the hand drawn on it, so look at each acted word.

`check-shots` does not see `shot.build` parts, so confirm them in a still.

## Draw-call budget

The kit merges everything into one mesh per material, so a set costs one draw call per material, however many planks it has.

| Measured on the example kitchen | |
|---|---|
| Set draw calls | 13 (18 is the most possible, one per material) |
| Triangles | 40,576 |
| Whole canvas, one shot | 61 meshes, 6 lights, including contact patches, motes and figures |
| Memory | About 290 MB per 1080x1920 canvas, two canvases during a dissolve |

Every mesh is drawn at least three times per frame: the picture, the id pass for ink, and the per-frame key shadow, which is one pass per cube face for a point light. So build with the kit and do not add a separate mesh per prop.

No limit was ever hit. Treat 1.5x the numbers above as a ceiling until you have timed a render. That ceiling is a judgement, not a measurement. Outdoors costs about the same: 30 frames of the street took 10 s, against 11 s for the kitchen.

## Outdoor places

`room: null` removes the walls and lets the sky reach everything. `src/sets/street.ts` is the worked example, and the Starter opens on it. A shot from inside looking out does not need this: use a doorway and `yard`.

What changes when `room` is `null`:

| | Indoors | Outdoors |
|---|---|---|
| Lens | 76-88 | 50-65. The Starter's street uses 58 |
| Sky | A `skyCard` outside each opening | A sky dome the engine draws from the rig: a gradient ending at the rig's haze colour on the horizon, a sun glow and disc at the true sun direction, painted clouds drifting slowly with the frame number, and stars. See `references/light-rigs.md` |
| Sun's shadow map | A box around the room | A box of half 15 and far 48, centred 10 units ahead of the shot's first pose, so it stays sharp however big the place is. `skyShadow: { half, far, ahead }` overrides it |
| Distance | A room is short, so haze hardly shows | Haze toward the rig's `hazeColor` grows with distance. It skips the sky, so the sky keeps its own colour |
| Focus | Ordinary depth of field | Wider blur, and only what is nearer may blur over a sharp pixel, so a sharp person stays sharp against a far sky |
| `openings`, `table`, `contacts`, `seatContact` | As needed | `[]`, `null`, `[]`, left out |
| `check-shots` | Room shell, ceiling and floor bands | Lens 50-65, a flat ground plane, no ceiling or floor bands |

A place is built in layers, near to far, so any heading has something on its horizon. In `street.ts`:

1. **Ground and road.** `groundPlane`, then `roadStrip`. A road runs along z through the world origin, away from the lens. `horizonRing` is centred on the origin, so keep the place around it, and set `table: null`.
2. **Edges.** `roadDrain`, `plankBridge`, `weeds`, `pebbles`. Keep what lies on the road thin, because the caption sits there.
3. **Near and middle.** `blockWall`, `houseFront`, `leafyTree`, `utilityPole` with `cable`. These are full geometry and throw real shadows.
4. **Far.** `farHouse` closing the far end of the road, then `horizonRing` round the edge of the world. Use `clear` to keep the ring out of the road's corridor.
5. **Marks.** `seats` for where people stand. `marks` for what they look at. A `lens` mark gives a person something to turn to.
6. **Materials.** `grimeHigh: 0` in `matOpts`, because outdoors a tall wall is not a dirty wall.

`skyFrom` is the sun's side and decides which way shadows fall. In the street the sun stands ahead of the lens and to the left, so shadows fall back toward the lens and land on the road in frame. For a low sun, aim it down the road. In the street the left tree and houses shade the foreground under a low sun, so `streetLowSun` in the Starter's `index.ts` spreads the set with a new `skyFrom`, and a story can do the same.

A set can replace the clouds with `paintClouds`, on a clear canvas 2048 x 512, u repeating twice round the sky and v rising from the horizon.

**A person in the shade.** The sun's shadow lands on the ground from every part of the set, but a figure standing in a house's or tree's shadow is not darkened automatically. Set `skyScale` in its placing, 0 for full shade, default 1.

**Outdoor night.** A lamp on a pole is a `bulb` practical with an id in the rig's `lit`, and its light is the rig's point source at `pointAt`, as in the `lamp` and `lampLight` of `street.ts`.

**Leaves in the wind.** `src/sets/palms.ts` is the worked example, a planted palm garden. A set moves its plants with `leafWind`, a top-level field of `SetDef` beside `skyFrom`, in world units at the tip of a long frond. 0.17 suits a night breeze, and without it nothing moves. Only geometry with `aSway` moves: a per-vertex attribute, 0 at the root and up to 1 at the tip, passed to `k.geo` as usual. `frond` (exported from `palms.ts`) and `weeds` (in `parts.ts`) have it, and `frond(..., false)` is a frond lying on the ground that must not move. `leafyTree` has none, so trees in a copy of `street.ts` stay still. The tip lagging the stem and leaflet flutter come from the shader. The gusts are set per frame in `RichSet.tsx`. `palms.ts` is not in the Starter's `SETS`: add it to `<story>/index.ts` to use it or try it in `RigTest`.

**A near bank for close-ups.** `nearBank(ndcX, depth, colour?)` in `src/world/rich/parts.ts` returns a `build` function. In `<story>/shots.ts`: `import { nearBank } from "../../world/rich/parts";`, then on the shot `build: nearBank(0, 1.3)`. `ndcX` is its place across the frame, -1 to 1, and `depth` is world units from the lens, about 1.3 for a close-up. It is a mound of earth right in front of the lens, for a close-up that ends at the waist, so nobody's legs have to be cut by the frame, and the caption gets dark ground to sit on. Use one colour for it through a whole scene and let the rig change it. It is smooth, so it can look like a separate object from a wide shot's leaf-strewn ground.

**Trying it.** A set under a rig, with no shot yet:

```bash
npx remotion still src/index.ts RigTest out/t.png --scale=0.4 --gl=angle --log=error --props='{"set":"street","rig":"EXTERIOR_DAY","people":{"ani":{"seat":"road","standing":true}}}'
```

With no `cam`, RigTest stands the lens at `[0.2, 1.5, 9]` looking down the road at fov 58.

## Checklist

- [ ] Table centred on the world origin, or `table: null`
- [ ] Camera within 6.5 units of the wall it faces at fov 80, or a partition in `shot.build` (rooms)
- [ ] Every open opening has a sky card outside it, and anything outside is on the sun's side
- [ ] Outdoors: something on the horizon from every heading the shots use, and `skyFrom` puts shadows where the frame can use them
- [ ] This room's floor is not the same pattern as the last room's
- [ ] Practical ids match the rig's `lit`
- [ ] Top third has at least four nameable things. Floor below the caption stays calm
- [ ] One or two planes left deliberately blank
- [ ] At most one or two readable local hints per shot
- [ ] Nothing resembles a set from another channel
- [ ] Stills under a bright rig and a dark rig
- [ ] `node scripts/check-shots.mjs` passes
