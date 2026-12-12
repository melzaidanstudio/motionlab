/**
 * Bu Sari sebagai wayang kulit: kepala profil menghadap kanan, badan memanjang, dua lengan bersendi
 * (bahu, siku, pergelangan) dengan paku kuningan, satu tuding per tangan, satu gapit di badan.
 * Koordinat lokal: titik (0,0) = telapak kaki, y ke atas negatif.
 */
import React from "react";
import { BANDS, Gapit, LimbStyle, Part, PAL, Pt, PuppetArm, rot } from "./kit";

export const L1 = 172;
export const HAND_S = 1.22;
export const L2 = 168;
export const FRONT_SHOULDER: Pt = { x: 30, y: -580 };
export const BACK_SHOULDER: Pt = { x: -24, y: -576 };
export const NECK: Pt = { x: 12, y: -600 };

export type HandKind = "open" | "grip" | "pat";
export type ArmPose = { w: Pt; ang: number; hand: HandKind; bend?: 1 | -1 };
export type SariPose = {
  x: number;
  y: number;
  /** bahu naik (kaget) */
  lift: number;
  /** seluruh boneka miring di poros kaki (dalang menyentak boneka), derajat */
  lean?: number;
  /** kepala menunduk (+) / mendongak (-) derajat */
  head: number;
  /** 0 mata liyep tenang, 1 terbelalak */
  eye: number;
  /** 0..1 tertawa: mata melengkung, pipi naik */
  laugh: number;
  /** 0..1 mulut terbuka */
  mouth: number;
  front: ArmPose;
  back: ArmPose;
};

/** posisi bahu dalam koordinat badan, sudah termasuk bahu naik */
export const shoulderOf = (which: "front" | "back", lift: number): Pt => {
  const s = which === "front" ? FRONT_SHOULDER : BACK_SHOULDER;
  return { x: s.x, y: s.y - lift };
};

const circ = (x: number, y: number, r: number) => `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 `;
const petals = (x: number, y: number, r: number) =>
  [0, 72, 144, 216, 288]
    .map((a) => {
      const p = rot({ x: r, y: 0 }, a);
      return circ(x + p.x, y + p.y, r * 0.42);
    })
    .join("") + circ(x, y, r * 0.3);

// ---------------- tangan ----------------
const HAND_D: Record<HandKind, string> = {
  open:
    "M-4,-8 C8,-10 20,-11 32,-11 C44,-12 54,-15 62,-22 C66,-26 72,-26 71,-20 C69,-12 60,-4 48,0 C36,4 22,7 -4,8 Z " +
    "M10,-9 C16,-18 24,-22 32,-21 C35,-20 34,-16 30,-15 C24,-13 18,-10 14,-8 Z",
  pat:
    "M-4,-8 C8,-11 20,-12 32,-11 C44,-9 54,-3 60,7 C63,12 60,15 56,12 C49,5 40,3 30,5 C20,7 8,10 -4,8 Z " +
    "M10,-9 C16,-17 24,-20 31,-19 C34,-18 33,-14 29,-13 C23,-12 18,-10 14,-8 Z",
  grip:
    "M-4,-9 C6,-12 16,-13 26,-13 C36,-13 42,-8 42,0 C42,8 36,12 26,12 C16,12 6,10 -4,9 Z",
};
const HAND_LINES: Record<HandKind, string> = {
  open: "M28,-5 C40,-6 50,-10 60,-17 M28,1 C40,0 50,-3 58,-8",
  pat: "M30,-4 C40,-3 48,1 54,7 M28,1 C38,1 46,4 52,9",
  grip: "M24,-12 C30,-4 30,4 24,11 M29,-6 L41,-6 M29,0 L42,0 M29,6 L40,6",
};

export const Hand: React.FC<{ name: string; kind: HandKind }> = ({ name, kind }) => (
  <Part
    name={name}
    d={HAND_D[kind]}
    fill={PAL.skin}
    bands={["#fff0c0"]}
    bandW={1.6}
    over={
      <g>
        <path d={HAND_LINES[kind]} fill="none" stroke="#5a2f10" strokeWidth={1.8} strokeLinecap="round" />
        {kind === "grip" ? (
          <path
            d="M8,-10 C14,-17 25,-17 31,-12 C33,-9 31,-7 27,-7 C21,-7 15,-6 10,-5 Z"
            fill="#e9b65a"
            stroke="#3a1c08"
            strokeWidth={2}
          />
        ) : null}
        <rect x={-6} y={-10} width={7} height={20} rx={2} fill="url(#wy-gold)" stroke="#3a1c08" strokeWidth={1.4} />
      </g>
    }
  />
);

// ---------------- lengan: rig melengkung dari kit ----------------
const SLEEVE: LimbStyle = { fill: PAL.maroon, bands: BANDS.red, bandW: 2.2, w: [17, 10, 6.2], bow: 0.055, dots: true, cuffs: true };
const SLEEVE_BACK: LimbStyle = { ...SLEEVE, fill: "#5a1a12", dim: true };

const Arm: React.FC<{ id: string; sh: Pt; pose: ArmPose; dim?: boolean; lean: number; avoid: { x: number; y: number; r: number }[] }> = ({ id, sh, pose, dim, lean, avoid }) => (
  <PuppetArm
    id={id}
    sh={sh}
    target={pose.w}
    l1={L1}
    l2={L2}
    bend={pose.bend}
    ang={pose.ang}
    style={dim ? SLEEVE_BACK : SLEEVE}
    hand={<Hand name={`${id}-hd`} kind={pose.hand} />}
    handScale={HAND_S}
    grip={{ x: 16, y: 3 }}
    rod={{ lean, avoid }}
  />
);

// ---------------- kepala ----------------
const Head: React.FC<{ p: SariPose }> = ({ p }) => {
  const j = p.mouth * 7;
  const e = p.eye * (1 - p.laugh);
  const calm = 1 - p.laugh;
  const face =
    `M22,-112 C30,-104 38,-92 46,-80 L60,-65 C58,-61 54,-60 50,-60 C52,-57 52,-55 50,-54 ` +
    `L${46 - j * 0.6},${-52 + j * 0.2} L49,${-49 + j} C50,${-45 + j} 47,${-41 + j} 44,${-39 + j} ` +
    `C40,${-34 + j * 0.6} 30,-32 24,-34 C16,-60 14,-90 22,-112 Z`;
  const scarf =
    "M22,-112 C18,-128 4,-141 -18,-141 C-46,-139 -64,-119 -66,-88 C-68,-60 -70,-30 -78,0 C-84,30 -82,60 -72,82 " +
    "C-40,76 -10,70 18,72 C34,74 48,72 54,62 C50,40 42,12 32,-12 C28,-22 26,-30 24,-34 C16,-60 14,-90 22,-112 Z";
  const eyeTop = -87 - e * 4.5;
  const eyeBot = -82 + e * 3;
  return (
    <g>
      <Part
        name="scarf"
        d={scarf}
        lace={{ d: "M-60,-6 C-64,20 -64,44 -60,60 L-30,58 C-34,40 -36,20 -34,0 Z", fine: true }}
        fill={PAL.indigo}
        bands={BANDS.indigo}
        bandW={2.6}
        perfs={[
          { d: "M13,-30 C5,-62 3,-94 13,-122", k: "dot", w: 4, gap: 10 },
          { d: "M-56,-96 C-58,-56 -62,-20 -68,12 C-72,38 -70,56 -64,68", k: "dot", w: 4.2, gap: 11 },
          { d: "M-46,-126 C-30,-134 -10,-134 6,-126", k: "slit", w: 2.6, len: 7, gap: 6 },
          { d: "M-40,60 C-20,56 0,54 30,58", k: "slit", w: 2.6, len: 6, gap: 6 },
        ]}
        holes={petals(-28, -96, 9) + petals(-40, -40, 7) + petals(-16, 20, 6) + circ(-48, -66, 2.6) + circ(-30, -66, 2.6) + circ(-8, -10, 2.6)}
        over={
          <g>
            {/* sulur prada di kerudung */}
            <path
              d="M-8,-128 C-24,-120 -40,-112 -48,-96 M-44,-74 C-50,-54 -54,-30 -60,-6 M-60,-6 C-62,14 -58,34 -50,50 M-30,-20 C-24,-6 -22,10 -26,24"
              fill="none"
              stroke="#d9a441"
              strokeWidth={2.4}
              opacity={0.85}
            />
            {[
              [-48, -96],
              [-60, -6],
              [-50, 50],
              [-26, 24],
              [-8, -128],
            ].map(([x, y], i) => (
              <path key={i} d={`M${x},${y} c6,-8 16,-6 15,3 c-1,6 -9,6 -9,1`} fill="none" stroke="#f0c862" strokeWidth={2.2} />
            ))}
            <path d="M24,-34 C16,-60 14,-90 22,-112" fill="none" stroke="url(#wy-gold)" strokeWidth={7} />
            <path d="M-72,80 C-40,74 -10,68 18,70 C34,72 46,70 52,60" fill="none" stroke="url(#wy-gold)" strokeWidth={6} />
            <circle cx={28} cy={-24} r={5.5} fill="url(#wy-brass)" stroke="#3a1c08" strokeWidth={1.5} />
          </g>
        }
      />
      <Part
        name="face"
        d={face}
        fill={PAL.skin}
        bands={["#fff1c4"]}
        bandW={1.5}
        over={
          <g>
            {/* alis */}
            <path d={`M25,${-94 - e * 5} C31,${-98 - e * 6} 40,${-98 - e * 6} 47,${-92 - e * 4}`} fill="none" stroke="#1c0f08" strokeWidth={2.6} strokeLinecap="round" />
            {/* mata liyep / terbelalak */}
            <g opacity={calm}>
              <path d={`M28,-84 C33,${eyeTop} 40,${eyeTop} 46,-83 C40,${eyeBot} 33,${eyeBot} 28,-84 Z`} fill="#fff6e0" stroke="#1c0f08" strokeWidth={2.2} />
              <circle cx={39} cy={-84.4} r={1.8 + e * 1.4} fill="#1c0f08" />
            </g>
            {/* mata tertawa: melengkung */}
            <path d="M28,-83 C33,-89.5 40,-89.5 46,-84" fill="none" stroke="#1c0f08" strokeWidth={2.8} strokeLinecap="round" opacity={p.laugh} />
            <path d="M33,-74 C37,-71 42,-71 46,-73" fill="none" stroke="#a0561e" strokeWidth={1.6} opacity={p.laugh * 0.9} />
            {/* bibir */}
            <path d={`M50,-54 L${46 - j * 0.6},${-52 + j * 0.2} L49,${-49 + j}`} fill={p.mouth > 0.08 ? "#3a0c06" : "none"} stroke="#9a1f14" strokeWidth={2.2} strokeLinejoin="round" />
            {p.mouth > 0.3 ? <path d={`M48.5,-53.4 L${46 - j * 0.3},${-52.3}`} stroke="#fff3e0" strokeWidth={1.6} /> : null}
            <path d="M44,-60 C41,-57 41,-53 43,-50" fill="none" stroke="#a0561e" strokeWidth={1.4} opacity={0.5 + p.laugh * 0.5} />
          </g>
        }
      />
    </g>
  );
};

// ---------------- badan ----------------
const SKIRT =
  "M-40,-404 L40,-404 C44,-330 46,-250 48,-150 C50,-90 58,-50 70,-22 L-72,-22 C-66,-60 -62,-120 -60,-200 C-58,-300 -52,-370 -40,-404 Z";
const TORSO =
  "M-40,-402 C-46,-470 -54,-540 -50,-580 C-40,-598 -10,-604 10,-604 C35,-602 52,-596 56,-578 C54,-548 50,-525 52,-500 " +
  "C56,-476 50,-452 40,-430 C36,-418 38,-404 42,-390 C46,-374 50,-360 48,-350 C20,-344 -20,-344 -50,-350 C-48,-370 -42,-388 -40,-402 Z";
const APRON =
  "M-8,-556 C10,-560 30,-560 46,-552 C47,-520 46,-470 44,-424 C58,-400 64,-330 62,-210 C62,-188 54,-176 38,-174 L-10,-174 " +
  "C-24,-176 -30,-188 -30,-210 C-32,-310 -28,-390 -16,-424 C-14,-470 -12,-520 -8,-556 Z";
const FEET =
  "M10,-24 C30,-24 50,-14 62,-4 C64,0 60,2 54,2 L6,2 C2,-8 4,-18 10,-24 Z M-50,-24 C-34,-24 -14,-14 -4,-4 C-2,0 -6,2 -12,2 L-56,2 C-60,-8 -58,-18 -50,-24 Z";
const BOW = "M-44,-404 C-62,-414 -74,-404 -70,-394 C-66,-386 -54,-392 -44,-398 C-56,-380 -62,-350 -58,-326 L-50,-328 C-50,-352 -46,-376 -40,-394 Z";

const Body: React.FC<{ p: SariPose }> = ({ p }) => {
  const lift = p.lift;
  return (
    <g>
      <Part
        name="feet"
        d={FEET}
        fill={PAL.skin}
        bands={["#fff1c4"]}
        bandW={1.4}
        over={<path d="M22,-16 L34,-4 M-38,-16 L-26,-4" stroke="url(#wy-gold)" strokeWidth={4} />}
      />
      <Part
        name="skirt"
        d={SKIRT}
        fill="url(#wy-parang)"
        bands={BANDS.red}
        bandW={2.6}
        perfs={[
          { d: "M28,-330 L40,-30", k: "line", w: 2.4 },
          { d: "M38,-330 L54,-30", k: "line", w: 2.4 },
          { d: "M-50,-60 L62,-60", k: "dot", w: 4, gap: 10 },
          { d: "M-34,-390 L34,-390", k: "slit", w: 2.4, len: 6, gap: 5 },
        ]}
        over={<path d="M22,-330 L30,-24 M48,-60 L70,-24" stroke="#f2d79a" strokeWidth={2} opacity={0.8} />}
      />
      <g transform={`translate(0,${-lift})`}>
        <Part
          name="bow"
          d={BOW}
          fill={PAL.cream}
          bands={BANDS.cream}
          bandW={1.6}
        />
        <Part
          name="torso"
          d={TORSO}
          fill="url(#wy-kawung)"
          bands={BANDS.red}
          bandW={2.6}
          perfs={[
            { d: "M-40,-372 C-10,-366 20,-366 44,-372", k: "dot", w: 4, gap: 10 },
            { d: "M-44,-560 C-46,-500 -44,-450 -38,-410", k: "slit", w: 2.4, len: 6, gap: 6 },
          ]}
          scallop={6}
        />
        <Part
          name="apron"
          d={APRON}
          fill="#efe0bd"
          bands={["#c98a2e", "#e9c47a", "#f6e6c2"]}
          bandW={2.2}
          perfs={[
            {
              d: "M-18,-410 C-22,-330 -20,-260 -18,-202 C-18,-192 -12,-188 -4,-188 L36,-188 C46,-188 50,-194 50,-206 C52,-300 48,-380 36,-410",
              k: "dot",
              w: 4,
              gap: 11,
            },
            { d: "M-2,-544 L40,-544", k: "slit", w: 2.6, len: 6, gap: 5 },
          ]}
          holes={petals(18, -500, 11) + petals(16, -300, 10) + circ(16, -250, 3) + circ(16, -350, 3)}
          scallop={7}
          over={
            <g>
              <path d="M-10,-404 C10,-408 30,-408 50,-404" stroke="url(#wy-gold)" strokeWidth={9} fill="none" />
              <path d="M-4,-280 C10,-286 30,-286 44,-280 L42,-236 C30,-232 8,-232 -2,-236 Z" fill="#e3cc9c" stroke="#8a5a2c" strokeWidth={2} />
            </g>
          }
        />
        <g transform={`translate(${NECK.x},${NECK.y}) rotate(${p.head}) scale(1.22)`}>
          <Head p={p} />
        </g>
      </g>
    </g>
  );
};

/**
 * layer: "body" (badan + kepala + gapit), "back" (lengan belakang), "front" (lengan depan).
 * Dipisah supaya properti (teko) dan kucing bisa disisipkan di antara lapisan.
 */
export const BuSari: React.FC<{ p: SariPose; layer: "body" | "back" | "front"; avoid?: { x: number; y: number; r: number }[] }> = ({ p, layer, avoid = [] }) => {
  const fs = shoulderOf("front", p.lift);
  const bs = shoulderOf("back", p.lift);
  // wajah sendiri (koordinat badan) + titik aksi dari luar (dunia -> badan)
  const face = { x: NECK.x + 50, y: NECK.y - 90 - p.lift, r: 95 };
  const local = [face, ...avoid.map((a) => ({ x: a.x - p.x, y: a.y - p.y, r: a.r }))];
  return (
    <g transform={`translate(${p.x},${p.y}) rotate(${p.lean ?? 0})`}>
      {layer === "body" ? (
        <g>
          <Body p={p} />
          <Gapit top={{ x: -26, y: -700 - p.lift }} bottom={{ x: -8, y: 900 }} w={8} />
        </g>
      ) : null}
      {layer === "back" ? <Arm id="arm-b" sh={bs} pose={p.back} dim lean={-7} avoid={local} /> : null}
      {layer === "front" ? <Arm id="arm-f" sh={fs} pose={p.front} lean={6} avoid={local} /> : null}
    </g>
  );
};

/** Ubah titik dunia ke koordinat badan */
export const toBody = (p: { x: number; y: number }, w: Pt): Pt => ({ x: w.x - p.x, y: w.y - p.y });
