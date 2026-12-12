/**
 * Tokoh anak bersendi (pola untuk SEMUA tokoh manusia).
 * Asal (0,0) = pinggul. Bahu ~ y -70, kepala ~ y -100, kaki menyentuh ~ y +64 saat berdiri.
 * Kamu memberi TITIK tangan (hN dekat/hF jauh) dan TITIK kaki (fN/fF) dalam koordinat lokal ini; siku & lutut
 * dihitung ik(). Lengan 48+46, kaki 34+34: titik lebih jauh dipendekkan (tangan "melayang"), jadi dekatkan sasaran.
 * Tokoh menghadap kanan (+x). Untuk menghadap kiri bungkus dengan scale(-1 1).
 * Duduk di dalam benda (perahu, kursi, gerobak): gambar part="legs", lalu benda, lalu part="body".
 * Tokoh baru: beri `look` (warna kulit/baju/celana/rambut, rambut panjang/kuncir, topi) atau salin file ini.
 */
import React from "react";
import { C } from "./palette";
import { Caping } from "./props";
import { ik, mixP, P, rot } from "./util";

export type Expr = "scared" | "calm" | "closed" | "awe" | "smile" | "talk" | "cough";
export type Pose = {
  lean?: number;
  head?: number;
  hN: P;
  hF: P;
  fN: P;
  fF: P;
  expr?: Expr;
  talk?: number;
  hat?: boolean;
  wet?: boolean;
  knife?: boolean;
  armBend?: number;
  tear?: boolean;
  /** ayunan kuncir untuk hairStyle "long" (-1..1), misalnya Math.sin(f*0.5) saat berlari */
  hairSwing?: number;
};

/** Warna dan rambut tokoh. RAKA = tokoh cerita contoh. Tokoh baru: {...RAKA, shirt: "...", hairStyle: "long"}. */
export type Look = {
  skin: string;
  shirt: string;
  /** lengan baju yang jauh: sedikit lebih gelap dari shirt */
  shirtBack: string;
  pants: string;
  /** kaki yang jauh: sedikit lebih gelap dari pants */
  pantsBack: string;
  hair: string;
  cheek: string;
  /** short = rambut pendek (Raka); long = rambut sebahu + kuncir */
  hairStyle?: "short" | "long";
};
export const RAKA: Look = { skin: C.skin, shirt: C.shirt, shirtBack: "#DCC59F", pants: C.pants, pantsBack: "#3F5F6C", hair: C.hair, cheek: "#EE9C7E" };

export const Kid: React.FC<{ pose: Pose; part?: "all" | "legs" | "body"; look?: Look }> = ({ pose, part = "all", look: K = RAKA }) => {
  const { lean = 0, head = 0, hN, hF, fN, fF, expr = "calm", talk = 0, hat = false, wet = false, knife = false, armBend = 1, tear = false, hairSwing = 0 } = pose;
  const O = { x: 0, y: 0 };
  const T = (x: number, y: number) => rot({ x, y }, O, lean);
  const shN = T(8, -68);
  const shF = T(-6, -70);
  const neck = T(2, -78);
  const headC = rot(T(4, -100), neck, head);
  const armN = ik(shN, hN, 48, 46, armBend);
  const armF = ik(shF, hF, 48, 46, armBend);
  const legN = ik({ x: 6, y: -2 }, fN, 34, 34, -1);
  const legF = ik({ x: -6, y: -2 }, fF, 34, 34, -1);
  const tc = [T(-20, 2), T(26, 2), T(30, -74), T(-16, -76)];
  const torsoD = `M ${tc[0].x} ${tc[0].y} L ${tc[1].x} ${tc[1].y} Q ${tc[2].x + 4} ${tc[2].y + 18} ${tc[2].x} ${tc[2].y} Q ${(tc[2].x + tc[3].x) / 2} ${tc[2].y - 10} ${tc[3].x} ${tc[3].y} Q ${tc[3].x - 6} ${tc[3].y + 30} ${tc[0].x} ${tc[0].y} Z`;
  const b1 = T(-20, -14);
  const b2 = T(28, -14);
  const leg = (l: { e: P; h: P }, s: P, col: string, key: string) => {
    const mid = mixP(l.e, l.h, 0.45);
    const dir = Math.atan2(l.h.y - l.e.y, l.h.x - l.e.x);
    // kaki menghadap depan (+x), tegak lurus tulang kering
    const fa = (dir * 180) / Math.PI - 90;
    return (
      <g key={key}>
        <path d={`M ${mid.x} ${mid.y} L ${l.h.x} ${l.h.y}`} stroke={K.skin} strokeWidth={12} strokeLinecap="round" fill="none" />
        <g transform={`translate(${l.h.x} ${l.h.y}) rotate(${fa.toFixed(1)})`}>
          <ellipse cx={-7} cy={0} rx={13} ry={6.5} fill={K.skin} />
        </g>
        <path d={`M ${s.x} ${s.y} L ${l.e.x} ${l.e.y} L ${mid.x} ${mid.y}`} stroke={col} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
    );
  };
  const arm = (a: { e: P; h: P }, s: P, key: string, sleeve: string, withKnife: boolean) => {
    const d = { x: a.h.x - a.e.x, y: a.h.y - a.e.y };
    const L = Math.hypot(d.x, d.y) || 1;
    const u = { x: d.x / L, y: d.y / L };
    const at = (k: number) => ({ x: a.h.x + u.x * k, y: a.h.y + u.y * k });
    const nrm = { x: -u.y, y: u.x };
    const b0 = at(9);
    const b1k = at(40);
    return (
      <g key={key}>
        <path d={`M ${a.e.x} ${a.e.y} L ${a.h.x} ${a.h.y}`} stroke={K.skin} strokeWidth={12} strokeLinecap="round" fill="none" />
        {withKnife && (
          <g>
            <path d={`M ${at(-7).x} ${at(-7).y} L ${b0.x} ${b0.y}`} stroke="#7A4A2E" strokeWidth={8} strokeLinecap="round" />
            <path
              d={`M ${b0.x + nrm.x * 4} ${b0.y + nrm.y * 4} L ${b1k.x} ${b1k.y} L ${b0.x - nrm.x * 4} ${b0.y - nrm.y * 4} Z`}
              fill="#E6ECEC"
              stroke="#9FB0B4"
              strokeWidth={1.5}
            />
          </g>
        )}
        <circle cx={a.h.x} cy={a.h.y} r={8.5} fill={K.skin} />
        <path d={`M ${s.x} ${s.y} L ${a.e.x} ${a.e.y}`} stroke={sleeve} strokeWidth={17} strokeLinecap="round" fill="none" />
      </g>
    );
  };
  const ht = head + lean;
  const eyes = () => {
    switch (expr) {
      case "scared":
        return (
          <g>
            <ellipse cx={12} cy={-1} rx={3.6} ry={5} fill={C.ink} />
            <path d="M 6 -14 Q 12 -19 18 -12" stroke={C.ink} strokeWidth={2.4} fill="none" />
          </g>
        );
      case "closed":
        return <path d="M 7 0 Q 12 4 17 0" stroke={C.ink} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
      case "cough":
        return <path d="M 7 -4 L 15 -1 L 7 2" stroke={C.ink} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
      case "smile":
        return (
          <g>
            <path d="M 7 1 Q 12 -4 17 1" stroke={C.ink} strokeWidth={2.6} fill="none" strokeLinecap="round" />
            <path d="M 7 -11 Q 12 -14 18 -10" stroke={C.ink} strokeWidth={2} fill="none" />
          </g>
        );
      case "awe":
      case "talk":
        return (
          <g>
            <ellipse cx={12} cy={-1} rx={3.8} ry={4.6} fill={C.ink} />
            <circle cx={13.4} cy={-2.6} r={1.3} fill="#FFFFFF" />
            <path d="M 7 -13 Q 12 -17 18 -12" stroke={C.ink} strokeWidth={2} fill="none" />
          </g>
        );
      default:
        return (
          <g>
            <ellipse cx={12} cy={-1} rx={2.8} ry={3.2} fill={C.ink} />
            <path d="M 7 -10 Q 12 -12 18 -9" stroke={C.ink} strokeWidth={2} fill="none" />
          </g>
        );
    }
  };
  const mouth = () => {
    if (expr === "scared" || expr === "cough") return <ellipse cx={15} cy={11} rx={3.6} ry={5} fill="#7A3B2C" />;
    if (expr === "awe") return <ellipse cx={15} cy={11} rx={2.6} ry={3.6} fill="#7A3B2C" />;
    if (expr === "talk") return <ellipse cx={15} cy={11} rx={3} ry={1 + talk * 4.5} fill="#7A3B2C" />;
    if (expr === "smile") return <path d="M 8 9 Q 14 15 20 8" stroke="#7A3B2C" strokeWidth={2.4} fill="none" strokeLinecap="round" />;
    if (expr === "closed") return <path d="M 10 12 Q 14 13 18 11" stroke="#7A3B2C" strokeWidth={2.2} fill="none" strokeLinecap="round" />;
    return <path d="M 9 11 Q 14 13 19 10" stroke="#7A3B2C" strokeWidth={2.2} fill="none" strokeLinecap="round" />;
  };
  const legs = (
    <g>
      {leg(legF, { x: -6, y: -2 }, K.pantsBack, "lf")}
      {leg(legN, { x: 6, y: -2 }, K.pants, "ln")}
    </g>
  );
  if (part === "legs") return legs;
  return (
    <g>
      {part === "all" && legs}
      {arm(armF, shF, "af", K.shirtBack, false)}
      <path d={torsoD} fill={K.shirt} />
      <path d={`M ${b1.x} ${b1.y} L ${b2.x} ${b2.y}`} stroke={K.pants} strokeWidth={8} />
      <g transform={`translate(${headC.x} ${headC.y}) rotate(${ht.toFixed(2)})`}>
        {!hat && K.hairStyle === "long" && (
          <g>
            {/* rambut sebahu di belakang kepala + kuncir yang berayun (hairSwing) */}
            <path d="M -22 -10 C -30 8 -28 30 -16 42 L -2 36 C -8 24 -8 10 -2 0 Z" fill={K.hair} />
            <path
              d={`M -20 -14 C -36 -14 ${-50 - hairSwing * 6} ${-4 + hairSwing * 4} ${-58 - hairSwing * 10} ${14 + hairSwing * 8} C -46 ${10 + hairSwing * 4} -36 4 -18 -2 Z`}
              fill={K.hair}
            />
          </g>
        )}
        <rect x={-8} y={14} width={14} height={14} fill={K.skin} />
        <circle cx={0} cy={0} r={22} fill={K.skin} />
        {!hat && (
          <g>
            <path d="M -23 4 C -27 -18 -12 -27 2 -25 C 16 -24 24 -15 23 -6 C 14 -13 2 -12 -4 -6 C -9 -1 -15 6 -23 4 Z" fill={K.hair} />
            {wet && <path d="M -20 2 C -22 10 -20 16 -16 20 M -12 4 C -13 10 -11 14 -8 17" stroke={K.hair} strokeWidth={4} strokeLinecap="round" fill="none" />}
          </g>
        )}
        {eyes()}
        {mouth()}
        <circle cx={6} cy={6} r={4.5} fill={K.cheek} opacity={0.7} />
        {tear && <path d="M 9 4 Q 7 9 9 12 Q 11 9 9 4 Z" fill="#DDEFF2" />}
        {hat && <Caping />}
      </g>
      {arm(armN, shN, "an", K.shirt, knife)}
    </g>
  );
};

/**
 * Siklus lari/jalan untuk Kid. phase = f * kecepatan (lari ~0.42, jalan ~0.22). Hasil: titik kaki, titik tangan
 * (lengan berayun berlawanan dengan kaki), bob = naik-turun pinggul (tambahkan ke y tokoh), lean = condong ke depan.
 * Contoh: const r = runCycle(f * 0.42); <Kid pose={{ ...r.pose, expr: "scared" }} /> di translate(x, y + r.bob).
 */
export const runCycle = (phase: number, stride = 1): { pose: Pose; bob: number } => {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    pose: {
      lean: 12 * stride,
      head: -8,
      fN: { x: 30 * s * stride + 4, y: 62 - Math.max(0, c) * 16 * stride },
      fF: { x: -30 * s * stride + 4, y: 62 - Math.max(0, -c) * 16 * stride },
      hN: { x: 24 - 34 * s * stride, y: -24 - Math.abs(s) * 8 },
      hF: { x: 20 + 34 * s * stride, y: -24 - Math.abs(s) * 8 },
      hairSwing: c,
    },
    bob: -Math.abs(c) * 7 * stride,
  };
};
