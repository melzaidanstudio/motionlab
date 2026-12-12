/**
 * Kancil sebagai wayang kewan: profil menghadap kanan, badan ramping dengan pantat tinggi, kepala kecil
 * bermata besar, telinga panjang bersendi, empat kaki dua ruas melengkung (IK ke titik kuku), dan satu
 * tuding di kaki depan dekat (dipakai untuk menunjuk, menghitung, melambai).
 * Lokal: (0,0) = tanah di bawah tengah badan, y ke atas negatif. face -1..1 (kontinu: dibalik dalang).
 */
import React from "react";
import { Gapit, Part, Pt, Rivet, clamp } from "./core";
import { PuppetArm, LimbStyle } from "./arm";
import { circ, petals, polyPath, quadPts } from "./carve";

export type KancilPose = {
  x: number;
  y: number;
  /** 1 hadap kanan, -1 hadap kiri; nilai di antaranya = sedang dibalik dalang */
  face: number;
  s: number;
  /** badan miring (derajat, + = menunduk ke depan) */
  rot: number;
  /** fase lari (radian) dan besar langkah 0..1 */
  gait: number;
  run: number;
  /** 0..1 kaki dilipat di bawah badan (di udara) */
  tuck: number;
  /** 0..1 kaki terentang depan-belakang (melompat jauh) */
  leap: number;
  /** 0..1 badan merendah (ancang-ancang / mendarat) */
  crouch: number;
  /** target kuku kaki depan dekat (lokal badan). null = ikut langkah */
  hoof?: Pt | null;
  /** kepala: + menunduk, - mendongak */
  head: number;
  /** 0 biasa, 1 terbelalak */
  eye: number;
  /** 0..1 mata licik setengah tertutup */
  sly: number;
  /** 0..1 tertawa (mata melengkung) */
  laugh: number;
  /** 0..1 mulut terbuka */
  mouth: number;
  /** -1 telinga rebah ke belakang (takut), 1 tegak (dapat ide) */
  ear: number;
  tail: number;
  /** -1..1 arah lirikan */
  look?: number;
};

export const KANCIL_REST: Omit<KancilPose, "x" | "y"> = {
  face: 1,
  s: 1,
  rot: 0,
  gait: 0,
  run: 0,
  tuck: 0,
  leap: 0,
  crouch: 0,
  hoof: null,
  head: 0,
  eye: 0,
  sly: 0,
  laugh: 0,
  mouth: 0,
  ear: 0,
  tail: 0,
};

const HIP: Pt = { x: -62, y: -110 };
const SHO: Pt = { x: 50, y: -110 };
const NECKP: Pt = { x: 58, y: -128 };
/** pusat wajah (lokal badan, sebelum kepala berputar) untuk menghindarkan tuding */
export const KANCIL_FACE: Pt = { x: 134, y: -198 };

const BODY =
  "M-104,-118 C-110,-150 -86,-176 -50,-176 C-14,-176 20,-158 52,-150 C76,-144 92,-132 90,-112 C88,-96 70,-90 44,-90 C10,-88 -30,-88 -64,-90 C-90,-92 -102,-104 -104,-118 Z";
const NECK = "M34,-142 C44,-164 62,-186 84,-202 L112,-186 C100,-170 92,-150 88,-116 C70,-110 48,-116 34,-142 Z";
const HEAD =
  "M90,-232 C98,-248 120,-252 136,-242 C150,-232 168,-220 184,-208 C189,-204 187,-198 180,-197 C166,-196 150,-196 138,-192 C120,-186 100,-192 92,-206 C88,-214 87,-224 90,-232 Z";
const JAW = "M0,-2 C14,-4 28,-5 40,-6 C36,2 20,8 2,8 Z";
const EAR = "M-2,0 C-12,-10 -24,-24 -26,-38 C-28,-50 -14,-54 -6,-44 C2,-34 8,-18 9,-4 Z";
const TAIL = "M0,0 C-10,-8 -22,-20 -26,-36 C-16,-32 -4,-22 8,-8 Z";

const HOOF: React.FC<{ name: string; dark?: boolean }> = ({ name, dark }) => (
  <Part
    name={name}
    d="M-4,-5.5 C4,-6 10,-5 13,-2 C16,2 15,6 11,7 L-4,6 Z"
    fill={dark ? "#1c0f08" : "#3a200c"}
    bands={dark ? [] : ["#c9934a"]}
    bandW={1.2}
    over={<rect x={-6} y={-6} width={5} height={13} fill="url(#wy-gold)" stroke="#2a1206" strokeWidth={1} />}
  />
);

const legStyle = (kind: "hind" | "front", dim: boolean): LimbStyle => ({
  fill: dim ? "#7a4518" : "#b8732e",
  bands: dim ? ["#c47a34", "#5a2e0c"] : ["#ffe9a8", "#e0a048", "#8a4a16"],
  bandW: 1.3,
  w: kind === "hind" ? [15, 6.5, 4] : [10, 5.4, 3.6],
  bow: 0.07,
  dots: !dim,
  cuffs: false,
  dim,
});

/** target kaki dari pose: berdiri, lari, lipat, rentang */
export const kancilFoot = (p: KancilPose, which: "hind" | "front", phase: number): Pt => {
  const base = which === "hind" ? { x: -66, y: -2 } : { x: 54, y: -2 };
  const lift = p.crouch * 22; // badan turun 22 -> kaki tetap di tanah = target naik relatif badan
  const g = p.gait + phase;
  const stride = p.run * (which === "hind" ? 34 : 38);
  const run = { x: base.x + Math.cos(g) * stride, y: base.y - Math.max(0, Math.sin(g)) * 30 * p.run };
  const tuck = which === "hind" ? { x: -40, y: -64 } : { x: 34, y: -62 };
  const leap = which === "hind" ? { x: -140, y: -60 } : { x: 150, y: -70 };
  let t = { x: run.x, y: run.y - lift * 0 };
  t = { x: t.x + (tuck.x - t.x) * p.tuck, y: t.y + (tuck.y - t.y) * p.tuck };
  t = { x: t.x + (leap.x - t.x) * p.leap, y: t.y + (leap.y - t.y) * p.leap };
  // badan merendah: kaki di tanah, jadi dalam koordinat badan kaki "naik"
  return { x: t.x, y: t.y - lift };
};

export const Kancil: React.FC<{ p: KancilPose; id?: string; avoid?: { x: number; y: number; r: number }[] }> = ({ p, id = "kc", avoid = [] }) => {
  const sx = Math.abs(p.face) < 0.04 ? 0.04 * Math.sign(p.face || 1) : p.face;
  const ap = (0.78 + 0.5 * p.eye) * (1 - 0.55 * p.sly) * (1 - p.laugh);
  const ex = 128;
  const ey = -226;
  const look = (p.look ?? 0) * 3.5;
  const hoof = p.hoof ?? kancilFoot(p, "front", 0);
  const bodyY = p.crouch * 22;
  const backLine = quadPts({ x: -94, y: -150 }, { x: -40, y: -186 }, { x: 60, y: -142 }, 14);
  return (
    <g transform={`translate(${p.x},${p.y}) scale(${sx * p.s},${p.s})`}>
      <g transform={`translate(0,${bodyY}) rotate(${p.rot},0,-120)`}>
        {/* kaki jauh (gelap, di belakang badan) */}
        <PuppetArm id={`${id}-hf`} sh={{ x: HIP.x + 10, y: HIP.y }} target={kancilFoot(p, "hind", Math.PI)} l1={72} l2={52} bend={1} rel={-30} style={legStyle("hind", true)} hand={<HOOF name={`${id}-hfh`} dark />} />
        <PuppetArm id={`${id}-ff`} sh={{ x: SHO.x - 10, y: SHO.y }} target={kancilFoot(p, "front", Math.PI)} l1={62} l2={58} bend={-1} rel={-20} style={legStyle("front", true)} hand={<HOOF name={`${id}-ffh`} dark />} />
        {/* telinga jauh */}
        <g transform={`translate(${NECKP.x},${NECKP.y}) rotate(${p.head}) translate(${-NECKP.x},${-NECKP.y})`}>
          <g transform={`translate(98,-214) rotate(${p.ear * 24 - 22})`}>
            <Part name={`${id}-ear2`} d={EAR} fill="#7a4518" bands={["#c47a34"]} bandW={1.4} />
          </g>
        </g>
        {/* ekor */}
        <g transform={`translate(-100,-150) rotate(${p.tail})`}>
          <Part name={`${id}-tail`} d={TAIL} fill="#b8732e" bands={["#fff0c0", "#d8904a"]} bandW={1.4} />
        </g>
        {/* badan */}
        <Part
          name={`${id}-body`}
          d={BODY}
          fill="#b8732e"
          bands={["#fff0b0", "#e9a84a", "#8a4a16"]}
          bandW={2.4}
          scallop={6}
          lace={{ d: "M-92,-128 C-90,-152 -70,-166 -46,-164 C-30,-150 -34,-120 -50,-104 C-70,-100 -88,-108 -92,-128 Z", fine: true }}
          perfs={[
            { d: polyPath(backLine.slice(2, -1).map((q) => ({ x: q.x, y: q.y + 12 }))), k: "dot", w: 4, gap: 10 },
            { d: "M-70,-100 C-30,-96 10,-96 56,-102", k: "slit", w: 2.6, len: 7, gap: 6 },
          ]}
          holes={petals(18, -128, 9) + circ(-10, -138, 3) + circ(46, -124, 3)}
          over={
            <g>
              <path d="M-80,-96 C-40,-92 10,-92 70,-98" fill="none" stroke="#f6e2b0" strokeWidth={7} opacity={0.85} />
              <path d={polyPath(backLine)} fill="none" stroke="url(#wy-gold)" strokeWidth={4} />
            </g>
          }
        />
        <Gapit top={{ x: -14, y: -150 }} bottom={{ x: 4, y: 1100 }} w={7} />
        {/* kaki belakang dekat */}
        <PuppetArm id={`${id}-hn`} sh={HIP} target={kancilFoot(p, "hind", 0.4)} l1={72} l2={52} bend={1} rel={-30} style={legStyle("hind", false)} hand={<HOOF name={`${id}-hnh`} />} />
        {/* leher + kepala */}
        <g transform={`translate(${NECKP.x},${NECKP.y}) rotate(${p.head}) translate(${-NECKP.x},${-NECKP.y})`}>
          <Part
            name={`${id}-neck`}
            d={NECK}
            fill="#b8732e"
            bands={["#fff0b0", "#e9a84a", "#8a4a16"]}
            bandW={2}
            perfs={[{ d: "M60,-128 C70,-160 86,-188 100,-206", k: "slit", w: 2.4, len: 6, gap: 6 }]}
            over={
              <g>
                {/* garis putih leher kancil */}
                <path d="M84,-124 C88,-150 96,-176 108,-196 M76,-122 C80,-142 86,-160 96,-180" fill="none" stroke="#f8ead0" strokeWidth={4} opacity={0.9} />
                {/* kalung prada */}
                <path d="M46,-148 C62,-142 80,-140 96,-146" fill="none" stroke="url(#wy-gold)" strokeWidth={6} />
              </g>
            }
          />
          {/* rongga mulut di belakang rahang */}
          <g transform="translate(-6,22)">
          {p.mouth > 0.05 ? <path d={`M138,-193 L182,-199 L${150 + p.mouth * 4},${-182 + p.mouth * 14} Z`} fill="#4a0c06" /> : null}
          <g transform={`translate(138,-192) rotate(${p.mouth * 24})`}>
            <Part name={`${id}-jaw`} d={JAW} fill="#c88038" bands={["#fff0c0"]} bandW={1.2} />
          </g>
          <Part
            name={`${id}-head`}
            d={HEAD}
            fill="#c07a34"
            bands={["#fff2b8", "#e9a84a", "#8a4a16"]}
            bandW={1.8}
            perfs={[{ d: "M100,-238 C112,-246 126,-246 136,-238", k: "slit", w: 2.2, len: 5, gap: 5 }]}
            holes={circ(108, -212, 2.4) + circ(116, -206, 2)}
            over={
              <g>
                {/* moncong gelap + hidung */}
                <path d="M170,-212 C178,-208 186,-206 188,-202 C186,-198 180,-197 174,-197 C170,-200 168,-206 170,-212 Z" fill="#2a160a" />
                {/* alis: turun ke depan saat licik, naik saat kaget */}
                <path
                  d={`M${ex - 13},${ey - 12 - p.eye * 6} C${ex - 4},${ey - 17 - p.eye * 7} ${ex + 6},${ey - 16 - p.eye * 6 + p.sly * 7} ${ex + 14},${ey - 10 - p.eye * 4 + p.sly * 8}`}
                  fill="none"
                  stroke="#1c0f08"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                />
                {/* mata almond */}
                <g opacity={1 - p.laugh}>
                  <path
                    d={`M${ex - 12},${ey} C${ex - 5},${ey - 10 * ap} ${ex + 5},${ey - 10 * ap} ${ex + 12},${ey + 1} C${ex + 5},${ey + 7 * ap} ${ex - 5},${ey + 7 * ap} ${ex - 12},${ey} Z`}
                    fill="#fff6e0"
                    stroke="#1c0f08"
                    strokeWidth={2.2}
                  />
                  <circle cx={ex + 2 + look} cy={ey} r={clamp(4.6 * ap - p.eye * 1.2, 0.8, 4.6)} fill="#1c0f08" />
                  <circle cx={ex + 3.4 + look} cy={ey - 1.6} r={1.1} fill="#fff" opacity={ap > 0.3 ? 1 : 0} />
                  {/* kelopak licik */}
                  {p.sly > 0.05 ? (
                    <path d={`M${ex - 13},${ey - 3} C${ex - 4},${ey - 6} ${ex + 6},${ey - 4} ${ex + 13},${ey}`} fill="none" stroke="#1c0f08" strokeWidth={3.4} opacity={p.sly} />
                  ) : null}
                </g>
                {/* mata tertawa */}
                <path d={`M${ex - 12},${ey + 2} C${ex - 5},${ey - 8} ${ex + 5},${ey - 8} ${ex + 12},${ey + 2}`} fill="none" stroke="#1c0f08" strokeWidth={3} strokeLinecap="round" opacity={p.laugh} />
                <path d={`M${ex - 2},${ey + 12} C${ex + 4},${ey + 15} ${ex + 10},${ey + 14} ${ex + 14},${ey + 10}`} fill="none" stroke="#8a4a16" strokeWidth={1.6} opacity={p.laugh} />
                {/* senyum licik di sudut mulut */}
                <path d={`M150,-194 C156,${-195 - p.sly * 5 - p.laugh * 4} 162,${-197 - p.sly * 6 - p.laugh * 4} 166,${-200 - p.sly * 4}`} fill="none" stroke="#3a1006" strokeWidth={2} strokeLinecap="round" />
              </g>
            }
          />
          </g>
          {/* telinga dekat */}
          <g transform={`translate(106,-216) rotate(${p.ear * 24 - 8})`}>
            <Part
              name={`${id}-ear`}
              d={EAR}
              fill="#b8732e"
              bands={["#fff0b0", "#d8904a"]}
              bandW={1.6}
              perfs={[{ d: "M0,-8 C-6,-20 -14,-30 -18,-40", k: "dot", w: 3, gap: 7 }]}
              over={<path d="M2,-8 C-4,-20 -12,-30 -16,-40" fill="none" stroke="#e8a0a0" strokeWidth={4} opacity={0.55} />}
            />
            <Rivet x={2} y={-2} r={3} />
          </g>
        </g>
        <Rivet x={NECKP.x} y={NECKP.y} r={3.6} />
        {/* kaki depan dekat: dipegang tuding */}
        <PuppetArm
          id={`${id}-fn`}
          sh={SHO}
          target={hoof}
          l1={62}
          l2={58}
          bend={-1}
          rel={p.hoof ? 18 : -20}
          style={legStyle("front", false)}
          hand={<HOOF name={`${id}-fnh`} />}
          grip={{ x: 4, y: 0 }}
          rod={{ lean: -3, avoid: [{ x: KANCIL_FACE.x, y: KANCIL_FACE.y, r: 70 }, ...avoid] }}
        />
      </g>
    </g>
  );
};
