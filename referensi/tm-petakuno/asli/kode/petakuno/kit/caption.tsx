/**
 * Caption kertas di bawah peta: satu frasa pendek tampil, kata demi kata menyala mengikuti waktu (VO atau ketukan).
 * Kata berawalan * berwarna merah (kata kunci). Ukuran 74 px, area y 1228-1438 di layar (aman untuk HP dan UI reels).
 *
 * TANPA VO (default untuk pembeli): tulis baris dengan frame mulai; kata dibagi rata.
 *   const CAPS = capsFromLines([{ at: 0, text: "Celah *sempit ini..." }, { at: 75, text: "jalan *pintas kapal" }], END);
 * DENGAN VO: setelah pembeli punya waktu kata (f0 per kata, frame 30 fps), ganti ke capsFromWords. Teks layar tidak berubah.
 *   const CAPS = capsFromWords(VO, PHRASES, END);
 */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { FONT, INK, RED } from "./palette";

export type Cap = { start: number; end: number; words: { t: string; red: boolean; f0: number }[] };

const word = (t: string, f0: number) => ({ t: t.replace(/^\*/, ""), red: t.startsWith("*"), f0 });

/** Baris berwaktu tanpa VO. perWord = jarak antarkata (frame), default 5. */
export const capsFromLines = (lines: { at: number; text: string; perWord?: number }[], end: number): Cap[] => {
  const out: Cap[] = lines.map((l) => {
    const ws = l.text.split(/\s+/).filter(Boolean);
    return { start: l.at - 4, end: 0, words: ws.map((t, i) => word(t, l.at + i * (l.perWord ?? 5))) };
  });
  out.forEach((c, i) => (c.end = i < out.length - 1 ? out[i + 1].start : end));
  return out;
};

/** Dari waktu kata VO: clips = [{ k, words: [{ f0 }] }], phrases[k] = frasa (array kata, * = merah) yang jumlah katanya sama. */
export const capsFromWords = (
  clips: readonly { k: string; words: readonly { f0: number }[] }[],
  phrases: Record<string, string[][]>,
  end: number,
): Cap[] => {
  const out: Cap[] = [];
  for (const clip of clips) {
    let wi = 0;
    for (const ph of phrases[clip.k]) {
      const words = ph.map((t) => word(t, clip.words[wi++].f0));
      out.push({ start: words[0].f0 - 4, end: 0, words });
    }
  }
  out.forEach((c, i) => (c.end = i < out.length - 1 ? out[i + 1].start : end));
  return out;
};

/** Kotak caption kertas. hideAt = frame caption hilang (pudar 6 frame). */
export const Caption: React.FC<{ frame: number; caps: Cap[]; hideAt: number; top?: number; size?: number }> = ({ frame, caps, hideAt, top = 1228, size = 74 }) => {
  if (frame >= hideAt + 4) return null;
  const cap = caps.find((c) => frame >= c.start && frame < c.end) ?? (frame < caps[0].start ? caps[0] : null);
  const outFade = 1 - ramp(frame, hideAt - 2, hideAt + 4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, height: 210, display: "flex", alignItems: "center", justifyContent: "center", opacity: outFade }}>
      <div
        style={{
          position: "relative",
          maxWidth: 1000,
          padding: "20px 40px 26px",
          background: "linear-gradient(180deg, #f2e4c0 0%, #ead7a8 100%)",
          border: `3px solid ${INK}`,
          outline: `1px solid ${INK}`,
          outlineOffset: -10,
          boxShadow: "0 10px 26px rgba(20,10,3,0.55), inset 0 0 40px rgba(120,70,20,0.28)",
          transform: "rotate(-0.8deg)",
          borderRadius: 4,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 20, rowGap: 0, lineHeight: 1.1 }}>
          {cap
            ? cap.words.map((w, i) => {
                const p = i === 0 ? ramp(frame, cap.start, cap.start + 3, Easing.out(Easing.quad)) : ramp(frame, w.f0 - 4, w.f0 + 1, Easing.out(Easing.quad));
                return (
                  <span
                    key={`${cap.start}-${i}`}
                    style={{
                      fontFamily: FONT.fell,
                      fontSize: size,
                      color: w.red ? RED : INK,
                      opacity: 0.12 + 0.88 * p,
                      filter: `blur(${(1 - p) * 3}px)`,
                      transform: `translateY(${(1 - p) * 8}px)`,
                      display: "inline-block",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {w.t}
                  </span>
                );
              })
            : null}
        </div>
      </div>
    </div>
  );
};

/** Label merek kecil di bawah caption (y 1462). grow = frame mulai membesar (16 frame). */
export const BrandTag: React.FC<{ frame: number; text: string; grow?: number; hideAt?: number; top?: number }> = ({ frame, text, grow = 50, hideAt = 99999, top = 1462 }) => {
  const g = ramp(frame, grow, grow + 16);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: frame >= hideAt ? 0 : 0.5 + 0.5 * g }}>
      <div
        style={{
          fontFamily: FONT.cinzel,
          fontWeight: 700,
          fontSize: 24 + 12 * g,
          letterSpacing: 3,
          color: "#f6e7c2",
          background: `rgba(30,18,8,${0.35 + 0.49 * g})`,
          padding: "5px 20px 7px",
          borderRadius: 4,
          border: "1.5px solid rgba(240,223,182,0.5)",
        }}
      >
        {text}
      </div>
    </div>
  );
};
