import React from "react";
import { easeOut, prog } from "./motion";
import { GoldDefs, useFoilText } from "./Gold";
import { useTheme } from "./theme";

/** Monogram foil: cincin ganda yang tergambar melingkar, lalu inisial script timbul di tengah. */
export const Monogram: React.FC<{ frame: number; at: number; r: number; text: string; glint: number; id: string }> = ({ frame, at, r, text, glint, id }) => {
  const { f } = useTheme();
  const ring = prog(frame, at, at + 30);
  const letters = prog(frame, at + 16, at + 40, easeOut);
  const foil = useFoilText(glint);
  const S = r * 2 + 20;
  return (
    <div style={{ position: "relative", width: S, height: S }}>
      <svg width={S} height={S} viewBox={`${-S / 2} ${-S / 2} ${S} ${S}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <GoldDefs id={id} glint={glint} />
        {ring > 0 ? (
          <>
            <circle r={r} fill="none" stroke={`url(#${id})`} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} transform="rotate(-90)" />
            <circle r={r} fill="none" stroke={`url(#${id}-glint)`} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} transform="rotate(-90)" />
            <circle r={r - 12} fill="none" stroke={`url(#${id})`} strokeWidth={1.4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} transform="rotate(90)" />
          </>
        ) : null}
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: f.script,
          fontSize: r * 0.95 * f.scriptScale,
          opacity: letters,
          transform: `scale(${0.9 + letters * 0.1})`,
          filter: `blur(${(1 - letters) * 4}px)`,
        }}
      >
        <span style={{ ...foil, padding: "0.15em 0.25em", lineHeight: 1 }}>{text}</span>
      </div>
    </div>
  );
};
