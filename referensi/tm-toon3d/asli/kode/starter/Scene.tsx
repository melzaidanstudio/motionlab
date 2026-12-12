import { noise2D } from "@remotion/noise";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";
import { Act, Kind } from "../world/acting";
import { Character, figureRes } from "../world/Character";
import { FIGURE_RIG, keyPool, V3 as LightV3 } from "../world/lighting";
import { RigProvider } from "../world/Paint";
import { Kit } from "../world/rich/kit";
import { LightState, strongerKey, trimLight } from "../world/rich/light";
import { RichFigure } from "../world/rich/RichFigure";
import { PostToggles, RichPost } from "../world/rich/RichPost";
import { RichSet, zoneMaterial } from "../world/rich/RichSet";
import { PRESET } from "../world/rich/rigs";
import { farSideFill, SetDef, skyDirOf } from "../world/rich/set";
import type { Pose } from "../world/camera";
import { FrameSync, GL, Rig, Shot } from "../world/Toon";
import { walkFeet, walkPoseAt } from "../world/walk";
import type { WalkPlan } from "../world/walk";
import { ACTS, flipFor } from "./acting";
import { CAST } from "./cast";
import { SETS } from "./index";
import { lightAt, RIGS } from "./lightTrack";
import { facingOf, HEIGHT, peopleIn, placesIn, seatOf, standAt, walkOf } from "./people";
import { cameraOf, StoryShot } from "./shots";
import { F } from "./timing";

/**
 * A NEW STORY NORMALLY LEAVES THIS FILE ALONE. It draws whatever the data files say.
 *
 * One shot's canvas. Everything comes from the frame number, so any frame can be drawn
 * alone. `mask` draws only the people, flat red, for scripts/check-text-clear.mjs.
 */

type SceneProps = {
  readonly shot: StoryShot;
  readonly frame: number;
  readonly cam: Shot;
  readonly post?: PostToggles;
  /** 0 to 1 while this shot arrives by depth, or undefined for an opaque picture. */
  readonly arrive?: number;
  readonly mask?: boolean;
  /** With mask: the room in flat colours by kind of surface, for scripts/check-beats.mjs. */
  readonly zones?: boolean;
  /** Use this light instead of the story's, for tuning and comparing rigs. */
  readonly lightOverride?: LightState;
  /** Use these acts instead of the story's, for trying poses and moods. RigTest passes them. */
  readonly actsOverride?: Readonly<Partial<Record<string, readonly Act[]>>>;
};

/** A rig by name, from this story's RIGS or from PRESET. */
export const namedRig = (name: string): LightState => {
  const rig = ({ ...PRESET, ...RIGS } as Readonly<Record<string, LightState>>)[name];
  if (!rig) throw new Error(`No rig named ${name} in RIGS or PRESET.`);
  return rig;
};

/** The nearest a walker gets to this lens, so its canvas is sharp enough for the whole walk. */
const nearestStand = (plan: WalkPlan, lens: readonly [number, number, number]): [number, number, number] => {
  const spots = [plan.start, ...plan.legs.map((leg) => leg.to)];
  const near = spots.reduce((a, b) => (Math.hypot(a[0] - lens[0], a[2] - lens[2]) <= Math.hypot(b[0] - lens[0], b[2] - lens[2]) ? a : b));
  return [near[0], 0, near[2]];
};

/** The set in plain black, so the mask shows only what the real picture shows of a person. */
const SetMatte: React.FC<{ readonly set: SetDef; readonly extra?: StoryShot["build"]; readonly first: Pose; readonly zones: boolean }> = ({ set, extra, first, zones }) => {
  const geos = useMemo(() => {
    const k = new Kit();
    set.build(k, set.palette);
    if (extra) extra(k, first);
    return k.build();
    // Built once per shot, like the set itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [set]);
  const zoneMat = useMemo(() => (zones ? zoneMaterial(set) : null), [zones, set]);
  return (
    <>
      {[...geos.values()].map((geometry, i) => (
        <mesh key={i} geometry={geometry} material={zoneMat ?? undefined}>
          {zoneMat ? null : <meshBasicMaterial color="#000000" side={THREE.DoubleSide} toneMapped={false} />}
        </mesh>
      ))}
    </>
  );
};

export const Scene: React.FC<SceneProps> = ({ shot, frame, cam, post, arrive, mask = false, zones = false, lightOverride, actsOverride }) => {
  const { width, height } = useVideoConfig();
  const set = SETS[shot.set as keyof typeof SETS];
  const lightOf = (f: number) => lightOverride ?? lightAt(f, shot);
  const light = trimLight(lightOf(frame), shot.trim);
  const curtain: readonly [number, number] = [noise2D("curtain-x", frame * 0.012, 0) * 0.07, noise2D("curtain-z", frame * 0.015, 3) * 0.1];
  const clock = F(frame);

  // Fixed for the whole shot, so nothing in the set pops or rebuilds halfway through it.
  const first = cameraOf(shot, shot.s);
  const keyLight = shot.keyLight ?? strongerKey(lightOf(shot.s + shot.D));
  const fillAt = farSideFill(first, shot.focus(shot.s), set.room);
  const keyType = shot.keyType ?? (lightOf(shot.s + shot.D).cone > 0 ? "cone" : "omni");

  const sky = skyDirOf(set, light.skyElev);
  const keyAt: LightV3 = keyLight === "point" ? [light.pointAt[0], light.pointAt[1], light.pointAt[2]] : [sky[0] * 6, 1.3 + sky[1] * 6, sky[2] * 6];

  const people = peopleIn(shot);
  const places = placesIn(shot, frame);

  return (
    <ThreeCanvas width={width} height={height} shadows="percentage" flat gl={GL} camera={{ fov: cam.fov }}>
      <RigProvider rig={FIGURE_RIG} pools={[keyPool(keyAt)]} shadowSrc={[0, 1.36, 0, 1]}>
        <Rig {...cam} />
        {mask ? (
          <SetMatte set={set} extra={shot.build} first={first} zones={zones} />
        ) : (
          <RichSet
            set={set}
            light={light}
            curtain={curtain}
            casters={people.map(([who, placing]) => ({ at: placing.walk ? standAt(shot, who, frame) : seatOf(shot, placing), contact: true, standing: placing.standing || Boolean(placing.walk) }))}
            fillAt={fillAt}
            keyLight={keyLight}
            keyType={keyType}
            extra={shot.build}
            first={first}
            camPos={cam.pos}
          />
        )}
        {people.map(([who, placing], slot) => {
          const seat = seatOf(shot, placing);
          const walk = walkOf(shot, who) ?? undefined;
          const at = standAt(shot, who, frame);
          // A walker keeps one handedness for the whole shot, and one canvas size: a mirror or a resize mid-walk would pop.
          const flip = flipFor(seat, walk ? first.pos : cam.pos);
          const res = figureRes(HEIGHT, walk ? nearestStand(walk, first.pos) : at, first.pos, first.fov);
          return (
            <RichFigure
              key={who}
              set={set}
              light={light}
              at={at}
              camPos={cam.pos}
              height={HEIGHT}
              pointScale={placing.pointScale}
              skyScale={placing.skyScale}
              castCard={!mask && placing.castCard !== false}
              contact={!mask}
              keyLight={keyLight}
              keyType={keyType}
              standing={placing.standing || Boolean(walk)}
              feet={walk ? (walkFeet(walk, frame, walkPoseAt(walk, frame)) ?? undefined) : undefined}
              mask={mask}
            >
              <Character
                kind={who as Kind}
                cast={CAST[who]}
                places={places}
                table={set.table}
                slot={slot}
                res={res}
                position={at}
                height={HEIGHT}
                flip={flip}
                camPos={cam.pos}
                castsShadow={false}
                seated={!placing.standing && !walk}
                walk={walk}
                facing={facingOf(shot, who, frame)}
                lookX={flip ? -16 : 16}
                seed={slot * 1.7}
                clock={clock}
                acts={actsOverride?.[who] ?? ACTS[who]}
                role="focus"
                still={shot.tense}
              />
            </RichFigure>
          );
        })}
        {mask ? <FrameSync /> : <RichPost set={set} focus={shot.focus(frame)} focusBand={shot.focusBand} focusRamp={shot.focusRamp} light={light} toggles={post} arrive={arrive} keyType={keyType} />}
      </RigProvider>
    </ThreeCanvas>
  );
};
