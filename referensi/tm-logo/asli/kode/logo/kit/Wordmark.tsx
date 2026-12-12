/**
 * Nama merek + tagline di bawah logo. Tiga cara masuk, satu per resep:
 * - "glow": huruf menyala dari kabur (resep garis, latar gelap)
 * - "slide": huruf naik dari balik masker satu per satu (resep kepingan, latar terang)
 * - "metal": huruf berkilau emas dengan sapuan cahaya (resep 3D)
 */
import React from "react";
import { BRAND, SANS } from "./fonts";
import { clamp01, OUT, ramp, type layout } from "./spec";

type L = ReturnType<typeof layout>;

export const Wordmark: React.FC<{
  name: string;
  tagline: string;
  frame: number;
  from: number;
  lay: L;
  mode: "glow" | "slide" | "metal";
  color: string;
  tagColor: string;
  accent: string;
  /** Geser vertikal tambahan (px). */
  dy?: number;
}> = ({ name, tagline, frame, from, lay, mode, color, tagColor, accent, dy = 0 }) => {
  const chars = [...name];
  const per = mode === "slide" ? 2.2 : 1.8;
  const tagFrom = from + chars.length * per + 6;
  const tagT = ramp(frame, tagFrom, tagFrom + 16, OUT);
  const sweep = ramp(frame, tagFrom + 4, tagFrom + 34, (t) => t);
  const metalBg =
    `linear-gradient(100deg, #8a5a2b 0%, #e9c38a 28%, #fff6dc ${18 + sweep * 80}%, #e9c38a ${30 + sweep * 80}%, #a8743d 100%)`;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: lay.textLeft ?? 0,
          right: lay.textLeft === undefined ? 0 : undefined,
          top: lay.nameY + dy,
          height: lay.nameSize * 1.3,
          textAlign: lay.textLeft === undefined ? "center" : "left",
          fontFamily: BRAND,
          fontWeight: 600,
          fontSize: lay.nameSize,
          lineHeight: 1.2,
          letterSpacing: lay.nameSize * -0.01,
          overflow: mode === "slide" ? "hidden" : "visible",
          whiteSpace: "pre",
        }}
      >
        {chars.map((c, i) => {
          const t = ramp(frame, from + i * per, from + i * per + 14, OUT);
          const style: React.CSSProperties = { display: "inline-block", color };
          if (mode === "glow") {
            style.opacity = t;
            style.filter = `blur(${(1 - t) * 14}px)`;
            style.textShadow = `0 0 ${lay.nameSize * 0.35 * (1.2 - t * 0.7)}px ${accent}`;
            style.transform = `translateY(${(1 - t) * lay.nameSize * 0.15}px)`;
          } else if (mode === "slide") {
            style.transform = `translateY(${(1 - t) * 110}%) rotate(${(1 - t) * 8}deg)`;
          } else {
            style.opacity = clamp01(t * 1.4);
            style.transform = `translateY(${(1 - t) * lay.nameSize * 0.25}px) scale(${0.92 + 0.08 * t})`;
            style.backgroundImage = metalBg;
            style.backgroundSize = `${lay.nameSize * chars.length * 0.62}px 100%`;
            style.backgroundPosition = `${-i * lay.nameSize * 0.62}px 0`;
            style.WebkitBackgroundClip = "text";
            style.backgroundClip = "text";
            style.color = "transparent";
            style.filter = `drop-shadow(0 ${lay.nameSize * 0.04}px ${lay.nameSize * 0.06}px rgba(0,0,0,0.55))`;
          }
          return (
            <span key={i} style={style}>
              {c}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: lay.textLeft ?? 0,
          right: lay.textLeft === undefined ? 0 : undefined,
          top: lay.tagY + dy,
          textAlign: lay.textLeft === undefined ? "center" : "left",
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: lay.tagSize,
          letterSpacing: lay.tagSize * 0.06,
          color: tagColor,
          opacity: tagT,
          transform: `translateY(${(1 - tagT) * 18}px)`,
        }}
      >
        <span
          style={{
            display: lay.textLeft === undefined ? "inline-block" : "none",
            width: lay.tagSize * 1.6 * tagT,
            height: 3 * lay.unit,
            background: accent,
            verticalAlign: "middle",
            marginRight: lay.tagSize * 0.5,
            borderRadius: 2,
          }}
        />
        {tagline}
        <span
          style={{
            display: lay.textLeft === undefined ? "inline-block" : "none",
            width: lay.tagSize * 1.6 * tagT,
            height: 3 * lay.unit,
            background: accent,
            verticalAlign: "middle",
            marginLeft: lay.tagSize * 0.5,
            borderRadius: 2,
          }}
        />
      </div>
    </>
  );
};
