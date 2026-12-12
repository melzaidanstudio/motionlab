import React from "react";
import { Avatar, BrandBadge, Mood, Person } from "./Avatar";
import { Stars, TypingDots } from "./Bits";
import { C, OUTLINE, SHADOW, UI } from "./tokens";
import { EASE_OUT, EASE_POP, clamp01, lerp, span } from "./motion";

/**
 * Gelembung chat khas gaya ini (bukan tiruan aplikasi mana pun):
 * - foto profil bundar "dicap" menimpa sudut atas gelembung,
 * - nama di baris kepala di dalam gelembung, di samping foto,
 * - tepi tinta plum 3 px + bayangan stiker, sudut membulat penuh (tanpa ekor).
 * Fase 1 (t < typeFor): gelembung kecil dengan titik mengetik. Fase 2: gelembung penuh memantul masuk.
 * `who` = orang (Avatar) atau "brand" (lencana usaha, gelembung warna merek di kanan).
 */
export const ChatBubble: React.FC<{
  who: Person | "brand";
  name: string;
  meta?: string;
  t: number;
  typeFor?: number;
  width?: number;
  stars?: number;
  /** Frame lokal saat bintang mulai terisi (default: 8 frame sesudah pesan masuk). */
  starsAt?: number;
  /** Ekspresi sesudah pesan terkirim; default grin lalu smile. */
  moodAfter?: (tSent: number) => Mood;
  avatarSize?: number;
  textSize?: number;
  frame: number;
  children: React.ReactNode;
}> = ({ who, name, meta, t, typeFor = 24, width = 900, stars, starsAt, moodAfter, avatarSize = 160, textSize = 52, frame, children }) => {
  if (t < 0) return null;
  const brand = who === "brand";
  const appear = EASE_POP(span(t, 0, 10));
  const sent = span(t, typeFor, typeFor + 12);
  const tSent = t - typeFor;
  const mood: Mood = t < typeFor ? "focus" : moodAfter ? moodAfter(tSent) : tSent < 34 ? "grin" : "smile";
  const nod = t >= typeFor ? span(t, typeFor + 2, typeFor + 22) : 0;
  const off = avatarSize / 2;
  const bubbleBg = brand ? C.brand : C.card;
  const ink = brand ? C.brandInk : C.ink;
  const ink2 = brand ? "rgba(255,248,238,0.72)" : C.ink2;
  const sAt = starsAt ?? typeFor + 8;
  const starFill = stars ? lerp(0, stars, clamp01((t - sAt) / (stars * 4.5))) : 0;

  const head = (extra?: React.ReactNode) => (
    <div style={{ display: "flex", alignItems: "baseline", gap: 14, [brand ? "marginRight" : "marginLeft"]: off - 6, minHeight: 52, flexDirection: brand ? "row-reverse" : "row" }}>
      <span style={{ fontWeight: 900, fontSize: 42, color: ink }}>{name}</span>
      {meta ? <span style={{ fontWeight: 700, fontSize: 30, color: ink2 }}>{meta}</span> : null}
      {extra}
    </div>
  );

  const side: React.CSSProperties = brand ? { right: off - 2 } : { left: off - 2 };
  const bubbleBase: React.CSSProperties = {
    position: "absolute",
    top: off - 8,
    ...side,
    background: bubbleBg,
    border: OUTLINE,
    borderRadius: 46,
    boxShadow: SHADOW,
    fontFamily: UI,
    padding: "22px 40px 30px 40px",
    transformOrigin: brand ? "top right" : "top left",
  };

  return (
    <div style={{ position: "relative", width, transform: `translateY(${(1 - appear) * 40}px)`, opacity: clamp01(appear * 1.4) }}>
      {/* gelembung mengetik */}
      {sent < 1 ? (
        <div style={{ ...bubbleBase, opacity: 1 - sent, transform: `scale(${appear * (1 - sent * 0.15)})`, paddingBottom: 26 }}>
          {head()}
          <div style={{ [brand ? "marginRight" : "marginLeft"]: off - 6, marginTop: 8, display: "flex", justifyContent: brand ? "flex-end" : "flex-start" }}>
            <TypingDots frame={frame} color={brand ? C.brandInk : C.ink2} />
          </div>
        </div>
      ) : null}
      {/* gelembung pesan */}
      {sent > 0 ? (
        <div style={{ ...bubbleBase, width: width - off + 2, opacity: clamp01(sent * 1.6), transform: `scale(${lerp(0.82, 1, EASE_POP(sent))})` }}>
          {head(
            stars ? (
              <div style={{ marginLeft: "auto", alignSelf: "center" }}>
                <Stars fill={starFill} count={5} size={42} gap={5} />
              </div>
            ) : null,
          )}
          <div style={{ fontWeight: 700, fontSize: textSize, lineHeight: 1.3, color: ink, marginTop: 14, textAlign: "left" }}>{children}</div>
        </div>
      ) : null}
      {/* foto profil menimpa sudut */}
      <div
        style={{
          position: "absolute",
          top: 0,
          [brand ? "right" : "left"]: 0,
          zIndex: 3,
          transform: `scale(${appear}) rotate(${(1 - EASE_OUT(span(t, 0, 14))) * (brand ? 20 : -20)}deg)`,
          filter: "drop-shadow(0 6px 0 rgba(47,31,59,0.15))",
        }}
      >
        {brand ? <BrandBadge size={avatarSize} frame={frame} /> : <Avatar p={who} size={avatarSize} frame={frame} mood={mood} nod={nod} />}
      </div>
    </div>
  );
};
