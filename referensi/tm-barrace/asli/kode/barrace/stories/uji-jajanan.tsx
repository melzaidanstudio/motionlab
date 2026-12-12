/**
 * Cerita uji "Jajanan Favorit Kelas" (11 dtk, 330 frame), dibuat hanya dari SKILL.md + kit. DATA ILUSTRASI (karangan).
 * Beat:
 *  0-3 dtk   HOOK: kamera menempel di bar Bakso (nomor satu) bermahkota cincin, "Bakso pasti juara?"
 *  3-6,5 dtk Minggu berjalan, Cilok menyalip Bakso (SALIP!).
 *  6,5-11    TWIST: minggu panas, latar tetap, Es Krim dari paling buncit melesat menyalip semua, cap "NO. 1".
 */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { C, PALETTE } from "../kit/palette";
import { Dataset, Key, makeRace } from "../kit/race";
import { barGeometry, LAYOUT, RaceChart } from "../kit/chart";
import { Icon } from "../kit/badges";
import { BigPeriod, Ticker } from "../kit/period";
import { Callout, CAM_REST, camMix, camTo, OvertakeTag, Ring, Stamp } from "../kit/fx";
import { Caption, Header, Source, words } from "../kit/text";
import { RaceStage } from "../kit/stage";

export const UJI_FRAMES = 330;

/** Suara kumulatif per minggu (karangan). */
const JAJANAN: Dataset = {
  start: 1,
  series: [
    { id: "bakso", name: "Bakso", color: PALETTE[0], values: [12, 20, 27, 33, 38, 42, 45, 47] },
    { id: "cilok", name: "Cilok", color: PALETTE[6], values: [8, 15, 24, 34, 43, 50, 55, 58] },
    { id: "martabak", name: "Martabak", color: PALETTE[1], values: [10, 17, 23, 28, 32, 35, 37, 39] },
    { id: "esteh", name: "Es Teh", color: PALETTE[4], values: [6, 12, 18, 24, 31, 40, 49, 56] },
    { id: "eskrim", name: "Es Krim", color: PALETTE[3], values: [3, 6, 9, 13, 20, 34, 50, 66] },
  ],
};

const KEYS: Key[] = [
  [0, 1],
  [40, 1.4],
  [150, 4.3],
  [200, 5.4],
  [290, 7.6],
  [320, 8],
];

const RACE = makeRace(JAJANAN, KEYS);

// 5 peserta: baris lebih tebal dari bawaan
const L = { ...LAYOUT, rows: 5, rowH: 128, barH: 92, badgeR: 42 };

const BADGES = {
  bakso: <Icon kind="bowl" accent="#B98552" />,
  cilok: <Icon kind="skewer" accent="#E8C9A0" color="#8A5A2B" />,
  martabak: <Icon kind="slice" accent="#E2A84B" color="#7A4A22" />,
  esteh: <Icon kind="cup" accent="#C8742E" />,
  eskrim: <Icon kind="cone" accent="#E0A458" color="#FFC6DA" />,
};
const BG = { bakso: "#3A2230", cilok: "#3A2A1C", martabak: "#2E2440", esteh: "#16363A", eskrim: "#1C2E4A" };

const CAPS = [
  { from: -6, to: 92, lines: [words("Jajanan favorit kelas 5B…", [0, 10, 20, 30]), words("bakso pasti juara?", [52, 62, 72], ["bakso"])] },
  { from: 94, to: 196, lines: [words("Eh, cilok", [98, 112], ["cilok"]), words("nyalip pelan-pelan!", [124, 140], ["nyalip"])] },
  { from: 198, to: 330, lines: [words("Tapi minggu ini panas…", [200, 212, 222, 232], ["panas…"]), words("es krim dari paling buncit!", [255, 262, 272, 282, 292], ["es", "krim"])] },
];

export const UjiJajanan: React.FC = () => {
  const f = useCurrentFrame();
  const race = RACE;
  const geo = barGeometry(race, f, L);
  const period = race.period(f);
  const bk = geo.bakso;
  const ek = geo.eskrim;

  const focus = {
    bakso: ramp(f, 0, 1) * (1 - ramp(f, 80, 100)),
    cilok: ramp(f, 96, 110) * (1 - ramp(f, 196, 210)),
    eskrim: ramp(f, 205, 220),
  };

  const hook = { q: { x: 560, y: bk.cy }, s: { x: 540, y: 820 }, zoom: 1.3 + 0.1 * ramp(f, 0, 50) };
  const twist = { q: { x: 500, y: ek.cy }, s: { x: 540, y: 960 }, zoom: 1.18 };
  const cam = f < 120 ? camMix(hook, CAM_REST, ramp(f, 50, 95, Easing.inOut(Easing.cubic))) : camMix(CAM_REST, twist, ramp(f, 205, 235) * (1 - ramp(f, 296, 318)));

  const tags = race.events.filter((e) => (e.id === "cilok" && e.passed.includes("bakso")) || e.id === "eskrim");
  const top = race.eventOf("eskrim", 0, "cilok");

  return (
    <AbsoluteFill>
      <RaceStage f={f}>
        <Header title="JAJANAN FAVORIT KELAS 5B" sub="jumlah suara, dijumlah tiap minggu" />
        <BigPeriod period={period} x={1032} y={1300} size={150} opacity={0.2} label={(n) => `MINGGU ${n}`} />
        <clipPath id="uji-clip">
          <rect x={0} y={580} width={1080} height={735} />
        </clipPath>
        <g clipPath="url(#uji-clip)">
          <g transform={camTo(cam)}>
            <RaceChart race={race} f={f} layout={L} badges={BADGES} badgeBg={BG} focus={focus} />
            <Ring f={f} x={bk.cx} y={bk.cy} r={56} op={1 - ramp(f, 80, 96)} />
            <Callout p={ramp(f, -20, 26) * (1 - ramp(f, 82, 96))} x={bk.cx + 20} y={bk.cy + 50} tx={520} ty={bk.cy + 150} text="JUARA BERTAHAN" />
            {tags.map((e) => (
              <OvertakeTag key={`${e.id}${e.f}`} f={f} at={e.f} x={Math.min(geo[e.id].valueX + 60, 800)} y={geo[e.id].cy} big={e.id === "eskrim"} />
            ))}
            {top && <Stamp t={f - top.f - 6} x={(L.x0 + ek.x1) / 2} y={ek.cy + 4} text="NO. 1" color={C.hi} size={64} life={120} />}
          </g>
        </g>
        <Ticker period={period} from={1} to={8} every={1} y={1368} label={(n) => `M${n}`} marks={[{ at: 6, text: "Minggu panas", color: C.danger }]} />
        <Source text="Data ilustrasi (karangan), bukan survei sungguhan" />
        {CAPS.map((c, i) => (
          <Caption key={i} f={f} from={c.from} to={c.to} lines={c.lines} y={400} />
        ))}
      </RaceStage>
    </AbsoluteFill>
  );
};
