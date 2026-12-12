import React from "react";
import { C, H, W } from "./tokens";

/**
 * Shutter: rolling door toko yang turun (`p` 0 -> 1) atau naik lagi (1 -> 0).
 * Isi (children) "tercat" di pintu dan ikut bergerak. Dipakai sebagai transisi
 * "toko tutup jam 12" dan latar hitung mundur. Bawah pintu ada pegangan dan bayangan.
 */
export const Shutter: React.FC<{ p: number; children?: React.ReactNode }> = ({ p, children }) => {
  if (p <= 0) return null;
  const y = -H * (1 - p);
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: W, height: H, overflow: "visible" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `repeating-linear-gradient(180deg, ${C.steel} 0px, ${C.steel} 34px, ${C.steelLight} 34px, ${C.steelLight} 38px, #1E1A23 38px, #1E1A23 46px)`,
        }}
      />
      {/* kilau logam samar */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.07) 45%, rgba(255,255,255,0) 60%)" }} />
      <div style={{ position: "absolute", inset: 0 }}>{children}</div>
      {/* bilah bawah + pegangan */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 56, background: "#3A3442", borderTop: `6px solid ${C.ink}` }} />
      <div style={{ position: "absolute", left: W / 2 - 90, bottom: 14, width: 180, height: 26, borderRadius: 13, background: "#9E97A6", border: `5px solid ${C.ink}` }} />
      {/* bayangan jatuh di bawah pintu */}
      <div style={{ position: "absolute", left: 0, right: 0, top: H, height: 80, background: "linear-gradient(180deg, rgba(40,0,20,0.45), rgba(40,0,20,0))" }} />
    </div>
  );
};
