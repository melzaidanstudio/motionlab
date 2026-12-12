/**
 * Teks buku cerita: serif miring di kertas di bawah vinyet, kata demi kata "meresap" seperti tinta
 * (buram -> tajam), dengan sapuan kuas tipis di bawahnya. Tidak pernah di atas tokoh.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Beat } from "../../core/scenario";
import { ramp } from "../../core/ease";
import { SERIF } from "./fonts";
import { INK } from "./paint";

/** Jendela tampil tiap caption (frame), selaras dengan transisi cat merembes. */
const WINDOWS: [number, number][] = [
  [4, 110],
  [122, 216],
  [230, 340],
];

export const CAPTION_TOP = 1372;

export const Caption: React.FC<{ frame: number; beats: readonly Beat[] }> = ({ frame, beats }) => {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {beats.map((b, i) => {
        const [a, z] = WINDOWS[i];
        if (frame < a - 2 || frame > z + 2) return null;
        const out = 1 - ramp(frame, z - 10, z);
        const words = b.caption.split(" ");
        const swash = ramp(frame, a + 2, a + 22);
        return (
          <div
            key={b.id}
            style={{
              position: "absolute",
              left: 70,
              right: 70,
              top: CAPTION_TOP,
              textAlign: "center",
              opacity: out,
              filter: `blur(${(1 - out) * 6}px)`,
            }}
          >
            <svg width={940} height={150} style={{ position: "absolute", left: 0, top: -6 }}>
              <defs>
                <filter id={`sw${i}`} x="-10%" y="-60%" width="120%" height="220%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed={i + 2} result="n" />
                  <feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </defs>
              <path
                d={`M ${470 - 330 * swash} 118 C ${470 - 120 * swash} 108 ${470 + 120 * swash} 124 ${470 + 330 * swash} 112`}
                stroke="#F0A469"
                strokeOpacity={0.55}
                strokeWidth={13}
                fill="none"
                strokeLinecap="round"
                filter={`url(#sw${i})`}
              />
            </svg>
            <div
              style={{
                position: "relative",
                fontFamily: SERIF,
                fontStyle: "italic",
                fontWeight: 500,
                fontSize: 62,
                lineHeight: 1.15,
                color: INK,
                letterSpacing: 0.5,
              }}
            >
              {words.map((w, j) => {
                const t = ramp(frame, a + j * 4, a + j * 4 + 12);
                return (
                  <span
                    key={j}
                    style={{
                      display: "inline-block",
                      marginRight: j < words.length - 1 ? 18 : 0,
                      opacity: t,
                      filter: `blur(${(1 - t) * 7}px)`,
                      transform: `translateY(${(1 - t) * 8}px)`,
                    }}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
