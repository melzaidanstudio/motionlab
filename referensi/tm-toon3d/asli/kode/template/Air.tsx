import { useId } from "react";
import { AbsoluteFill, random } from "remotion";
import type { Pose } from "../world/camera";

type V3 = readonly [number, number, number];

/** The lens's axes on a frame. */
const axesOf = (p: Pose) => {
  const d = [p.look[0] - p.pos[0], p.look[1] - p.pos[1], p.look[2] - p.pos[2]];
  const n = Math.hypot(d[0], d[1], d[2]) || 1;
  const f = [d[0] / n, d[1] / n, d[2] / n];
  const rn = Math.hypot(f[0], f[2]) || 1;
  const r = [-f[2] / rn, 0, f[0] / rn];
  const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  return { f, r, u, focal: 1920 / (2 * Math.tan((p.fov * Math.PI) / 360)) };
};

const dot = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Where a direction in the sky lands on the frame, or null when the lens looks the other way. */
const skyOnFrame = (p: Pose, dir: V3) => {
  const { f, r, u, focal } = axesOf(p);
  const z = dot(dir, f);
  if (z <= 0.05) return null;
  return { x: 540 + (dot(dir, r) * focal) / z, y: 960 - (dot(dir, u) * focal) / z };
};

type AirProps = {
  readonly frame: number;
  /** The lens on this frame, and on the shot's first frame. */
  readonly pose: Pose;
  readonly first: Pose;
  /** Toward the moon: skyDirOf(set, rig.skyElev). null for no shafts. */
  readonly moonDir?: V3 | null;
  /** 0 to 1, how strong the shafts and halo are. */
  readonly moon?: number;
  /** 0 to 1, how much mist. Lower it where a low band of mist would lie over a person. */
  readonly mist?: number;
  /** Fire light rising from below the frame, with embers instead of dust. */
  readonly fire?: boolean;
};

/**
 * Light in the air, drawn over the picture: shafts and a halo from the moon, slow banks of
 * mist, and motes or embers that sit at real places in the air, so near ones slide past
 * faster than far ones. Mount it inside a shot's layer, after the Scene. See references/light-rigs.md.
 */
export const Air: React.FC<AirProps> = ({ frame, pose, first, moonDir = null, moon = 1, mist = 1, fire = false }) => {
  // Two shots overlap in a dissolve, so each needs its own gradient ids.
  const uid = useId().replace(/:/g, "");
  const tone = fire ? "226,186,140" : "188,226,212";
  const at = moon > 0 && moonDir ? skyOnFrame(pose, moonDir) : null;
  const { f, r, u, focal } = axesOf(pose);
  const anchor = first.look;
  const see = (q: V3) => {
    const v = [q[0] - pose.pos[0], q[1] - pose.pos[1], q[2] - pose.pos[2]];
    const z = dot(v, f);
    if (z < 0.6) return null;
    const px = focal / z;
    return { x: 540 + dot(v, r) * px, y: 960 - dot(v, u) * px, px };
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {at ? (
        <AbsoluteFill style={{ mixBlendMode: "screen" }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            <defs>
              <filter id={`airShaft${uid}`} x="-30%" y="-10%" width="160%" height="120%">
                <feGaussianBlur stdDeviation="20" />
              </filter>
              <linearGradient id={`airFall${uid}`} x1="0" y1={at.y} x2="0" y2="1320" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#CFEFE6" stopOpacity={0.34 * moon} />
                <stop offset="0.6" stopColor="#BFE6DC" stopOpacity={0.12 * moon} />
                <stop offset="1" stopColor="#BFE6DC" stopOpacity={0} />
              </linearGradient>
              <radialGradient id={`airHalo${uid}`} cx={at.x} cy={at.y} r={430} gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#E6FBF2" stopOpacity={0.16 * moon} />
                <stop offset="0.35" stopColor="#BFE6DC" stopOpacity={0.08 * moon} />
                <stop offset="1" stopColor="#BFE6DC" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect width={1080} height={1920} fill={`url(#airHalo${uid})`} />
            <g filter={`url(#airShaft${uid})`}>
              {[-0.34, -0.14, 0.04, 0.24, 0.44].map((a, i) => {
                const breathe = 0.72 + 0.28 * Math.sin(frame * 0.012 + i * 2.1);
                const w = 0.035 + random("sw" + i) * 0.05;
                const len = 1500;
                const pt = (t: number) => `${at.x + Math.sin(a + t) * len} ${at.y + Math.cos(a + t) * len}`;
                return <path key={i} d={`M ${at.x} ${at.y} L ${pt(-w)} L ${pt(w)} Z`} fill={`url(#airFall${uid})`} opacity={breathe} />;
              })}
            </g>
          </svg>
        </AbsoluteFill>
      ) : null}
      {fire ? (
        <AbsoluteFill
          style={{
            mixBlendMode: "screen",
            background: `radial-gradient(ellipse 980px 560px at 50% 106%, rgba(255,136,56,${(0.24 + 0.06 * Math.sin(frame * 0.5)).toFixed(3)}) 0%, rgba(255,120,40,0) 72%)`,
          }}
        />
      ) : null}
      {(fire ? [] : Array.from({ length: 7 }, (_, i) => i)).map((i) => {
        const w = 760 + random("aw" + i) * 620;
        const speed = 0.45 + random("as" + i) * 0.7;
        const x = ((random("ax" + i) * 1800 + frame * speed * (i % 2 ? 1 : -1)) % 1800) - 620;
        const y = 960 + random("ay" + i) * 220 + Math.sin(frame * 0.021 + i * 1.7) * 26;
        const a = ((0.07 + random("aa" + i) * 0.09) * (0.72 + 0.28 * Math.sin(frame * 0.034 + i * 2.3)) * mist).toFixed(4);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: 240, borderRadius: "50%", background: `radial-gradient(ellipse at center, rgba(${tone},${a}) 0%, rgba(${tone},0) 70%)` }} />;
      })}
      {Array.from({ length: 70 }, (_, i) => {
        const t = frame * (0.2 + random("mt" + i) * 0.4) * (fire ? 2.4 : 1) + random("mo" + i) * 1500;
        const seen = see([anchor[0] + (random("mx" + i) - 0.5) * 11 + Math.sin(t * 0.02 + i) * 0.14, 0.15 + ((t * 0.006) % 4.2), anchor[2] + (random("mz" + i) - 0.5) * 11 + Math.cos(t * 0.017 + i * 1.3) * 0.14]);
        if (!seen) return null;
        const size = ((fire ? 2.4 : 1.6) + random("mr" + i) * 2.6) * Math.min(2.1, Math.max(0.45, seen.px / 260));
        const a = (0.3 + 0.4 * Math.abs(Math.sin(t * 0.05 + i))) * Math.min(1, seen.px / 170);
        return <div key={"m" + i} style={{ position: "absolute", left: seen.x, top: seen.y, width: size * 2, height: size * 2, borderRadius: "50%", background: fire ? `rgba(255,168,92,${a})` : `rgba(246,240,206,${a})` }} />;
      })}
    </AbsoluteFill>
  );
};
