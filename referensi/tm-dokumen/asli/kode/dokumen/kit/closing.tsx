/**
 * Penutup (layar/HUD): lembar ketikan berisi ajakan, ditempel di atas meja yang meredup.
 * Teks lewat props, pembeli boleh mengganti atau membuang penutup ini. Tampilkan minimal 3,5 detik (105 f).
 *
 *   <CtaSheet f={f} at={940} ask="Mau bikin video kayak gini dari ketikan?" act="Komen MAU, link aku kirim ke DM" small="..." />
 */
import React from "react";
import { Easing } from "remotion";
import { D, MONO, TYPE, INK } from "./palette";
import { clamp01, paperRect } from "./util";

/** Pecah teks jadi baris maks `max` huruf (per kata). */
export const wrap = (s: string, max: number): string[] => {
  const out: string[] = [];
  let cur = "";
  for (const wd of s.split(" ")) {
    if ((cur + " " + wd).trim().length > max) {
      out.push(cur.trim());
      cur = wd;
    } else cur = (cur + " " + wd).trim();
  }
  if (cur) out.push(cur);
  return out;
};

export const CtaSheet: React.FC<{ f: number; at: number; ask: string; act: string; small: string; key_?: string; y?: number }> = ({ f, at, ask, act, small, key_ = "MAU", y = 1020 }) => {
  if (f < at) return null;
  const t = clamp01((f - at) / 9);
  const e = Easing.out(Easing.back(1.6))(t);
  const askL = wrap(ask, 18);
  const actL = wrap(act, 19);
  const sA = 70;
  const sB = 60;
  const pw = 980;
  const ph = askL.length * sA * 1.2 + actL.length * sB * 1.3 + 230;
  const n = Math.floor((f - at - 2) * 3.4); // huruf terketik (pertanyaan)
  let k = 0;
  const actIn = clamp01((f - at - 14) / 6);
  return (
    <g transform={`translate(540 ${y + (1 - e) * 260}) rotate(${-1.2 + (1 - e) * 6})`}>
      <path d={paperRect(pw, ph, 31, 2)} fill={D.index} filter="url(#shL)" />
      <path d={paperRect(pw, ph, 31, 2)} fill="url(#grain)" opacity={0.6} />
      <g transform={`translate(0 ${-ph / 2 + 40})`}>
        {askL.map((l, i) => {
          const vis = Math.max(0, Math.min(l.length, n - k));
          k += l.length;
          return (
            <text key={i} x={-(l.length * sA * MONO) / 2} y={(i + 0.85) * sA * 1.2} fontFamily={TYPE} fontWeight={700} fontSize={sA} fill={D.ink} xmlSpace="preserve">
              {l.slice(0, vis)}
            </text>
          );
        })}
        <g transform={`translate(0 ${askL.length * sA * 1.2 + 34})`} opacity={actIn}>
          {actL.map((l, i) => {
            const lw = l.length * sB * MONO;
            const ki = l.indexOf(key_);
            const hp = clamp01((f - at - 18 - i * 4) / 8);
            return (
              <g key={i} transform={`translate(0 ${i * sB * 1.3})`}>
                <path d={`M${-lw / 2 - 12} 4 l${(lw + 24) * hp} -4 l2 ${sB * 1.05} l${-(lw + 24) * hp} 4 Z`} fill={D.hl} opacity={0.95} />
                <text x={-lw / 2} y={sB * 0.82} fontFamily={TYPE} fontWeight={700} fontSize={sB} fill={D.ink} xmlSpace="preserve">
                  {ki >= 0 ? (
                    <>
                      {l.slice(0, ki)}
                      <tspan fill={D.red}>{key_}</tspan>
                      {l.slice(ki + key_.length)}
                    </>
                  ) : (
                    l
                  )}
                </text>
              </g>
            );
          })}
        </g>
        <text x={0} y={ph - 70} textAnchor="middle" fontFamily={INK} fontSize={34} fill={D.inkFade} opacity={clamp01((f - at - 24) / 8)}>
          {small}
        </text>
      </g>
    </g>
  );
};
