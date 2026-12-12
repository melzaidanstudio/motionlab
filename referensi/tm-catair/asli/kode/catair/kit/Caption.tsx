/**
 * Teks buku cerita DI DALAM ilustrasi: serif miring di atas secarik kertas sobek-basah yang ditempel
 * di bidang tenang (langit, dinding), kata demi kata "meresap" seperti tinta (buram -> tajam),
 * dengan sapuan kuas tipis di bawahnya. Letakkan `top` di bidang tanpa tokoh, y 300-1500.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { SERIF } from "./fonts";
import { INK, PAPER } from "./paint";
import { ramp } from "./motion";

export type Cap = {
  text: string;
  from: number;
  to: number;
  /** y atas label di layar (default 300) */
  top?: number;
  /** warna sapuan kuas di bawah teks */
  swash?: string;
  /** miring label (derajat) */
  tilt?: number;
};

export const CAPTION_SIZE = 60;

export const Captions: React.FC<{ frame: number; items: Cap[] }> = ({ frame, items }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <defs>
        <filter id="capLabel" x="-8%" y="-30%" width="116%" height="160%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="17" result="n1" />
          <feDisplacementMap in="SourceGraphic" in2="n1" scale="26" xChannelSelector="R" yChannelSelector="G" result="d1" />
          <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="3" seed="3" result="n2" />
          <feDisplacementMap in="d1" in2="n2" scale="9" xChannelSelector="R" yChannelSelector="G" result="d2" />
          <feColorMatrix in="d2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="A" />
          <feGaussianBlur in="A" stdDeviation="5" result="Ab" />
          <feComposite in="A" in2="Ab" operator="arithmetic" k2="1.2" k3="-1.2" result="edge" />
          <feFlood floodColor="#B79A78" floodOpacity="0.55" />
          <feComposite in2="edge" operator="in" result="rim" />
          <feMerge>
            <feMergeNode in="d2" />
            <feMergeNode in="rim" />
          </feMerge>
        </filter>
        <filter id="capSwash" x="-10%" y="-60%" width="120%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
    {items.map((c, i) => {
      if (frame < c.from - 2 || frame > c.to + 2) return null;
      const out = 1 - ramp(frame, c.to - 10, c.to);
      const inn = ramp(frame, c.from - 2, c.from + 8);
      const words = c.text.split(" ");
      const swash = ramp(frame, c.from + 4, c.from + 24);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: c.top ?? 300,
            display: "flex",
            justifyContent: "center",
            opacity: Math.min(out, inn),
            filter: `blur(${(1 - out) * 6}px)`,
          }}
        >
          <div style={{ position: "relative", maxWidth: 880, padding: "26px 54px 34px", transform: `rotate(${c.tilt ?? -1.2}deg)` }}>
            <svg
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
            >
              <rect x="2%" y="6%" width="96%" height="88%" fill={PAPER} opacity={0.94} filter="url(#capLabel)" />
              <rect x="2%" y="6%" width="96%" height="88%" fill="#F3E6CC" opacity={0.35} filter="url(#capLabel)" />
              <line
                x1={`${50 - 36 * swash}%`}
                x2={`${50 + 36 * swash}%`}
                y1="84%"
                y2="80%"
                stroke={c.swash ?? "#F0A469"}
                strokeOpacity={0.6}
                strokeWidth={12}
                strokeLinecap="round"
                filter="url(#capSwash)"
              />
            </svg>
            <div
              style={{
                position: "relative",
                fontFamily: SERIF,
                fontStyle: "italic",
                fontWeight: 500,
                fontSize: CAPTION_SIZE,
                lineHeight: 1.16,
                color: INK,
                letterSpacing: 0.4,
                textAlign: "center",
              }}
            >
              {words.map((w, j) => {
                const t = ramp(frame, c.from + j * 4, c.from + j * 4 + 12);
                return (
                  <span
                    key={j}
                    style={{
                      display: "inline-block",
                      marginRight: j < words.length - 1 ? 16 : 0,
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
        </div>
      );
    })}
  </AbsoluteFill>
);
