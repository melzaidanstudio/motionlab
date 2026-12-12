/**
 * Toast: banner notifikasi yang turun dari atas layar (di bawah pulau kamera).
 * ToastCard = isinya saja (dipakai juga di Callout supaya bisa diangkat keluar layar).
 * SuccessScreen: layar "pesanan berhasil" yang dibuka dengan lingkaran membesar dari titik tap.
 */
import React from "react";
import { Icon, Logo, StatusBar } from "./Screen";
import { SANS, SERIF, SCREEN_H, SCREEN_W, THEME } from "./tokens";

export const TOAST = { x: 10, y: 50, w: 340, h: 80 };

export const ToastCard: React.FC<{ app: string; when?: string; title: string; body: string; icon?: "logo" | "truck" }> = ({ app, when = "sekarang", title, body, icon = "logo" }) => (
  <div
    style={{
      width: TOAST.w,
      height: TOAST.h,
      borderRadius: 24,
      background: "#fffcf6",
      boxShadow: "0 12px 30px rgba(20,8,28,0.28)",
      border: `1.5px solid ${THEME.line}`,
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "0 16px",
      boxSizing: "border-box",
    }}
  >
    {icon === "logo" ? (
      <Logo size={44} />
    ) : (
      <div style={{ width: 44, height: 44, borderRadius: 22, background: THEME.primary, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="truck" color={THEME.accent} size={26} />
      </div>
    )}
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 700, fontSize: 11.5, color: THEME.inkSoft, letterSpacing: 0.6, textTransform: "uppercase" }}>
        <span>{app}</span>
        <span style={{ textTransform: "none", letterSpacing: 0 }}>{when}</span>
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 17, color: THEME.ink, marginTop: 1 }}>{title}</div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 13.5, color: THEME.inkSoft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{body}</div>
    </div>
  </div>
);

/** t: 0 = tersembunyi di atas, 1 = tampil. `hidden` untuk menyembunyikan saat diangkat Callout. */
export const Toast: React.FC<React.ComponentProps<typeof ToastCard> & { t: number; hidden?: boolean }> = ({ t, hidden, ...card }) => (
  <div style={{ position: "absolute", left: TOAST.x, top: TOAST.y - (1 - t) * 150, opacity: hidden ? 0 : Math.min(1, t * 2), zIndex: 60 }}>
    <ToastCard {...card} />
  </div>
);

type SuccessProps = {
  reveal: number;
  check: number;
  from: { x: number; y: number };
  title: string;
  order: string;
  eta: string;
  steps?: string[];
  stepT?: number;
};

export const SuccessScreen: React.FC<SuccessProps> = ({ reveal, check, from, title, order, eta, steps = ["Dibayar", "Dikemas", "Dikirim"], stepT = 1 }) => {
  if (reveal <= 0) return null;
  const r = reveal * 980;
  const len = 46;
  return (
    <div style={{ position: "absolute", inset: 0, background: THEME.primary, clipPath: `circle(${r}px at ${from.x}px ${from.y}px)` }}>
      <StatusBar dark />
      <div style={{ position: "absolute", left: SCREEN_W / 2 - 70, top: 150, width: 140, height: 140, borderRadius: 70, background: THEME.accent, transform: `scale(${0.6 + 0.4 * Math.min(1, check * 1.6)})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 14px rgba(242,193,78,0.18)" }}>
        <svg width="84" height="84" viewBox="0 0 24 24">
          <path d="M5.5,12.5 L10,17 L18.5,7.5" fill="none" stroke={THEME.accentInk} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - check)} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, width: SCREEN_W, top: 320, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: 34, color: THEME.primaryInk, letterSpacing: -0.4 }}>{title}</div>
      <div style={{ position: "absolute", left: 0, width: SCREEN_W, top: 368, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 14, color: "rgba(251,243,228,0.75)" }}>{order}</div>
      <div style={{ position: "absolute", left: 24, top: 418, width: SCREEN_W - 48, height: 150, borderRadius: 24, background: "rgba(255,255,255,0.1)", border: "1.5px solid rgba(255,255,255,0.16)" }}>
        <div style={{ position: "absolute", left: 44, right: 44, top: 30, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.18)" }}>
          <div style={{ width: `${Math.min(1, stepT) * 100}%`, height: 4, borderRadius: 2, background: THEME.accent }} />
        </div>
        {steps.map((s, i) => {
          const on = stepT >= i / (steps.length - 1) - 0.01;
          const x = 44 + (i * (SCREEN_W - 48 - 88)) / (steps.length - 1);
          return (
            <div key={s} style={{ position: "absolute", left: x - 40, top: 18, width: 80, textAlign: "center" }}>
              <div style={{ margin: "0 auto", width: 28, height: 28, borderRadius: 14, background: on ? THEME.accent : THEME.primary, border: `2px solid ${on ? THEME.accent : "rgba(255,255,255,0.3)"}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {on ? <Icon name="check" size={16} color={THEME.accentInk} stroke={3} /> : null}
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 13, color: THEME.primaryInk, marginTop: 8 }}>{s}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 22, bottom: 20, display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontWeight: 700, fontSize: 14, color: THEME.primaryInk }}>
          <Icon name="truck" size={20} color={THEME.accent} />
          {eta}
        </div>
      </div>
      <div style={{ position: "absolute", left: 20, top: SCREEN_H - 92, width: SCREEN_W - 40, height: 58, borderRadius: 29, border: `2px solid ${THEME.primaryInk}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 17, color: THEME.primaryInk }}>
        Lacak paket
      </div>
    </div>
  );
};
