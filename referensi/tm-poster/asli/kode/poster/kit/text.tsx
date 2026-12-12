/**
 * Huruf poster.
 * - <Title>: blok judul per poster. Tiap baris muncul tepat di onset kata VO (`at`), terhentak (skala 1.14 -> 1),
 *   lalu kilau cahaya menyapu. Ukuran otomatis diperkecil agar muat 1000 px (fit). Posisi default top 318.
 * - <TitleLine> + <Caption>: gaya pilot (judul tetap + caption kata demi kata di y 1100). Caption = tempat teks VO.
 * - <Billing>: nama merek kecil berjarak lebar di atas judul (y 254).
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { ramp } from "../../../core/ease";
import { CREAM, GOLD, SANS, SERIF } from "./palette";

/** Satu baris judul. grad gold = kata kunci/angka besar, cream = pengantar kecil. */
export type TL = { text: string; at: number; size: number; grad: "gold" | "cream"; spacing?: number };
/** Satu blok judul yang tampil dari `from` sampai `to` (frame). */
export type TitleBlock = { from: number; to: number; lines: TL[]; top?: number };

export const fit = (text: string, size: number, spacing: number) => Math.min(size, Math.floor(1000 / (text.length * (0.78 + spacing))));

export const Title: React.FC<{ f: number; from: number; to: number; lines: TL[]; top?: number }> = ({ f, from, to, lines, top = 318 }) => {
  if (f < from - 1 || f >= to) return null;
  const out = 1 - ramp(f, to - 7, to);
  const zoom = 1 + 0.03 * ramp(f, from, to, Easing.linear);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, opacity: out, transform: `scale(${zoom})` }}>
      {lines.map((ln, i) => {
        const sp = ln.spacing ?? (ln.grad === "cream" ? 0.12 : 0.05);
        const size = fit(ln.text, ln.size, sp);
        const vis = ramp(f, ln.at - 3, ln.at + 4, Easing.out(Easing.quad));
        const t = ramp(f, ln.at - 4, ln.at + 20, Easing.out(Easing.cubic));
        const hit = 1 + 0.14 * (1 - ramp(f, ln.at - 2, ln.at + 10, Easing.out(Easing.cubic)));
        const shine = interpolate(f, [ln.at + 6, ln.at + 60], [-60, 160], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ textAlign: "center", lineHeight: 1.04, marginTop: i && ln.grad === "gold" && lines[i - 1].grad === "cream" ? 12 : 0 }}>
            <div
              style={{
                display: "inline-block",
                fontFamily: SERIF,
                fontWeight: 700,
                fontSize: size,
                letterSpacing: `${sp + (1 - t) * 0.12}em`,
                paddingLeft: `${sp}em`,
                whiteSpace: "nowrap",
                opacity: vis,
                transform: `translateY(${(1 - t) * 18}px) scale(${hit})`,
                backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,255,0.95) ${shine}%, rgba(255,255,255,0) ${shine + 12}%), ${ln.grad === "gold" ? GOLD : CREAM}`,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                filter: "drop-shadow(0 3px 2px rgba(60,10,50,0.6)) drop-shadow(0 8px 22px rgba(40,5,40,0.65))",
              }}
            >
              {ln.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const TitleLine: React.FC<{ text: string; size: number; f: number; delay: number; grad: string; weight: number; spacing: number }> = ({
  text,
  size,
  f,
  delay,
  grad,
  weight,
  spacing,
}) => {
  const t = ramp(f, delay - 4, delay + 20, Easing.out(Easing.cubic));
  const shine = interpolate(f, [delay + 10, delay + 70], [-60, 160], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "relative", textAlign: "center", lineHeight: 1.02, transform: `translateY(${(1 - t) * 18}px)`, opacity: 0.5 + 0.5 * t }}>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: weight,
          fontSize: size,
          letterSpacing: `${spacing + (1 - t) * 0.12}em`,
          backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${shine - 12}%, rgba(255,255,255,0.95) ${shine}%, rgba(255,255,255,0) ${shine + 12}%), ${grad}`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter: "drop-shadow(0 3px 2px rgba(60,10,50,0.55)) drop-shadow(0 8px 22px rgba(40,5,40,0.55))",
          paddingLeft: `${spacing}em`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Caption: React.FC<{ lines: string[]; f: number; from: number; to: number; size?: number; top?: number }> = ({ lines, f, from, to, size = 50, top = 1100 }) => {
  if (f < from - 2 || f > to + 2) return null;
  const out = 1 - ramp(f, to - 12, to);
  let w = 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: out }}>
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: -40,
          height: lines.length * size * 1.3 + 80,
          background: "radial-gradient(ellipse at center, rgba(25,8,35,0.62) 0%, rgba(25,8,35,0) 70%)",
          opacity: ramp(f, from, from + 10),
        }}
      />
      {lines.map((ln, li) => (
        <div key={li} style={{ position: "relative", fontFamily: SANS, fontWeight: 600, fontSize: size, lineHeight: 1.3, color: "#FFF8F0" }}>
          {ln.split(" ").map((word, wi) => {
            const d = from + w++ * 4;
            const t = ramp(f, d, d + 10, Easing.out(Easing.cubic));
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  margin: "0 0.14em",
                  opacity: t,
                  transform: `translateY(${(1 - t) * 14}px)`,
                  filter: `blur(${(1 - t) * 6}px)`,
                  textShadow: "0 2px 4px rgba(30,5,30,0.85), 0 0 22px rgba(30,5,40,0.75)",
                }}
              >
                {word}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Semua blok judul sekaligus (pola dari cerita contoh). */
export const Titles: React.FC<{ f: number; blocks: TitleBlock[] }> = ({ f, blocks }) => (
  <>
    {blocks.map((t, i) => (
      <Title key={i} f={f} from={t.from} to={t.to} lines={t.lines} top={t.top} />
    ))}
  </>
);

/** Nama merek kecil di atas judul. hideFrom = frame mulai memudar (mis. saat CTA membawa merek sendiri). */
export const Billing: React.FC<{ f: number; text: string; hideFrom?: number; top?: number }> = ({ f, text, hideFrom = 1e9, top = 254 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      textAlign: "center",
      fontFamily: SANS,
      fontWeight: 700,
      fontSize: 32,
      letterSpacing: "0.42em",
      paddingLeft: "0.42em",
      color: "#FFEBD0",
      opacity: 0.95 * (1 - ramp(f, hideFrom, hideFrom + 8)),
      textShadow: "0 2px 10px rgba(20,0,20,0.95), 0 0 3px rgba(20,0,20,0.8)",
    }}
  >
    {text}
  </div>
);

/** Label kecil di atas latar gelap (SEKARANG, BUMI, JARAK ...). */
export const Label: React.FC<{ text: string; x: number; y: number; w: number; o?: number; size?: number; color?: string }> = ({ text, x, y, w, o = 1, size = 36, color = "#FFEBD0" }) => (
  <div style={{ position: "absolute", left: x, width: w, top: y, textAlign: "center", opacity: o }}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: "0.12em", color, textShadow: "0 2px 10px rgba(10,0,20,0.95)" }}>{text}</div>
  </div>
);

/** Teks emas serif besar di luar blok Title (label hasil, merek penutup). */
export const GoldText: React.FC<{ text: string; size: number; spacing?: number; o?: number; scale?: number }> = ({ text, size, spacing = 0.04, o = 1, scale = 1 }) => (
  <div
    style={{
      fontFamily: SERIF,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: `${spacing}em`,
      backgroundImage: GOLD,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      filter: "drop-shadow(0 3px 8px rgba(20,0,30,0.9))",
      opacity: o,
      transform: `scale(${scale})`,
    }}
  >
    {text}
  </div>
);
