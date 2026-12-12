import React from "react";
import { Easing, interpolate } from "remotion";
import { beadD, beads, Pt } from "./geom";
import { BODY, HEAD, KREM, MALAM, NILA, SOGA } from "./palette";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Judul tahap: lencana nomor (lingkaran malam) + istilah besar + penjelasan.
 * Huruf muncul satu per satu seperti ditulis canting; garis bawah bermanik tergambar.
 * t = frame lokal sejak judul muncul; out = frame lokal mulai hilang (dissolve 8 frame).
 */
export const Title: React.FC<{
  t: number;
  out: number;
  num?: string;
  term: string;
  desc: string;
  y?: number;
  size?: number;
  descSize?: number;
  accent?: string;
  instant?: boolean; // istilah sudah tampil (hanya penjelasan yang berganti)
}> = ({ t, out, num, term, desc, y = 300, size = 104, descSize = 52, accent, instant }) => {
  const fadeOut = interpolate(t, [out, out + 8], [1, 0], clamp);
  if (t < 0 || fadeOut <= 0) return null;
  const chars = term.split("");
  const lineP = instant ? 1 : interpolate(t, [4, 4 + chars.length * 1.6 + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ul: Pt[] = [];
  for (let i = 0; i <= 60; i++) ul.push([i * 9, Math.sin(i * 0.5) * 2.5]);
  const n = Math.floor(ul.length * lineP);
  const words = desc.split(" ");
  const descStart = instant ? 2 : 6 + chars.length * 1.2;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, opacity: fadeOut, color: KREM }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        {num ? (
          <div
            style={{
              width: 104,
              height: 104,
              flex: "0 0 104px",
              borderRadius: 60,
              background: NILA.deep,
              border: `6px dotted ${KREM}`,
              boxShadow: `0 0 0 5px ${NILA.deep}, 0 6px 16px rgba(20,8,0,0.5)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: HEAD,
              fontSize: 64,
              transform: `scale(${instant ? 1 : interpolate(t, [0, 8], [0.4, 1], { ...clamp, easing: Easing.out(Easing.back(2)) })})`,
            }}
          >
            {num}
          </div>
        ) : null}
        <div style={{ fontFamily: HEAD, fontSize: size, lineHeight: 1, letterSpacing: 3, textShadow: `0 4px 0 ${SOGA.night}, 0 0 18px rgba(20,8,0,0.6)` }}>
          {chars.map((c, i) => {
            const a = instant ? 1 : interpolate(t, [2 + i * 1.6, 6 + i * 1.6], [0, 1], clamp);
            return (
              <span key={i} style={{ opacity: a, display: "inline-block", transform: `translateY(${(1 - a) * 14}px)`, color: accent && i >= 0 ? accent : KREM, whiteSpace: "pre" }}>
                {c}
              </span>
            );
          })}
        </div>
      </div>
      <svg width={560} height={20} style={{ display: "block", marginTop: 14, marginLeft: num ? 130 : 0, overflow: "visible" }}>
        <path d={beadD(beads(ul.slice(0, Math.max(2, n)), 3.4, "ul" + term, 3.2))} fill={MALAM.wax} transform="translate(0 8)" opacity={n > 1 ? 1 : 0} />
      </svg>
      <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: descSize, lineHeight: 1.22, marginTop: 14, textShadow: `0 3px 0 ${SOGA.night}, 0 0 14px rgba(20,8,0,0.7)` }}>
        {words.map((wd, i) => {
          const a = interpolate(t, [descStart + i * 1.4, descStart + i * 1.4 + 6], [0, 1], clamp);
          const bold = wd.startsWith("*");
          return (
            <React.Fragment key={i}>
            <span style={{ opacity: a, fontWeight: bold ? 700 : 500, color: bold ? MALAM.wax : KREM, whiteSpace: "nowrap" }}>
              {bold ? wd.slice(1) : wd}
            </span>{" "}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
