import React from "react";
import { RichText } from "./Emoji";
import { Face } from "./Face";
import { EASE_IO, EASE_POP, clamp01 } from "./motion";
import type { Member } from "./timeline";
import { C, L, UI } from "./tokens";

/** Dinding chat: kertas krem dengan pola bintik dan garis kecil miring (bukan pola aplikasi mana pun). */
export const Wallpaper: React.FC = () => {
  const svg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><g fill='${C.wallDot}'><circle cx='14' cy='18' r='4'/><circle cx='74' cy='70' r='4'/><rect x='88' y='14' width='18' height='6' rx='3' transform='rotate(-30 97 17)'/><rect x='22' y='86' width='18' height='6' rx='3' transform='rotate(30 31 89)'/></g></svg>`,
  );
  return <div style={{ position: "absolute", inset: 0, background: `${C.wall} url("data:image/svg+xml,${svg}")` }} />;
};

export const StatusBar: React.FC<{ time: string }> = ({ time }) => (
  <div style={{ height: L.statusH, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 50px", fontFamily: UI, fontWeight: 800, fontSize: 28, color: C.headerInk, background: C.headerDeep }}>
    <span>{time}</span>
    <div style={{ width: 150, height: 34, borderRadius: 30, background: C.bezel }} />
    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
      {[10, 16, 22].map((h, i) => (
        <div key={i} style={{ width: 7, height: h, borderRadius: 3, background: C.headerInk }} />
      ))}
      <div style={{ width: 46, height: 22, borderRadius: 7, border: `3px solid ${C.headerInk}`, padding: 2, marginLeft: 8 }}>
        <div style={{ width: "38%", height: "100%", borderRadius: 3, background: C.headerInk }} />
      </div>
    </div>
  </div>
);

/** Kepala grup. `status` = baris kecil (anggota, online, "sedang mengetik…"). `rename` 0..1 = transisi nama baru. */
export const Header: React.FC<{
  title: string;
  newTitle?: string;
  rename: number;
  status: string;
  statusHot: boolean;
  members: Member[];
  f: number;
}> = ({ title, newTitle, rename, status, statusHot, members, f }) => {
  const r = EASE_IO(clamp01(rename));
  return (
    <div style={{ height: L.headerH, background: C.header, display: "flex", alignItems: "center", padding: "0 26px 0 18px", gap: 14, fontFamily: UI, color: C.headerInk, position: "relative", overflow: "hidden" }}>
      <svg viewBox="0 0 24 24" width={52} height={52}>
        <path d="M15 4 L7 12 L15 20" fill="none" stroke={C.headerInk} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* avatar grup: tiga wajah bertumpuk */}
      <div style={{ position: "relative", width: 112, height: 92, flexShrink: 0 }}>
        {members.slice(0, 3).map((m, i) => (
          <div key={m.id} style={{ position: "absolute", left: i * 26, top: i % 2 ? 22 : 0, width: 62, height: 62, borderRadius: 62, overflow: "hidden", boxShadow: `0 0 0 4px ${C.header}` }}>
            <Face look={m.look} mood="datar" f={f + i * 13} size={62} />
          </div>
        ))}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ position: "relative", height: 52, overflow: "hidden" }}>
          <div style={{ position: "absolute", top: -r * 56, fontSize: 42, fontWeight: 800, whiteSpace: "nowrap", letterSpacing: -0.5 }}>{title}</div>
          {newTitle && (
            <div style={{ position: "absolute", top: (1 - r) * 56, fontSize: 42, fontWeight: 800, whiteSpace: "nowrap", letterSpacing: -0.5 }}>
              <span style={{ background: rename > 0.95 ? "rgba(45,43,85,0.9)" : "transparent", borderRadius: 10, padding: "0 10px", marginLeft: -10 }}>{newTitle}</span>
            </div>
          )}
        </div>
        <div style={{ fontSize: 28, fontWeight: statusHot ? 700 : 600, fontStyle: statusHot ? "italic" : "normal", color: statusHot ? "#FFFFFF" : C.headerSoft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", display: "flex", alignItems: "center", gap: 10 }}>
          {statusHot && <span style={{ width: 14, height: 14, borderRadius: 14, background: "#B6FF6A", boxShadow: "0 0 10px #B6FF6A", flexShrink: 0 }} />}
          {status}
        </div>
      </div>
      {/* ikon sendiri: kaca pembesar dan titik tiga */}
      <svg viewBox="0 0 24 24" width={46} height={46}>
        <circle cx={10.5} cy={10.5} r={6} fill="none" stroke={C.headerInk} strokeWidth={2.6} />
        <path d="M15 15 L20 20" stroke={C.headerInk} strokeWidth={2.6} strokeLinecap="round" />
      </svg>
      <svg viewBox="0 0 24 24" width={42} height={42}>
        {[5, 12, 19].map((y) => (
          <circle key={y} cx={12} cy={y} r={2.2} fill={C.headerInk} />
        ))}
      </svg>
    </div>
  );
};

/** Kolom ketik: huruf muncul satu-satu saat aku mengetik, tombol kirim memantul saat terkirim. */
export const InputBar: React.FC<{ text: string; chars: number; typing: boolean; sendPulse: number; f: number }> = ({ text, chars, typing, sendPulse, f }) => {
  const caret = typing && Math.floor(f / 8) % 2 === 0;
  return (
    <div style={{ height: L.inputH, background: "#FFFFFF", borderTop: `2px solid ${C.line}`, display: "flex", alignItems: "center", gap: 18, padding: "0 24px", fontFamily: UI }}>
      <div style={{ width: 66, height: 66, borderRadius: 66, background: C.pill, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <svg viewBox="0 0 24 24" width={34} height={34}>
          <path d="M12 5 L12 19 M5 12 L19 12" stroke={C.pillInk} strokeWidth={2.8} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ flex: 1, height: 76, borderRadius: 38, background: "#F4EEF6", display: "flex", alignItems: "center", padding: "0 28px", fontSize: 38, fontWeight: 600, color: typing ? C.ink : C.ink3, whiteSpace: "nowrap", overflow: "hidden", justifyContent: typing ? "flex-end" : "flex-start" }}>
        {typing ? (
          <span>
            <RichText text={text} chars={chars} />
            <span style={{ display: "inline-block", width: 4, height: 42, background: caret ? C.accent : "transparent", verticalAlign: "-8px", marginLeft: 2 }} />
          </span>
        ) : (
          "Tulis pesan…"
        )}
      </div>
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: 26,
          background: typing || sendPulse > 0 ? C.accent : "#D9D1DF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${1 - 0.18 * sendPulse}) rotate(${-8 * sendPulse}deg)`,
          flexShrink: 0,
        }}
      >
        <svg viewBox="0 0 24 24" width={42} height={42}>
          <path d="M12 19 L12 6 M6 11 L12 5 L18 11" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

/** Papan ketik sendiri; tombol huruf yang sedang diketik menyala. */
export const Keyboard: React.FC<{ press: string | null; pressT: number }> = ({ press, pressT }) => (
  <div style={{ background: C.keyboard, padding: "18px 10px 0", fontFamily: UI, height: 400 }}>
    {ROWS.map((row, ri) => (
      <div key={ri} style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 14 }}>
        {row.split("").map((k) => {
          const on = press === k;
          const p = on ? 1 - clamp01(pressT / 4) : 0;
          return (
            <div
              key={k}
              style={{
                width: 80,
                height: 96,
                borderRadius: 14,
                background: on ? C.accent : C.key,
                color: on ? "#fff" : C.keyInk,
                fontSize: 38,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 3px 0 rgba(74,68,88,0.25)",
                transform: `translateY(${-14 * p}px) scale(${1 + 0.25 * p})`,
              }}
            >
              {k}
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

/** Bingkai HP: badan gelap, sudut bulat, layar di dalamnya. */
export const PhoneFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: "absolute",
      left: L.phoneX,
      top: L.phoneY,
      width: L.phoneW,
      height: 1920 - L.phoneY + 80,
      background: C.bezel,
      borderRadius: 96,
      padding: L.bezel,
      boxShadow: "0 40px 90px rgba(0,0,0,0.55), inset 0 0 0 3px #2B2438",
    }}
  >
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 84, overflow: "hidden", background: C.wall }}>{children}</div>
  </div>
);

export const popIn = (t: number): number => EASE_POP(clamp01(t));
