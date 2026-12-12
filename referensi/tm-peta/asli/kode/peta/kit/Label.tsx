import React from "react";
import { BODY, C, DISPLAY } from "./tokens";
import { spriteScale, useMap } from "./camera";
import { P } from "./geom";
import { backOut, clamp01 } from "./color";

export type LabelVariant = "brand" | "light" | "route" | "house" | "radius";

const STYLE: Record<LabelVariant, { bg: string; fg: string; sub: string }> = {
  brand: { bg: C.brand, fg: C.white, sub: "#CFEFE6" },
  light: { bg: C.white, fg: C.ink, sub: C.ink2 },
  route: { bg: C.route, fg: C.white, sub: "#FFE1D8" },
  house: { bg: C.house, fg: C.white, sub: "#DDE2FF" },
  radius: { bg: C.radius, fg: C.white, sub: "#DDF5EF" },
};

/**
 * Label peta (tag bertangkai) yang menempel di titik dunia dan selalu menghadap kamera.
 * `lift` = jarak ke atas dalam px layar (dikali skala), misalnya di atas kepala pin.
 */
export const Label: React.FC<{
  at: P;
  appear: number;
  title: string;
  sub?: string;
  variant?: LabelVariant;
  lift?: number;
  /** ukuran huruf judul pada skala 1 */
  size?: number;
  /** batas bawah skala agar tetap terbaca di layar HP */
  minScale?: number;
  hideAt?: number;
  icon?: React.ReactNode;
  /** taruh label DI BAWAH titik (ekor menunjuk ke atas), supaya tidak menutupi yang di atasnya */
  below?: boolean;
}> = ({ at, appear, title, sub, variant = "light", lift = 120, size = 38, minScale = 1, hideAt, icon, below = false }) => {
  const { project, cam, frame } = useMap();
  const f = frame - appear;
  if (f < 0) return null;
  const outT = hideAt !== undefined ? clamp01((frame - hideAt) / 8) : 0;
  if (outT >= 1) return null;
  const g = project(at.x, at.y);
  const s = Math.max(minScale, spriteScale(cam, g.k));
  const pop = backOut(f / 12, 2.4) * (1 - outT);
  const st = STYLE[variant];
  const y = below ? g.y + lift * spriteScale(cam, g.k) : g.y - lift * spriteScale(cam, g.k);
  const Wf = 900;
  const Hf = 260;
  return (
    <foreignObject x={g.x - Wf / 2} y={below ? y : y - Hf} width={Wf} height={Hf} style={{ overflow: "visible" }}>
      <div
        style={{
          width: Wf,
          height: Hf,
          display: "flex",
          alignItems: below ? "flex-start" : "flex-end",
          justifyContent: "center",
          transform: `scale(${s * pop})`,
          transformOrigin: below ? "50% 0%" : "50% 100%",
          opacity: clamp01(f / 4) * (1 - outT),
        }}
      >
        <div style={{ display: "flex", flexDirection: below ? "column-reverse" : "column", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: st.bg,
              color: st.fg,
              borderRadius: 22,
              padding: sub ? "12px 24px 14px" : "10px 24px 12px",
              boxShadow: "0 6px 0 rgba(42,40,56,0.18), 0 14px 28px rgba(42,40,56,0.18)",
              border: variant === "light" ? `3px solid ${C.paperDeep}` : `3px solid rgba(255,255,255,0.9)`,
              whiteSpace: "nowrap",
            }}
          >
            {icon}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1.1, letterSpacing: -0.5 }}>{title}</div>
              {sub ? (
                <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: size * 0.68, lineHeight: 1.2, color: st.sub, marginTop: 2 }}>{sub}</div>
              ) : null}
            </div>
          </div>
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: "14px solid transparent",
              borderRight: "14px solid transparent",
              ...(below ? { borderBottom: `16px solid ${st.bg}`, marginBottom: -2 } : { borderTop: `16px solid ${st.bg}`, marginTop: -2 }),
            }}
          />
        </div>
      </div>
    </foreignObject>
  );
};
