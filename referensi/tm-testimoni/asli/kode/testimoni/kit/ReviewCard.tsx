import React from "react";
import { Avatar, Mood, Person } from "./Avatar";
import { Stars } from "./Bits";
import { C, DISPLAY, HAND, OUTLINE, SHADOW, UI } from "./tokens";

/**
 * Kartu ulasan berbentuk label cucian: lubang tali di pojok kanan atas, tali melengkung,
 * foto profil, nama, bintang, kutipan dengan tanda kutip serif besar.
 * `stars` = nilai ulasan, `fill` = progres isi bintang (0..stars).
 */
export const ReviewCard: React.FC<{
  p: Person;
  name: string;
  meta?: string;
  stars: number;
  fill: number;
  frame: number;
  mood?: Mood;
  nod?: number;
  width?: number;
  quoteSize?: number;
  label?: string;
  /** Ilustrasi bukti di antara kepala kartu dan kutipan (mis. ProofArt). */
  media?: React.ReactNode;
  /** Tinggi tetap (dipakai di CardStack supaya semua kartu sama tinggi). */
  height?: number;
  children: React.ReactNode;
}> = ({ p, name, meta, stars, fill, frame, mood = "smile", nod = 0, width = 900, quoteSize = 46, label = "ulasan", height, media, children }) => (
  <div
    style={{
      position: "relative",
      width,
      height,
      background: C.card,
      border: OUTLINE,
      borderRadius: 40,
      boxShadow: SHADOW,
      padding: "40px 46px 44px 46px",
      fontFamily: UI,
      boxSizing: "border-box",
    }}
  >
    {/* lubang + tali label */}
    <svg width={140} height={120} viewBox="0 0 140 120" style={{ position: "absolute", right: 22, top: -58, overflow: "visible" }}>
      <path d={`M96 74 C ${110 + Math.sin(frame * 0.08) * 6} 30, ${70 + Math.sin(frame * 0.08) * 8} 10, 40 ${-4 + Math.sin(frame * 0.06) * 4}`} stroke={C.ink2} strokeWidth={4} fill="none" strokeLinecap="round" />
      <circle cx={96} cy={86} r={13} fill={C.bgBottom} stroke={C.ink} strokeWidth={3} />
    </svg>
    <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
      <Avatar p={p} size={128} frame={frame} mood={mood} nod={nod} />
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontWeight: 900, fontSize: 40, color: C.ink, lineHeight: 1.1 }}>{name}</span>
        {meta ? <span style={{ fontWeight: 700, fontSize: 28, color: C.ink2 }}>{meta}</span> : null}
        <div style={{ marginTop: 6 }}>
          <Stars fill={fill} count={5} size={44} gap={6} />
        </div>
      </div>
    </div>
    {media ? <div style={{ marginTop: 26 }}>{media}</div> : null}
    <div style={{ position: "relative", marginTop: 28 }}>
      <span style={{ position: "absolute", left: -10, top: -54, fontFamily: DISPLAY, fontSize: 150, color: C.brand, opacity: 0.18, lineHeight: 1 }}>“</span>
      <div style={{ fontWeight: 700, fontSize: quoteSize, lineHeight: 1.34, color: C.ink, position: "relative" }}>{children}</div>
    </div>
    <div style={{ position: "absolute", left: 46, bottom: -26, fontFamily: HAND, fontSize: 30, color: C.brand, background: C.brandSoft, border: `2.5px solid ${C.ink}`, borderRadius: 14, padding: "0 16px", transform: "rotate(-3deg)" }}>
      {label}
    </div>
  </div>
);
