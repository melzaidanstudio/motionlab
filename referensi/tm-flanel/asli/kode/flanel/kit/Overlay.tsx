/**
 * Lapisan 2D gaya flanel: tambalan caption berbordir (huruf satin-stitch), lencana langkah berupa
 * lingkaran flanel berjahit feston, label kecil bertali benang, kata bunyi, tirai kain bergerigi (transisi),
 * dan vinyet hangat. Semua pop-in memakai frame on twos.
 */
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadBaloo } from "@remotion/google-fonts/Baloo2";
import { loadFont as loadHand } from "@remotion/google-fonts/PatrickHand";
import { fibreTexture } from "./felt";
import { H, W, popIn, ramp, twos } from "./motion";

const baloo = loadBaloo("normal", { weights: ["700", "800"], subsets: ["latin"] });
const hand = loadHand("normal", { weights: ["400"], subsets: ["latin"] });
export const FONT = baloo.fontFamily;
export const FONT_HAND = hand.fontFamily;

/** Data-URL tekstur serat untuk latar CSS (dikali warna lewat blend multiply). */
const useFibreUrl = (): string => useMemo(() => {
  const t = fibreTexture();
  const c = t?.image as HTMLCanvasElement | undefined;
  return c ? c.toDataURL("image/png") : "";
}, []);

const feltBg = (color: string, url: string, size = 260): React.CSSProperties => ({
  backgroundColor: color,
  backgroundImage: url ? `url(${url})` : undefined,
  backgroundSize: `${size}px ${size}px`,
  backgroundBlendMode: "multiply",
});

/** Huruf bordir satin: isi garis-garis miring benang + garis tepi gelap + bayang timbul. */
export const stitchText = (thread: string, shade: string, edge: string, size: number): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 1.02,
  backgroundImage: `repeating-linear-gradient(62deg, ${thread} 0px, ${thread} 3px, ${shade} 3px, ${shade} 4.5px)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextStroke: `${Math.max(2, size * 0.035)}px ${edge}`,
  filter: `drop-shadow(0 ${size * 0.05}px 0 ${edge}66)`,
  letterSpacing: size * 0.01,
});

/** Garis jahit jelujur di dalam tepi kotak (SVG). */
const StitchBorder: React.FC<{ w: number; h: number; r: number; inset?: number; color: string; dash?: string; width?: number }> = ({ w, h, r, inset = 12, color, dash = "16 11", width = 4 }) => (
  <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <rect x={inset} y={inset} width={w - inset * 2} height={h - inset * 2} rx={Math.max(0, r - inset)} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
  </svg>
);

/** Lencana langkah: lingkaran flanel dengan angka bordir dan jahitan feston di tepi. */
export const StepBadge: React.FC<{ n: number | string; size?: number; color?: string; frame: number; at: number }> = ({ n, size = 150, color = "#ef7f6c", frame, at }) => {
  const url = useFibreUrl();
  const s = popIn(twos(frame), at, 8);
  if (s <= 0) return null;
  const legs = 28;
  const rot = (1 - Math.min(1, (twos(frame) - at) / 8)) * -25;
  return (
    <div style={{ width: size, height: size, position: "relative", transform: `scale(${s}) rotate(${rot}deg)`, flexShrink: 0 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", ...feltBg(color, url, 200), boxShadow: "0 8px 0 rgba(90,40,30,0.25), 0 14px 26px rgba(60,30,20,0.25)" }} />
      <svg width={size} height={size} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: legs }, (_, i) => {
          const a = (i / legs) * Math.PI * 2;
          const r0 = size / 2 - 3;
          const r1 = size / 2 - 17;
          const cx = size / 2;
          return <line key={i} x1={cx + Math.cos(a) * r0} y1={cx + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cx + Math.sin(a) * r1} stroke="#fff6e6" strokeWidth={4} strokeLinecap="round" />;
        })}
        <circle cx={size / 2} cy={size / 2} r={size / 2 - 17} fill="none" stroke="#fff6e6" strokeWidth={3.5} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: size * 0.06, ...stitchText("#fff6e6", "#f3dcc4", "#8a2f25", size * 0.56) }}>{n}</div>
    </div>
  );
};

/** Tambalan caption: kain flanel krem dengan huruf bordir, opsional baris kecil di bawah. */
export const CaptionPatch: React.FC<{
  frame: number;
  at: number;
  out?: number;
  title: string;
  sub?: string;
  step?: number | string;
  y?: number;
  color?: string;
  ink?: string;
  tilt?: number;
}> = ({ frame, at, out = 99999, title, sub, step, y = 330, color = "#fff6e4", ink = "#c2493c", tilt = -2 }) => {
  const url = useFibreUrl();
  const f = twos(frame);
  const s = popIn(f, at, 8);
  const gone = ramp(f, out, out + 6);
  if (s <= 0 || gone >= 1) return null;
  const w = 940;
  return (
    <div style={{ position: "absolute", left: (W - w) / 2, top: y, width: w, transform: `translateY(${gone * -40}px) scale(${s * (1 - gone * 0.3)}) rotate(${tilt}deg)`, opacity: 1 - gone, transformOrigin: "50% 50%" }}>
      <div style={{ position: "relative", borderRadius: 40, padding: step !== undefined ? "26px 34px 28px 30px" : "26px 40px 28px", ...feltBg(color, url), boxShadow: "0 9px 0 rgba(120,70,40,0.22), 0 18px 34px rgba(70,40,20,0.28)", display: "flex", alignItems: "center", gap: 26 }}>
        <StitchBorderAuto color={ink} />
        {step !== undefined ? <StepBadge n={step} frame={frame} at={at + 2} size={150} /> : null}
        <div style={{ flex: 1, textAlign: step !== undefined ? "left" : "center" }}>
          <div style={stitchText(ink, shade(ink), "#5a1d16", title.length > 16 ? 70 : 84)}>{title}</div>
          {sub ? <div style={{ fontFamily: FONT_HAND, fontSize: 46, color: "#5a3a2a", marginTop: 6, lineHeight: 1.1 }}>{sub}</div> : null}
        </div>
      </div>
    </div>
  );
};

const shade = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * 0.82);
  const g = Math.round(((n >> 8) & 255) * 0.82);
  const b = Math.round((n & 255) * 0.82);
  return `rgb(${r},${g},${b})`;
};

/** Garis jahit yang mengikuti ukuran kotak induk (pakai inset CSS + border dashed bulat). */
const StitchBorderAuto: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: "absolute", inset: 13, borderRadius: 30, border: `4px dashed ${color}`, opacity: 0.85, pointerEvents: "none" }} />
);

/** Label kecil berbordir (nama bahan) yang menggantung. Posisi layar (x,y) = titik tali. */
export const Tag: React.FC<{ frame: number; at: number; out?: number; x: number; y: number; text: string; color?: string; ink?: string; dir?: 1 | -1 }> = ({
  frame,
  at,
  out = 99999,
  x,
  y,
  text,
  color = "#8fcdbb",
  ink = "#1f4a40",
  dir = 1,
}) => {
  const url = useFibreUrl();
  const f = twos(frame);
  const s = popIn(f, at, 6);
  const gone = ramp(f, out, out + 4);
  if (s <= 0 || gone >= 1) return null;
  const swing = Math.sin((f - at) * 0.35) * 4 * Math.exp(-(f - at) / 14);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s * (1 - gone)}) rotate(${dir * 4 + swing}deg)`, transformOrigin: "0 0" }}>
      <svg width={60} height={70} style={{ position: "absolute", left: -6, top: -6, overflow: "visible" }}>
        <path d={`M6 6 Q ${dir * 30 + 6} 30 ${dir * 22 + 6} 62`} stroke="#fff6e6" strokeWidth={4} fill="none" strokeDasharray="7 5" />
        <circle cx={6} cy={6} r={7} fill="#e8463c" />
      </svg>
      <div style={{ position: "absolute", left: dir > 0 ? 0 : undefined, right: dir < 0 ? -10 : undefined, top: 56, whiteSpace: "nowrap", borderRadius: 22, display: "inline-block", padding: "10px 26px 12px", ...feltBg(color, url, 200), boxShadow: "0 6px 0 rgba(30,60,50,0.25), 0 10px 18px rgba(30,40,30,0.25)" }}>
        <div style={{ position: "absolute", inset: 7, borderRadius: 16, border: `3px dashed ${ink}`, opacity: 0.7 }} />
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, color: ink, lineHeight: 1 }}>{text}</div>
      </div>
    </div>
  );
};

/** Kata bunyi bordir (mis. "kriuk!") dengan semburan garis jahit. */
export const SoundWord: React.FC<{ frame: number; at: number; dur?: number; x: number; y: number; text: string; color?: string; rot?: number }> = ({ frame, at, dur = 26, x, y, text, color = "#f2a93b", rot = -10 }) => {
  const f = twos(frame);
  const s = popIn(f, at, 6);
  const gone = ramp(f, at + dur, at + dur + 6);
  if (s <= 0 || gone >= 1) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s * (1 + gone * 0.3)}) rotate(${rot}deg)`, opacity: 1 - gone }}>
      <svg width={420} height={260} style={{ position: "absolute", left: -210 + 0, top: -130, overflow: "visible" }}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <line key={i} x1={210 + Math.cos(a) * 150} y1={130 + Math.sin(a) * 95} x2={210 + Math.cos(a) * 200} y2={130 + Math.sin(a) * 125} stroke="#fff6e6" strokeWidth={6} strokeDasharray="12 8" strokeLinecap="round" />;
        })}
      </svg>
      <div style={{ position: "relative", ...stitchText(color, shade(color), "#6a2a10", 120), whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

/**
 * Transisi tirai flanel: selembar kain bertepi gerigi (gunting zigzag) dengan jahitan, menyapu layar
 * dari kanan ke kiri. Menutup penuh di frame `mid`. Bisa membawa label besar.
 */
export const FeltWipe: React.FC<{ frame: number; mid: number; color?: string; label?: string; sub?: string; dur?: number; ink?: string }> = ({
  frame,
  mid,
  color = "#ef7f6c",
  label,
  sub,
  dur = 18,
  ink = "#fff6e6",
}) => {
  const url = useFibreUrl();
  const f = twos(frame);
  const a = mid - dur / 2;
  const b = mid + dur / 2;
  if (f < a - 1 || f > b + 1) return null;
  const t = (f - a) / (b - a); // 0..1
  const panelW = W + 260;
  // masuk cepat, tahan sebentar, keluar
  const x = t < 0.42 ? W - (W + 130) * ramp(t, 0, 0.42) : t < 0.58 ? -130 : -130 - panelW * ramp(t, 0.58, 1);
  const teeth = 36;
  const tooth = H / teeth;
  const zig = (side: "L" | "R") => {
    const pts: string[] = [];
    for (let i = 0; i <= teeth; i++) {
      const yy = i * tooth;
      const xx = side === "L" ? (i % 2 ? 0 : 26) : panelW - (i % 2 ? 0 : 26);
      pts.push(`${xx}px ${yy}px`);
    }
    return pts;
  };
  const clip = `polygon(${[...zig("L"), ...zig("R").reverse()].join(",")})`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: x, top: 0, width: panelW, height: H, filter: "drop-shadow(-14px 0 18px rgba(60,30,20,0.35))" }}>
        <div style={{ position: "absolute", inset: 0, clipPath: clip, ...feltBg(color, url, 300) }} />
        <svg width={panelW} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <line x1={58} y1={0} x2={58} y2={H} stroke={ink} strokeWidth={6} strokeDasharray="26 16" strokeLinecap="round" />
          <line x1={panelW - 58} y1={0} x2={panelW - 58} y2={H} stroke={ink} strokeWidth={6} strokeDasharray="26 16" strokeLinecap="round" />
        </svg>
        {label ? (
          <div style={{ position: "absolute", left: 130, width: W, top: 0, height: H, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            {sub ? <div style={{ fontFamily: FONT_HAND, fontSize: 64, color: ink }}>{sub}</div> : null}
            <div style={{ ...stitchText("#fff6e6", "#f1dcc7", "#7a2a20", label.length > 4 ? 190 : 300), textAlign: "center" }}>{label}</div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** Vinyet hangat + sedikit butir kain di seluruh layar. */
export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 80% 65% at 50% 52%, rgba(0,0,0,0) 58%, rgba(70,35,15,0.28) 100%)" }} />
);

export { StitchBorder };
