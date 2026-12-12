/**
 * Cerita contoh "Balapan Ekonomi Asia Tenggara" (32,3 dtk, 969 frame), data asli Bank Dunia 1990-2024. Revisi 2 (hook panel).
 * Beat (detik):
 *  0-0,6   SPOILER: grafik penuh 2024 ("Sekarang, 2024: Vietnam di sini."), Vietnam disorot di nomor 4.
 *  0,6-1,6 MUNDUR: tanda "MUNDUR KE 1990", tahun berputar balik 2024 -> 1990. Semua waktu di bawah = waktu cerita + 0,53 dtk.
 *  1,5-3,2 1990: Vietnam paling bawah, cincin + panah "PALING BUNCIT" (grafik penuh, tanpa zoom).
 *  3,2-4,4 Tahun 1991-1997 melesat (~1 dtk).
 *  4,7-9   Krisis 1998: latar merah, kamera mendorong, Indonesia anjlok, Thailand menyalip (6,7 dtk), getar, cap "−56%".
 *  9,4-14  Vietnam disorot, terus memanjat; panah "> 50× sejak 1990".
 *  14,3-17 Vietnam menyalip Malaysia (14,6) lalu Filipina (15,8).
 *  17-23,7 TWIST: sorot Singapura; satu lompatan ke nomor 2 (19,4) dengan satu cap "NO. 2".
 *  23,9-28,4 PAYOFF: Indonesia tetap nomor satu, penanda "2× nomor dua".
 *  28,6-32,3 CTA.
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { C, SANS } from "../kit/palette";
import { Key, makeRace } from "../kit/race";
import { barGeometry, LAYOUT, RaceChart } from "../kit/chart";
import { Flag } from "../kit/badges";
import { BigPeriod, Ticker } from "../kit/period";
import { Callout, CAM_REST, camMix, camTo, Flash, Marker, OvertakeTag, pulse, Rewind, Ring, shake, Stamp } from "../kit/fx";
import { Brand, Caption, CtaCard, Header, Source, words } from "../kit/text";
import { RaceStage } from "../kit/stage";
import { ringkas } from "../kit/format";
import { PDB_ASEAN } from "./data-pdb-asean";

/** Spoiler 2024 tampil 16 frame sebelum waktu cerita 0 (f = frame layar - LEAD). */
const LEAD = 16;
export const CERITA_FRAMES = 969 + LEAD;
const CTA_AT = 858;

/** Waktu: [frame, tahun]. 0-16 spoiler 2024, 16-46 mundur ke 1990, lalu maju. Kunci rapat = gerak lambat. */
const KEYS: Key[] = [
  [-LEAD, 2024],
  [2, 2024],
  [32, 1990],
  [96, 1990.2],
  [132, 1997.0],
  [220, 1998.0],
  [262, 1998.4],
  [292, 1999.6],
  [410, 2019.0],
  [440, 2019.85],
  [455, 2021.5],
  [478, 2021.8],
  [505, 2022.85],
  [560, 2023.0],
  [595, 2023.2],
  [690, 2024.0],
];

export const RACE = makeRace(PDB_ASEAN, KEYS);

const BADGES = {
  IDN: <Flag code="IDN" />,
  THA: <Flag code="THA" />,
  SGP: <Flag code="SGP" />,
  PHL: <Flag code="PHL" />,
  MYS: <Flag code="MYS" />,
  VNM: <Flag code="VNM" />,
};

const CAPTIONS = [
  { from: -40, to: 0, lines: [words("Sekarang, 2024:", [-40, -40]), words("Vietnam di sini.", [-40, -40, -40], ["Vietnam"])] },
  { from: 0, to: 138, lines: [words("Tahun 1990,", [2, 11]), words("Vietnam paling buncit", [50, 68, 82], ["Vietnam", "buncit"]), words("di antara enam negara ini.", [99, 102, 113, 122, 133])] },
  { from: 140, to: 276, lines: [words("Lalu krisis 1998!", [142, 151, 161], ["krisis", "1998"]), words("Ekonomi Indonesia", [191, 202]), words("anjlok lebih dari separuh!", [219, 243, 252, 259], ["anjlok", "separuh"])] },
  { from: 280, to: 345, lines: [words("Sementara Vietnam", [283, 301], ["Vietnam"]), words("terus memanjat…", [316, 329])] },
  { from: 346, to: 428, lines: [words("tumbuh lebih dari", [349, 361, 374]), words("50 kali lipat!", [383, 400, 406], ["50", "kali", "lipat"])] },
  { from: 430, to: 506, lines: [words("Salip Malaysia…", [432, 441], ["Salip"]), words("salip Filipina!", [468, 477], ["salip"])] },
  { from: 508, to: 616, lines: [words("Tapi kejutan terbesarnya…", [512, 532, 547]), words("Singapura.", [587], ["Singapura"])] },
  { from: 618, to: 714, lines: [words("Negara sekecil kota,", [622, 636, 652]), words("kini nomor dua!", [677, 685, 696], ["nomor", "dua"])] },
  { from: 716, to: 784, lines: [words("Dan Indonesia?", [720, 726], ["Indonesia?"]), words("Tetap nomor satu.", [748, 763, 771], ["nomor", "satu"])] },
  { from: 785, to: 856, lines: [words("Lebih dari 2 kali lipat", [788, 798, 807, 816, 822], ["2", "kali", "lipat"]), words("yang kedua.", [833, 836])] },
];

const lin = Easing.inOut(Easing.cubic);

export const EkonomiAsean: React.FC = () => {
  const f = useCurrentFrame() - LEAD; // waktu cerita
  const race = RACE;
  const geo = barGeometry(race, f, LAYOUT);
  const period = race.period(f);
  const thaPass = race.eventOf("THA", 150, "IDN")?.f ?? 201;
  const sgpPass = race.eventOf("SGP", 560, "THA")?.f ?? 581;

  // ---------------- sorotan ----------------
  const fVNM = Math.max(1 - ramp(f, 112, 132), ramp(f, 282, 298) * (1 - ramp(f, 510, 530)));
  const fSGP = ramp(f, 530, 555) * (1 - ramp(f, 716, 732));
  const fIDN = ramp(f, 716, 732) * (1 - ramp(f, CTA_AT, CTA_AT + 10));
  const focus = { VNM: fVNM, SGP: fSGP, IDN: fIDN };
  const crash = ramp(f, 145, 175) * (1 - ramp(f, 262, 292));
  const alarm = { IDN: crash };
  const rew = ramp(f, 1, 5) * (1 - ramp(f, 30, 36));

  // ---------------- kamera (hook: grafik penuh, tanpa zoom) ----------------
  const vn = geo.VNM;
  const sg = geo.SGP;
  const crisisCam = { q: { x: 470, y: 780 }, s: { x: 540, y: 880 }, zoom: 1.24 };
  const vnCam = { q: { x: 500, y: vn.cy - 40 }, s: { x: 540, y: 1060 }, zoom: 1.12 + 0.08 * ramp(f, 420, 470) };
  const sgCam = { q: { x: 500, y: sg.cy }, s: { x: 540, y: 980 }, zoom: 1.2 };
  let cam = CAM_REST;
  if (f < 280) cam = camMix(CAM_REST, crisisCam, ramp(f, 150, 178, lin) * (1 - ramp(f, 255, 280, lin)));
  else if (f < 520) cam = camMix(CAM_REST, vnCam, ramp(f, 296, 325, lin) * (1 - ramp(f, 500, 520, lin)));
  else cam = camMix(CAM_REST, sgCam, ramp(f, 525, 555, lin) * (1 - ramp(f, 716, 745, lin)));
  const sx = shake(f, thaPass, 26, 16) + shake(f, sgpPass, 14, 7, 1) + Math.sin(f * 3.1) * 6 * rew;
  const sy = shake(f, thaPass, 26, 12, 2) + shake(f, sgpPass, 14, 5, 3);

  // ---------------- momen salip yang diberi tanda ----------------
  const tags = race.events.filter((e) => (e.id === "THA" && e.f === thaPass) || (e.id === "VNM" && e.f > 430 && e.f < 480) || (e.id === "SGP" && e.f === sgpPass));

  const idn = geo.IDN;
  const markX = LAYOUT.x0 + 2 * (sg.x1 - LAYOUT.x0);

  return (
    <AbsoluteFill>
      <RaceStage f={f} tint={crash * 0.55}>
        <Header title="EKONOMI ASIA TENGGARA" sub="PDB, miliar dolar AS (harga berlaku)" />
        <BigPeriod period={period} x={1032} y={1292} opacity={0.17 + 0.3 * (1 - ramp(f, 0, 6)) + 0.25 * pulse(f, thaPass, 30)} color={crash > 0.3 ? C.danger : C.ink} />
        <clipPath id="chart-clip">
          <rect x={0} y={580} width={1080} height={735} />
        </clipPath>
        <g clipPath="url(#chart-clip)">
          <g transform={`translate(${sx} ${sy})`}>
            <g transform={camTo(cam)}>
              <RaceChart race={race} f={f} badges={BADGES} focus={focus} alarm={alarm} format={ringkas} />
              {/* spoiler 2024 lalu 1990: Vietnam */}
              <Ring f={f} x={vn.cx} y={vn.cy} r={50} op={1 - ramp(f, -1, 4) + ramp(f, 46, 54) * (1 - ramp(f, 112, 130))} />
              <Callout p={ramp(f, 48, 70) * (1 - ramp(f, 112, 128))} x={vn.cx + 30} y={vn.cy - 50} tx={520} ty={vn.cy - 120} text="PALING BUNCIT" />
              {/* krisis */}
              <Stamp t={f - 219} x={(LAYOUT.x0 + idn.x1) / 2} y={idn.cy + 4} text={"−56%"} color={C.danger} size={80} life={58} />
              {/* vietnam memanjat */}
              <Callout p={ramp(f, 378, 400) * (1 - ramp(f, 424, 434))} x={vn.valueX + 70} y={vn.cy - 34} tx={760} ty={vn.cy - 150} text={"> 50× sejak 1990"} color={C.up} size={38} />
              {/* tanda salip */}
              {tags.map((e) => {
                const g = geo[e.id];
                return <OvertakeTag key={`${e.id}${e.f}`} f={f} at={e.f} x={Math.min(g.valueX + 60, 800)} y={g.cy} big={e.id !== "THA"} color={e.id === "THA" ? C.danger : C.hi} />;
              })}
              {/* twist: Singapura, satu lompatan + satu cap */}
              <Ring f={f} x={sg.cx} y={sg.cy} r={50} op={ramp(f, 545, 560) * (1 - ramp(f, 716, 728))} />
              <Stamp t={f - sgpPass - 8} x={(LAYOUT.x0 + sg.x1) / 2} y={sg.cy + 4} text="NO. 2" color={C.hi} size={64} rot={-5} life={125} />
              {/* payoff: 2x nomor dua */}
              <Marker p={ramp(f, 798, 828)} x={markX} y1={idn.y} y2={sg.y + LAYOUT.barH} text={"2× nomor dua"} size={40} />
            </g>
          </g>
        </g>
        <Rewind op={rew} f={f} text="MUNDUR KE 1990" />
        <Ticker period={period} from={1990} to={2024} y={1368} marks={[{ at: 1998, text: "Krisis 1998", color: C.danger }]} />
        <Source text="Sumber: Bank Dunia, World Development Indicators (NY.GDP.MKTP.CD)" />
        <Flash op={0.35 * pulse(f, thaPass, 6)} color={C.danger} />
        <Flash op={0.22 * pulse(f, 2, 4)} />
        {CAPTIONS.map((c, i) => (
          <Caption key={i} f={f} from={c.from} to={c.to} lines={c.lines} y={c.lines.length === 3 ? 360 : 400} />
        ))}
        <CtaCard f={f} from={CTA_AT} />
      </RaceStage>
    </AbsoluteFill>
  );
};

/** Balapan beku di 2022,35 untuk sampul (Vietnam baru di atas Malaysia dan Filipina). */
const SAMPUL_RACE = makeRace(PDB_ASEAN, [
  [0, 2022.35],
  [30, 2022.35],
]);

/** Still sampul 1080x1350 (feed 4:5): judul besar, nama gaya, grafik sesaat setelah Vietnam menyalip Malaysia dan Filipina. */
export const EkonomiSampul: React.FC = () => {
  const f = 0;
  const race = SAMPUL_RACE;
  const L = { ...LAYOUT, top: 560, rowH: 104, barH: 76, gridTop: 530 };
  const geo = barGeometry(race, f, L);
  const vn = geo.VNM;
  return (
    <AbsoluteFill>
      <RaceStage f={0} width={1080} height={1350}>
        <text x={60} y={150} fontFamily={SANS} fontWeight={900} fontSize={92} fill={C.ink} letterSpacing={-1}>
          Dulu paling buncit,
        </text>
        <text x={60} y={250} fontFamily={SANS} fontWeight={900} fontSize={92} fill={C.hi} letterSpacing={-1}>
          lihat sekarang.
        </text>
        <g transform="translate(60 300)">
          <rect x={0} y={0} width={330} height={60} rx={30} fill={C.hi} />
          <text x={165} y={41} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={34} fill="#0B0F1E">
            Balapan Grafik
          </text>
        </g>
        <Brand x={1020} y={331} />
        <text x={60} y={420} fontFamily={SANS} fontWeight={800} fontSize={32} fill={C.ink2}>
          PDB Asia Tenggara, miliar dolar AS
        </text>
        <RaceChart race={race} f={f} layout={L} badges={BADGES} focus={{ VNM: 1 }} format={ringkas} />
        <OvertakeTag f={12} at={0} x={vn.valueX + 200} y={vn.cy + 66} big />
        <BigPeriod period={race.period(f)} x={1032} y={1180} size={200} opacity={0.2} />
        <text x={540} y={1300} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={24} fill={C.ink3}>
          Sumber: Bank Dunia, World Development Indicators
        </text>
      </RaceStage>
    </AbsoluteFill>
  );
};
