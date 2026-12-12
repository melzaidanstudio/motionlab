import React from "react";
import { Arm, type ArmPose } from "./body";
import { blob, capsule, ell, poly } from "./geom";
import { Dots, Ink, Line, Scaled, T } from "./halftone";
import { P } from "./palette";

/**
 * Dua tokoh asli, setengah badan (badan bawah selalu ditutup meja/bingkai panel).
 * Titik (0,0) = pangkal leher. Kepala kira-kira y -40..-250, badan sampai y +380.
 * Semua bagian = <Ink>: isi rata + raster + tinta. Ekspresi lewat alis, mata, mulut.
 */

// ---------- PELANGGAN / JURI: kurus, rambut klimis, kacamata bulat, kumis tipis, rompi biru, dasi kupu-kupu ----------

export type JuriExpr = "jijik" | "marah" | "curiga" | "kunyah" | "senyum" | "datar";

export type JuriProps = {
  x: number; y: number; s?: number; flip?: boolean;
  expr: JuriExpr;
  /** 0..1 mulut terbuka (bicara/teriak) */
  talk?: number;
  /** 0..1 mata menutup */
  blink?: number;
  tilt?: number;
  /** arah lirikan pupil, -1..1 */
  look?: number;
  armL: ArmPose; // lengan kiri layar (belakang)
  armR: ArmPose; // lengan kanan layar (depan)
  lean?: number;
  /** pipi menggembung saat mengunyah 0..1 */
  chew?: number;
  /** "back" = semua kecuali lengan depan, "front" = lengan depan saja (untuk tangan di atas meja) */
  part?: "all" | "back" | "front";
};

const shirt = { fill: P.white, tones: [{ c: P.blue, s: 10, r0: 0.05, r1: 0.32 }] };
const vest = { fill: P.blue, tones: [T.shade(0.4, 10)] };
const skin = [T.skin()];

const JuriHead: React.FC<Pick<JuriProps, "expr" | "talk" | "blink" | "look" | "chew">> = ({ expr, talk = 0, blink = 0, look = 0.5, chew = 0 }) => {
  const face = blob([
    [-62, -150], [-56, -205], [-20, -238], [30, -238], [70, -210], [80, -160], [86, -112], [72, -72], [40, -46], [0, -46], [-38, -66], [-58, -105],
  ]);
  const closed = expr === "kunyah" || blink > 0.5;
  const ex = [14, 58];
  const ey = -150;
  // alis
  const brow: Record<JuriExpr, string> = {
    jijik: "M -6 -184 L 30 -176 M 44 -172 L 78 -182",
    marah: "M -6 -192 L 32 -172 M 42 -172 L 80 -194",
    curiga: "M -6 -196 Q 14 -206 32 -192 M 44 -176 L 80 -178",
    kunyah: "M -6 -180 L 30 -178 M 44 -178 L 80 -180",
    senyum: "M -6 -192 Q 14 -206 32 -194 M 44 -194 Q 62 -206 80 -192",
    datar: "M -6 -182 L 30 -182 M 44 -182 L 80 -182",
  };
  // mulut (di bawah kumis)
  const mx = 50, my = -80;
  let mouth: React.ReactNode;
  if (expr === "marah" || (talk > 0.15 && expr !== "kunyah" && expr !== "senyum")) {
    const o = Math.max(talk, expr === "marah" ? 0.7 : 0);
    mouth = (
      <g>
        <Ink d={ell(mx, my + 6, 22, 6 + 18 * o)} fill={P.ink} sw={4} />
        <Ink d={ell(mx + 2, my + 10 + 10 * o, 12, 5 * o + 1)} fill={P.red} sw={0} noStroke />
      </g>
    );
  } else if (expr === "senyum") {
    mouth = <Ink d={`M ${mx - 30} ${my - 2} Q ${mx} ${my + 34} ${mx + 30} ${my - 6} Q ${mx} ${my + 8} ${mx - 30} ${my - 2} Z`} fill={P.white} sw={4} />;
  } else if (expr === "jijik") {
    mouth = <Line d={`M ${mx - 24} ${my + 8} Q ${mx - 12} ${my - 4} ${mx} ${my + 4} Q ${mx + 12} ${my + 12} ${mx + 24} ${my}`} sw={5} />;
  } else if (expr === "kunyah") {
    mouth = <Ink d={ell(mx - 4 + chew * 6, my + 4, 10 + chew * 4, 6)} fill={P.red} sw={4} />;
  } else {
    mouth = <Line d={`M ${mx - 20} ${my + 4} L ${mx + 20} ${my + 2}`} sw={5} />;
  }
  return (
    <g>
      <Ink d={ell(-58, -140, 15, 24)} tones={skin} />
      <Ink d={face} tones={[T.skin(0.16, 0.36)]} />
      {chew > 0 ? <Ink d={ell(74, -92, 12 + chew * 8, 12 + chew * 6)} tones={[T.skin(0.3, 0.42)]} sw={4} /> : null}
      {/* rambut klimis */}
      <Ink
        d={blob([[-64, -150], [-70, -200], [-40, -244], [16, -256], [66, -238], [84, -206], [62, -212], [20, -214], [-24, -206], [-50, -186], [-56, -152]])}
        fill={P.ink}
        tones={[{ c: P.blue, s: 9, r0: 0.4, r1: 0.0 }]}
      />
      <Line d="M -36 -232 Q 0 -246 40 -238" sw={4} c={P.white} opacity={0.75} />
      {/* mata */}
      {ex.map((x, i) =>
        closed ? (
          <Line key={i} d={`M ${x - 12} ${ey + 2} Q ${x} ${ey + 10} ${x + 12} ${ey + 2}`} sw={4} />
        ) : (
          <g key={i}>
            <Ink d={ell(x, ey, 12, expr === "curiga" && i === 1 ? 6 : 10)} fill={P.white} sw={3} />
            <circle cx={x + (look - 0.5) * 10} cy={ey + 1} r={4.5} fill={P.ink} />
          </g>
        ),
      )}
      {/* kacamata bulat */}
      <circle cx={ex[0]} cy={ey} r={22} fill="none" stroke={P.ink} strokeWidth={4.5} />
      <circle cx={ex[1]} cy={ey} r={22} fill="none" stroke={P.ink} strokeWidth={4.5} />
      <Line d={`M ${ex[0] + 22} ${ey - 2} L ${ex[1] - 22} ${ey - 2} M ${ex[0] - 22} ${ey - 4} L -52 ${ey - 8}`} sw={4} />
      <Line d={`M ${ex[0] - 12} ${ey - 12} L ${ex[0] - 2} ${ey - 16}`} sw={3} c={P.white} />
      <Line d={brow[expr]} sw={7} />
      {/* hidung panjang */}
      <Ink d={`M 34 -146 L 96 -110 Q 98 -98 84 -100 L 46 -106 Z`} tones={[T.skin(0.22, 0.4)]} sw={5} />
      {mouth}
      {/* kumis tipis melingkar */}
      <Ink d={`M 22 -98 Q 34 -110 54 -102 Q 74 -110 88 -98 Q 96 -90 100 -104 Q 100 -86 84 -90 Q 70 -96 54 -92 Q 36 -96 26 -88 Q 14 -86 12 -100 Q 16 -92 22 -98 Z`} fill={P.ink} sw={2} />
    </g>
  );
};

export const Juri: React.FC<JuriProps> = (p) => {
  const torso = blob([[-118, 34], [-92, 2], [-30, -10], [30, -10], [92, 2], [118, 34], [116, 200], [110, 380], [-110, 380], [-116, 200]]);
  const vestL = blob([[-118, 34], [-92, 4], [-44, -6], [-6, 120], [-4, 380], [-110, 380], [-116, 200]]);
  const vestR = blob([[118, 34], [92, 4], [44, -6], [8, 120], [6, 380], [110, 380], [116, 200]]);
  const armCfg = { L1: 128, L2: 118, w1: 50, w2: 44, upper: shirt, lower: shirt, cuff: shirt };
  return (
    <Scaled x={p.x} y={p.y} s={(p.s ?? 1) * (p.flip ? -1 : 1)}>
      <g transform={`rotate(${p.lean ?? 0} 0 300)`}>
        {p.part === "front" ? null : (<>
        <Arm sh={[-104, 36]} pose={p.armL} {...armCfg} thumb={1} />
        <Ink d={torso} fill={shirt.fill} tones={shirt.tones} />
        <Ink d={vestL} fill={vest.fill} tones={vest.tones} />
        <Ink d={vestR} fill={vest.fill} tones={vest.tones} />
        {[160, 240, 320].map((y) => (
          <Ink key={y} d={ell(-4, y, 7, 7)} fill={P.yellow} sw={3} />
        ))}
        {/* leher dan kerah */}
        <Ink d={capsule([0, 10], [0, -40], 48)} tones={skin} />
        <Ink d={poly([[-34, -14], [-4, 28], [-12, -14]])} fill={P.white} sw={4} />
        <Ink d={poly([[34, -14], [4, 28], [12, -14]])} fill={P.white} sw={4} />
        {/* dasi kupu-kupu merah */}
        <Ink d={poly([[0, 18], [-36, 0], [-36, 38]])} fill={P.red} tones={[T.shade(0.3, 8)]} sw={4} />
        <Ink d={poly([[0, 18], [36, 0], [36, 38]])} fill={P.red} tones={[T.shade(0.3, 8)]} sw={4} />
        <Ink d={ell(0, 18, 10, 12)} fill={P.red} sw={4} />
        <g transform={`translate(0 16) rotate(${p.tilt ?? 0} 0 -40)`}>
          <JuriHead expr={p.expr} talk={p.talk} blink={p.blink} look={p.look} chew={p.chew} />
        </g>
        </>)}
        {p.part === "back" ? null : <Arm sh={[104, 36]} pose={p.armR} {...armCfg} thumb={-1} />}
      </g>
    </Scaled>
  );
};

// ---------- KOKI: bulat, ikat kepala merah, kaus putih lengan pendek, celemek kuning ----------

export type KokiExpr = "senyum" | "kaget" | "gugup" | "syok" | "haru" | "sabar";

export type KokiProps = {
  x: number; y: number; s?: number;
  expr: KokiExpr;
  talk?: number;
  blink?: number;
  tilt?: number;
  look?: number;
  armL: ArmPose; // lengan kiri layar (depan, dekat pelanggan)
  armR: ArmPose; // lengan kanan layar
  sweat?: number;
  /** bahu naik (kaget) 0..1 */
  shrug?: number;
  frame?: number;
  part?: "all" | "back" | "front";
};

const tee = { fill: P.white, tones: [{ c: P.blue, s: 10, r0: 0.04, r1: 0.3 }] };
const arms = { fill: P.paper, tones: skin };

const KokiHead: React.FC<Pick<KokiProps, "expr" | "talk" | "blink" | "look" | "sweat" | "frame">> = ({ expr, talk = 0, blink = 0, look = 0.3, sweat = 0, frame = 0 }) => {
  const face = blob([
    [-96, -140], [-86, -196], [-40, -236], [20, -238], [74, -206], [92, -150], [86, -96], [56, -56], [0, -40], [-54, -52], [-86, -90],
  ]);
  const jaw = blob([[-90, -112], [-40, -90], [30, -92], [88, -116], [80, -80], [40, -48], [-10, -40], [-56, -50], [-84, -80]]);
  const ex = [-58, -6];
  const ey = -140;
  const big = expr === "kaget" || expr === "syok";
  const closed = blink > 0.5 || expr === "haru";
  const brow: Record<KokiExpr, string> = {
    senyum: "M -80 -178 Q -60 -190 -38 -180 M -26 -180 Q -4 -190 16 -178",
    sabar: "M -80 -172 Q -60 -184 -38 -180 M -26 -180 Q -4 -186 16 -174",
    kaget: "M -82 -196 Q -60 -212 -36 -198 M -28 -198 Q -4 -212 18 -196",
    syok: "M -82 -200 Q -60 -216 -36 -202 M -28 -202 Q -4 -216 18 -200",
    gugup: "M -82 -176 L -40 -188 M -24 -188 L 16 -176",
    haru: "M -82 -184 L -40 -194 M -24 -194 L 16 -184",
  };
  const mx = -32, my = -78;
  let mouth: React.ReactNode;
  if (expr === "syok" || expr === "kaget") {
    const o = expr === "syok" ? 1 : 0.6 + talk * 0.3;
    mouth = (
      <g>
        <Ink d={ell(mx, my, 22 + 6 * o, 14 + 22 * o)} fill={P.ink} sw={5} />
        <Ink d={ell(mx, my + 10 + 10 * o, 14, 6 + 4 * o)} fill={P.red} noStroke />
      </g>
    );
  } else if (expr === "haru") {
    mouth = (
      <g>
        <Ink d={`M ${mx - 44} ${my - 12} Q ${mx} ${my + 44} ${mx + 44} ${my - 12} Z`} fill={P.ink} sw={5} />
        <Ink d={ell(mx, my + 16, 18, 8)} fill={P.red} noStroke />
      </g>
    );
  } else if (expr === "gugup") {
    mouth = <Line d={`M ${mx - 26} ${my} L ${mx - 16} ${my - 6} L ${mx - 6} ${my + 2} L ${mx + 4} ${my - 6} L ${mx + 14} ${my + 2} L ${mx + 24} ${my - 4}`} sw={5} />;
  } else if (talk > 0.15) {
    mouth = <Ink d={`M ${mx - 30} ${my - 8} Q ${mx} ${my + 18 + talk * 16} ${mx + 30} ${my - 8} Z`} fill={P.ink} sw={5} />;
  } else {
    mouth = <Line d={`M ${mx - 32} ${my - 10} Q ${mx} ${my + 20} ${mx + 30} ${my - 10}`} sw={6} />;
  }
  return (
    <g>
      <Ink d={ell(86, -132, 16, 24)} tones={skin} />
      <Ink d={face} tones={[T.skin(0.18, 0.38)]} />
      {/* janggut tipis: titik tinta kecil di rahang */}
      <Dots d={jaw} tone={{ kind: "flat", c: P.ink, s: 9, r: 0.14 }} />
      <Line d="M 70 -168 L 74 -112" sw={9} />
      {/* ikat kepala merah */}
      <Ink
        d={blob([[-98, -150], [-94, -204], [-50, -244], [16, -250], [74, -222], [96, -170], [92, -148], [40, -168], [-30, -172]])}
        fill={P.red}
        tones={[T.shade(0.36, 9)]}
      />
      {[[-56, -214], [-10, -232], [36, -212], [-30, -190], [20, -188], [66, -186]].map(([x, y], i) => (
        <Ink key={i} d={ell(x, y, 8, 6)} fill={P.white} sw={2.5} />
      ))}
      {/* simpul + ekor kain berkibar */}
      <g transform={`translate(94 -186) rotate(${Math.sin(frame * 0.35) * 8})`}>
        <Ink d={poly([[0, 0], [62, -20], [70, 8], [52, 4]])} fill={P.red} tones={[T.shade(0.3, 8)]} sw={4} />
        <Ink d={poly([[0, 0], [54, 34], [40, 54], [26, 28]])} fill={P.red} tones={[T.shade(0.3, 8)]} sw={4} />
        <Ink d={ell(0, 0, 14, 12)} fill={P.red} sw={4} />
      </g>
      {/* mata */}
      {ex.map((x, i) =>
        closed ? (
          <Line key={i} d={expr === "haru" ? `M ${x - 15} ${ey + 4} Q ${x} ${ey - 12} ${x + 15} ${ey + 4}` : `M ${x - 14} ${ey + 2} Q ${x} ${ey + 10} ${x + 14} ${ey + 2}`} sw={5} />
        ) : (
          <g key={i}>
            <Ink d={ell(x, ey, big ? 19 : 14, big ? 24 : 18)} fill={P.white} sw={4} />
            <circle cx={x - (look - 0.5) * 12} cy={ey + 2} r={big ? 5 : 7} fill={P.ink} />
          </g>
        ),
      )}
      <Line d={brow[expr]} sw={10} />
      {/* hidung bulat */}
      <Ink d={ell(-46, -108, 17, 14)} tones={[T.skin(0.3, 0.45)]} sw={5} />
      {/* pipi */}
      <Dots d={ell(10, -100, 22, 13)} tone={{ kind: "flat", c: P.red, s: 8, r: 0.4 }} />
      {mouth}
      {expr === "haru" ? (
        <g>
          <Ink d={blob([[-72, -128], [-62, -100], [-70, -76], [-80, -100]])} fill={P.white} tones={[T.flat(P.blue, 0.3, 7)]} sw={3} />
          <Ink d={blob([[-8, -128], [2, -100], [-6, -76], [-16, -100]])} fill={P.white} tones={[T.flat(P.blue, 0.3, 7)]} sw={3} />
        </g>
      ) : null}
      {sweat > 0 ? (
        <g opacity={sweat} transform={`translate(0 ${(frame % 30) * 0.6})`}>
          <Ink d={`M 60 -246 Q 40 -210 50 -198 Q 62 -188 72 -200 Q 80 -214 60 -246 Z`} fill={P.white} tones={[T.flat(P.blue, 0.35, 7)]} sw={4} />
        </g>
      ) : null}
    </g>
  );
};

export const Koki: React.FC<KokiProps> = (p) => {
  const shrug = (p.shrug ?? 0) * -18;
  const torso = blob([[-140, 44], [-108, 2], [-40, -8], [40, -8], [108, 2], [140, 44], [136, 220], [130, 400], [-130, 400], [-136, 220]]);
  const apron = blob([[-82, 78], [-60, 70], [60, 70], [82, 78], [104, 240], [112, 400], [-112, 400], [-104, 240]]);
  const armCfg = { L1: 122, L2: 112, w1: 60, w2: 54, upper: arms, lower: arms };
  const sleeve = { ...tee, frac: 0.55 };
  return (
    <Scaled x={p.x} y={p.y} s={p.s ?? 1}>
      <g transform={`translate(0 ${shrug * 0.3})`}>
        {p.part === "front" ? null : (<>
        <Arm sh={[118, 46 + shrug]} pose={p.armR} {...armCfg} shortSleeve={sleeve} thumb={-1} />
        <Ink d={torso} fill={tee.fill} tones={tee.tones} />
        <Line d="M -44 -6 Q 0 26 44 -6" sw={5} />
        <Ink d={apron} fill={P.yellow} tones={[T.shade(0.34, 10)]} />
        <Line d="M -66 72 L -40 -4 M 66 72 L 40 -4" sw={6} />
        <Ink d={`M -50 200 L 50 200 L 46 270 L -46 270 Z`} fill={P.yellow} tones={[{ kind: "flat", c: P.red, s: 9, r: 0.22 }]} sw={4} />
        <Ink d={capsule([0, 14], [0, -30 + shrug], 64)} tones={skin} />
        <g transform={`translate(0 ${shrug + 26}) rotate(${p.tilt ?? 0} 0 -40)`}>
          <KokiHead expr={p.expr} talk={p.talk} blink={p.blink} look={p.look} sweat={p.sweat} frame={p.frame} />
        </g>
        </>)}
        {p.part === "back" ? null : <Arm sh={[-118, 46 + shrug]} pose={p.armL} {...armCfg} shortSleeve={sleeve} thumb={1} />}
      </g>
    </Scaled>
  );
};
