import React from "react";
import { Icon } from "./Icon";
import { EASE, KeyPress, clamp01, press, ramp } from "./motion";
import { C, HEAD, MONO, Rect, VIEW, W } from "./tokens";

/*
 * Lapisan tutorial: semua di KOORDINAT KANVAS (layar video), ukurannya tetap terbaca
 * berapa pun zoom kamera. Ubah titik desktop ke kanvas dengan project()/projectRect().
 */

/** Panah kursor mouse. `down` 0..1 saat ditekan. Lingkaran lime samar = penanda kursor rekaman. */
export const Cursor: React.FC<{ x: number; y: number; down?: number; moving?: number; opacity?: number; size?: number }> = ({
  x,
  y,
  down = 0,
  moving = 0,
  opacity = 1,
  size = 62,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 0,
      height: 0,
      opacity,
      zIndex: 40,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: -44,
        top: -44,
        width: 88,
        height: 88,
        borderRadius: 44,
        background: C.marker,
        opacity: 0.22 + down * 0.25,
        transform: `scale(${1 + down * 0.25})`,
      }}
    />
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{
        position: "absolute",
        left: -3,
        top: -2,
        overflow: "visible",
        transformOrigin: "3px 2px",
        transform: `rotate(${moving * -6}deg) scale(${1 - down * 0.14})`,
        filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.45))",
      }}
    >
      <path
        d="M3 2 L3 19.5 L7.6 15.4 L10.6 22 L13.6 20.7 L10.7 14.2 L17 14 Z"
        fill="#FFFFFF"
        stroke="#111318"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

/** Riak klik: dua cincin lime mengembang dari titik klik mulai `at`. */
export const Click: React.FC<{ x: number; y: number; at: number; f: number }> = ({ x, y, at, f }) => {
  const t = (f - at) / 18;
  if (t < 0 || t > 1.3) return null;
  const ring = (d: number) => {
    const u = clamp01((t - d) / 0.9);
    if (u <= 0) return null;
    const r = 14 + u * 70;
    return (
      <div
        style={{
          position: "absolute",
          left: x - r,
          top: y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: r,
          border: `${6 * (1 - u) + 1}px solid ${C.marker}`,
          opacity: 1 - u,
          boxSizing: "border-box",
        }}
      />
    );
  };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, zIndex: 39 }}>
      {ring(0)}
      {ring(0.25)}
      <div
        style={{
          position: "absolute",
          left: x - 12,
          top: y - 12,
          width: 24,
          height: 24,
          borderRadius: 12,
          background: C.marker,
          opacity: clamp01(1 - t * 1.6),
        }}
      />
    </div>
  );
};

/**
 * Sorotan: menggelapkan seluruh viewport kecuali `rect` (kanvas). `t` 0..1.
 * Bingkai lime berdenyut di sekeliling lubang.
 */
export const Spotlight: React.FC<{ rect: Rect; t: number; f: number; view?: Rect; pad?: number; r?: number }> = ({
  rect,
  t,
  f,
  view = VIEW,
  pad = 14,
  r = 18,
}) => {
  if (t <= 0) return null;
  const x = rect.x - pad - view.x;
  const y = rect.y - pad - view.y;
  const w = rect.w + pad * 2;
  const h = rect.h + pad * 2;
  const rr = Math.min(r, w / 2, h / 2);
  const hole = `M${x + rr},${y} H${x + w - rr} A${rr},${rr} 0 0 1 ${x + w},${y + rr} V${y + h - rr} A${rr},${rr} 0 0 1 ${x + w - rr},${
    y + h
  } H${x + rr} A${rr},${rr} 0 0 1 ${x},${y + h - rr} V${y + rr} A${rr},${rr} 0 0 1 ${x + rr},${y} Z`;
  const glow = 0.5 + 0.5 * Math.sin(f * 0.25);
  return (
    <svg
      width={view.w}
      height={view.h}
      style={{ position: "absolute", left: view.x, top: view.y, zIndex: 30, overflow: "hidden", borderRadius: 6 }}
    >
      <path d={`M0,0 H${view.w} V${view.h} H0 Z ${hole}`} fillRule="evenodd" fill={C.dim} opacity={t} />
      <path d={hole} fill="none" stroke={C.marker} strokeWidth={14} opacity={t * 0.18 * glow} />
      <path d={hole} fill="none" stroke={C.marker} strokeWidth={5} opacity={t} />
    </svg>
  );
};

/**
 * Callout: label lime dengan panah pendek yang tergambar menuju `to` (kanvas).
 * Label berada di to + (dx, dy). `t` 0..1 menggambar panah lalu memunculkan label.
 */
export const Callout: React.FC<{ to: { x: number; y: number }; dx: number; dy: number; label: string; t: number; fontSize?: number }> = ({
  to,
  dx,
  dy,
  label,
  t,
  fontSize = 34,
}) => {
  if (t <= 0) return null;
  const pw = label.length * fontSize * 0.56 + 48;
  const ph = fontSize * 1.75;
  const cx = to.x + dx;
  const cy = to.y + dy;
  // titik tepi label menuju target
  const k = Math.min(Math.abs(pw / 2 / (dx || 0.001)), Math.abs(ph / 2 / (dy || 0.001)));
  const sx = cx - dx * k;
  const sy = cy - dy * k;
  const len = Math.hypot(to.x - sx, to.y - sy);
  const ux = (to.x - sx) / len;
  const uy = (to.y - sy) / len;
  const ex = to.x - ux * 16;
  const ey = to.y - uy * 16;
  const mx = (sx + ex) / 2 - uy * len * 0.18;
  const my = (sy + ey) / 2 + ux * len * 0.18;
  const draw = ramp(t, 0, 0.6, EASE.out);
  const pop = ramp(t, 0.15, 0.7, EASE.back);
  // arah ujung panah = turunan kurva di ujung
  const ax = ex - mx;
  const ay = ey - my;
  const al = Math.hypot(ax, ay);
  const hx = ax / al;
  const hy = ay / al;
  const head = 22;
  return (
    <>
      <svg width={W} height={1920} style={{ position: "absolute", left: 0, top: 0, zIndex: 45, overflow: "visible" }}>
        <path
          d={`M${sx},${sy} Q${mx},${my} ${ex},${ey}`}
          fill="none"
          stroke={C.marker}
          strokeWidth={7}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
          style={{ filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.5))" }}
        />
        {draw > 0.95 ? (
          <path
            d={`M${ex - hx * head - hy * head * 0.6},${ey - hy * head + hx * head * 0.6} L${ex},${ey} L${ex - hx * head + hy * head * 0.6},${
              ey - hy * head - hx * head * 0.6
            }`}
            fill="none"
            stroke={C.marker}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
      </svg>
      <div
        style={{
          position: "absolute",
          left: cx - pw / 2,
          top: cy - ph / 2,
          width: pw,
          height: ph,
          borderRadius: 16,
          background: C.marker,
          color: C.markerInk,
          fontFamily: HEAD,
          fontWeight: 800,
          fontSize,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          whiteSpace: "nowrap",
          transform: `scale(${pop})`,
          boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
          zIndex: 46,
        }}
      >
        {label}
      </div>
    </>
  );
};

/** Lencana nomor langkah. `done` mengganti angka dengan centang. `pop` 0..1 saat berganti. */
export const StepBadge: React.FC<{ n: React.ReactNode; size?: number; pop?: number }> = ({ n, size = 100, pop = 1 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.3,
      background: C.marker,
      color: C.markerInk,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: HEAD,
      fontWeight: 900,
      fontSize: size * 0.6,
      transform: `scale(${0.6 + 0.4 * pop}) rotate(${(1 - pop) * -20}deg)`,
      boxShadow: `0 0 0 6px rgba(200,240,60,0.18)`,
      flexShrink: 0,
    }}
  >
    {n === "done" ? <Icon name="check" size={size * 0.62} color={C.markerInk} stroke={3.4} /> : n}
  </div>
);

/**
 * Bar kemajuan langkah. `progress` = langkah berjalan sebagai angka pecahan:
 * 0 = belum mulai, 1.5 = di tengah langkah 2, n = semua selesai.
 */
export const StepProgress: React.FC<{ x: number; y: number; w: number; labels: string[]; progress: number; t?: number }> = ({
  x,
  y,
  w,
  labels,
  progress,
  t = 1,
}) => {
  const gap = 12;
  const sw = (w - gap * (labels.length - 1)) / labels.length;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 48, display: "flex", gap, opacity: t }}>
      {labels.map((l, i) => {
        const fill = clamp01(progress - i);
        const active = progress > i && progress < i + 1;
        const done = fill >= 1;
        return (
          <div
            key={l}
            style={{
              width: sw,
              height: 48,
              borderRadius: 12,
              position: "relative",
              overflow: "hidden",
              background: "rgba(255,255,255,0.07)",
              border: `2px solid ${active ? C.marker : "rgba(255,255,255,0.10)"}`,
              boxSizing: "border-box",
              transform: `translateY(${(1 - t) * 20 * (i + 1)}px)`,
            }}
          >
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: done ? C.marker : "rgba(200,240,60,0.35)" }} />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                fontFamily: MONO,
                fontWeight: 600,
                fontSize: 25,
                color: done ? C.markerInk : active ? C.text : C.textSoft,
              }}
            >
              {done ? <Icon name="check" size={24} stroke={3} /> : <span>{i + 1}</span>}
              {l}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export type HeaderStep = { from: number; badge: React.ReactNode; title: string; sub: string };

/** Judul langkah (badge + judul + sub), berganti dengan geser-pudar tiap `from`. */
export const StepHeader: React.FC<{ steps: HeaderStep[]; f: number; x: number; y: number; until?: number }> = ({ steps, f, x, y, until = 1e9 }) => (
  <>
    {steps.map((s, i) => {
      const next = i + 1 < steps.length ? steps[i + 1].from : until;
      const tin = ramp(f, s.from + 2, s.from + 16, EASE.out);
      const tout = ramp(f, next - 2, next + 8, EASE.inOut);
      const o = Math.min(tin, 1 - tout);
      if (o <= 0) return null;
      const pop = ramp(f, s.from, s.from + 14, EASE.back);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: W - x * 2,
            display: "flex",
            alignItems: "center",
            gap: 26,
            opacity: o,
            transform: `translateY(${(1 - tin) * 26 - tout * 26}px)`,
          }}
        >
          <StepBadge n={s.badge} pop={pop} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 60, color: C.text, lineHeight: 1.05, letterSpacing: -0.5 }}>{s.title}</div>
            <div style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 32, color: C.textSoft, marginTop: 8 }}>{s.sub}</div>
          </div>
        </div>
      );
    })}
  </>
);

/**
 * Visualisator tombol: tombol keyboard dan klik mouse yang baru ditekan muncul sebagai tuts.
 * Tampil `life` frame lalu memudar. Tuts terbaru menyala lime.
 */
export const Keystrokes: React.FC<{ presses: KeyPress[]; f: number; x: number; y: number; life?: number; max?: number }> = ({
  presses,
  f,
  x,
  y,
  life = 34,
  max = 5,
}) => {
  const live = presses.filter((p) => f >= p.at && f < p.at + life).slice(-max);
  if (live.length === 0) return null;
  const latest = live[live.length - 1];
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", gap: 12, alignItems: "flex-end", zIndex: 20 }}>
      {live.map((p) => {
        const pop = ramp(f, p.at, p.at + 7, EASE.back);
        const fade = 1 - ramp(f, p.at + life - 8, p.at + life);
        const hot = p === latest;
        const down = press(f, p.at, 6);
        const wide = p.kind === "click" || p.label.length > 1;
        return (
          <div
            key={`${p.at}-${p.label}`}
            style={{
              minWidth: 78,
              height: 82,
              padding: wide ? "0 20px" : 0,
              boxSizing: "border-box",
              borderRadius: 14,
              background: hot ? C.marker : "#2A2E35",
              color: hot ? C.markerInk : C.text,
              borderBottom: `${8 - down * 5}px solid ${hot ? C.markerDeep : "#14161A"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              fontFamily: MONO,
              fontWeight: 600,
              fontSize: 36,
              opacity: fade,
              transform: `translateY(${down * 5}px) scale(${0.5 + 0.5 * pop})`,
            }}
          >
            {p.kind === "click" ? <Icon name="mouse" size={34} stroke={2.4} /> : null}
            {p.label}
          </div>
        );
      })}
    </div>
  );
};

/** Notifikasi sukses di lapisan tutorial (bukan di dalam aplikasi). */
export const Toast: React.FC<{ x: number; y: number; w: number; title: string; sub: string; t: number }> = ({ x, y, w, title, sub, t }) => {
  if (t <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        boxSizing: "border-box",
        padding: "24px 30px",
        borderRadius: 24,
        background: "#FFFFFF",
        display: "flex",
        alignItems: "center",
        gap: 24,
        opacity: clamp01(t * 2),
        transform: `translateY(${(1 - t) * 80}px)`,
        boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
        zIndex: 50,
      }}
    >
      <div
        style={{
          width: 84,
          height: 84,
          borderRadius: 42,
          background: C.ok,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          transform: `scale(${ramp(t, 0.4, 1, EASE.back)})`,
        }}
      >
        <Icon name="check" size={52} color="#fff" stroke={3.4} />
      </div>
      <div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: C.ink }}>{title}</div>
        <div style={{ fontFamily: HEAD, fontWeight: 600, fontSize: 30, color: C.ink2, marginTop: 4 }}>{sub}</div>
      </div>
    </div>
  );
};
