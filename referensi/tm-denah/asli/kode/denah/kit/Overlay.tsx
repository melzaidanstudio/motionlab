/**
 * Lapisan teks gaya brosur properti: bersih, putih, satu aksen terakota.
 * - Caption: kartu putih di atas (y 300-460) dengan kicker huruf kapital berjarak.
 * - PlanLabel: label ruang di denah (nama kapital + luas), menempel ke titik 3D.
 * - RoomTag: pil putih di tampak potongan.
 * - RoomCard: kartu bawah saat tur (nomor, nama ruang besar, ukuran).
 * - PriceCard: kartu harga di akhir (spesifikasi ber-ikon, harga, tombol kontak).
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { PAL, SANS, SERIF } from "./palette";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const io = Easing.inOut(Easing.cubic);
const out = Easing.out(Easing.cubic);

/** Muncul (a..a+fi) lalu hilang (b-fo..b). */
export const life = (f: number, a: number, b: number, fi = 10, fo = 10): number =>
  Math.min(interpolate(f, [a, a + fi], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: out }), interpolate(f, [b - fo, b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: io }));

export type Cue = { from: number; to: number; text: string; kicker?: string };

export const Caption: React.FC<{ frame: number; cues: Cue[]; y?: number }> = ({ frame, cues, y = 300 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {cues.map((c, i) => {
      const k = life(frame, c.from, c.to, 9, 9);
      if (k <= 0) return null;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 70,
            right: 70,
            top: y,
            display: "flex",
            justifyContent: "center",
            opacity: k,
            transform: `translateY(${(1 - k) * 18}px)`,
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.96)",
              borderRadius: 26,
              padding: "22px 40px 26px",
              boxShadow: "0 18px 50px rgba(30,35,45,0.16), 0 2px 6px rgba(30,35,45,0.08)",
              textAlign: "center",
              maxWidth: 900,
            }}
          >
            {c.kicker ? (
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 6, color: PAL.accent, marginBottom: 6 }}>{c.kicker}</div>
            ) : null}
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, lineHeight: 1.12, color: PAL.ink, letterSpacing: -0.5 }}>{c.text}</div>
          </div>
        </div>
      );
    })}
  </AbsoluteFill>
);

/** Label ruang di denah: nama kapital + luas. (x, y) = titik layar. */
export const PlanLabel: React.FC<{ x: number; y: number; name: string; area: string; k: number; scale?: number }> = ({ x, y, name, area, k, scale = 1 }) => {
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${scale * (0.92 + 0.08 * k)})`,
        opacity: k,
        textAlign: "center",
        whiteSpace: "nowrap",
      }}
    >
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 31, letterSpacing: 2.5, color: PAL.ink }}>{name.toUpperCase()}</div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 33, color: PAL.accent, marginTop: 2 }}>{area}</div>
    </div>
  );
};

/** Pil putih di tampak potongan, dengan tangkai kecil ke titik ruang. */
export const RoomTag: React.FC<{ x: number; y: number; text: string; area: string; k: number }> = ({ x, y, text, area, k }) => {
  if (k <= 0) return null;
  const e = Easing.out(Easing.back(1.8))(clamp01(k));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${0.6 + 0.4 * e})`, transformOrigin: "50% 100%", opacity: clamp01(k * 1.5) }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: "#FFFFFF",
          borderRadius: 999,
          padding: "10px 20px 10px 14px",
          boxShadow: "0 10px 26px rgba(30,35,45,0.22)",
          whiteSpace: "nowrap",
        }}
      >
        <div style={{ width: 16, height: 16, borderRadius: 8, background: PAL.accent }} />
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: PAL.ink }}>{text}</span>
        <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: PAL.inkSoft }}>{area}</span>
      </div>
      <div style={{ width: 3, height: 26, background: "#FFFFFF", margin: "0 auto", boxShadow: "0 4px 8px rgba(0,0,0,0.15)" }} />
      <div style={{ width: 12, height: 12, borderRadius: 6, background: "#FFFFFF", border: `3px solid ${PAL.accent}`, margin: "-2px auto 0" }} />
    </div>
  );
};

/** Kartu ruang saat tur (bawah layar, di atas y 1500). */
export const RoomCard: React.FC<{ frame: number; from: number; to: number; no: string; name: string; info: string; bottom?: number }> = ({
  frame,
  from,
  to,
  no,
  name,
  info,
  bottom = 470,
}) => {
  const k = life(frame, from, to, 12, 10);
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        bottom,
        opacity: k,
        transform: `translateX(${(1 - k) * -40}px)`,
        background: "rgba(255,255,255,0.95)",
        borderRadius: 28,
        padding: "24px 38px 26px 34px",
        boxShadow: "0 18px 50px rgba(30,35,45,0.22)",
        display: "flex",
        alignItems: "center",
        gap: 26,
      }}
    >
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff", background: PAL.accent, borderRadius: 18, width: 78, height: 78, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {no}
      </div>
      <div>
        <div style={{ fontFamily: SERIF, fontSize: 74, lineHeight: 0.95, color: PAL.ink }}>{name}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: PAL.inkSoft, marginTop: 8 }}>{info}</div>
      </div>
    </div>
  );
};

// ---------- ikon garis sederhana (SVG buatan sendiri) ----------
const ic = { fill: "none", stroke: PAL.ink, strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export const Icon: React.FC<{ name: "kasur" | "mandi" | "tanah" | "bangunan" | "mobil" }> = ({ name }) => (
  <svg width={46} height={46} viewBox="0 0 32 32">
    {name === "kasur" ? (
      <g {...ic}>
        <path d="M4 24V9M4 18h24v6M28 18v-3a3 3 0 0 0-3-3H14v6" />
        <rect x="7" y="13" width="5" height="4" rx="1.5" />
      </g>
    ) : null}
    {name === "mandi" ? (
      <g {...ic}>
        <path d="M4 16h24v3a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6zM9 25l-1 3M23 25l1 3M8 16V7a3 3 0 0 1 6 0" />
      </g>
    ) : null}
    {name === "tanah" ? (
      <g {...ic}>
        <rect x="5" y="5" width="22" height="22" rx="2" strokeDasharray="3 3" />
        <path d="M10 22l12-12M16 22h6v-6" />
      </g>
    ) : null}
    {name === "bangunan" ? (
      <g {...ic}>
        <path d="M5 15L16 6l11 9M8 13v13h16V13M14 26v-7h4v7" />
      </g>
    ) : null}
    {name === "mobil" ? (
      <g {...ic}>
        <path d="M5 21v-4l3-6h16l3 6v4zM5 21v3h4v-3M23 21v3h4v-3M8 17h16" />
      </g>
    ) : null}
  </svg>
);

export type Spec = { icon: React.ComponentProps<typeof Icon>["name"]; value: string; label: string };

export const PriceCard: React.FC<{
  frame: number;
  from: number;
  kicker: string;
  title: string;
  specs: Spec[];
  price: string;
  priceNote?: string;
  cta: string;
  bottom?: number;
}> = ({ frame, from, kicker, title, specs, price, priceNote, cta, bottom = 430 }) => {
  const k = clamp01((frame - from) / 16);
  if (k <= 0) return null;
  const e = out(k);
  const item = (i: number) => out(clamp01((frame - from - 8 - i * 4) / 12));
  const pk = Easing.out(Easing.back(1.5))(clamp01((frame - from - 26) / 14));
  const ck = out(clamp01((frame - from - 36) / 12));
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        bottom,
        opacity: e,
        transform: `translateY(${(1 - e) * 60}px)`,
        background: "rgba(255,255,255,0.97)",
        borderRadius: 36,
        padding: "34px 44px 40px",
        boxShadow: "0 30px 80px rgba(20,25,35,0.28)",
      }}
    >
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 25, letterSpacing: 6, color: PAL.accent }}>{kicker}</div>
      <div style={{ fontFamily: SERIF, fontSize: 82, lineHeight: 1.0, color: PAL.ink, marginTop: 6 }}>{title}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 14px", marginTop: 24 }}>
        {specs.map((s, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "#F4F1EC",
              borderRadius: 18,
              padding: "8px 18px 8px 10px",
              opacity: item(i),
              transform: `translateY(${(1 - item(i)) * 14}px)`,
            }}
          >
            <Icon name={s.icon} />
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: PAL.ink }}>{s.value}</span>
            <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: PAL.inkSoft }}>{s.label}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 26, gap: 20 }}>
        <div style={{ transform: `scale(${0.85 + 0.15 * pk})`, transformOrigin: "0% 100%", opacity: clamp01(pk * 1.4) }}>
          {priceNote ? <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: PAL.inkSoft }}>{priceNote}</div> : null}
          <div style={{ fontFamily: SERIF, fontSize: 112, lineHeight: 0.95, color: PAL.accent }}>{price}</div>
        </div>
        <div
          style={{
            opacity: ck,
            transform: `translateY(${(1 - ck) * 16}px)`,
            background: PAL.ink,
            color: "#fff",
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 32,
            borderRadius: 999,
            padding: "22px 34px",
            whiteSpace: "nowrap",
            marginBottom: 8,
          }}
        >
          {cta} →
        </div>
      </div>
    </div>
  );
};

/** Titik pena terakota di ujung dinding yang sedang digambar. */
export const PenDot: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: 14, background: PAL.accent, opacity: k, boxShadow: `0 0 0 10px rgba(200,100,59,0.22)` }} />
  );

/** Teks ukuran di garis ukuran denah. */
export const DimText: React.FC<{ x: number; y: number; text: string; k: number; rotate?: number }> = ({ x, y, text, k, rotate = 0 }) =>
  k <= 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg)`,
        opacity: k,
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: 26,
        color: PAL.inkSoft,
        background: PAL.paper,
        padding: "0 10px",
      }}
    >
      {text}
    </div>
  );

/** Cap kecil judul lembar denah di pojok (gaya kop gambar arsitek). */
export const TitleBlock: React.FC<{ k: number; title: string; sub: string; y?: number }> = ({ k, title, sub, y = 1530 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", right: 70, top: y, opacity: k, textAlign: "right", borderTop: `3px solid ${PAL.ink}`, paddingTop: 10 }}>
      <div style={{ fontFamily: SERIF, fontSize: 46, color: PAL.ink, lineHeight: 1 }}>{title}</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: PAL.inkSoft, marginTop: 6 }}>{sub}</div>
    </div>
  );

/** Denah mini (SVG) dari data Plan: untuk sampul atau sisipan. Dinding tebal tinta, pintu dengan busur. */
export const PlanMini: React.FC<{ plan: import("./plan").Plan; size: number; pad?: number }> = ({ plan, size, pad = 0.6 }) => {
  const [x0, y0, x1, y1] = plan.building;
  const span = Math.max(x1 - x0, y1 - y0) + pad * 2;
  const s = size / span;
  const X = (x: number) => (x - x0 + pad) * s;
  const Y = (y: number) => (y - y0 + pad) * s;
  const parts: React.ReactNode[] = [];
  plan.walls.forEach((w, i) => {
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
    const dx = (w.b[0] - w.a[0]) / L;
    const dy = (w.b[1] - w.a[1]) / L;
    const t = w.t ?? 0.15;
    const at = (d: number): [number, number] => [w.a[0] + dx * d, w.a[1] + dy * d];
    let cur = -t / 2;
    const ops = [...(w.open ?? [])].sort((a, b) => a.at - b.at);
    const segs: [number, number][] = [];
    for (const o of ops) {
      {
        segs.push([cur, o.at]);
        cur = o.at + o.w;
      }
      if (o.kind === "pintu") {
        const hingeA = (o.hinge ?? "a") === "a";
        const side = o.side ?? 1;
        const h = at(hingeA ? o.at : o.at + o.w);
        const nx = -dy * side;
        const ny = dx * side;
        const tip: [number, number] = [h[0] + nx * o.w, h[1] + ny * o.w];
        const closed = at(hingeA ? o.at + o.w : o.at);
        const sweep = (hingeA ? side : -side) > 0 ? 1 : 0;
        parts.push(<line key={`l${i}${o.at}`} x1={X(h[0])} y1={Y(h[1])} x2={X(tip[0])} y2={Y(tip[1])} stroke={PAL.ink} strokeWidth={s * 0.04} />);
        parts.push(
          <path key={`a${i}${o.at}`} d={`M${X(closed[0])},${Y(closed[1])} A${o.w * s},${o.w * s} 0 0 ${sweep} ${X(tip[0])},${Y(tip[1])}`} fill="none" stroke={PAL.ink} strokeWidth={s * 0.02} />,
        );
      }
      if (o.kind === "jendela") {
        const p = at(o.at);
        const q = at(o.at + o.w);
        parts.push(<line key={`w${i}${o.at}`} x1={X(p[0])} y1={Y(p[1])} x2={X(q[0])} y2={Y(q[1])} stroke={PAL.accent} strokeWidth={t * s * 0.45} />);
      }
    }
    segs.push([cur, L + t / 2]);
    segs.forEach(([a, b], k) => {
      if (b <= a) return;
      const p = at(a);
      const q = at(b);
      parts.push(<line key={`s${i}-${k}`} x1={X(p[0])} y1={Y(p[1])} x2={X(q[0])} y2={Y(q[1])} stroke={PAL.ink} strokeWidth={t * s} />);
    });
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {parts}
    </svg>
  );
};
