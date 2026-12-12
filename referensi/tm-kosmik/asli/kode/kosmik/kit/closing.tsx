/**
 * Penutup CTA (standar TypeMotion): baris besar pertanyaan, baris instruksi dengan kata kunci madu, baris kecil merek.
 * Semua teks lewat props. Tampil mulai `at`; sisakan minimal 105 frame (3,5 dtk) sampai akhir video.
 */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { K, ROUND, SMALL } from "./palette";

export const Cta: React.FC<{
  f: number;
  at: number;
  ask?: string;
  pre?: string;
  key_?: string;
  post?: string;
  small?: string;
  top?: number;
}> = ({
  f,
  at,
  ask = "Mau bikin video kayak gini dari ketikan?",
  pre = "Komen ",
  key_ = "MAU",
  post = ", link aku kirim ke DM",
  small = "Dibuat dari 1 cerita yang diketik · TypeMotion",
  top = 360,
}) => {
  if (f < at) return null;
  const a = ramp(f, at, at + 10, Easing.out(Easing.back(1.8)));
  const b = ramp(f, at + 8, at + 18, Easing.out(Easing.back(1.8)));
  const c = ramp(f, at + 16, at + 24);
  const pulse = 1 + 0.04 * Math.sin((f - at) * 0.25) * ramp(f, at + 20, at + 30);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top, textAlign: "center" }}>
      <div
        style={{
          fontFamily: ROUND,
          fontWeight: 800,
          fontSize: 92,
          lineHeight: 1.08,
          color: K.white,
          opacity: a,
          transform: `scale(${0.7 + 0.3 * a})`,
          textShadow: `0 6px 0 ${K.ink}, 0 -3px 0 ${K.ink}, 4px 0 0 ${K.ink}, -4px 0 0 ${K.ink}, 0 14px 26px rgba(10,5,40,0.6)`,
        }}
      >
        {ask}
      </div>
      <div
        style={{
          display: "inline-block",
          marginTop: 40,
          padding: "22px 38px",
          borderRadius: 48,
          background: K.honey,
          color: K.ink,
          fontFamily: ROUND,
          fontWeight: 800,
          fontSize: 58,
          lineHeight: 1.15,
          boxShadow: `0 8px 0 ${K.coral}, 0 0 40px rgba(255,210,74,0.6)`,
          opacity: b,
          transform: `scale(${(0.6 + 0.4 * b) * pulse})`,
        }}
      >
        {pre}
        <span style={{ color: K.coral }}>{key_}</span>
        {post}
      </div>
      <div style={{ marginTop: 34, fontFamily: SMALL, fontWeight: 800, fontSize: 34, color: "rgba(255,255,255,0.92)", opacity: c, textShadow: "0 2px 8px rgba(10,5,40,0.9)" }}>{small}</div>
    </div>
  );
};
