import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  Botanical,
  Caps,
  Card,
  Countdown,
  DEFAULT_THEME,
  Envelope,
  FoilRule,
  GoldText,
  Linen,
  MiniMap,
  Monogram,
  Petals,
  Reveal,
  Serif,
  SprigSpec,
  Theme,
  ThemeProvider,
  WriteOn,
  corner,
  divider,
  easeIn,
  easeOut,
  glintPos,
  keyframes,
  lerp,
  prog,
  wreath,
  useTheme,
} from "../kit";

/**
 * CERITA CONTOH: undangan pernikahan fiktif "Rani & Dimas", 19 detik, tanpa suara.
 * Ganti teks di INV dan tema di props `theme` untuk acara lain.
 * Catatan tanggal: 14 Februari 2027 jatuh pada hari MINGGU (sudah dicek).
 */
export const INV = {
  hookTop: "Sebuah undangan",
  hookScript: "untuk kamu",
  seal: "R·D",
  monogram: "R&D",
  greeting: "Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan berbagi bahagia di hari pernikahan kami",
  name1: "Rani",
  name2: "Dimas",
  dateEyebrow: "Catat tanggalnya",
  dayName: "Minggu",
  day: "14",
  month: "Februari",
  year: "2027",
  events: [
    ["Akad Nikah", "08.00 – 09.00 WIB"],
    ["Resepsi", "11.00 – 14.00 WIB"],
  ] as [string, string][],
  countdownEyebrow: "Menuju hari bahagia",
  /** sisa waktu yang tampil (demo): 92 hari 07 jam 45 menit 01 detik */
  countdownSeconds: 92 * 86400 + 7 * 3600 + 45 * 60 + 1,
  countdownNote: "Minggu · 14 · 02 · 2027",
  venueEyebrow: "Tempat acara",
  venue: "Gedung Serbaguna Melati",
  address: "Jl. Kenanga No. 12, Kota Harapan",
  closing:
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
  signoff: "Kami yang berbahagia",
};

export const RANI_DIMAS_FRAMES = 600;

// ---- tata letak kartu panjang (koordinat kartu, px) -------------------------------
const CARD_W = 940;
const CARD_H = 8000;
const CARD_X = 70;
const TOP = 100;
/** Pusat tiap bagian di kartu; kamera menaruh pusat ini di y layar 960. */
const SEC = { nama: 0, tanggal: 2450, hitung: 3950, tempat: 5480, tutup: 7060 };
const toScroll = (center: number): number => center - 860;

/** Kamera: posisi gulir kartu. Tiap bagian diam melayang sedikit, lalu meluncur ber-easing ke bagian berikut. */
const SCROLL_KEYS: [number, number][] = [
  [128, 0],
  [210, 110],
  [238, toScroll(SEC.tanggal)],
  [292, toScroll(SEC.tanggal) + 60],
  [322, toScroll(SEC.hitung)],
  [382, toScroll(SEC.hitung) + 60],
  [412, toScroll(SEC.tempat)],
  [474, toScroll(SEC.tempat) + 60],
  [504, toScroll(SEC.tutup)],
  [600, toScroll(SEC.tutup) + 80],
];

/** Blok teks di tengah kartu pada y tertentu. */
const At: React.FC<{ y: number; children: React.ReactNode; w?: number }> = ({ y, children, w = 800 }) => (
  <div style={{ position: "absolute", left: (CARD_W - w) / 2, top: y, width: w, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
    {children}
  </div>
);

const CardContent: React.FC<{ frame: number }> = ({ frame }) => {
  const { c } = useTheme();
  const g = (start: number) => glintPos(frame, start, 140);
  const sprigs = useMemo<SprigSpec[]>(
    () => [
      // bagian 1: ikat bunga sudut atas + rangkaian monogram + pemisah
      ...corner(52, 52, 52, 70, 4, 300, 40, "tl"),
      ...corner(CARD_W - 52, 52, 128, 70, 4, 300, 48, "tr"),
      ...wreath(CARD_W / 2, 330, 175, 70, "wr", 3, 120),
      ...divider(CARD_W / 2, 1560, 170, 190, "d1"),
      // ranting tepi di sambungan bagian (paralaks: ikut kartu)
      { x: 40, y: 1720, angle: 20, length: 300, bend: -0.6, seed: "e1", at: 214, dur: 44, flowers: 2, leaves: 7 },
      { x: CARD_W - 40, y: 1760, angle: 160, length: 280, bend: 0.6, seed: "e2", at: 222, dur: 44, flowers: 1, leaves: 7 },
      // bagian 2: tanggal
      ...divider(CARD_W / 2, SEC.tanggal + 590, 170, 268, "d2"),
      // bagian 3: hitung mundur
      { x: 40, y: SEC.hitung - 670, angle: 25, length: 280, bend: -0.6, seed: "e3", at: 272, dur: 44, flowers: 2, leaves: 7 },
      { x: CARD_W - 40, y: SEC.hitung - 650, angle: 155, length: 280, bend: 0.6, seed: "e4", at: 280, dur: 44, flowers: 1, leaves: 7 },
      ...divider(CARD_W / 2, SEC.hitung + 450, 170, 350, "d3"),
      // bagian 4: tempat
      { x: 40, y: SEC.tempat - 720, angle: 25, length: 280, bend: -0.6, seed: "e5", at: 362, dur: 44, flowers: 2, leaves: 7 },
      { x: CARD_W - 40, y: SEC.tempat - 700, angle: 155, length: 260, bend: 0.6, seed: "e6", at: 370, dur: 44, flowers: 1, leaves: 7 },
      // bagian 5: penutup
      ...wreath(CARD_W / 2, SEC.tutup - 420, 130, 492, "wr2", 3, 115),
      ...corner(52, CARD_H - 52, -52, 70, 4, 290, 520, "bl"),
      ...corner(CARD_W - 52, CARD_H - 52, -128, 70, 4, 290, 526, "br"),
    ],
    [],
  );

  const date = SEC.tanggal;
  const cd = SEC.hitung;
  const ven = SEC.tempat;
  const cl = SEC.tutup;

  return (
    <>
      <Botanical frame={frame} specs={sprigs} width={CARD_W} height={CARD_H} id="kartu" />

      {/* 1. monogram + sapaan + nama */}
      <div style={{ position: "absolute", left: CARD_W / 2 - 140, top: 330 - 140 }}>
        <Monogram frame={frame} at={64} r={130} text={INV.monogram} glint={g(150)} id="mono1" />
      </div>
      <At y={600} w={760}>
        <Reveal frame={frame} at={118}>
          <Caps size={34}>Undangan Pernikahan</Caps>
        </Reveal>
        <Reveal frame={frame} at={126} style={{ marginTop: 30 }}>
          <Serif size={46} italic>
            {INV.greeting}
          </Serif>
        </Reveal>
      </At>
      <At y={980} w={900}>
        <WriteOn frame={frame} at={146} dur={26} size={190} glint={g(196)}>
          {INV.name1}
        </WriteOn>
        <Reveal frame={frame} at={168} dur={16} style={{ margin: "-30px 0 -40px" }}>
          <Serif size={90} italic color={undefined}>
            <GoldText glint={g(200)}>&amp;</GoldText>
          </Serif>
        </Reveal>
        <WriteOn frame={frame} at={172} dur={28} size={190} glint={g(204)}>
          {INV.name2}
        </WriteOn>
      </At>

      {/* 2. tanggal */}
      <At y={date - 500}>
        <Reveal frame={frame} at={236}>
          <Caps size={34}>{INV.dateEyebrow}</Caps>
        </Reveal>
        <Reveal frame={frame} at={242} style={{ marginTop: 50 }}>
          <Caps size={44} spacing={0.5} color={undefined}>
            <GoldText glint={g(262)}>{INV.month}</GoldText>
          </Caps>
        </Reveal>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 6 }}>
          <Reveal frame={frame} at={250} style={{ width: 190 }}>
            <Caps size={32} spacing={0.2}>
              {INV.dayName}
            </Caps>
          </Reveal>
          <div style={{ width: 2.5, height: 230, background: c.gold[1], opacity: prog(frame, 246, 266) }} />
          <Reveal frame={frame} at={246} dur={26}>
            <Serif size={270} style={{ lineHeight: 1, fontWeight: 500 }}>
              <GoldText glint={g(266)}>{INV.day}</GoldText>
            </Serif>
          </Reveal>
          <div style={{ width: 2.5, height: 230, background: c.gold[1], opacity: prog(frame, 246, 266) }} />
          <Reveal frame={frame} at={254} style={{ width: 190 }}>
            <Caps size={32} spacing={0.2}>
              {INV.year}
            </Caps>
          </Reveal>
        </div>
        <div style={{ marginTop: 50 }}>
          <FoilRule frame={frame} at={258} width={520} glint={g(270)} />
        </div>
        {INV.events.map(([name, time], i) => (
          <Reveal key={name} frame={frame} at={262 + i * 8} style={{ marginTop: i === 0 ? 46 : 34 }}>
            <Serif size={64} italic>
              {name}
            </Serif>
            <Caps size={34} spacing={0.14} style={{ marginTop: 6 }}>
              {time}
            </Caps>
          </Reveal>
        ))}
      </At>

      {/* 3. hitung mundur */}
      <At y={cd - 260} w={900}>
        <Reveal frame={frame} at={328}>
          <Caps size={34}>{INV.countdownEyebrow}</Caps>
        </Reveal>
        <Reveal frame={frame} at={332} style={{ marginTop: 18 }}>
          <WriteOn frame={frame} at={332} dur={24} size={110} glint={g(360)}>
            sebentar lagi
          </WriteOn>
        </Reveal>
        <div style={{ marginTop: 40 }}>
          <Countdown frame={frame} at={338} tickFrom={300} seconds={INV.countdownSeconds} glint={g(352)} />
        </div>
        <Reveal frame={frame} at={360} style={{ marginTop: 50 }}>
          <Serif size={44} italic>
            {INV.countdownNote}
          </Serif>
        </Reveal>
      </At>

      {/* 4. tempat + peta */}
      <At y={ven - 420} w={860}>
        <Reveal frame={frame} at={418}>
          <Caps size={34}>{INV.venueEyebrow}</Caps>
        </Reveal>
        <Reveal frame={frame} at={424} style={{ marginTop: 18 }}>
          <Serif size={66} style={{ fontWeight: 600 }}>
            {INV.venue}
          </Serif>
        </Reveal>
        <Reveal frame={frame} at={430} style={{ marginTop: 10 }}>
          <Serif size={40} italic color={undefined}>
            {INV.address}
          </Serif>
        </Reveal>
        <div style={{ marginTop: 40 }}>
          <MiniMap frame={frame} at={400} glint={g(470)} width={800} venueLabel="Gedung Serbaguna Melati" />
        </div>
      </At>

      {/* 5. penutup */}
      <div style={{ position: "absolute", left: CARD_W / 2 - 110, top: SEC.tutup - 420 - 110 }}>
        <Monogram frame={frame} at={494} r={100} text={INV.monogram} glint={g(536)} id="mono2" />
      </div>
      <At y={cl - 200} w={780}>
        <Reveal frame={frame} at={510} dur={26}>
          <Serif size={48} italic>
            {INV.closing}
          </Serif>
        </Reveal>
        <Reveal frame={frame} at={526} style={{ marginTop: 50 }}>
          <Caps size={34}>{INV.signoff}</Caps>
        </Reveal>
        <WriteOn frame={frame} at={530} dur={28} size={130} glint={g(546)} style={{ marginTop: 6 }}>
          {`${INV.name1} & ${INV.name2}`}
        </WriteOn>
      </At>
    </>
  );
};

/** Kartu panjang di posisi layar (x, y kiri-atas, skala). */
const PlacedCard: React.FC<{ frame: number; x: number; y: number; s: number }> = ({ frame, x, y, s }) => (
  <div style={{ position: "absolute", left: x, top: y, width: CARD_W, height: CARD_H, transform: `scale(${s})`, transformOrigin: "0 0" }}>
    <Card width={CARD_W} height={CARD_H} seed="rd">
      <CardContent frame={frame} />
    </Card>
  </div>
);

const ENV = { w: 960, h: 640, x: 60, y: 860 };

export const RaniDimas: React.FC<{ theme?: Theme; at?: number }> = ({ theme = DEFAULT_THEME, at }) => {
  const cur = useCurrentFrame();
  const frame = at ?? cur;
  const scroll = frame < 128 ? 0 : keyframes(frame, SCROLL_KEYS);

  // --- fase amplop -------------------------------------------------------------
  const slide = prog(frame, 0, 22, easeOut);
  const wobble = Math.sin(prog(frame, 16, 26) * Math.PI * 3) * 1.4 * (1 - prog(frame, 16, 26));
  const crack = prog(frame, 20, 34);
  const open = prog(frame, 32, 62);
  const drop = prog(frame, 98, 130, easeIn);
  const envY = ENV.y + (1 - slide) * 140 + drop * 1300;
  const envRot = -3 * (1 - slide) + wobble + drop * 4;
  // kartu: naik dari amplop, lalu membesar ke posisi akhir
  const rise = prog(frame, 56, 100);
  const grow = prog(frame, 100, 130);
  const s = lerp(0.8, 1, grow);
  const cardX = lerp(540 - (CARD_W * 0.8) / 2, CARD_X, grow);
  const cardY = frame < 130 ? lerp(lerp(ENV.y + (1 - slide) * 140 + 34, 330, rise), TOP, grow) : TOP - scroll;
  const hook = 1 - prog(frame, 46, 66);
  // blur gerak tipis saat kartu meluncur antar bagian
  const vel = frame < 130 ? 0 : Math.abs(keyframes(frame + 1, SCROLL_KEYS) - keyframes(frame - 1, SCROLL_KEYS)) / 2;
  const blurPx = Math.min(3, vel * 0.035);
  const camScale = 1 + prog(frame, 0, 130) * 0.02 + Math.sin(frame * 0.02) * 0.004;

  return (
    <ThemeProvider theme={theme}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Linen scroll={scroll} frame={frame} />
        <Petals frame={frame} scroll={scroll} layer="back" count={12} />
        <AbsoluteFill style={{ transform: `scale(${camScale})` }}>
          {frame < 130 ? (
            <>
              {/* hook di atas amplop */}
              <div style={{ position: "absolute", top: 250, width: 1080, textAlign: "center", opacity: hook, transform: `translateY(${(1 - hook) * -30}px)` }}>
                <Reveal frame={frame} at={-6} dur={14}>
                  <Caps size={34} color={theme.c.paper} spacing={0.36}>
                    {INV.hookTop}
                  </Caps>
                </Reveal>
                <WriteOn frame={frame} at={-10} dur={28} size={150} glint={glintPos(frame, 14, 200)}>
                  {INV.hookScript}
                </WriteOn>
              </div>
              <div style={{ position: "absolute", left: ENV.x, top: envY, transform: `rotate(${envRot}deg)`, transformOrigin: "50% 100%" }}>
                <Envelope width={ENV.w} height={ENV.h} open={open} crack={crack} shine={Math.sin(frame * 0.08)} monogram={INV.seal}>
                  {/* kartu di dalam amplop; dipotong di dasar amplop */}
                  <div style={{ position: "absolute", inset: 0, clipPath: "inset(-3000px -600px 0 -600px)" }}>
                    <div style={{ position: "absolute", left: -ENV.x, top: -envY, width: 1080, height: 1920, transform: `rotate(${-envRot}deg)`, transformOrigin: `${ENV.x + ENV.w / 2}px ${envY + ENV.h}px` }}>
                      <PlacedCard frame={frame} x={cardX} y={cardY} s={s} />
                    </div>
                  </div>
                </Envelope>
              </div>
            </>
          ) : (
            <div style={{ position: "absolute", inset: 0, filter: blurPx > 0.3 ? `blur(${blurPx}px)` : undefined }}>
              <PlacedCard frame={frame} x={cardX} y={cardY} s={s} />
            </div>
          )}
        </AbsoluteFill>
        <Petals frame={frame} scroll={scroll} layer="mid" count={7} opacity={prog(frame, 100, 130)} />
        <Petals frame={frame} scroll={scroll} layer="front" count={5} opacity={prog(frame, 60, 100)} />
      </AbsoluteFill>
    </ThemeProvider>
  );
};

/** Potongan atas kartu (monogram + nama) dalam keadaan selesai, untuk sampul dan pratinjau tema. */
export const CardPeek: React.FC<{ theme: Theme; frame?: number; height?: number }> = ({ theme, frame = 236, height = 1660 }) => (
  <ThemeProvider theme={theme}>
    <div style={{ position: "relative", width: CARD_W, height, overflow: "hidden", boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
      <Card width={CARD_W} height={height} seed={`peek${theme.c.name}`}>
        <CardContent frame={frame} />
      </Card>
    </div>
  </ThemeProvider>
);
