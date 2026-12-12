import { Composition } from "remotion";
import { CaptionMask } from "./starter/CaptionMask";
import { RigTest } from "./starter/RigTest";
import { Starter } from "./starter/Starter";
import { SHOTS } from "./starter/shots";
import { FPS, TOTAL_FRAMES } from "./starter/timing";
import { ZoneMask } from "./starter/ZoneMask";

/**
 * NEW STORY: point these imports at the new folder. Nothing else changes.
 *
 * Starter is the film. CaptionMask is what scripts/check-text-clear.mjs checks. ZoneMask is
 * what scripts/check-beats.mjs compares. RigTest shows one set under one rig with no story.
 */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Starter" component={Starter} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="CaptionMask" component={CaptionMask} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="ZoneMask" component={ZoneMask} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ debugShot: SHOTS[0].id }} />
    <Composition id="RigTest" component={RigTest} durationInFrames={900} fps={FPS} width={1080} height={1920} defaultProps={{ set: "kitchen", rig: "DUSK" }} />
  </>
);
