import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Air } from "../template/Air";
import { Caption } from "../template/Caption";
import { dissolveAlpha, poseAt } from "../world/camera";
import { PostToggles } from "../world/rich/RichPost";
import { skyDirOf } from "../world/rich/set";
import { Shot } from "../world/Toon";
import { SETS } from "./index";
import { lightAt } from "./lightTrack";
import { namedRig, Scene } from "./Scene";
import { layersAt, SHOTS } from "./shots";
import { BEDS, HAS_SOUND, SFX } from "./sound";
import { BEATS, CAPTION_WORDS, FADE_FROM, STORY_ID, TOTAL_FRAMES } from "./timing";

/**
 * A NEW STORY NORMALLY LEAVES THIS FILE ALONE, apart from STORY_ID in timing.ts.
 *
 * The film: shots laid over each other in dissolves, a fade to black at the end, the
 * captions on top, and the voice and sound underneath.
 */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sine = Easing.inOut(Easing.sin);

const Sfx: React.FC<{ readonly at: number; readonly file: string; readonly volume: number }> = ({ at, file, volume }) => (
  <Sequence name={file} from={at} layout="none">
    <Audio src={staticFile(`audio/${file}.wav`)} volume={volume} />
  </Sequence>
);

type Props = {
  /** Draw one shot only, without its dissolves, for tuning a frame. */
  readonly debugShot?: string;
  /** Replace the camera, for tuning a frame. */
  readonly debugCam?: Shot;
  /** Light every shot with this rig at full power, by name from RIGS or PRESET, for tuning and for scripts/check-beats.mjs. */
  readonly debugRig?: string;
  /** Turn parts of the finishing chain off. */
  readonly post?: PostToggles;
};

export const Starter: React.FC<Props> = ({ debugCam, debugShot, debugRig, post }) => {
  const frame = useCurrentFrame();
  const fading = frame >= FADE_FROM;
  const debug = debugShot !== undefined;
  const layers = debug ? SHOTS.filter((shot) => shot.id === debugShot) : layersAt(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0F0D2C" }}>
      {layers.map((shot) => {
        const alpha = debug ? 1 : dissolveAlpha(frame, shot.s, shot.D);
        // A depth-ordered arrival writes its own alpha, so its layer stays opaque while it comes in.
        const arriving = Boolean(shot.arrive) && alpha < 1;
        return (
          <AbsoluteFill key={shot.id} style={{ isolation: "isolate", opacity: arriving ? 1 : alpha }}>
            <Scene shot={shot} frame={frame} cam={debugCam ?? poseAt(shot.segs, frame)} post={post} arrive={arriving ? (frame - shot.s) / shot.D : undefined} lightOverride={debugRig ? namedRig(debugRig) : undefined} />
            {shot.air ? (
              <AbsoluteFill style={{ opacity: arriving ? alpha : 1 }}>
                <Air frame={frame} pose={poseAt(shot.segs, frame)} first={poseAt(shot.segs, shot.s)} moonDir={shot.air.moon ? skyDirOf(SETS[shot.set as keyof typeof SETS], lightAt(frame, shot).skyElev) : null} moon={shot.air.moon ?? 0} mist={shot.air.mist ?? 1} fire={shot.air.fire ?? false} />
              </AbsoluteFill>
            ) : null}
          </AbsoluteFill>
        );
      })}

      {fading ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#000000",
            opacity: interpolate(frame, [FADE_FROM, TOTAL_FRAMES], [0, 1], { ...clamp, easing: sine }),
          }}
        />
      ) : null}

      <Caption words={CAPTION_WORDS} />

      {/*
        VOICE GOES HERE. The starter is silent because every line in beats.json has voice "silent".
        A real line has a voice name there and one file at public/voice/<STORY_ID>/<line id>.mp3.
        Those come from scripts/make-voice.mjs, or from record-take.mjs and cut-take.mjs. Then
        scripts/align-words.mjs writes words.json from them, and voice.json holds their lengths.
      */}
      {BEATS.filter((beat) => beat.voice !== "silent").map((beat) => (
        <Sequence key={beat.id} name={`Voice ${beat.id}`} from={Math.round(beat.from * 30)} layout="none">
          <Audio src={staticFile(`voice/${STORY_ID}/${beat.id}.mp3`)} volume={1} />
        </Sequence>
      ))}

      {HAS_SOUND ? BEDS.map((bed) => <Audio key={bed.file} src={staticFile(`audio/${bed.file}.wav`)} volume={bed.volume} />) : null}
      {HAS_SOUND ? SFX.map((sfx, i) => <Sfx key={`${sfx.file}-${i}`} {...sfx} />) : null}
    </AbsoluteFill>
  );
};
