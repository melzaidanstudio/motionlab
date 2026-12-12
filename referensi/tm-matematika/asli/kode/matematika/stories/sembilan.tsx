/**
 * Cerita contoh "0,999… = 1" (27,1 detik, 814 frame). Versi padat sesudah panel persona. Waktu tiap kata mengikuti
 * rekaman VO (lihat out/matematika/cerita/timeline.md). Tiga adegan + penutup:
 *   A  0-414    hook "0,999… ≈ 1 ?" -> "=" di detik 1-1,4 (dentum + zoom), lalu 3 langkah besar
 *               1 − 0,9 = 0,1 / 0,01 / 0,001, rentetan "…", lalu "= 0"
 *   C  404-584  persegi luas 1 diisi 9/10, lalu 9/10 sisanya, kamera menyelam ke sisa, lalu penuh
 *   D  580-710  payoff: 0,999… = 1 besar + dua ikon bukti
 *   CTA 700-814
 */
import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { Backdrop, Brand, camT, Flash, MathStage, Scene } from "../kit/stage";
import { Approach } from "../kit/plane";
import { Eq, EqBox, EqMorph, sym, t, Tok, tokCenter } from "../kit/eq";
import { Caption, Cta, SourceNote, blip, words } from "../kit/text";
import { Shape, Label, Dot } from "../kit/draw";
import { clamp01, fmtID, mixC, rectPts } from "../kit/geom";
import { C, SANS, SERIF } from "../kit/palette";
import { NINES, nineLabel, gapText } from "./pilot-sembilan";

export const CERITA_FRAMES = 814;
const CTA_AT = 700;

/* ======================= A: hook + garis bilangan menyelam ======================= */
const nine = (n: number) => fmtID(1 - Math.pow(10, -n), n);
const gapS = (n: number) => fmtID(Math.pow(10, -n), n);
const EQ_A: Tok[] = [t("n", "0,999…", "saffron"), sym("eq", "≈"), t("one", "1", "violet"), { k: "q", s: "?", c: "rose", sp: 0.05 }];
const EQ_B: Tok[] = [t("n", "0,999…", "saffron"), sym("eq", "="), t("one", "1", "violet"), { k: "q", s: "?", c: "rose", sp: 0.05 }];
const EQ_C: Tok[] = [t("n", "0,999…", "saffron"), sym("eq", "="), t("one", "1", "violet")];
const G = (n: number): Tok[] => [t("one", "1", "violet"), sym("min", "−"), t("n", nine(n), "saffron"), sym("eq", "="), t("g", gapS(n), "rose")];
const G_Q: Tok[] = [t("one", "1", "violet"), sym("min", "−"), t("n", "0,999…", "saffron"), sym("eq", "="), t("g", "?", "rose")];
const G_0: Tok[] = [t("one", "1", "violet"), sym("min", "−"), t("n", "0,999…", "saffron"), sym("eq", "="), t("g", "0", "violet")];

/** Urutan persamaan atas: [frame mulai morph, persamaan tujuan, ukuran, y]. Satu persamaan besar per beat. */
const A_STEPS: Array<[number, Tok[], number, number]> = [
  [-100, EQ_A, 160, 720],
  [28, EQ_B, 160, 720],
  [108, EQ_C, 170, 720],
  [164, G(1), 128, 680],
  [198, G(2), 128, 680],
  [232, G(3), 128, 680],
  [292, G_Q, 128, 680],
  [386, G_0, 128, 680],
];
const A_MORPH = 14;
const BOOM = 36; // "≈" jadi "=": dentum + zoom cepat

const zA = (f: number) =>
  interpolate(f, [0, 150, 194, 212, 228, 246, 292, 380], [0.35, 0.9, 0.97, 1.9, 1.95, 2.9, 2.95, 7.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

const SceneA: React.FC<{ f: number }> = ({ f }) => {
  let k = 0;
  for (let i = 0; i < A_STEPS.length; i++) if (f >= A_STEPS[i][0]) k = i;
  const [at, to, size, y] = A_STEPS[k];
  const prev = A_STEPS[Math.max(0, k - 1)];
  const tm = ramp(f, at, at + A_MORPH, Easing.inOut(Easing.cubic));
  const merge = ramp(f, 386, 402, Easing.in(Easing.cubic));
  const tenX = ramp(f, 240, 250) * (1 - ramp(f, 284, 292));
  const gC = tokCenter(G(3), "g", 128, 540, 680);
  const eqC = tokCenter(EQ_B, "eq", 160, 540, 720);
  // zoom cepat saat "=": masuk 6 frame, kembali pelan
  const punch = 1 + 0.09 * ramp(f, BOOM - 6, BOOM) - 0.09 * ramp(f, BOOM, BOOM + 26, Easing.out(Easing.cubic));
  return (
    <g transform={`translate(540 760) scale(${punch.toFixed(4)}) translate(-540 -760)`}>
      <Backdrop f={f} />
      <Approach f={f} z={zA(f)} target={1} seq={NINES} label={nineLabel} gapLabel={gapText} y={1000} merge={merge} />
      <g opacity={1 - ramp(f, 400, 410)}>
        <EqMorph a={prev[1]} b={to} t={tm} yA={prev[3]} yB={y} sizeA={prev[2]} sizeB={size} glowKeys={f > 380 ? ["g"] : ["eq"]} />
      </g>
      {/* pertanyaan besar, terbaca sejak frame 0 */}
      <g opacity={1 - ramp(f, 100, 112)}>
        <text x={540} y={500} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={84} fill={C.chalk}>
          Ini <tspan fill={C.rose}>SAMA</tspan> dengan 1?
        </text>
      </g>
      {f >= BOOM - 2 && f < BOOM + 30 ? (
        <circle cx={eqC.x} cy={eqC.y} r={60 + 520 * ramp(f, BOOM, BOOM + 28)} fill="none" stroke={C.violet} strokeWidth={5} opacity={1 - ramp(f, BOOM, BOOM + 28)} />
      ) : null}
      {tenX > 0 ? (
        <g opacity={tenX} transform={`translate(${gC.x} ${gC.y - 130 - 8 * Math.sin(f * 0.25)})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={50} fill={C.rose}>
            ÷ 10
          </text>
        </g>
      ) : null}
      {f >= 386 ? <circle cx={841} cy={1000} r={40 + 400 * ramp(f, 388, 414)} fill="none" stroke={C.violet} strokeWidth={4} opacity={1 - ramp(f, 388, 414)} /> : null}
      <Caption f={f} from={-6} to={92} y={1270} lines={[words("Nol koma sembilan", [0, 12, 18]), words("sembilan sembilan,", [30, 43]), words("*tanpa* *ujung…*", [68, 79])]} />
      <Caption f={f} from={92} to={164} y={1290} lines={[words("…itu sama dengan *satu.*", [94, 100, 106, 114], "violet"), words("Bukan *hampir.*", [137, 145], "rose")]} />
      <Caption f={f} from={164} to={288} y={1270} size={68} lines={[words("Tiap sembilan baru,", [168, 174, 186]), words("celahnya ke satu", [207, 219, 224]), words("*sepuluh* *kali* *lebih* *kecil.*", [242, 256, 266, 272], "rose")]} />
      <Caption f={f} from={288} to={408} y={1270} size={68} lines={[words("Sembilannya tak pernah habis,", [292, 307, 312, 321]), words("jadi celahnya bukan kecil.", [340, 355, 366, 373]), words("*Nol.*", [389], "violet")]} />
    </g>
  );
};

/* ======================= C: persegi diisi 9/10 berulang ======================= */
const SQ = 560;
const SQX = 540 - SQ / 2;
const SQY = 820 - SQ / 2;
const lvl = (L: number) => {
  let x = SQX;
  let y = SQY;
  let s = SQ;
  for (let i = 0; i < L; i++) {
    x += 0.9 * s;
    y += 0.9 * s;
    s /= 10;
  }
  return { x, y, s };
};
/** kemajuan isi tiap tingkat: [a = 9 jalur tegak, b = 9 potong di kolom kanan] */
const fillsAt = (f: number): Array<[number, number]> => [
  [ramp(f, 465, 486), ramp(f, 500, 516)],
  [ramp(f, 524, 532), ramp(f, 532, 538)],
  [ramp(f, 542, 548), ramp(f, 548, 553)],
  [ramp(f, 553, 557), ramp(f, 557, 560)],
];
const SERIES: Tok[] = [
  t("a", "0,9", "saffron"),
  sym("p1", "+"),
  t("b", "0,09", "saffron"),
  sym("p2", "+"),
  t("c", "0,009", "saffron"),
  sym("p3", "+"),
  t("d", "…"),
  sym("eq", "="),
  t("one", "1", "violet"),
];

const SceneC: React.FC<{ f: number }> = ({ f }) => {
  const ell = interpolate(f, [516, 536, 556, 562, 578], [0, 1, 2, 2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const L0 = Math.min(3, Math.floor(ell));
  const u = ell - L0;
  const A = lvl(L0);
  const B = lvl(L0 + 1);
  const qx = lerp(A.x + A.s / 2, B.x + B.s / 2, u);
  const qy = lerp(A.y + A.s / 2, B.y + B.s / 2, u);
  const zoom = Math.pow(10, ell);
  const cam = camT(lerp(540, qx, clamp01(ell * 4)), lerp(820, qy, clamp01(ell * 4)), zoom, 540, 820);
  const fills = fillsAt(f);
  const outline = ramp(f, 406, 432, Easing.inOut(Easing.cubic));
  const full = ramp(f, 562, 576);
  const strips: React.ReactNode[] = [];
  fills.forEach(([pa, pb], L) => {
    const { x, y, s } = lvl(L);
    for (let j = 0; j < 9; j++) {
      const a = clamp01(pa * 9 - j);
      if (a > 0) strips.push(<rect key={`a${L}_${j}`} x={x + j * 0.1 * s} y={y + s * (1 - a)} width={0.1 * s} height={s * a} fill={C.saffron} fillOpacity={0.82} stroke={C.bg0} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />);
      const b = clamp01(pb * 9 - j);
      if (b > 0) strips.push(<rect key={`b${L}_${j}`} x={x + 0.9 * s} y={y + j * 0.1 * s} width={0.1 * s * b} height={0.1 * s} fill={C.saffron} fillOpacity={0.82} stroke={C.bg0} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />);
    }
  });
  const shown = ramp(f, 465, 473) + ramp(f, 500, 506) + ramp(f, 506, 514) + ramp(f, 530, 535) + ramp(f, 535, 541) + ramp(f, 548, 552) + ramp(f, 552, 556) + ramp(f, 566, 571) + ramp(f, 571, 577);
  const rest = lvl(4);
  return (
    <g>
      <Backdrop f={f} />
      <clipPath id="sqclip">
        <rect x={SQX} y={SQY} width={SQ} height={SQ} />
      </clipPath>
      <g clipPath="url(#sqclip)">
      <g transform={cam}>
        <rect x={SQX} y={SQY} width={SQ} height={SQ} fill={C.rose} opacity={0.2 * outline} />
        {strips}
        <rect x={rest.x} y={rest.y} width={rest.s} height={rest.s} fill={C.rose} opacity={0.6} />
      </g>
      </g>
      <path d={`M${SQX} ${SQY}h${SQ}v${SQ}h${-SQ}Z`} fill="none" stroke={mixC(C.chalk, C.violet, full)} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - outline} />
      {full > 0 ? <rect x={SQX} y={SQY} width={SQ} height={SQ} fill="none" stroke={C.violet} strokeWidth={6} opacity={full} filter="url(#glowBig)" /> : null}
      <Eq toks={SERIES} y={430} size={70} shown={shown} />
      <Label x={540} y={1160} text="luas persegi = 1" size={42} color="chalkSoft" op={outline * (1 - clamp01(ell * 3))} sans />
      <Label x={540} y={1160} text={`perbesaran ${Math.round(zoom)}×`} size={40} color="rose" op={clamp01(ell * 3) * (1 - full)} sans />
      <Caption f={f} from={414} to={498} y={1300} lines={[words("Atau isi persegi:", [426, 439, 444]), words("*sembilan* *per* *sepuluh,*", [465, 477, 481])]} />
      <Caption f={f} from={498} to={584} y={1300} lines={[words("lalu sisanya, terus…", [500, 509, 530]), words("sampai *penuh.*", [554, 566], "violet")]} />
    </g>
  );
};

/* ======================= D: payoff ======================= */
const FINAL: Tok[] = [t("n", "0,999…", "saffron"), sym("eq", "="), t("one", "1", "violet")];

const SceneD: React.FC<{ f: number }> = ({ f }) => {
  const shown = ramp(f, 592, 610) + ramp(f, 658, 666) + ramp(f, 670, 678);
  const icon = (i: number) => ramp(f, 604 + i * 8, 624 + i * 8, Easing.out(Easing.back(1.5)));
  return (
    <g>
      <Backdrop f={f} />
      <Eq toks={FINAL} y={800} size={180} shown={shown} glowKeys={f > 670 ? ["one", "eq"] : []} />
      <EqBox toks={FINAL} keys={["n", "eq", "one"]} y={800} size={180} p={ramp(f, 672, 690)} color="violet" pad={0.2} />
      {/* dua bukti kecil: garis bilangan, persegi */}
      <g opacity={icon(0)} transform={`translate(380 1060) scale(${icon(0).toFixed(3)})`}>
        <line x1={-80} x2={80} y1={0} y2={0} stroke={C.chalkSoft} strokeWidth={3} />
        <Dot x={60} y={0} r={9} color="violet" />
        <Dot x={30} y={0} r={6} color="saffron" halo={false} />
        <Dot x={51} y={0} r={6} color="saffron" halo={false} />
      </g>
      <g opacity={icon(1)} transform={`translate(700 1060) scale(${icon(1).toFixed(3)})`}>
        <Shape pts={rectPts(-58, -58, 116, 116)} fill="saffron" fillOp={0.75} stroke="violet" width={3} />
      </g>
      <Caption f={f} from={584} to={706} y={1300} lines={[words("Jadi, nol koma sembilan", [592, 625, 632, 640]), words("berulang memang *satu.*", [643, 661, 672], "violet")]} />
      <SourceNote text="Sumber: mathsisfun.com/9recurring · cut-the-knot.org" y={1442} op={0.75 * ramp(f, 610, 630)} />
    </g>
  );
};

/* ======================= komposisi ======================= */
export const MatematikaCerita: React.FC = () => {
  const f = useCurrentFrame();
  const flash = 0.14 * blip(f, BOOM, 6) + 0.12 * blip(f, 389, 8) + 0.1 * blip(f, 566, 8) + 0.14 * blip(f, 672, 8);
  return (
    <MathStage f={f}>
      <Scene f={f} from={0} to={414} first push={0.03}>
        <SceneA f={f} />
      </Scene>
      <Scene f={f} from={404} to={584} push={0}>
        <SceneC f={f} />
      </Scene>
      <Scene f={f} from={580} to={710} push={0.05}>
        <SceneD f={f} />
      </Scene>
      <Scene f={f} from={CTA_AT} to={CERITA_FRAMES} last push={0.02}>
        <Backdrop f={f} op={0.25} />
        <Cta f={f} f0={CTA_AT} />
      </Scene>
      <Flash op={flash} color={C.violet} />
      <Brand />
    </MathStage>
  );
};

/* ======================= sampul 1080x1350 ======================= */
export const MatematikaSampul: React.FC = () => {
  const f = 0;
  return (
    <MathStage f={f} width={1080} height={1350}>
      <Backdrop f={f} width={1080} height={1350} op={0.4} />
      <Brand y={250} />
      <text x={540} y={420} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={92} fill={C.chalk}>
        Bukan hampir.
      </text>
      <text x={540} y={520} textAnchor="middle" fontFamily={SERIF} fontWeight={600} fontSize={92} fill={C.violet}>
        Sama persis.
      </text>
      <Eq toks={FINAL} y={760} size={170} glowKeys={["eq"]} />
      <EqBox toks={FINAL} keys={["n", "eq", "one"]} y={760} size={170} p={1} color="violet" pad={0.2} />
      <Approach f={40} z={2.7} target={1} seq={NINES} label={nineLabel} gapLabel={gapText} y={960} />
      <text x={540} y={1240} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={36} letterSpacing={4} fill={C.chalkSoft}>
        MATEMATIKA GELAP
      </text>
    </MathStage>
  );
};
