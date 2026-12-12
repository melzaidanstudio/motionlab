import React from "react";
import { C, DISPLAY, LIGHT, vf } from "./tokens";
import { E, clamp01, lerp, rnd } from "./motion";

/**
 * Word: kata display (Archivo variabel). wght 100-900, wdth 62-125 boleh dianimasikan per frame.
 * lineHeight dibuat rapat (0.8) supaya kata bisa ditumpuk seperti balok.
 */
export const Word: React.FC<{
  children: React.ReactNode;
  size: number;
  wght?: number;
  wdth?: number;
  color?: string;
  tracking?: number;
  outline?: number;
  style?: React.CSSProperties;
}> = ({ children, size, wght = 900, wdth = 100, color = C.paper, tracking = -0.02, outline, style }) => (
  <div
    style={{
      fontFamily: DISPLAY,
      fontSize: size,
      fontVariationSettings: vf(wght, wdth),
      lineHeight: 0.8,
      letterSpacing: `${tracking}em`,
      color: outline ? "transparent" : color,
      WebkitTextStroke: outline ? `${outline}px ${color}` : undefined,
      textTransform: "uppercase",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

/** Light: suara kecil miring tipis (Newsreader italic). Dipakai di samping Word, tidak pernah kapital semua. */
export const Light: React.FC<{ children: React.ReactNode; size: number; color?: string; wght?: number; style?: React.CSSProperties }> = ({
  children,
  size,
  color = C.paper,
  wght = 300,
  style,
}) => (
  <div style={{ fontFamily: LIGHT, fontStyle: "italic", fontSize: size, fontWeight: wght, lineHeight: 1.05, color, whiteSpace: "nowrap", ...style }}>
    {children}
  </div>
);

/**
 * Slam: anak datang dari besar (from) ke 1 dalam `dur` frame, mengendap. t = frame - mulai.
 * Sebelum mulai tidak tampil. Pakai shake() di kamera pada frame mulai+dur untuk efek benturan.
 */
export const Slam: React.FC<{ t: number; dur?: number; from?: number; children: React.ReactNode; out?: number }> = ({ t, dur = 8, from = 2.6, children, out = 0 }) => {
  if (t < 0) return null;
  const p = E.slam(clamp01(t / dur));
  const s = lerp(from, 1, p);
  const o = clamp01(0.55 + t / 4) * (1 - out);
  return <div style={{ transform: `scale(${s})`, opacity: o, transformOrigin: "50% 60%" }}>{children}</div>;
};

/**
 * MaskLine: teks naik dari balik garis potong (mask reveal), lalu bisa keluar ke atas.
 * inT/outT 0..1.
 */
export const MaskLine: React.FC<{ inT: number; outT?: number; children: React.ReactNode; pad?: number }> = ({ inT, outT = 0, children, pad = 0.12 }) => {
  const a = E.soft(clamp01(inT));
  const b = E.exit(clamp01(outT));
  const y = (1 - a) * 110 - b * 110;
  return (
    <div style={{ overflow: "hidden", padding: `${pad}em 0.15em`, margin: `-${pad}em -0.15em` }}>
      <div style={{ transform: `translateY(${y}%)` }}>{children}</div>
    </div>
  );
};

export type LetterPose = { x?: number; y?: number; r?: number; s?: number; o?: number; ry?: number; wght?: number; wdth?: number; color?: string };

/**
 * Letters: kata dipecah per huruf. pose(i, n, ch) memberi transformasi tiap huruf.
 * Tata letak alami tetap dari flex, transformasi ditambahkan di atasnya,
 * jadi huruf bisa berpencar lalu kembali tepat ke tempatnya.
 */
export const Letters: React.FC<{
  text: string;
  size: number;
  wght?: number;
  wdth?: number;
  color?: string;
  tracking?: number;
  pose: (i: number, n: number, ch: string) => LetterPose;
}> = ({ text, size, wght = 900, wdth = 100, color = C.paper, tracking = -0.02, pose }) => {
  const chars = [...text];
  return (
    <div style={{ display: "flex", alignItems: "flex-end" }}>
      {chars.map((ch, i) => {
        const p = pose(i, chars.length, ch);
        return (
          <div
            key={i}
            style={{
              fontFamily: DISPLAY,
              fontSize: size,
              lineHeight: 0.8,
              letterSpacing: `${tracking}em`,
              fontVariationSettings: vf(p.wght ?? wght, p.wdth ?? wdth),
              color: p.color ?? color,
              textTransform: "uppercase",
              whiteSpace: "pre",
              opacity: p.o ?? 1,
              transform: `translate(${p.x ?? 0}px, ${p.y ?? 0}px) rotate(${p.r ?? 0}deg) rotateY(${p.ry ?? 0}deg) scale(${p.s ?? 1})`,
              transformOrigin: "50% 70%",
            }}
          >
            {ch}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Pose siap pakai: berpencar (t 0 -> 1 = di tempat -> terlempar) dengan arah acak tetap per huruf.
 * Kebalikannya (huruf berkumpul) = scatterPose(seed, 1 - t).
 */
export const scatterPose = (seed: string, t: number, dist = 900) => (i: number): LetterPose => {
  const k = E.exit(clamp01(t));
  const ax = rnd(`${seed}x${i}`);
  const ay = rnd(`${seed}y${i}`);
  const ar = rnd(`${seed}r${i}`);
  return { x: ax * dist * k, y: ay * dist * 0.8 * k - k * 120, r: ar * 160 * k, s: 1 - 0.4 * k, o: 1 - clamp01((t - 0.55) / 0.45) };
};

/**
 * Flip: kata dipasang seperti anak tangga, berengsel di tepi bawah, berputar 3D dari tegak lurus
 * (rotateX -100deg) ke datar menghadap kamera. t 0..1.
 */
export const Flip: React.FC<{ t: number; children: React.ReactNode; axis?: "x" | "y" }> = ({ t, children, axis = "x" }) => {
  if (t <= 0) return null;
  const p = E.pop(clamp01(t));
  const a = lerp(-100, 0, p);
  return (
    <div style={{ perspective: 1200 }}>
      <div style={{ transform: axis === "x" ? `rotateX(${a}deg)` : `rotateY(${a}deg)`, transformOrigin: axis === "x" ? "50% 100%" : "0% 50%", opacity: clamp01(t * 4) }}>
        {children}
      </div>
    </div>
  );
};
