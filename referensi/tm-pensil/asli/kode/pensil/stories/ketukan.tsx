/**
 * Cerita contoh "Ketukan Jam Tiga" (19 detik, tanpa suara).
 * Gadis terbangun jam 3 pagi oleh ketukan di jendela kamar lantai dua. Ia membuka tirai: kosong.
 * Lega. Lalu ketukan terdengar lagi, kali ini dari dalam lemari di belakangnya, dan pintunya terbuka sendiri.
 *
 * Shot (frame global, 30 fps):
 *  S1   0-100  dekat: mata terbuka mendadak, TOK di jendela              (hook 0-2 dtk)
 *  S2  86-206  lebar: kamar, bayangan tangan di balik tirai, lantai dua  (rehook)
 *  S3 192-312  sedang dari belakang: tirai disibak, kosong               (rehook)
 *  S4 298-466  dekat dari luar kaca: lega, lalu ketukan dari lemari      (twist)
 *  S5 452-570  lemari: pintu terbuka sendiri, jari pucat                 (penutup)
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { ramp } from "../../../core/ease";
import { Arm, Girl, Hand, reachArm, SHOULDER_X } from "../kit/girl";
import { Erase, Ghost, Guide, Line, PaperFill, Smudge, Tone } from "../kit/marks";
import { PaperBase, PaperTooth } from "../kit/paper";
import { P, ellipse, rect } from "../kit/pencil";
import { Blanket, Clock, Curtain, NightFill, Pillow, Wardrobe, Window } from "../kit/room";
import { Shot } from "../kit/shot";
import { Caption, ShakeMarks, SoundWord } from "../kit/text";

export const KETUKAN_FRAMES = 570;

/** Tekanan ketukan 0..1 di sekitar tiap frame ketuk. */
const press = (f: number, hits: readonly number[], len = 6): number =>
  hits.reduce((m, h) => {
    const d = f - h;
    return d >= 0 && d < len ? Math.max(m, 1 - d / len) : m;
  }, 0);

const WINDOW_TAPS = [4, 15, 26, 62, 72, 118, 129, 140, 176, 186, 198, 208];
const WARDROBE_TAPS = [384, 395, 406, 462, 473, 484];

/** y tepi atas selimut S1 (sebelum ditarik) pada x layar */
const S1_EDGE: P[] = [[-40, 950], [260, 915], [540, 905], [800, 880], [1120, 900]];
const edgeY = (x: number): number => {
  for (let i = 1; i < S1_EDGE.length; i++) {
    if (x <= S1_EDGE[i][0]) {
      const [x0, y0] = S1_EDGE[i - 1];
      const [x1, y1] = S1_EDGE[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return S1_EDGE[S1_EDGE.length - 1][1];
};

/** Lengan yang tangannya mengait tepi benda di y lokal `edge`: buku jari tepat di tepi, jari jatuh ke `dir`. */
const hookArm = (sh: P, edgeX: number, edge: number, bend: number, dir: number, curl = 1): Arm => {
  const knU = 57;
  const wrist: P = [edgeX - Math.cos(dir) * knU, edge - Math.sin(dir) * knU];
  return reachArm(sh, wrist, bend, dir, { pose: "hook", curl });
};

/* ---------------------------------------------------------------- S1 */
const S1: React.FC<{ t: number }> = ({ t }) => {
  const awake = t >= 6;
  const look: P = t < 14 ? [0, 0] : [Math.min(1, (t - 14) / 6), -0.15];
  // tangan menarik selimut makin tinggi tiap ketukan
  const pull = ramp(t, 20, 40) * 14 + ramp(t, 62, 80) * 10;
  return (
    <g>
      <NightFill tone={0.86} seed="s1n" />
      <Pillow shape={[[20, 470], [520, 380], [1060, 430], [1100, 900], [700, 1010], [0, 960]]} seed="s1p" tone={0.16} />
      <Tone shape={[[0, 760], [1100, 700], [1100, 1010], [0, 1010]]} within={[[20, 470], [520, 380], [1060, 430], [1100, 900], [700, 1010], [0, 960]]} tone={0.4} seed="s1ps" angle={-20} curved={false} />
      <Smudge shape={[[200, 900], [880, 900], [900, 1000], [180, 1010]]} dark={0.45} blur="M" />
      <Girl
        x={530}
        y={720}
        s={2.35}
        tilt={-10}
        seed="s1g"
        body={false}
        eyes={awake ? "wide" : "closed"}
        look={look}
        brows={awake ? "fear" : "calm"}
        mouth="tight"
        shade={0.3}
        lightSide={1}
        guides={false}
      />
      {/* selimut ditarik sampai hidung */}
      <Blanket
        shape={[[-40, 950 - pull], [260, 915 - pull], [540, 905 - pull], [800, 880 - pull], [1120, 900 - pull], [1120, 1960], [-40, 1960]]}
        seed="s1b"
        tone={0.14}
        folds={[
          [[90, 1040], [300, 1110], [460, 1300]],
          [[700, 1000], [820, 1180], [1000, 1250]],
          [[150, 1600], [420, 1560], [640, 1700]],
        ]}
      />
      <Tone shape={[[-40, 900], [1120, 860], [1120, 1060], [-40, 1100]]} within={[[-40, 950 - pull], [1120, 900 - pull], [1120, 1960], [-40, 1960]]} tone={0.5} seed="s1bs" angle={-28} curved={false} />
      {/* dua tangan mencengkeram tepi selimut dari dalam: buku jari di tepi, jari jatuh di muka selimut, kuku terlihat.
          Punggung tangan dan lengan tertutup selimut. Cengkeraman mengerat tiap ketukan. */}
      {[
        { x: 300, d: Math.PI / 2 + 0.16, side: 1, sd: "s1hL" },
        { x: 770, d: Math.PI / 2 - 0.12, side: -1, sd: "s1hR" },
      ].map((h) => {
        const ey = edgeY(h.x) - pull;
        const sz = 2.0;
        const knU = 55 * sz;
        const at: P = [h.x - Math.cos(h.d) * knU, ey - Math.sin(h.d) * knU];
        return (
          <Hand key={h.sd} at={at} dir={h.d} pose="hook" palm={false} size={sz} curl={0.35 + (pull / 24) * 0.65} seed={h.sd} lw={3.0} shade={0.3} side={h.side} lightSide={1} guides={false} />
        );
      })}
      <Clock x={700} y={250} s={1.15} seed="s1c" blink={Math.floor(t / 15) % 2 === 0} />
      <Ghost pts={[[60, 520], [500, 430], [1000, 480]]} seed="s1gh" dy={-30} />
      <Guide a={[0, 1240]} b={[1080, 1180]} seed="s1gd" />
      {[4, 15, 26, 62, 72].map((h) => (
        <ShakeMarks key={h} x={990} y={640} at={h} side={1} seed={"sk" + h} s={1.4} />
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- S2 */
const S2: React.FC<{ f: number }> = ({ f }) => {
  const knock = press(f, WINDOW_TAPS);
  const beam: P[] = [[600, 1040], [960, 1040], [1120, 1500], [520, 1500]];
  const flinch = press(f, WINDOW_TAPS, 8) * 6;
  const gy = 1160 - flinch;
  const shrug = 18 + flinch * 2;
  // tepi selimut di y layar ~1540 -> lokal tokoh; tangan mengait tepi itu, siku keluar ke samping
  const edge = (1542 - gy) / 0.95;
  const grip = 0.6 + press(f, WINDOW_TAPS, 10) * 0.4;
  const girl = {
    x: 430,
    y: gy,
    s: 0.95,
    seed: "s2g",
    shade: 0.5,
    shrug,
    armL: hookArm([-SHOULDER_X, 212 - shrug], -62, edge, 1, Math.PI / 2 + 0.22, grip),
    armR: hookArm([SHOULDER_X, 212 - shrug], 66, edge, -1, Math.PI / 2 - 0.2, grip),
  };
  return (
    <g>
      <NightFill tone={0.88} seed="s2n" holes={[beam]} />
      <Tone shape={beam} tone={0.45} seed="s2beam" angle={34} curved={false} />
      {/* lantai + garis perspektif */}
      <Line pts={[[0, 1300], [1080, 1290]]} seed="s2floor" w={3} />
      {[-400, -100, 200, 500, 800, 1100, 1400].map((x0, i) => (
        <Guide key={i} a={[540, 900]} b={[x0, 1960]} seed={"s2p" + i} dark={0.12} />
      ))}
      <Wardrobe x={110} y={1262} s={330} yaw={-14} horizon={900} seed="s2w" tone={0.5} t={f} />
      <Window x={610} y={560} w={350} h={460} seed="s2win" sky={0.3} />
      <Curtain x={610} y={560} w={350} h={460} seed="s2c" open={0} backlight={0.75} knock={knock} knockOn />
      {/* ranjang: sandaran + bantal */}
      <PaperFill shape={rect(130, 1110, 660, 300)} curved={false} />
      <Tone shape={rect(130, 1110, 660, 300)} tone={0.42} seed="s2hb" angle={90} curved={false} />
      <Line pts={rect(130, 1110, 660, 300)} seed="s2hbl" w={3.4} closed />
      <Pillow shape={[[180, 1290], [460, 1240], [740, 1290], [720, 1400], [200, 1410]]} seed="s2pl" tone={0.12} />
      <Girl {...girl} turn={0.7} eyes="wide" look={[1, -0.2]} brows="fear" mouth="tight" guides />
      <Blanket
        shape={[[0, 1560], [250, 1535], [430, 1545], [600, 1525], [1080, 1580], [1080, 1960], [0, 1960]]}
        seed="s2b"
        tone={0.12}
        folds={[
          [[200, 1620], [380, 1720], [420, 1900]],
          [[700, 1620], [820, 1780], [980, 1840]],
        ]}
      />
      <Tone shape={[[0, 1700], [1080, 1700], [1080, 1960], [0, 1960]]} within={[[0, 1560], [1080, 1580], [1080, 1960], [0, 1960]]} tone={0.45} seed="s2bs" angle={-30} curved={false} />
      {/* tangan menggenggam selimut sampai dada */}
      <Girl {...girl} only="arms" />
      {WINDOW_TAPS.filter((h) => h > 100 && h < 200).map((h) => (
        <ShakeMarks key={h} x={960} y={760} at={h} side={1} seed={"s2sk" + h} />
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- S3 */
const S3: React.FC<{ f: number }> = ({ f }) => {
  const pullT = ramp(f, 222, 258);
  const open = pullT * 0.58;
  const W = { x: 80, y: 470, w: 760, h: 860 };
  // tirai berkumpul ke kiri; tangan kiri layar menggenggam gumpalan kain di dekat tepi kanannya lalu menariknya.
  // Gadis ikut melangkah ke kiri supaya tangan tetap dalam jangkauan lengan.
  const edge = W.x + W.w - W.w * 0.8 * open;
  const gx = 880 - 90 * pullT;
  const gy = 1420;
  const s = 1.4;
  const reach = ramp(f, 204, 222);
  const shrug = 10;
  const shL: P = [-SHOULDER_X, 212 - shrug];
  // titik genggam di layar (tengah kepalan) -> lokal; pergelangan sedikit di bawahnya
  const fist: P = [edge - 110, 1240];
  const grabW: P = [(fist[0] - gx) / s + 70, (fist[1] - gy) / s + 20];
  const rest: P = [-212, 470];
  const wrist: P = [rest[0] + (grabW[0] - rest[0]) * reach, rest[1] + (grabW[1] - rest[1]) * reach];
  // jari menunjuk ke kiri (melintang gumpalan kain yang tegak), bukan ke atas
  const armL = reachArm(shL, wrist, -1, Math.PI / 2 + (Math.PI / 2 + 0.3) * reach, {
    pose: reach > 0.7 ? "wrap" : "relax",
    curl: reach > 0.7 ? 0.6 + pullT * 0.4 : 0.5,
  });
  // arah tangan sebenarnya (sesudah tekuk pergelangan) -> titik ujung jari di layar, tempat gumpalan kain lewat
  const dirH = Math.atan2(armL.hand[1] - armL.elbow[1], armL.hand[0] - armL.elbow[0]) + (armL.wristBend ?? 0);
  const fistS: P = [gx + (armL.hand[0] + Math.cos(dirH) * 106) * s, gy + (armL.hand[1] + Math.sin(dirH) * 106) * s];
  const bunch: P[] = [
    [fistS[0] - 16, fistS[1] - 170],
    [fistS[0] + 10, fistS[1] - 168],
    [fistS[0] + 16, fistS[1] - 40],
    [fistS[0] + 12, fistS[1] + 40],
    [fistS[0] + 22, fistS[1] + 150],
    [fistS[0] - 18, fistS[1] + 156],
    [fistS[0] - 12, fistS[1] + 40],
    [fistS[0] - 20, fistS[1] - 40],
  ];
  const knock = press(f, WINDOW_TAPS);
  const lit = ramp(f, 236, 262);
  const beam: P[] = [[W.x + W.w, W.y + W.h], [edge, W.y + W.h], [edge - 260, 1960], [W.x + W.w + 300, 1960]];
  return (
    <g>
      <NightFill tone={0.88} seed="s3n" holes={open > 0.02 ? [beam] : undefined} />
      {open > 0.02 && <Tone shape={beam} tone={0.5 - lit * 0.18} seed="s3beam" angle={34} curved={false} />}
      <Window x={W.x} y={W.y} w={W.w} h={W.h} seed="s3win" sky={0.26} bar={[0.62, 0.42]} />
      <Curtain x={W.x} y={W.y} w={W.w} h={W.h} seed="s3c" open={open} backlight={0.7} knock={knock} knockOn={f < 220} dir="left" />
      {/* lipatan tarikan memancar dari kepalan di muka tirai */}
      {reach > 0.7 && (
        <g opacity={Math.min(1, (reach - 0.7) / 0.3)}>
          {[-1, 1].flatMap((vy) =>
            [-0.5, 0, 0.6].map((k, i) => (
              <Line
                key={`${vy}${i}`}
                pts={[[fistS[0] + 10 * k, fistS[1] + vy * 50], [fistS[0] + 40 * k + 30 * pullT, fistS[1] + vy * (150 + i * 60)], [fistS[0] + 70 * k + 60 * pullT, fistS[1] + vy * (240 + i * 90)]]}
                seed={`s3pf${vy}${i}`}
                w={2.2}
                dark={0.55}
              />
            )),
          )}
        </g>
      )}
      <Girl
        x={gx}
        y={gy}
        s={s}
        seed="s3g"
        view="back"
        shade={0.75 - lit * 0.45}
        lightSide={-1}
        tilt={-3 + reach * 3}
        armL={armL}
        armR={reachArm([SHOULDER_X, 212 - shrug], [200, 500], -1, Math.PI / 2 + 0.1, { pose: "relax" })}
        shrug={shrug}
      />
      {/* gumpalan kain di DEPAN ujung jari: jari melingkar ke balik kain, buku jari tetap terlihat */}
      {reach > 0.7 && (
        <g opacity={Math.min(1, (reach - 0.7) / 0.3)}>
          <PaperFill shape={bunch} />
          <Tone shape={bunch} tone={0.42} seed="s3bunch" angle={88} spacing={7} len={90} />
          <Smudge shape={bunch.map(([a, b]) => [a + 8, b] as P)} dark={0.15} blur="S" />
          <Line pts={[bunch[0], bunch[7], bunch[6], bunch[5]]} seed="s3b1" w={2.6} />
          <Line pts={[bunch[1], bunch[2], bunch[3], bunch[4]]} seed="s3b2" w={2.6} />
          <Line pts={[[fistS[0] - 4, fistS[1] - 160], [fistS[0] - 1, fistS[1] - 30], [fistS[0] + 4, fistS[1] + 146]]} seed="s3b3" w={1.6} dark={0.5} />
        </g>
      )}
      {/* cahaya bulan menyentuh tepi rambut dan bahu: dihapus penghapus */}
      {lit > 0 && (
        <g opacity={lit}>
          <Erase pts={[[gx - 150, gy - 60], [gx - 130, gy - 140], [gx - 60, gy - 178], [gx + 30, gy - 178]]} seed="s3rim" w={12} strength={0.85} />
          <Erase pts={[[gx - 330, gy + 330], [gx - 260, gy + 260]]} seed="s3rim2" w={10} strength={0.7} />
        </g>
      )}
    </g>
  );
};

/* ---------------------------------------------------------------- S4 */
const SILL = 1660;
const S4: React.FC<{ f: number }> = ({ f }) => {
  const relief = f < 382;
  const startle = ramp(f, 384, 392);
  const turnL = ramp(f, 392, 412);
  const exhale = ramp(f, 326, 340) * (1 - ramp(f, 362, 380));
  const rattle = Math.sin(f * 2.2) * 5 * press(f, WARDROBE_TAPS, 8);
  const eyes = relief ? (f < 318 ? "open" : "relief") : "wide";
  const mouth = relief ? (f >= 326 && f < 362 ? "exhale" : "smile") : "open";
  const sink = relief ? ramp(f, 318, 350) * 16 : 16 - startle * 22; // bahu turun lega, lalu naik kaget
  const gy = 930 + sink * 0.5;
  const shrug = -sink + startle * 30;
  // tangan mengait ambang jendela (y layar SILL): saat lega jari mengendur, saat kaget mencengkeram
  const edge = (SILL - gy) / 1.45;
  const grip = relief ? 0.7 - ramp(f, 318, 350) * 0.45 : 0.25 + startle * 0.75;
  const girl = {
    x: 600,
    y: gy,
    s: 1.45,
    seed: "s4g",
    shade: 0.12,
    lightSide: 1,
    shrug,
    armL: hookArm([-SHOULDER_X, 212 - shrug], -112, edge, 1, Math.PI / 2 + 0.12, grip),
    armR: hookArm([SHOULDER_X, 212 - shrug], 116, edge, -1, Math.PI / 2 - 0.1, grip),
  };
  return (
    <g>
      <NightFill tone={0.9} seed="s4n" />
      {/* lemari di kamar belakang: hanya siluet samar */}
      <Wardrobe x={80} y={1240} s={300} yaw={-16} horizon={760} seed="s4w" tone={0.62} rattle={rattle} t={f} />
      {WARDROBE_TAPS.filter((h) => h < 452).map((h) => (
        <ShakeMarks key={h} x={300} y={900} at={h} side={1} seed={"s4sk" + h} />
      ))}
      {/* cahaya bulan di wajah: arsiran di sekitar kepala dikurangi lewat hapusan lebar */}
      <Erase pts={ellipse(girl.x, girl.y + 60, 230, 330, 18)} seed="s4moon" w={260} strength={0.22} />
      <Girl
        {...girl}
        eyes={eyes}
        look={relief ? [0, 0.3] : [-1 * startle, 0]}
        mouth={mouth}
        brows={relief ? "calm" : "fear"}
        turn={-0.85 * turnL}
        tilt={relief ? 5 - ramp(f, 300, 330) * 3 : 2 - turnL * 4}
        guides
      />
      {/* napas berembun di kaca: hapusan lembut */}
      {exhale > 0 && <Erase pts={ellipse(girl.x + 4, girl.y + 140, 70, 40, 14)} seed="s4fog" w={50} strength={0.6 * exhale} />}
      {/* ambang jendela (kita di luar kaca), tangan bertumpu di atasnya */}
      <PaperFill shape={rect(-60, SILL, 1200, 400)} curved={false} />
      <Tone shape={rect(-60, SILL, 1200, 400)} tone={0.55} seed="s4sill" angle={0} curved={false} />
      <Line pts={[[-60, SILL], [1140, SILL]]} seed="s4silll" w={3.4} />
      <Line pts={[[-60, SILL + 32], [1140, SILL + 32]]} seed="s4sill2" w={2} dark={0.5} />
      <Girl {...girl} only="arms" />
      <PaperFill shape={rect(940, -60, 40, 1800)} curved={false} />
      <Tone shape={rect(940, -60, 40, 1800)} tone={0.5} seed="s4bar" angle={90} curved={false} />
      <Line pts={rect(940, -60, 40, 1800)} seed="s4barl" w={3} closed />
      <Erase pts={[[700, 420], [900, 180]]} seed="s4gl1" w={14} strength={0.35} />
      <Erase pts={[[760, 440], [920, 250]]} seed="s4gl2" w={6} strength={0.3} />
    </g>
  );
};

/* ---------------------------------------------------------------- S5 */
const S5: React.FC<{ f: number }> = ({ f }) => {
  const open = ramp(f, 486, 560);
  const rattle = Math.sin(f * 2.4) * 7 * press(f, WARDROBE_TAPS, 8);
  const fingers = ramp(f, 512, 556);
  const lean = ramp(f, 470, 560) * 8; // gadis mundur pelan
  return (
    <g>
      <NightFill tone={0.9} seed="s5n" />
      <Wardrobe x={290} y={1650} s={565} yaw={24} horizon={760} seed="s5w" tone={0.42} open={open} rattle={rattle} fingers={fingers} t={f} />
      {/* siluet gadis di depan, kanan bawah: grafit pekat dengan tepi cahaya dihapus */}
      <Girl x={830 + lean} y={1640 + lean} s={1.3} seed="s5g" view="back" shade={1} body tilt={-4} />
      <Erase pts={[[830 + lean - 150, 1640 + lean - 60], [830 + lean - 120, 1640 + lean - 150], [830 + lean - 40, 1640 + lean - 190]]} seed="s5rim" w={8} strength={0.7} />
    </g>
  );
};

/* ---------------------------------------------------------------- film */
export const Ketukan: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <PaperBase />
    <Shot from={0} to={100} first cam={[[1.04, 0, 20], [1.0, 0, 0]]}>
      {(t) => <S1 t={t} />}
    </Shot>
    <Shot from={86} to={206} cam={[[1, 0, 0], [1.08, -70, 30]]}>
      {(t) => <S2 f={86 + t} />}
    </Shot>
    <Shot from={192} to={312} cam={[[1.05, 20, 0], [1.0, 0, 0]]}>
      {(t) => <S3 f={192 + t} />}
    </Shot>
    <Shot from={298} to={466} cam={[[1, 0, 0], [1.14, 150, 40]]} camSpan={[84, 160]}>
      {(t) => <S4 f={298 + t} />}
    </Shot>
    <Shot from={452} to={570} last cam={[[1, 0, 0], [1.12, 0, -50]]}>
      {(t) => <S5 f={452 + t} />}
    </Shot>

    {/* kata bunyi */}
    {WINDOW_TAPS.filter((h) => h < 90).map((h, i) => (
      <SoundWord key={"a" + h} text="TOK" at={h} x={[230, 420, 300, 250, 400][i]} y={[150, 260, 360, 170, 300][i]} size={130} rot={-10 + (i % 3) * 8} seed={"w" + h} />
    ))}
    {WINDOW_TAPS.filter((h) => h > 100 && h < 200).map((h, i) => (
      <SoundWord key={"b" + h} text="tok" at={h} x={800 + (i % 3) * 40} y={1100 + (i % 3) * 10} size={110} rot={-6 + (i % 3) * 6} seed={"w" + h} />
    ))}
    {WINDOW_TAPS.filter((h) => h > 190).map((h, i) => (
      <SoundWord key={"c" + h} text="tok" at={h} x={[380, 640][i] ?? 500} y={[700, 900][i] ?? 800} size={120} rot={[-8, 6][i] ?? 0} seed={"w" + h} />
    ))}
    {WARDROBE_TAPS.filter((h) => h < 452).map((h, i) => (
      <SoundWord key={"d" + h} text="tok" at={h} x={190 + i * 10} y={700 + i * 70} size={90 + i * 15} rot={8} seed={"d" + h} dark={0.85} />
    ))}
    {WARDROBE_TAPS.filter((h) => h > 452).map((h, i) => (
      <SoundWord key={"e" + h} text="TOK" at={h} x={560 + (i % 2) * 60} y={820 + i * 130} size={150} rot={-4 + i * 5} seed={"e" + h} />
    ))}

    <Caption text={"Jam 3 pagi.\nAda yang mengetuk jendela."} from={8} to={94} y={1390} size={92} seed="c1" />
    <Caption text={"Padahal kamarku\ndi lantai dua."} from={104} to={200} y={380} seed="c2" />
    <Caption text={"Kubuka tirainya..."} from={214} to={262} y={330} seed="c3" />
    <Caption text={"Kosong."} from={266} to={306} y={330} size={130} seed="c4" />
    <Caption text={"Cuma mimpi buruk..."} from={318} to={384} y={380} seed="c5" />
    <Caption text={"Lalu ketukan itu\nterdengar lagi."} from={392} to={444} y={400} seed="c6" />
    <Caption text={"Dari dalam lemari."} from={448} to={500} y={300} seed="c7" />
    <Caption text={"...dan pintunya\nterbuka sendiri."} from={508} to={572} y={290} seed="c8" />

    <PaperTooth width={1080} height={1920} />
  </AbsoluteFill>
);
