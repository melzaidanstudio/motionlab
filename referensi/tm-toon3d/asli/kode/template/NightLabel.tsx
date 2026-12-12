import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, FONT } from "./theme";

type Props = {
  readonly label: string;
  readonly minutesToSubuh: number;
};

const FADE = 5;
/** Below the top 14% of the frame, which Reels overlays can reach. */
const SAFE_TOP = 280;

/**
 * The deadline, as a small paper note at the top of the picture, clear of heads.
 * Mount it in a short Sequence at a story beat. It fades within that Sequence.
 */
export const NightLabel: React.FC<Props> = ({ label, minutesToSubuh }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const opacity = interpolate(frame, [0, FADE, durationInFrames - FADE, durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{ position: "absolute", top: SAFE_TOP, left: 0, right: 0, display: "flex", justifyContent: "center", opacity }}
    >
      <div
        style={{
          padding: "8px 28px 6px",
          rotate: "-1.2deg",
          background: COLOR.paper,
          border: `5px solid ${COLOR.ink}`,
          borderRadius: 12,
          textAlign: "center",
          fontFamily: FONT.body,
          color: COLOR.ink,
          lineHeight: 1.1,
        }}
      >
        <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 3, color: COLOR.ember }}>{label}</div>
        <div style={{ fontWeight: 800, fontSize: 40 }}>
          {Math.floor(minutesToSubuh / 60)} jam {minutesToSubuh % 60} menit lagi subuh
        </div>
      </div>
    </div>
  );
};
