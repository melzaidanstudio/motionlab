import React from "react";
import { Emoji, RichText } from "./Emoji";
import { Face } from "./Face";
import { EASE_IO, EASE_OUT, EASE_POP, clamp01, rnd, span } from "./motion";
import { Sticker } from "./Sticker";
import type { Member, Reaction } from "./timeline";
import { C, DISPLAY, T, UI } from "./tokens";

/**
 * Slot yang tumbuh dari tinggi 0 ke tinggi aslinya (grid 0fr -> 1fr).
 * Inilah yang membuat utas bergulir mulus mengikuti pesan baru.
 */
export const Slot: React.FC<{ grow: number; children: React.ReactNode }> = ({ grow, children }) => (
  <div style={{ display: "grid", gridTemplateRows: `${Math.max(0, grow)}fr`, flexShrink: 0 }}>
    <div style={{ overflow: grow >= 0.999 ? "visible" : "hidden", minHeight: 0 }}>{children}</div>
  </div>
);

const AVA = 78;

/** Baris pesan: avatar di kiri untuk anggota lain, rata kanan untuk aku. */
export const Row: React.FC<{ mine: boolean; member?: Member; f: number; pop: number; mood?: Parameters<typeof Face>[0]["mood"]; children: React.ReactNode }> = ({
  mine,
  member,
  f,
  pop,
  mood = "datar",
  children,
}) => {
  const s = 0.55 + 0.45 * EASE_POP(clamp01(pop));
  return (
    <div style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", alignItems: "flex-end", padding: "10px 26px", gap: 16 }}>
      {!mine && member && (
        <div style={{ width: AVA, height: AVA, borderRadius: AVA, overflow: "hidden", flexShrink: 0, boxShadow: `0 0 0 4px ${C.wall}, 0 0 0 7px ${member.color}`, opacity: clamp01(pop * 2) }}>
          <Face look={member.look} mood={mood} f={f} size={AVA} />
        </div>
      )}
      <div style={{ transform: `scale(${s})`, transformOrigin: mine ? "100% 100%" : "0% 100%", opacity: clamp01(pop * 2.2), maxWidth: 720 }}>{children}</div>
    </div>
  );
};

const bubbleStyle = (mine: boolean, color?: string): React.CSSProperties => ({
  background: mine ? C.mine : C.theirs,
  color: mine ? C.mineInk : C.ink,
  borderRadius: mine ? "36px 12px 36px 36px" : "12px 36px 36px 36px",
  padding: mine ? "22px 30px 16px 32px" : "18px 30px 16px 34px",
  boxShadow: mine
    ? "0 6px 0 rgba(45,43,85,0.22), 0 18px 30px -16px rgba(45,43,85,0.45)"
    : `inset 7px 0 0 ${color ?? C.accent}, 0 6px 0 rgba(35,31,51,0.07), 0 18px 30px -18px rgba(35,31,51,0.35)`,
  fontFamily: UI,
  fontWeight: 600,
  fontSize: T.msg,
  lineHeight: 1.28,
  letterSpacing: -0.2,
});

/** Mata kecil "dilihat N" (pengganti centang, desain sendiri). */
const Eye: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 24 16" width={30} height={20} style={{ display: "inline-block", verticalAlign: "-3px" }}>
    <path d="M1 8 Q12 -4 23 8 Q12 20 1 8Z" fill="none" stroke={color} strokeWidth={2.4} />
    <circle cx={12} cy={8} r={3.8} fill={color} />
  </svg>
);

export const Meta: React.FC<{ time: string; mine: boolean; seen?: number; sent?: boolean }> = ({ time, mine, seen = 0, sent = true }) => (
  <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10, marginTop: 6, fontSize: T.meta, fontWeight: 700, color: mine ? C.mineSoft : C.ink3 }}>
    <span>{time}</span>
    {mine && sent && seen <= 0 && <span style={{ color: C.mineSoft }}>· terkirim</span>}
    {mine && seen > 0 && (
      <span style={{ color: C.read, display: "inline-flex", alignItems: "center", gap: 6 }}>
        <Eye color={C.read} /> dilihat {seen}
      </span>
    )}
  </div>
);

export const NameTag: React.FC<{ member: Member }> = ({ member }) => (
  <div style={{ fontSize: T.name, fontWeight: 800, color: member.color, marginBottom: 4, letterSpacing: 0 }}>{member.name}</div>
);

export const TextBubble: React.FC<{ text: string; mine: boolean; member?: Member; time: string; seen?: number; highlight?: number; showName?: boolean }> = ({
  text,
  mine,
  member,
  time,
  seen,
  highlight = 0,
  showName = true,
}) => (
  <div
    style={{
      ...bubbleStyle(mine, member?.color),
      outline: highlight > 0 ? `${6 * highlight}px solid rgba(255,106,61,${0.85 * highlight})` : undefined,
      outlineOffset: 4,
    }}
  >
    {!mine && member && showName && <NameTag member={member} />}
    <div>
      <RichText text={text} hot={mine ? C.read : C.accent} />
    </div>
    <Meta time={time} mine={mine} seen={seen} />
  </div>
);

/** Pesan yang ditarik: gelembung bergaris putus, ikon larangan, teks miring. */
export const DeletedBubble: React.FC<{ mine: boolean; time: string; label: string }> = ({ mine, time, label }) => (
  <div
    style={{
      borderRadius: mine ? "36px 12px 36px 36px" : "12px 36px 36px 36px",
      border: `3px dashed ${mine ? "rgba(45,43,85,0.45)" : C.ink3}`,
      background: "rgba(45,43,85,0.06)",
      padding: "18px 28px 14px",
      fontFamily: UI,
      fontStyle: "italic",
      fontWeight: 600,
      fontSize: 38,
      color: C.ink2,
      display: "flex",
      flexDirection: "column",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <svg viewBox="0 0 24 24" width={36} height={36}>
        <circle cx={12} cy={12} r={9.5} fill="none" stroke={C.ink2} strokeWidth={2.6} />
        <path d="M5.5 18.5 L18.5 5.5" stroke={C.ink2} strokeWidth={2.6} />
      </svg>
      {label}
    </div>
    <div style={{ alignSelf: "flex-end", fontSize: T.meta, fontStyle: "normal", fontWeight: 700, color: C.ink3, marginTop: 4 }}>{time}</div>
  </div>
);

/** Gelembung titik mengetik. mode "rekam" = sedang merekam suara (mikrofon berdenyut). */
export const TypingBubble: React.FC<{ f: number; member?: Member; mode?: "ketik" | "rekam" }> = ({ f, member, mode = "ketik" }) => (
  <div style={{ ...bubbleStyle(false, member?.color), padding: "24px 34px 24px 38px", display: "flex", alignItems: "center", gap: 14 }}>
    {mode === "rekam" ? (
      <>
        <svg viewBox="0 0 24 24" width={40} height={40}>
          <circle cx={12} cy={12} r={11} fill={C.danger} opacity={0.18 + 0.18 * Math.sin(f * 0.4)} />
          <rect x={8.5} y={4} width={7} height={11} rx={3.5} fill={C.danger} />
          <path d="M6 11 Q6 18 12 18 Q18 18 18 11 M12 18 L12 21" fill="none" stroke={C.danger} strokeWidth={2} />
        </svg>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ width: 8, height: 12 + 22 * Math.abs(Math.sin(f * 0.35 + i * 1.3)), borderRadius: 4, background: member?.color ?? C.accent }} />
        ))}
      </>
    ) : (
      [0, 1, 2].map((i) => {
        const k = Math.sin(f * 0.32 - i * 0.9);
        return <div key={i} style={{ width: 20, height: 20, borderRadius: 20, background: member?.color ?? C.ink3, opacity: 0.35 + 0.65 * Math.max(0, k), transform: `translateY(${-Math.max(0, k) * 9}px)` }} />;
      })
    )}
  </div>
);

/** Pesan suara: tombol putar, gelombang yang terisi, durasi, dan transkrip otomatis (video tanpa suara). */
export const VoiceBubble: React.FC<{ member: Member; t: number; play: number; length: string; transcript: string; time: string }> = ({ member, t, play, length, transcript, time }) => {
  const p = clamp01((t - 8) / play);
  const bars = 30;
  const words = transcript.split(" ");
  const shown = Math.ceil(words.length * clamp01((t - 10) / (play * 0.9)));
  const secs = parseInt(length.split(":")[1] ?? "4", 10);
  const now = Math.min(secs, Math.floor(p * secs));
  return (
    <div style={{ ...bubbleStyle(false, member.color), width: 640 }}>
      <NameTag member={member} />
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 6 }}>
        <div style={{ width: 76, height: 76, borderRadius: 76, background: member.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {p > 0 && p < 1 ? (
            <svg viewBox="0 0 24 24" width={34} height={34}>
              <rect x={6} y={5} width={4} height={14} rx={1.5} fill="#fff" />
              <rect x={14} y={5} width={4} height={14} rx={1.5} fill="#fff" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width={34} height={34}>
              <path d="M8 5 L19 12 L8 19Z" fill="#fff" />
            </svg>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, height: 70, flex: 1 }}>
          {Array.from({ length: bars }).map((_, i) => {
            const h = 14 + rnd(`vn${i}`) * 46 * (0.5 + 0.5 * Math.sin(i * 0.5));
            const on = i / bars < p;
            const live = on && i / bars > p - 0.1 ? 1 + 0.25 * Math.sin(t * 0.8 + i) : 1;
            return <div key={i} style={{ width: 8, height: h * live, borderRadius: 4, background: on ? member.color : "rgba(35,31,51,0.18)" }} />;
          })}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: T.meta, fontWeight: 700, color: C.ink3, marginTop: 4 }}>
        <span>{`0:0${p > 0 ? now : secs}`}</span>
        <span>{time}</span>
      </div>
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: `2px solid ${C.line}`, fontSize: 40, fontWeight: 700, lineHeight: 1.25, color: C.ink, minHeight: 100 }}>
        <span style={{ fontSize: 24, fontWeight: 800, color: C.ink3, display: "block", marginBottom: 4, letterSpacing: 1 }}>TEKS SUARA</span>
        {words.slice(0, shown).join(" ")}
        {shown < words.length && t > 10 && <span style={{ opacity: 0.4 }}>▍</span>}
      </div>
    </div>
  );
};

export const StickerBubble: React.FC<{ name: "ngakak" | "kabur"; t: number; member: Member; time: string }> = ({ name, t, member, time }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
    <div style={{ fontFamily: UI, fontSize: T.name, fontWeight: 800, color: member.color, marginLeft: 8 }}>{member.name}</div>
    <Sticker name={name} t={t} size={290} />
    <div style={{ fontFamily: UI, fontSize: T.meta, fontWeight: 700, color: C.ink3, background: "rgba(255,255,255,0.8)", borderRadius: 20, padding: "2px 14px", marginLeft: 8 }}>{time}</div>
  </div>
);

/** Pesan sistem di tengah utas. */
export const SystemPill: React.FC<{ text: string; pop: number }> = ({ text, pop }) => (
  <div style={{ display: "flex", justifyContent: "center", padding: "14px 60px" }}>
    <div
      style={{
        background: C.pill,
        color: C.pillInk,
        fontFamily: UI,
        fontWeight: 700,
        fontSize: T.system,
        lineHeight: 1.3,
        textAlign: "center",
        padding: "14px 30px",
        borderRadius: 26,
        border: `2px solid rgba(122,90,60,0.25)`,
        transform: `scale(${0.7 + 0.3 * EASE_POP(clamp01(pop))})`,
        opacity: clamp01(pop * 2),
        maxWidth: 820,
      }}
    >
      <RichText text={text} hot={C.headerDeep} />
    </div>
  </div>
);

/** Chip reaksi di bawah gelembung; angkanya naik satu-satu. */
export const Reactions: React.FC<{ list: Reaction[]; t: number; mine: boolean }> = ({ list, t, mine }) => {
  const visible = list.filter((r) => t >= (r.delay ?? 8));
  if (!visible.length) return null;
  return (
    <div style={{ display: "flex", gap: 10, justifyContent: mine ? "flex-end" : "flex-start", marginTop: -14, padding: mine ? "0 40px 0 0" : "0 0 0 128px", position: "relative", zIndex: 2 }}>
      {visible.map((r, i) => {
        const lt = t - (r.delay ?? 8);
        const n = Math.max(1, Math.min(r.count, Math.floor(1 + lt / 2)));
        const pop = EASE_POP(clamp01(lt / 8));
        const bounce = n < r.count ? 1 + 0.06 * Math.sin(lt * 1.6) : 1;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "#fff",
              border: `3px solid ${C.wall}`,
              boxShadow: "0 4px 12px rgba(35,31,51,0.18)",
              borderRadius: 30,
              padding: "6px 16px 6px 12px",
              fontFamily: UI,
              fontWeight: 800,
              fontSize: 30,
              color: C.ink,
              transform: `scale(${pop * bounce})`,
            }}
          >
            <Emoji name={r.emoji} size={38} style={{ verticalAlign: "middle" }} />
            {n}
          </div>
        );
      })}
    </div>
  );
};

/** Lembar menu tarik pesan (dari bawah). `p` 0..1 masuk, `tap` 0..1 riak di "Tarik pesan". */
export const DeleteSheet: React.FC<{ p: number; tap: number; preview: string }> = ({ p, tap, preview }) => {
  const y = (1 - EASE_OUT(clamp01(p))) * 520;
  const opts: Array<[string, boolean]> = [
    ["Balas", false],
    ["Salin teks", false],
    ["Tarik pesan untuk semua", true],
  ];
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(26,20,38,${0.42 * clamp01(p)})` }} />
      <div
        style={{
          position: "absolute",
          left: 22,
          right: 22,
          bottom: 22,
          transform: `translateY(${y}px)`,
          background: "#fff",
          borderRadius: 40,
          padding: "26px 0 16px",
          fontFamily: UI,
          boxShadow: "0 -10px 40px rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ width: 90, height: 10, borderRadius: 10, background: C.line, margin: "0 auto 18px" }} />
        <div style={{ margin: "0 34px 14px", fontSize: 30, fontWeight: 600, color: C.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          “{preview.replace(/:[a-z]+:/g, "").trim()}”
        </div>
        {opts.map(([label, hot]) => (
          <div
            key={label}
            style={{
              position: "relative",
              overflow: "hidden",
              padding: "22px 40px",
              fontSize: 40,
              fontWeight: hot ? 800 : 700,
              color: hot ? C.danger : C.ink,
              borderTop: `2px solid ${C.line}`,
              background: hot && tap > 0 ? `rgba(229,56,59,${0.12 + 0.1 * (1 - tap)})` : undefined,
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            {hot && tap > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: 520 - 300 * EASE_OUT(tap),
                  top: 40 - 300 * EASE_OUT(tap),
                  width: 600 * EASE_OUT(tap),
                  height: 600 * EASE_OUT(tap),
                  borderRadius: "50%",
                  background: `rgba(229,56,59,${0.25 * (1 - tap)})`,
                }}
              />
            )}
            <span style={{ position: "relative" }}>{label}</span>
          </div>
        ))}
      </div>
      {/* jari menekan */}
      {tap > 0 && (
        <div
          style={{
            position: "absolute",
            left: 560,
            bottom: 34 + (1 - EASE_IO(clamp01(tap * 3))) * 60,
            width: 96,
            height: 96,
            borderRadius: 96,
            background: "rgba(255,255,255,0.55)",
            border: "5px solid rgba(255,255,255,0.95)",
            boxShadow: "0 6px 20px rgba(0,0,0,0.25)",
            transform: `scale(${1 - 0.18 * span(tap, 0, 0.3)})`,
          }}
        />
      )}
    </>
  );
};

/** Caption kecil "pesan ditarik" berupa kepulan saat berubah. */
export const Poof: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0 || t > 18) return null;
  const k = t / 18;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const d = 40 + 90 * EASE_OUT(k);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `calc(50% + ${Math.cos(a) * d * 2.2}px)`,
              top: `calc(50% + ${Math.sin(a) * d}px)`,
              width: 34 * (1 - k) + 6,
              height: 34 * (1 - k) + 6,
              borderRadius: 40,
              background: "rgba(169,163,182,0.7)",
            }}
          />
        );
      })}
    </div>
  );
};

/** Teks besar mirip stempel untuk sorotan (opsional). */
export const Stamp: React.FC<{ text: string; p: number }> = ({ text, p }) => (
  <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 90, color: C.danger, transform: `scale(${1.6 - 0.6 * EASE_POP(p)}) rotate(-6deg)`, opacity: clamp01(p * 3) }}>{text}</div>
);

