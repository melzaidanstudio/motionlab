# Light rigs

**There is no brightness target for a video.** Each beat gets one named rig, chosen by what is really lighting that place. A dark place is dark and a bright place is bright. The numbers below describe situations. Never use them to brighten or darken a video toward an average, and never score mean luma.

## How a rig is written

A rig is a `LightState` (`src/world/rich/light.ts`): numbers, hex colours and number triples, so any two rigs can be mixed. Presets are in `PRESET` in `src/world/rich/rigs.ts`. A story's rigs live in `<story>/lightTrack.ts`.

```ts
export const RIGS = {
  MORNING: PRESET.DAY_WINDOWS,
  LAST_LAMP: { ...PRESET.OIL_LAMP_LOW, pointAt: [0, 1.3, 0], sky: 2 },
} as const satisfies Record<string, LightState>;

const RIG_KEYS: readonly RigKey<keyof typeof RIGS>[] = [
  { f: 0, rig: "MORNING", blend: 0 },
  { f: NIGHT_FROM, rig: "LAST_LAMP", blend: 0 },   // on the first frame of the shot that changes beat
];
```

- A key on a shot's first frame, with `blend: 0`, changes the light on the dissolve. Each layer keeps its own rig under the dissolve.
- A change inside a shot uses `blend: 12` to `15`, a 0.4-0.5 s S-curve. A light coming on is the same: 12 frames.
- `lightAt(frame, shot)` returns the rig. Multiply `power` there for a story light, such as a torch coming on with a word. If the story has no torch, delete it from the starter's `lightAt`, and delete the `phone` practical in `<story>/index.ts`.
- Set `pointAt` to where the lamp really is. It defaults to the middle of the room. A source outside the room has its own rule below.
- Per-shot `trim` multipliers are for a shot the rig cannot quite reach. `check-shots` fails `fill` or `hemi` over 1.25, because that much is a new rig.
- Mean-luma steps stay at most 15 per frame, and `check-flicker` measures it. This limits the speed of a change. It says nothing about how bright anything is.
- The one light allowed to change faster is a flickering source. See below.

A shot's `keyLight` (`"point"` or `"sky"`) picks which light throws the figures' shape-true shadows, default the stronger at the shot's start. `keyType` defaults to a cone when the rig's `cone` is above 0, which makes the point a spot aimed at the rig's `aim`. `pointScale` in `blocking` dims the point on one person.

## A torch in someone's hand

The starter does this in its last shot. The hand is a drawing on a billboard, so its place in the world changes with the camera and the pose. Never type a torch position by eye.

```ts
// <story>/lightTrack.ts
const TORCH_HOLDER = "budi";
const TORCH_AIM: V3 = [-1.14, 1.2, -1.5];           // what it points at
// in RIGS: { ...PRESET.PHONE_TORCH, aim: TORCH_AIM }

const torchAt = (frame: number) => sineEase((frame - (W.menyala - 4)) / 12);

export const lightAt = (frame: number, shot: StoryShot): LightState => {
  const rig = rigAt(ownFrame, RIG_KEYS, RIGS);
  const on = torchAt(frame);
  const hand = on > 0 && rig.lit.phone ? handWorld(TORCH_HOLDER, shot, frame) : null;
  return { ...rig, pointAt: hand ?? rig.pointAt, power: rig.power * on };
};

// <story>/index.ts, in the set's practicals: the core that shows on the phone
{ id: "phone", kind: "torch", at: [0, 0, 0], onColor: "#E8F0FF" }
```

- `handWorld(who, shot, frame)` returns the lens of a phone or a `senter` in their hand, else the palm holding a `petromaks`, else the right palm, and `null` if they are not in that shot. It is in `<story>/people.ts`.
- The person holding it needs a pose with the source: `torch_phone` or `phone`, `senter_hold`, or `petromaks_hold` or `petromaks_up`.
- The practical's id must match the rig's `lit`. A `torch` draws a small hot core, no disc, and fades out if the lens gets within about a metre of it.
- Keep `pointReach` past the far wall, about 13, or the wall behind a lit person goes black.
- The cone also applies to figures: anyone outside it gets only the rig's ambient, and the holder gets a small spill. The air gets a real beam from the source along `aim`, and `airPoint` sets how strong.

## Low sun through an opening

A low sun is a bright beat: the room is filled and warm, and not a dark room with a hot window.

```ts
SUNSET: { ...PRESET.DUSK, skyDay: 1, skyCard: 1.3, skyCardTint: "#FFFFFF" },   // the set paints the sunset in paintDaySky
```

- `skyFill` carries tops and window-facing sides, the warm `hemiGround` is the colour a ceiling takes, and the sun itself (`sky` 13, `skyElev` 0.19) lays a long patch across the floor and the furniture. Leave those three alone first.
- Point the set's `skyFrom` so the patch lands on something in frame.
- What shows through the opening: `skyDay` 1 and the set's own `paintDaySky` is a painted sunset. `skyDay` 0 is the grey card, tinted warm by `skyCardTint`, which is enough for a window seen small. `skyDay` 1 with no `paintDaySky` is the blue day sky with trees, which is wrong at dusk.
- If the same room goes dark in the next beat, run `check-beats` on the pair. A rig that reads as bright alone can still lose to a night rig on the ceiling.

## One source outside the room

A sign, a street lamp, headlights. It reaches in through an opening, and the room's own walls throw its shadows.

```ts
NIGHT: { ...PRESET.OUTSIDE_SOURCE, pointAt: SHOP.marks.signLight, lit: { sign: 1 } },
```

- **How far out.** 0.6 to 1.2 units outside the opening, nearer than the object. Light falls off with distance, so a source at the object's true distance gives almost no falloff inside the room. In `shop.ts` the sign stands 1.9 past the wall and its light 0.8.
- **How high.** Just under the top of the opening, about 0.1 to 0.2 below it. Lower than that it shines up through the hole and lights the ceiling from below. In the shop, 0.6 below the top lit the ceiling to Y' 41, brighter than the sunset's 37. At 0.13 below it the ceiling is Y' 4 and the shelves still catch the light.
- **The shadow.** Real, from the room's walls and everything in it. Its shadow camera runs from 0.25 to `pointReach`, so keep `pointReach` past the far wall: 13 in the preset. Anything nearer the source than 0.25 casts nothing.
- **Nothing else lights the room.** `fill` 0, and `hemi` about 0.5 with a faint blue `hemiGround`, which stands for the floor bouncing a little onto the ceiling. A fill makes it a soft blue hour and not one sign.
- **Range comes from the key.** `point` 190, `gain` at most about 2.2. Raise `point` for range, never `fill` or `hemi`.
- **Limit.** The ceiling's median stays at most 0.5 of the lit wall's in the same frame. `check-beats` prints both. Measured on the shop: 4 against 27.
- The object you see is a practical: a `sign` with its id in `lit`, so the letters take the rig's `power`. See `references/building-sets.md`. Skin is `SKIN.neon` in the preset, and `airPoint` is the glow around the source.
- `keyLight` defaults to the point here, so figures throw their shadows away from the opening.

## Outdoors

Stories are not always indoors. A set with `room: null` (`references/building-sets.md`) has no walls, the sun or moon reaches everything, and the rig also paints the sky. `src/sets/street.ts` and the Starter's street beat are the worked example.

```ts
STREET_DAY: PRESET.EXTERIOR_DAY,
STREET_NIGHT: { ...PRESET.EXTERIOR_NIGHT, pointAt: STREET.marks.lampLight, lit: { lamp: 1 } },
```

| Preset | Situation | Status |
|---|---|---|
| `EXTERIOR_DAY` | Outdoors in the sun | Measured below. In the one test of this engine |
| `EXTERIOR_DUSK` | Late afternoon, a low warm sun, long violet shadows, a pink and blue sky | A starting point, not measured. Needs `skyFrom` aimed so the sun stands where the frame can use it, because the left tree and houses of `street.ts` shade its foreground. `streetLowSun` in the Starter's `index.ts` shows how |
| `EXTERIOR_NIGHT` | Night, lit by one lamp, a street lamp or a shop front | A starting point. Looked at on one still with a figure and not measured. Set `pointAt` to the lamp and add its practical id to `lit`, so its glass glows |

- The sky is drawn from the rig, a gradient from `hazeColor` on the horizon through `skyMid` to `skyZenith`. Far things fade into the same `hazeColor` by `hazeMix`, so they melt into the horizon. Haze skips the sky.
- `sunGlow` is the glow around the sun or moon, `cloud` how much of the painted clouds shows, `cloudColor` and `cloudShade` their lit and shaded colours, `stars` the night sky. Sun and moon stand at the real direction from `skyFrom` and `skyElev`.
- A rig spread from `OIL_LAMP` has a night sky by default, so an exterior rig spread from an indoor preset is dark overhead until those fields are set. Start from an `EXTERIOR_` preset.
- `airSky` stays 0, because the whole outdoors is inside the beam.
- `formSide` is 1 in daylight, because the sun and the hemisphere already model the sides. `skyFill` stays small, 0.35 in the day, or the shadows lift.
- A person in the shade of a wall or a tree is not darkened automatically. Set `skyScale` in their placing, 0 for full shade.
- `keyLight` defaults to the stronger light, so a day exterior throws figure shadows from the sun and a night exterior from the lamp.

## Moonlit night

The look approved in review for an outdoor night: cold and teal overhead, mist low down, and whatever people carry is the one warm thing. Eight presets carry it, all spread from `EXTERIOR_NIGHT` or `EXTERIOR_DUSK` and `EXTERIOR_DAY`:

| Preset | Situation |
|---|---|
| `EXTERIOR_MOON` | The moon and nothing else |
| `EXTERIOR_MOON_TORCH` | A torch in someone's hands. Set `lit` to its practical, `pointAt` to the hand, `aim` to what it lights |
| `EXTERIOR_MOON_LANTERN` | A carried lamp, a warm pool walking through cold light. Set `lit` to its practical and `pointAt` just below the hand |
| `EXTERIOR_MOON_CLOUDED` | The moon gone behind cloud, the lamp all that is left |
| `EXTERIOR_EMBERS` | A flame low on the ground, unsteady. In `lightAt`: `power: rig.power * flickerAt(frame, [], 0.09)`, no dips and a larger hum |
| `EXTERIOR_BLAZE` | A big fire, everything lit from one side, smoke for sky |
| `EXTERIOR_FIRST_LIGHT` | Dawn, grey-pink, almost no shadows |
| `EXTERIOR_SHADE_DAY` | Green shade under trees with bright gaps |

Used through a full-length test render of a real episode, and approved in review: `EXTERIOR_MOON_TORCH`, `EXTERIOR_MOON_LANTERN`, `EXTERIOR_MOON_CLOUDED` and `EXTERIOR_EMBERS`. `EXTERIOR_BLAZE`, `EXTERIOR_FIRST_LIGHT` and `EXTERIOR_SHADE_DAY` were looked at on one still each. `EXTERIOR_MOON` is a colder beat from that render with its far lamp taken out, so as written it has only been tried in `RigTest`.

What makes it work, and what breaks it:

- **The ground has to be nearly neutral.** `#37352F` for the ground plane and `#47443E` for near earth. The same warm brown that looks right in a lamp pool turns olive or mustard under moonlight, and a mound can change colour from cut to cut. With neutral soil, the moon makes it cool, the lamp makes it warm, and the shots match.
- **Skin needs its own pairs.** `skinSkyNear`, `skinSkyFar`, `skinPointNear`, `skinPointFar`. Without them moonlit skin goes purple.
- **A carried lamp bleaches a near face.** Set `pointScale` in that person's placing, 0.45 for a lamp held close.
- **A lamp in nobody's hands is not in the shot.** Have `lightAt` drop `lit` when nobody carrying it is in the blocking, and let the shot's `trim` take down what it throws on the near ground.
- **`shot.trim` is a multiplier** on `point`, `fill`, `figPoint`, `hemi`, `airPoint`, `clothTone`, `bloomThreshold`, `gain` and `sky`. Close-ups next to a light often need `point` around 0.05-0.4. A close-up with no lamp in frame reads better with `figPoint` 0.6.
- **Warm light needs a visible or clear cause.** A world that turns orange with nothing in frame reads as a sunset. Show the source in frame, such as a lamp on the ground or a fire, or use `fire` on the shot's `air`, which lifts a faint wavering glow from below the frame.

**A carried light.** Every preset has `lit: {}`, so add the practical and move the light to the hand in `lightAt`:

```ts
const hand = handWorld("ani", shot, frame);
return { ...rig, lit: hand ? { lampu: 1 } : {}, pointAt: hand ? [hand[0], hand[1] - 0.2, hand[2] + 0.03] : rig.pointAt };
```

The practical is a `torch` in the set's `practicals`, listed in the story's `SETS`. With nobody carrying it in a shot, drop `lit` as above and let `shot.trim` take down what it throws.

**Air.** `src/template/Air.tsx` draws moon shafts, a halo, slow mist and motes, or embers. Motes sit at real places in the air, so near ones slide past faster than far ones. Starter.tsx already mounts it. Turn it on per shot, usually the wide ones, in `<story>/shots.ts`:

```ts
{ id: "wide", ..., air: { moon: 1, mist: 1 } },
{ id: "fire-close", ..., air: { fire: true } },
```

`moon` is 0 to 1. Shafts and halo show only when the lens looks toward the moon, and the set's `skyFrom` is the moon's side. Use a lower `mist` when the mist, about y 940 to 1440, would lie over a person's skirt or legs. It is an overlay, so it cannot go behind them.

## A flickering source

The one exception to "a light changes only on a dissolve or an S-curve", along with the faint waver under 3 Hz on `fire` in `air`. A bad neon, a fluorescent tube, a generator giving out.

```ts
const STUTTERS: readonly FlickerDip[] = [
  [W.out - 2, 7, 0.75],   // first frame, length, how much of the light it takes at its middle
  [W.out + 8, 5, 0.4],
];

export const lightAt = (frame: number, shot: StoryShot): LightState => {
  const rig = rigAt(own, RIG_KEYS, RIGS);
  return { ...rig, power: rig.power * flickerAt(frame, STUTTERS) };
};
```

- `flickerAt(frame, dips, hum, seed)` is in `src/world/rich/light.ts` and depends only on the frame. Dips are 5 to 7 frames, eased, and depth stays at or under 0.85. `hum` is the faint constant waver, 0.05 by default.
- Put dips on the words that want them, one or two per phrase. It is a stutter, never a strobe.
- `power` already carries the practical's glow, the air light and any keyed fill. Only a source painted into the sky card also needs `skyCard` multiplied.
- **Limit for viewer safety:** at most 3 flashes in any second over a quarter or more of the frame, and mean-luma steps at most 15 per frame. `check-flicker` measures both on the render. It is an estimate, not a certified test, and fast motion makes viewers dizzy, so they have to watch it once on a phone.
- `check-smooth` reads eased dips as stutters and jumps. Pass it `--flicker=a-b,c-d` for those frames, so the flags left over are real.

## Presets

| Preset | Situation | Status |
|---|---|---|
| `OIL_LAMP` | One oil lamp, the room falling into real black | Used in an older judged sample. Stronger key, plum ink and warm contact since. Not in the one test of this engine |
| `OIL_LAMP_LOW` | The lamp losing ground | Same |
| `OIL_LAMP_DYING` | The last of the oil | Same |
| `LAMP_MOON_ACCENT` | A lamp with a colder accent from outside | Same |
| `BLACKOUT` | The second after the light dies | Same |
| `MOON_ONLY` | Night, nothing but moon through the windows | Used in an older judged sample. Ceiling bounce, a little overhead fill and a stronger shaft since. Not in the one test |
| `DAY_WINDOWS` | Full day through windows | In the one test, on the kitchen, and looked at on a classroom |
| `PHONE_TORCH` | Dark room, one torch | In the one test, as a spread of it |
| `BULB` | A room lit by one ceiling bulb | In no film, no measurements. A start only |
| `DUSK` | Low warm sun through an opening, a bright beat | Measured on the shop before the last picture pass, and judged by nobody |
| `OUTSIDE_SOURCE` | Night, one source outside the room | Same |
| `EXTERIOR_DAY`, `EXTERIOR_DUSK`, `EXTERIOR_NIGHT` | Outdoors | See Outdoors above |
| `EXTERIOR_MOON` and its family, `EXTERIOR_EMBERS`, `EXTERIOR_BLAZE`, `EXTERIOR_FIRST_LIGHT`, `EXTERIOR_SHADE_DAY` | Outdoors at night, dawn and in shade | See Moonlit night above |

To add one, spread the nearest preset and change only what this place needs. Set the key and the sky first, then the fill and hemisphere, the figure values, then the grade. Render one wide and one close still.

## Measured numbers per situation

Each column is one situation, from `compare-look.mjs` on PNG stills with captions in them. These are descriptions of what was rendered, not goals for a film. The rubric's goals are in the next section.

On this engine, from the stills of the one test render of the Starter:

| Metric | Outdoors in the sun | Daylight, kitchen | Dark, moon at the window | Dark, torch on |
|---|---|---|---|---|
| Stills | 4 | 6 | 3 | 3 |
| Rig | `EXTERIOR_DAY` | `DAY_WINDOWS` | `PHONE_TORCH` spread, with sky, power 0 | Same, power 1 |
| Mean luma (description only) | 153.4 | 100.3 | 11.2 | 11.4 |
| p5 luma | 80.3 | 20.1 | 0 | 0 |
| p50 luma | 162.7 | 87.1 | 0.4 | 1.3 |
| p95 luma | 205.4 | 198.6 | 98.5 | 47.9 |
| Range p95-p5 | 125.1 | 178.5 | 98.5 | 47.9 |
| RMS contrast | 46.0 | 59.0 | 31.6 | 30.0 |
| HSV saturation | 0.330 | 0.567 | 0.509 | 0.564 |
| Warm share | 0.686 | 0.878 | 0.106 | 0.011 |
| Cold share | 0.241 | 0.014 | 0.890 | 0.988 |
| Falloff centre/edge | 0.95 | 1.87 | 2.65 | 3.11 |
| Near-black share | 0 | 0.048 | 0.860 | 0.834 |

Warm share is a share of saturated pixels, so a daylit room with warm wood reads as warm. Compare like with like.

Against a private set of professional outdoor frames, the street measured RMS 1.00x, saturation 0.72x, chroma 0.84x and fine detail 0.47x, with heavier blur.

From earlier builds. These rigs have changed since, so read these as older numbers:

| Metric | Lamp-lit night | Moon only | Blackout | Daylight, classroom |
|---|---|---|---|---|
| Stills | 14 | 4 | 1 | 1 |
| Rig | `OIL_LAMP` family | `MOON_ONLY` | `BLACKOUT` | `DAY_WINDOWS` |
| Mean luma (description only) | 46.4 | 26.0 | 10.0 | 122.0 |
| p5 luma | 8.2 | 0.1 | 0 | 33.4 |
| p50 luma | 34.1 | 18.6 | 0.2 | 130.5 |
| p95 luma | 142.2 | 90.5 | 43.3 | 246.0 |
| Range p95-p5 | 134.0 | 90.4 | 43.3 | 212.6 |
| RMS contrast | 41.0 | 32.1 | 27.5 | 62.5 |
| HSV saturation | 0.727 | 0.766 | 0.598 | 0.371 |
| Warm share | 0.861 | 0.003 | 0 | 0.970 |
| Cold share | 0.110 | 0.988 | 0.999 | 0.007 |
| Falloff centre/edge | 2.24 | 1.94 | 2.42 | 1.20 |
| Near-black share | 0.250 | 0.439 | 0.846 | 0.004 |

Single-still columns are thin evidence.

Two more situations, on `src/sets/shop.ts`, five full-size stills each from five different cameras, before the last picture pass. Neither has been in a finished film or scored by a judge.

| Metric | Low sun through an opening (`DUSK`) | One sign outside at night (`OUTSIDE_SOURCE`) |
|---|---|---|
| Mean luma (description only) | 62.9 | 33.8 |
| p5 luma | 11.7 | 0.1 |
| p50 luma | 48.5 | 9.8 |
| p95 luma | 156.4 | 151.1 |
| Range p95-p5 | 144.6 | 151.1 |
| RMS contrast | 47.2 | 52.4 |
| HSV saturation | 0.807 | 0.727 |
| Warm share | 0.989 | 0.022 |
| Cold share | 0.009 | 0.607 |
| Falloff centre/edge | 2.03 | 2.77 |
| Near-black share | 0.135 | 0.623 |
| `check-beats`, one camera: ceiling / wall / things / room median | 37 / 103 / 39 / 47 | 4 / 27 / 1 / 6 |

The falloff goal of at most 1.25 is for an evenly bright room. A low sun comes from one side, so it does not apply.

## What to check, by situation

| Situation | Check | Goal |
|---|---|---|
| Low-key interior | Near-black share | At least 0.04 |
| | p5 luma | At most 21 |
| | RMS contrast | At least 46 |
| | Range | At least 150 |
| | Mean saturation | At least 0.55 |
| | Falloff | At least 1.75 |
| | Middle band against bottom band | At least 1.5, hero shots 2.1 |
| | Clipped pixels, Y' 250 or more | At most 0.7% |
| Lamp-lit wide | Warm share | At least 0.60, reaching shelf height |
| | Key to fill on one plane | 1.7-2.4 |
| Moon rig | Key to fill on one plane | 4.0-5.5 |
| Bright room | Falloff | At most 1.25 |
| | Clipped pixels | At most 3% |
| | Bars and ink | Still visible in the brightest window |
| | Skin saturation | Above 0.2 |
| | A visible sun patch or a bright opening that really lights something in frame | Every daylight shot, including shots facing away from the windows |
| One source only | Surface behind a lit figure against the figure's costume | At least 0.4 in Y' |
| | A beam or a pool on the word the light comes on | Visible in stills |
| Blackout, up to about 2 s | Eyes and caption read, near-black at least 0.85 | Line art may go |
| Low sun through an opening | p50 luma | At least 45, well above a lamp-lit night's 34 |
| | Near-black share | At most 0.25 |
| | A sun patch on the floor or furniture | Visible in stills |
| One source outside, at night | Ceiling's median against the lit wall's | At most 0.5 |
| | RMS and range | The low-key goals above |
| Outdoors in the sun | Cast shadows land where the frame shows them | Visible in stills |
| | The subject stands out by the light or against a shadow, and the ground does not outshine the face | Stills. No measured goal yet, and the judge marked this as a weakness of the street |
| Two beats in one set | `check-beats` | Brighter beat ahead by at least 1.1 on every zone the darker source cannot reach, and on the room's median |
| Any rig with a key | Top against side of one box-like prop | At least 2.4 |
| | Prop under the key | At most 0.5x skin |
| | Line art | Still visible in the darks |

Measured against these, the older lamp-lit stills miss RMS and range, and the kitchen's daylight misses falloff (1.87 against 1.25), because a dark ceiling and a bright table pull it apart. The classroom met it at 1.20 on an earlier build. See `references/known-gaps.md`.

## The fields

| Group | Fields | Notes |
|---|---|---|
| Point source | `power point pointAt pointColor pointDecay pointReach cone aim wander emitterSize` | `power` multiplies the point, its share of the fill, its air light and every practical |
| Practicals | `lit` | Glow by practical id. Missing means dark |
| Fill and air light | `fill fillColor fillKeyed hemi hemiSky hemiGround` | `fillKeyed` 1 dies with `power`, 0 stays. Fill sits behind what the lens looks at (`farSideFill`), so it lights far walls and not near faces |
| Sun or moon | `sky skyElev skyColor skyCard skyCardTint` | Passes only through openings. `skyCard` 1.2 to 2 keeps the painted day sky in colour, 2.6 and up burns it to white. A window showing nothing at all is `skyCard: 0` |
| Outside the window | `skyDay` | 1 is the painted sky: the set's `paintDaySky`, or by default a blue day with trees. 0 is the grey card (`paint.sky`) the rig tints. Night stays 0. A painted sunset is 1 with its own `paintDaySky` |
| Daylight filling the room | `skyFill` | From above and from the sun's side. It casts no shadow from the set, but indoors each figure's silhouette throws a soft shadow from it, so people stay grounded wherever the sun falls. Tops and window-facing sides take it, so a box shows three different faces |
| Figures | `figPoint figSky figAmbient figAmbientColor figCostume figShadeTint` | `figCostume` 1 pushes costumes toward the ambient hue, for the dark. The sun's bars land on costumes only: a head takes one soft sample and is in the sun or out of it |
| Skin | `skinPointNear skinPointFar skinSkyNear skinSkyFar rimPoint` | Pairs from `SKIN`: `fire moon bulb phone dusk sun neon`. Each is a colour of luma 1: `near` for the side facing the light, `far` for the side away from it. Skin keeps its value, the light moves its hue. For a new light copy the closest pair and move `near` toward its hue, keeping luma 1 |
| Outdoors only | `skyZenith skyMid sunGlow cloud cloudColor cloudShade stars` | The sky overhead and halfway down, the glow around the sun or moon, how much cloud, its lit and shaded colours, and stars. See Outdoors |
| Air | `airSky airPoint hazeColor hazeMix` | `airSky` stays 0 outdoors. It fades out as `sky` goes under 2, so a rig with no sky has no shaft in the air. Outdoors `hazeColor` is also the sky's colour at the horizon |
| Grade | `toe gain sat vignette bloomThreshold` | A higher `toe` crushes the darks harder. A high `bloomThreshold` keeps ordinary surfaces out of the bloom |
| Ink and contact | `inkTint contactTint` | Outlines land at about Y' 22 from `inkForGrade`. `contactTint` must read as shadow, not as a colour |
| Form | `formSide formUnder formLift formGlint` | How things standing in the room read as solids. A top plane takes all the light, a side `formSide` of it, an underside `formUnder`. `formLift` gives sides a share of what a top takes from the point source, so a side by a lamp is dark but never plain black, while far corners still fall away. `formGlint` puts a lip of light just under a side's top edge. Keep `formSide` under about 0.45 in full day, where the fill is even, and about 0.7 under one lamp |
| Night | `setMono figInk` | `setMono` 0 to 1 takes surfaces toward their own value under a coloured light, so brown wood is not plain black under a blue moon or a torch. `figInk` is the colour figure lines and hair land on after the grade: a dark plum, a dark navy for a blue night |
| Set response | `clothTone smoke ember steam` | `clothTone` keeps a table cloth under the faces. `smoke` and `ember` are for a flame that just died |

## How a bright day differs from a dark night

Same geometry, same shaders, different numbers. Nothing in the render chain is a night constant.

- `power 0` and `lit {}`, so every bulb stays dark glass.
- `sky 8` with real shadow-mapped window patches. `skyDay 1` and `skyCard 1.7` show a blue day outside with the bars still visible.
- `skyFill` carries the shape of things, and `hemi` and `fill` stay low, or every face of a box comes out the same value.
- `fillKeyed 0`, so the sun's bounce stays with `power` at 0.
- Figures on `figAmbient` and `figSky`, with `figPoint 0`.
- `toe` near zero, a small `vignette`, and a darker neutral `contactTint`, so contact reads as shadow and not as tint.

A shot looking away from the windows has no sun in it, and it goes flat. Put a sun patch or a bright doorway in frame, or aim the shot so one reaches something.

## Dark places

- The dark must really be dark. Do not fill it so that the room reads. A face may be the only thing left.
- Line art must survive. If the outlines vanish, raise `figAmbient` or the rim before raising the set.
- A dead source loses its glow, its shadow, its air light and its warm pool together. `power` handles this, and `lit` handles the glass.

## Two beats in one room

The whole-frame numbers above describe one still. When one set carries a bright beat and a dark beat, run `check-beats`, which compares them surface by surface from one camera:

```bash
node scripts/check-beats.mjs <shot id> <frame> <brighter rig> <darker rig> --reach=wall,floor
```

`--reach` names the zones the darker beat's own source really lights. It fails when the brighter beat is not ahead by 1.1 on every other zone, or on the room's median. It is why a hot window and a dark room cannot pass as a bright beat.

## Per-beat range

Across a film the same set should appear under at least two clearly different light colours, with at least one big warm-cold swing riding a dissolve. That is about the colour of the light, not about making the film brighter.
