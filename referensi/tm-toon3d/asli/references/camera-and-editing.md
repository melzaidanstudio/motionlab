# Camera and editing

The camera does three things: it lands, it drifts, and it makes at most one eased move per shot. Every picture change is a dissolve. Orbits and constant motion make viewers dizzy, so rest matters more than top speed.

The cut is data in `<story>/shots.ts`, on absolute film frames. Never wrap a shot in `Sequence`, so both sides of a dissolve show one moment and acting never restarts.

## Units

| Term | Meaning |
|---|---|
| %W, %H | Percent of frame width (1 %W = 10.8 px) or height (1 %H = 19.2 px) |
| px/s | RMS image speed of real set surfaces. 1 px/frame = 30 px/s |
| D | Dissolve length in frames |
| Flow centre | How far from frame centre a drift's motion radiates from, in %W |

## A shot

```ts
const WIDE_A = P([2.05, 1.66, 3.2], [-0.82, 1.02, -2.05], 80);     // position, look at, fov
const WIDE_B = truck(WIDE_A, 0.05, -0.22);                         // forward, side, in camera axes

{
  id: "day-wide", set: "kitchen",
  s: 0, D: 0,                                  // first frame, dissolve frames. D 0 only on the first shot
  segs: [seg(0, W.wind + 2, WIDE_A, WIDE_B, "drift")],
  focus: hold(4.9), focusBand: 2.8, focusRamp: 3.4,
  blocking: { ani: { seat: "L1" }, budi: { seat: "R1" } },
}
```

A placing can add `standing: true`, `legsHidden: true`, `pointScale`, `skyScale` (0 for someone in the shade outdoors), `facing`, `castCard: false` and `walk` (`references/acting.md`). Optional fields on the shot: `trim`, `tense` (slower blinks, no listening nods), `arrive`, `keyLight`, `keyType`, `build`. Everything is anchored to `W` words. Never a literal frame.

| Ease | Use |
|---|---|
| `drift` | Constant speed. Ramps over 10 frames wherever it meets a stop |
| `bell-hold` | Holds over 2.5 s, from and to zero speed |
| `connector` | One eased move between holds, `Easing.bezier(0.4, 0, 0.7, 1)` |
| `settle` | Arrives moving under a dissolve and lands slowly. Must start on the shot's first frame |
| `freeze` | `from` equals `to`, exactly zero speed |
| `clip` | Made by `clipSeg`: part of a longer move, so two shots can ride one move through a dissolve |

Banned: splines through keys, orbits, roll, handheld noise, shake, whips and wipes.

## Lens and eye line

- Fov 76-88 indoors, 50-65 outdoors, never over 95. Inside a hold the fov never changes, so a push is a dolly.
- The horizon 35-60% from the top, on at least 70% of frames.
- Stand inside the room at about chest height. Camera height is about 74% of a standing person's height (47-87%, by eye). The starter uses y 1.47 to 1.68 for seated people, and y 1.32 to 1.35 on the street.
- Outdoors the lens is 50-65 and the camera stays low at about the same height, so a figure needs more distance because the view is narrower. The starter's street uses 58 and stands 5 to 9 units from the walker.
- Keep pitch small. The look point usually sits near head height.
- Aim the room's vanishing point at the subject or a lit opening when you can.
- At this lens near objects move about three times as fast. Keep a hold's drift near 4% of the subject distance.

## Land

A shot that arrives moving: `settle` on the dissolve's first frame, from a pose a few centimetres off, to the resting pose. The dissolve hides the fastest part.

```ts
seg(W.only - 12, W.only + 2, truck(TWO_A, -0.03, 0.14), TWO_A, "settle")
```

Peak speed at most 25 px/frame. Reach 96 px/s or less within 1 s of the change.

## Drift

A drift must step sideways, or it scales around the middle of the frame and shows no depth. Use `truck(pose, forward, side)`, which moves position and look together in camera axes, so the view does not turn. Moving along a world axis can be cancelled by the camera's yaw and leave a pure push.

Flow centre is about `106 * side / forward` %W at fov 80. 12 cm forward and 3 cm sideways gives 26 %W. A pure side step reads as the 70 cap. Goal: at least 15 %W on 70% of drifts, 24 on half.

The starter's drifts run 0.015-0.1 forward and 0.05-0.22 sideways.

## Connector

At most one per shot, and only when the shot needs a new place to look. 0.8-1.4 s is normal. `check-shots` allows 0.75-3 s. Peak at 0.4-0.7 of its length. The 9 frames after it stay at 96 px/s or less. Anchor it to the word it pays off.

```ts
seg(W.on - 10, W.on + 24, TWO_B, TWO_C, "connector")
```

## Rest

A rest under 4 px/s may last up to 2.0 s if something other than a character moves during it: a flame, steam, curtain or haze. A rest over 1.1 s with nothing moving fails. Never add camera motion only to shorten a rest. The light can be what moves.

## Dissolves

No hard cuts. D is 8-21 frames with a sine ease.

| Situation | D |
|---|---|
| Same room, new angle | 12-14 |
| Same camera, new time of day or light | 12-21. The starter uses 21 |
| Different place | 15 |
| Fast reveal | 8-12 |

- Finish the dissolve by the voice, at most 4 frames after the line starts. `check-shots` warns otherwise. A change on a word lands near that word.
- The first picture change has to land by 2.4 s, and that rule wins. If the first line runs longer than that, let the first dissolve sit in the middle of the line, on a word. Do not add a connector just to avoid it. `check-shots` does not warn about this one.
- The outgoing camera moves under 2 px/frame through the dissolve.
- `arrive: true` makes far walls arrive first and faces last. Use it only for a shot that shares its room with the one before.
- To change only the light, let both shots ride one move with `clipSeg`, so the camera is in the same place on both sides. The starter's day-to-night dissolve does this.
- The picture ends with a 14 frame fade to black.

The incoming shot sits on top and only its opacity animates. `Starter.tsx` handles this. A shot's end is computed from the next shot, and three shots may never overlap.

## Fitting people across the frame

The frame is narrow. At fov 80 in 9:16 the horizontal view is about 50 degrees, so the width you can see is 0.94 times the distance to it.

| People | Distance they need, fov 80 |
|---|---|
| Two 1.2 apart | At least 2.5 units |
| Two 1.7 apart | At least 3.2 units |
| Two 2.2 apart | At least 3.8 units |

Those numbers leave about a head's width at the sides, so hands that act need more.

## Depth

- **Planes.** At least 4 on 75% of frames, 5 on hero shots.
- **Near object.** See `references/building-sets.md`. On at least 65% of shots.
- **Heads.** The largest head 12-22 %H (230-422 px) on at least 60% of frames, at most 20% below. Near to far head ratio at least 2.0 on two-shots. At least one shot in four has a figure at 12 %W or less behind focus.
- **Focus.** `focus` is the distance kept sharp, `focusBand` the sharp depth, `focusRamp` how fast it softens. The starter uses 4.9, 2.8, 3.4 on a wide and 3.7, 1.7, 2.8 closer.
- **Rack.** `rack(f0, f1, a, b)` on a narrated word with the camera at rest, 15-24 frames, once or twice a film.

## Framing and text

Eyes and mouths stay out of y 1300-1400, and no glyph comes within 16 px of a character. Move the camera, never the caption. A head is not cut by the frame while the camera rests, except a near head on purpose. A subject stays in frame on its word, with its acting hand at least 24 px inside the frame.

**A standing figure reaches the floor, so its legs cross the caption unless you plan for it.** The caption band starts at y 1300, so with the margin the feet must land above y 1284. At fov 80, for a lens at height 1.5, and with a horizon at the given height:

| Horizon, from the top | Pitch down | Feet clear of the caption from | Back wall for floor 28-40% |
|---|---|---|---|
| 40% | 9.5 degrees | 3.2 units | 2.8-4.5 units |
| 45% | 4.8 degrees | 4.0 units | 3.3-6 units |
| 50% | 0 | 5.3 units | 4.1-8.9 units |

A lower lens lets the person come closer: at height 1.3 those distances are 2.8, 3.5 and 4.6, and at 1.7 they are 3.6, 4.5 and 6.0.

- Closer than the table allows, cut the legs: put a near prop in `shot.build` (a desk, a bench, a table) whose top edge lands above y 1284 in the person's column.
- Or stand them off to one side, past x 240 or x 840, where a caption word does not reach.
- Standing shots often run the floor to 42-45% of the centre column and raise that `check-shots` warning. That is an accepted cost: say so in the report.
- `check-shots` warns when a standing figure's feet land in the caption's reach, and `check-shots frames` prints each person's feet. It knows legs behind the set's table or counter are hidden. It cannot see a `shot.build` prop, so when one hides them set `legsHidden: true` in that blocking. `check-text-clear` has the last word.

## Pacing

Pacing comes from the voice. Numbers from a measured set of professional vertical shorts, unless marked.

| Rule | Value |
|---|---|
| Setup length | At least 1.2 s, median about 2.3 s, normal 1.6-3.5 s, at most 8 s |
| Setup over 4 s | Needs a visible beat at least every 3 s |
| First picture change | By 2.4 s: a dissolve, or a connector that starts by then. A drift does not count |
| Subject and caption | On frame 0 |
| Place changes per sentence | Under 1.5 s: 0. 1.5-3 s: 1. 3-5 s: 2. Over 5 s: 3 |
| Moves per minute | At most 14.7 |
| Frames under 110 px/s | At least 50% |
| Frames over 430 px/s | At most 15% |
| Peak speed | At most 2000 px/s (comfort limit) |

The starter runs 89.5% under 110 px/s, 6 moves a minute and a 353 px/s peak, on the street beat's connector. It is deliberately calmer than the limits.

## What `check-shots` tests

`node scripts/check-shots.mjs` runs on the camera keys, needs no render, and exits 1 on a failure. Add `shots` for a line per shot (speed, horizon, ceiling, floor, flow centre), `frames` for where each person lands on each act, or a story name to test a story other than `src/stories/current.ts`.

| Failures | Limit |
|---|---|
| Frames under 110, over 430 px/s, peak, moves, pan path | As above, pan path at most 1000 %W/min |
| Camera inside the room shell | 0.15 inside every wall |
| Lens | 76-88 interior, 50-65 exterior |
| Horizon | 35-60% on at least 70% of frames |
| No orbit | The view turns at most 0.6 degrees in a hold |
| Drifts step sideways | Flow centre 15 %W on at least 70% |
| Connectors | At most one per shot, 0.75-3 s, peak at 0.4-0.7, clean landing |
| Holds | Scale at most 14%, at most 15 %/s, sideways at most 5 %W, no fov change |
| Velocity steps | No frame's speed change stands out 2.5x from its neighbours. Measured on fixed points of the set, so it follows the camera path and nothing else |
| Azimuth, reversals | At most 15 degrees per shot, 7 reversals per minute |
| Dissolves | D 8-21, outgoing under 2 px/frame, settle peak at most 25 px/frame |
| Setup length, settling | 1.2-8 s, 96 px/s within 1 s of a change |
| Continuity | Segments join, no pose jumps, last shot reaches the end |
| Shot trims | `fill`, `hemi` at most 1.25 |
| Story rules | `rules()` in `STORY` returns an empty list |

Warnings, which you must be able to explain: ceiling and floor shares, a surface passing 110 px/s in a hold (it names the shot, the frames and the surface), a person out of frame or with a head in the caption band while acting, a standing figure's feet in the caption's reach, a look naming someone not in the shot, a camera rest over 3.7 s, a dissolve away from the voice.

It knows only the room, or the ground plane outdoors, the table and the people in that shot's blocking at their `seat`, and not `shot.build` parts or where a walker goes. A pass does not prove the framing. Stills do.

## When the creator complains

| Complaint | First move |
|---|---|
| Dizzy | Add rest. Check connectors. Do not cut top speed first |
| Dead, boring | Add a non-character mover or a connector on a word. Never add noise |
| Lag | `check-smooth.mjs`, then `pitfalls.md` |
| Stiff zoom | Check the ease. Never a linear big move |
| Text on a character | Reframe the shot |
