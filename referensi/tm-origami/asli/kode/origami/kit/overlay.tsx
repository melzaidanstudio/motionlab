/**
 * Lapisan DOM gaya Origami:
 * - LabelKertas: label kecil dari pita kertas yang MEMBUKA lipatannya (judul mini atau kalimat penutup);
 * - SapuanKertas: transisi = selembar kertas lebar menyapu layar dengan sudut terlipat (punggung putih terlihat);
 *   kamera boleh pindah tepat saat layar tertutup penuh;
 * - SeratLayar: serat kertas sangat halus di atas seluruh gambar + vignette lembut.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { PAPER_FONT } from "./fonts";
import { clamp, easeBack, easeIO, ramp } from "./motion";

const NOISE = (seed: number, freq = 0.9, alpha = 0.5) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' seed='${seed}'/><feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.33  0 0 0 ${alpha} 0'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>`,
  )}")`;

/**
 * Label pita kertas. Membuka dari tengah seperti lembar yang dibuka lipatannya (scaleX dua panel),
 * menutup lagi di akhir. `y` = posisi tengah label (px dari atas, 1920 tinggi).
 */
export const PaperLabel: React.FC<{
  f: number;
  start: number;
  end: number;
  text: string;
  y: number;
  size?: number;
  color?: string;
  ink?: string;
  sub?: string;
}> = ({ f, start, end, text, y, size = 58, color = "#fbf7ee", ink = "#2b2a33", sub }) => {
  const open = ramp(f, start, start + 14, easeBack) * (1 - ramp(f, end - 10, end, easeIO));
  if (open <= 0.001) return null;
  const fold = clamp(open);
  const tilt = (1 - fold) * 70;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: y,
          transform: `translate(-50%, -50%) perspective(900px) rotateX(${tilt}deg) scale(${0.6 + 0.4 * fold})`,
          opacity: clamp(open * 1.6),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            padding: `${size * 0.32}px ${size * 0.75}px ${size * 0.36}px`,
            background: `linear-gradient(90deg, rgba(0,0,0,0.0) 49.6%, rgba(90,70,50,0.13) 50%, rgba(255,255,255,0.5) 50.5%, rgba(0,0,0,0) 51%), linear-gradient(180deg, ${color}, ${color})`,
            boxShadow: "0 10px 22px rgba(60,45,30,0.22), 0 2px 0 rgba(255,255,255,0.6) inset",
            clipPath: "polygon(0 0, 100% 0, 97% 50%, 100% 100%, 0 100%, 3% 50%)",
            fontFamily: PAPER_FONT,
            fontWeight: 700,
            fontSize: size,
            color: ink,
            letterSpacing: size * 0.02,
            whiteSpace: "nowrap",
          }}
        >
          <div style={{ position: "absolute", inset: 0, backgroundImage: NOISE(3, 0.8, 0.35), mixBlendMode: "multiply", opacity: 0.6 }} />
          <span style={{ position: "relative" }}>{text}</span>
        </div>
        {sub ? (
          <div style={{ marginTop: 10, fontFamily: PAPER_FONT, fontWeight: 500, fontSize: size * 0.5, color: ink, opacity: 0.75 }}>{sub}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Sapuan kertas: lembar krem lebar meluncur diagonal dari kanan ke kiri, menutup layar penuh di `mid`.
 * Panjang total = 2 * half frame. Pindahkan kamera/shot TEPAT di `mid`.
 */
export const PaperSweep: React.FC<{ f: number; mid: number; half?: number; color?: string }> = ({ f, mid, half = 9, color = "#f4ecdc" }) => {
  if (f < mid - half || f > mid + half) return null;
  const p = (f - (mid - half)) / (2 * half); // 0..1
  const e = easeIO(p);
  const x = (1 - e * 2) * 2600; // +2600 -> -2600
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: -1000,
          top: -1000,
          width: 3080,
          height: 3920,
          transform: `translateX(${x}px) rotate(-14deg)`,
          background: color,
          boxShadow: "-40px 0 60px rgba(60,40,20,0.28)",
        }}
      >
        <div style={{ position: "absolute", inset: 0, backgroundImage: NOISE(7, 0.7, 0.45), mixBlendMode: "multiply" }} />
        {/* bekas lipatan di tengah lembar */}
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 3, background: "rgba(110,85,60,0.18)", boxShadow: "4px 0 0 rgba(255,255,255,0.55)" }} />
        {/* sudut terlipat di tepi depan: punggung putih */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 1500,
            width: 380,
            height: 380,
            background: "linear-gradient(135deg, #fffdf8 0%, #efe7d8 100%)",
            clipPath: "polygon(0 0, 100% 0, 0 100%)",
            boxShadow: "0 0 0 rgba(0,0,0,0)",
            filter: "drop-shadow(10px 10px 12px rgba(60,40,20,0.3))",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Serat halus di atas seluruh layar + vignette hangat. */
export const PaperGrain: React.FC<{ strength?: number }> = ({ strength = 0.22 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundImage: NOISE(11, 0.85, 0.5), mixBlendMode: "multiply", opacity: strength }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 48%, rgba(0,0,0,0) 60%, rgba(70,50,30,0.22) 100%)" }} />
  </AbsoluteFill>
);
