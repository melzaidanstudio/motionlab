import React from "react";
import { useCurrentFrame } from "remotion";
import { cutBlob, ik2, poly, type Pt, tearLine } from "./geom";
import { jitter } from "./motion";
import { C } from "./palette";

/**
 * TOKOH GUNTING KERTAS (cut-paper puppet), setengah badan: dipotong di pinggang dengan tepi
 * sobek, seperti guntingan majalah. Tiap bagian = potongan kertas sendiri dengan bayangan,
 * disambung paku keling emas (brad) di bahu dan siku. Wajah digambar spidol di atas kertas.
 *
 * Koordinat lokal: (0,0) = pangkal leher. Kepala y -20..-230, badan sampai y +400.
 * Bahu di (+-112, 34). Lengan atas 130, lengan bawah 120. Tangan sasaran = pergelangan.
 */
export type Expr = "ngantuk" | "kaget" | "minum" | "senang" | "fokus" | "puas" | "bingung";

export type ArmSpec = {
  /** posisi pergelangan (lokal) */
  target: Pt;
  bend?: 1 | -1;
  hand?: "mitt" | "fist" | "open";
  /** benda di tangan, digambar di koordinat telapak: (0,0) = tengah telapak */
  hold?: React.ReactNode;
  /** arah benda (derajat, 0 = tegak) */
  holdRot?: number;
};

export const SH_L: Pt = [-112, 34];
export const SH_R: Pt = [112, 34];
export const L1 = 130;
export const L2 = 120;

export type FigureProps = {
  expr: Expr;
  /** 0..1 mulut terbuka */
  talk?: number;
  blink?: number;
  /** arah lirik pupil, x -1..1, y -1..1 */
  look?: Pt;
  tilt?: number;
  /** rambut berantakan (baru bangun) */
  messy?: boolean;
  armL: ArmSpec;
  armR: ArmSpec;
  /** urutan lengan: "front" = digambar di atas kepala (tangan ke wajah) */
  armLLayer?: "back" | "front";
  armRLayer?: "back" | "front";
  seed?: string;
  /** warna piyama */
  shirt?: string;
  /** "body" = tanpa lengan (taruh di belakang benda), "arms" = lengan saja (taruh di depan benda) */
  part?: "all" | "body" | "arms";
};

const pieceShadow = "url(#kz-shadow)";

const Brad: React.FC<{ p: Pt }> = ({ p }) => (
  <g>
    <circle cx={p[0]} cy={p[1]} r={8} fill={C.brad} stroke="#8B6A1E" strokeWidth={2} />
    <circle cx={p[0] - 2.5} cy={p[1] - 2.5} r={2.6} fill="#FFF2C2" />
  </g>
);

/** Ruas lengan = pita kertas dari a ke b, digunting. */
const strip = (a: Pt, b: Pt, w0: number, w1: number): Pt[] => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const ex = (dx / len) * 10, ey = (dy / len) * 10;
  return [
    [a[0] + nx * w0 - ex, a[1] + ny * w0 - ey],
    [b[0] + nx * w1 + ex * 0.5, b[1] + ny * w1 + ey * 0.5],
    [b[0] - nx * w1 + ex * 0.5, b[1] - ny * w1 + ey * 0.5],
    [a[0] - nx * w0 - ex, a[1] - ny * w0 - ey],
  ];
};

const Arm: React.FC<{ sh: Pt; spec: ArmSpec; side: "L" | "R"; shirt: string; seed: string }> = ({ sh, spec, side, shirt, seed }) => {
  const bend = spec.bend ?? (side === "L" ? -1 : 1);
  const { el, wr, a2 } = ik2(sh, spec.target, L1, L2, bend);
  const ad = (a2 * 180) / Math.PI;
  const palm: Pt = [wr[0] + Math.cos(a2) * 22, wr[1] + Math.sin(a2) * 22];
  const hand = spec.hand ?? "mitt";
  const cuffA: Pt = [wr[0] - Math.cos(a2) * 26, wr[1] - Math.sin(a2) * 26];
  return (
    <g>
      <path d={poly(strip(sh, el, 32, 28))} fill={shirt} filter={pieceShadow} />
      <path d={poly(strip(el, wr, 28, 25))} fill={shirt} filter={pieceShadow} />
      <path d={poly(strip(cuffA, wr, 27, 27))} fill={C.pink} />
      {spec.hold && (
        <g transform={`translate(${palm[0]} ${palm[1]}) rotate(${spec.holdRot ?? 0})`}>{spec.hold}</g>
      )}
      <g transform={`translate(${palm[0]} ${palm[1]}) rotate(${ad - 90})`} filter={pieceShadow}>
        {hand === "open" ? (
          <>
            <path d={poly(cutBlob(0, 4, 30, 34, `${seed}h`, 14))} fill={C.skin} />
            {[-20, -7, 7, 20].map((x, i) => (
              <path key={i} d={poly(cutBlob(x, 38, 8, 16, `${seed}f${i}`, 10))} fill={C.skin} />
            ))}
            <path d={poly(cutBlob(side === "L" ? 30 : -30, -2, 9, 15, `${seed}t`, 10))} fill={C.skin} />
          </>
        ) : (
          <>
            <path d={poly(cutBlob(0, 2, 31, 33, `${seed}h`, 14))} fill={C.skin} />
            {hand === "fist" && <path d={poly(cutBlob(side === "L" ? 18 : -18, -10, 13, 20, `${seed}t`, 10))} fill={C.skinDark} />}
          </>
        )}
      </g>
      <Brad p={sh} />
      <Brad p={el} />
    </g>
  );
};

const Eyes: React.FC<{ expr: Expr; blink: number; look: Pt }> = ({ expr, blink, look }) => {
  const st = { stroke: C.toner, strokeWidth: 7, strokeLinecap: "round" as const, fill: "none" };
  const ex = [-40, 40];
  const ey = -112;
  if (blink > 0.5 || expr === "minum" || expr === "puas" || expr === "senang") {
    // mata tertutup senang = lengkung ke atas; berkedip = garis
    return (
      <g>
        {ex.map((x) =>
          blink > 0.5 && expr !== "puas" && expr !== "senang" && expr !== "minum" ? (
            <path key={x} d={`M${x - 18} ${ey} L${x + 18} ${ey}`} {...st} />
          ) : (
            <path key={x} d={`M${x - 19} ${ey + 4} Q${x} ${ey - 18} ${x + 19} ${ey + 4}`} {...st} />
          ),
        )}
      </g>
    );
  }
  if (expr === "ngantuk") {
    return (
      <g>
        {ex.map((x) => (
          <g key={x}>
            <path d={`M${x - 20} ${ey - 2} Q${x} ${ey + 6} ${x + 20} ${ey - 2}`} {...st} />
            <circle cx={x + look[0] * 4} cy={ey + 6} r={5} fill={C.toner} />
            <path d={`M${x - 14} ${ey + 20} Q${x} ${ey + 26} ${x + 14} ${ey + 20}`} {...st} strokeWidth={3.5} stroke="rgba(44,111,214,0.8)" />
          </g>
        ))}
      </g>
    );
  }
  const big = expr === "kaget" ? 19 : expr === "bingung" ? 15 : 13;
  return (
    <g>
      {ex.map((x) => (
        <g key={x}>
          <circle cx={x} cy={ey} r={big} fill={C.white} stroke={C.toner} strokeWidth={5} />
          <circle cx={x + look[0] * (big - 8)} cy={ey + look[1] * (big - 8)} r={expr === "kaget" ? 7 : 8} fill={C.toner} />
        </g>
      ))}
    </g>
  );
};

const Brows: React.FC<{ expr: Expr }> = ({ expr }) => {
  const st = { stroke: C.hair, strokeWidth: 9, strokeLinecap: "round" as const, fill: "none" };
  const d: Record<Expr, string> = {
    ngantuk: "M-62 -138 L-22 -150 M22 -150 L62 -138",
    kaget: "M-62 -158 Q-40 -172 -18 -160 M18 -160 Q40 -172 62 -158",
    minum: "M-60 -146 Q-40 -154 -20 -148 M20 -148 Q40 -154 60 -146",
    senang: "M-60 -150 Q-40 -160 -20 -152 M20 -152 Q40 -160 60 -150",
    fokus: "M-62 -146 L-20 -138 M20 -138 L62 -146",
    puas: "M-60 -148 Q-40 -156 -20 -150 M20 -150 Q40 -156 60 -148",
    bingung: "M-62 -146 L-22 -150 M20 -160 Q40 -168 62 -156",
  };
  return <path d={d[expr]} {...st} />;
};

const Mouth: React.FC<{ expr: Expr; talk: number }> = ({ expr, talk }) => {
  const st = { stroke: C.toner, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const my = -58;
  if (expr === "ngantuk") {
    const ry = 10 + 26 * talk;
    return (
      <g>
        <ellipse cx={0} cy={my + ry * 0.4} rx={16 + 6 * talk} ry={ry} fill={C.toner} />
        <ellipse cx={0} cy={my + ry * 1.0} rx={10 + 3 * talk} ry={5 + 5 * talk} fill={C.pink} />
      </g>
    );
  }
  if (expr === "kaget") return <ellipse cx={0} cy={my} rx={11 + 5 * talk} ry={13 + 8 * talk} fill={C.toner} />;
  if (expr === "minum") return <ellipse cx={0} cy={my} rx={9} ry={8} fill={C.toner} />;
  if (expr === "senang") {
    const o = 0.6 + talk * 0.4;
    return (
      <g>
        <path d={`M-36 ${my - 6} Q0 ${my - 2} 36 ${my - 6} Q26 ${my + 34 * o} 0 ${my + 36 * o} Q-26 ${my + 34 * o} -36 ${my - 6} Z`} fill={C.toner} {...st} />
        <ellipse cx={0} cy={my + 22 * o} rx={14} ry={7 * o} fill={C.pink} />
      </g>
    );
  }
  if (expr === "puas") return <path d={`M-32 ${my - 6} Q0 ${my + 22} 32 ${my - 6}`} fill="none" {...st} />;
  if (expr === "bingung") return <path d={`M-24 ${my + 4} Q-8 ${my - 6} 6 ${my + 2} T 28 ${my - 2}`} fill="none" {...st} />;
  // fokus: mulut kecil miring + ujung lidah
  return (
    <g>
      <path d={`M-20 ${my} Q0 ${my + 6} 20 ${my - 4}`} fill="none" {...st} />
      <ellipse cx={22} cy={my + 3} rx={8} ry={7} fill={C.pink} stroke={C.toner} strokeWidth={4} />
    </g>
  );
};

/** Badan piyama, kepala, rambut, wajah, dua lengan. Hitung: SATU kepala, DUA lengan. */
export const Figure: React.FC<FigureProps> = ({
  expr, talk = 0, blink = 0, look = [0, 0], tilt = 0, messy = false, armL, armR,
  armLLayer = "back", armRLayer = "back", seed = "fig", shirt = C.blue, part = "all",
}) => {
  const frame = useCurrentFrame();
  const fj = jitter(frame, `${seed}face`, 0.8);
  const torsoPts: Pt[] = [
    [-120, 8], [-60, -6], [60, -6], [120, 8], [142, 60], [150, 400],
    ...tearLine([150, 400], [-150, 400], `${seed}waist`, 9).slice(1, -1),
    [-150, 400], [-142, 60],
  ];
  const head = poly(cutBlob(0, -122, 104, 110, `${seed}head`, 24, 0.025));
  const hairBack = poly(cutBlob(0, -150, 122, 104, `${seed}hb`, 20, 0.05));
  const bangs: Pt[] = [
    [-112, -128], [-104, -190], [-60, -232], [0, -242], [64, -230], [108, -186], [112, -128],
    [92, -150], [70, -138], [50, -160], [26, -146], [2, -166], [-22, -150], [-46, -164], [-70, -144], [-92, -156],
  ];
  const tufts: Pt[][] = messy
    ? [
        [[-60, -226], [-96, -286], [-40, -238]],
        [[-10, -240], [-4, -312], [26, -238]],
        [[40, -232], [92, -280], [70, -214]],
        [[98, -190], [150, -206], [108, -160]],
      ]
    : [];
  const armLEl = <Arm sh={SH_L} spec={armL} side="L" shirt={shirt} seed={`${seed}aL`} />;
  const armREl = <Arm sh={SH_R} spec={armR} side="R" shirt={shirt} seed={`${seed}aR`} />;
  const stripes: React.ReactNode[] = [];
  if (part === "arms")
    return (
      <svg width={760} height={800} viewBox="-380 -340 760 800" style={{ overflow: "visible", display: "block" }}>
        {armLEl}
        {armREl}
      </svg>
    );
  const showArms = part === "all";
  for (let x = -130; x <= 130; x += 44) stripes.push(<line key={x} x1={x} y1={0} x2={x * 1.08} y2={400} stroke="rgba(255,253,247,0.75)" strokeWidth={9} />);
  return (
    <svg width={760} height={800} viewBox="-380 -340 760 800" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <clipPath id={`${seed}tc`}>
          <path d={poly(torsoPts)} />
        </clipPath>
      </defs>
      {showArms && armLLayer === "back" && armLEl}
      {showArms && armRLayer === "back" && armREl}
      {/* leher */}
      <path d={poly([[-28, -40], [28, -40], [30, 20], [-30, 20]])} fill={C.skinDark} />
      {/* badan */}
      <g filter={pieceShadow}>
        <path d={poly(torsoPts)} fill={C.white} filter="url(#kz-fiber)" />
        <path d={poly(torsoPts)} fill={shirt} transform="translate(-2 -2)" />
      </g>
      <g clipPath={`url(#${seed}tc)`} filter="url(#kz-marker)">{stripes}</g>
      {/* kerah dan saku */}
      <path d={poly([[-62, -6], [0, 70], [-8, 80], [-78, 24]])} fill={C.pink} filter={pieceShadow} />
      <path d={poly([[62, -6], [0, 70], [8, 80], [78, 24]])} fill={C.pink} filter={pieceShadow} />
      <path d={poly([[44, 170], [104, 166], [106, 230], [46, 232]])} fill={C.pink} filter={pieceShadow} />
      <path d="M50 182 L100 179" stroke={C.toner} strokeWidth={3} strokeDasharray="6 6" />
      {[120, 200, 280].map((y) => (
        <circle key={y} cx={0} cy={y} r={9} fill={C.white} stroke={C.toner} strokeWidth={3} />
      ))}
      {/* kepala */}
      <g transform={`rotate(${tilt} 0 -20)`}>
        <path d={hairBack} fill={C.hair} filter={pieceShadow} />
        <path d={poly(cutBlob(-102, -112, 20, 26, `${seed}eL`, 10))} fill={C.skinDark} />
        <path d={poly(cutBlob(102, -112, 20, 26, `${seed}eR`, 10))} fill={C.skinDark} />
        <g filter={pieceShadow}>
          <path d={head} fill={C.skin} filter="url(#kz-tex)" />
        </g>
        {tufts.map((t, i) => (
          <path key={i} d={poly(t)} fill={C.hair} />
        ))}
        <path d={poly(bangs)} fill={C.hair} filter={pieceShadow} />
        <path d={poly(cutBlob(-8, -246, 40, 34, `${seed}bun`, 14))} fill={C.hair} filter={pieceShadow} />
        <path d={poly([[-30, -262], [12, -270], [14, -254], [-28, -246]])} fill={C.pink} />
        <g style={{ mixBlendMode: "multiply" }} filter="url(#kz-riso)">
          <circle cx={-62} cy={-78} r={20} fill={C.pink} opacity={0.85} />
          <circle cx={62} cy={-78} r={20} fill={C.pink} opacity={0.85} />
        </g>
        <g transform={`translate(${fj.x * 0.6} ${fj.y * 0.6})`} filter="url(#kz-marker)">
          <Brows expr={expr} />
          <Eyes expr={expr} blink={blink} look={look} />
          <path d="M-4 -92 Q6 -80 -2 -76" stroke={C.toner} strokeWidth={5} fill="none" strokeLinecap="round" />
          <Mouth expr={expr} talk={talk} />
        </g>
      </g>
      {showArms && armLLayer === "front" && armLEl}
      {showArms && armRLayer === "front" && armREl}
    </svg>
  );
};

/** Ukuran kotak SVG tokoh: pusat Place = pusat kotak, leher berada 60 px (x skala) di atas pusat. */
export const FIG_W = 760;
export const FIG_H = 800;
/** Ubah titik di halaman ke koordinat lokal tokoh, jika tokoh di-Place di (x,y) dengan skala s. */
export const toLocal = (fig: { x: number; y: number; s: number }, p: Pt): Pt => [(p[0] - fig.x) / fig.s, (p[1] - fig.y) / fig.s + 60];
