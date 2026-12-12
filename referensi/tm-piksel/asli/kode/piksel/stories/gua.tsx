/**
 * Cerita contoh "Dua Jalan di Gua" (Pilih Mana, 18 detik, tanpa suara).
 * Tari, penjelajah kecil berobor, masuk gua yang berguncang, mengikuti kilau, sampai di cabang:
 * kiri pintu batu bersimbol yang menyala, kanan lorong sempit yang memanggil namanya.
 * Dia ragu, lalu kartu vote "Pilih mana?" A/B.
 *
 * Shot (frame):  guncang 0-108 | iris | telusur 90-214 | wipe | cabang 200-318 | fade | ragu 306-540 (+ kartu vote 404)
 * Tidak ada larut (dissolve) antar-shot bertokoh: tokoh ada di kedua shot, jadi larut = tokoh dobel.
 * Iris menutup ke tokoh; saat wipe kanan->kiri, Tari di shot lama sudah berjalan keluar ke kanan
 * (tertelan sapuan) sebelum Tari di shot baru terbuka. Kartu vote muncul di atas shot terakhir.
 *
 * Urutan gambar tiap shot: latar -> tokoh ke lapisan sprite -> cahaya obor (latar saja) ->
 * tempel tokoh -> efek -> latar depan (20% bawah) -> genangan -> teks bunyi. Hanya memakai kit/.
 */
import { useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { PixelFrame, type FrameOut } from "../kit/canvas";
import { dialogBox, ICON_TORCH, type Caption } from "../kit/dialog";
import { ask, bang, ghostVoice, puddle, rimLight, rubble, shake, sparkle, sweat, torchLight } from "../kit/fx";
import { textOutlined, measure } from "../kit/font";
import { boulder, caveArt, crystals, entrance, floor, ledge, rock, rune, runeDoor, runeGlow, stalactite, stalagmite, tunnel } from "../kit/gua";
import { frontShoulders, penjelajahBelakang, penjelajahDepan, penjelajahSamping } from "../kit/penjelajah";
import { Pix, type Pt } from "../kit/pix";
import { anim } from "../kit/sprite";
import { composeShots, type Shot } from "../kit/transitions";
import { dimBehind, voteCard } from "../kit/votecard";
import { C, KIT, KIT_UI } from "../kit/warna";

export const FPS = 30;
export const DURATION = 540;
const R = Math.round;
const flick = (f: number) => (Math.sin(anim(f, 3) * 1.3) + 1) / 2;

/** Lapisan sprite (0 = tembus). */
const L = new Pix(undefined, undefined, KIT);
const actor = <T,>(draw: (l: Pix) => T): T => {
  L.clear();
  return draw(L);
};
const CLOTH = new Set([C.SK1, C.SK0, C.JK1, C.JK0, C.HT1, C.HT0, C.HR1, C.PN1, C.BP1, C.SC1]);

/** Teks bunyi ala game (tanpa suara, jadi bunyi ditulis). */
const sfx = (d: Pix, s: string, x: number, y: number, f: number, from: number, to: number, col = C.UIB): void => {
  if (f < from || f >= to) return;
  const t = f - from;
  const j = t < 12 ? R(Math.sin(t * 2.1) * 2) : 0;
  textOutlined(d, s, R(x - measure(s, 2) / 2) + j, y - (t < 4 ? 4 - t : 0), col, C.OUT, 2);
};

const ceiling = (d: Pix, ox: number, f: number, xs: readonly (readonly [number, number, number])[]) => {
  for (const [x, len, w] of xs) stalactite(d, x - ox, 0, len, w, f, x % 7);
};

// =============================================================================================
// 1. GUNCANG: Tari di mulut gua, gua berguncang, kilau di kedalaman.

const B1_FLOOR = 204;

const drawGuncang = (d: Pix, f: number): void => {
  const [sx, sy] = shake(f, 6, 40, 3);
  const [sx2, sy2] = shake(f, 74, 84, 1);
  const ox = R(lerp(0, 8, ramp(f, 0, 104))) - sx - sx2;
  const oy = -sy - sy2;
  rock(d, 0, 0, d.w, 192, ox, oy);
  entrance(d, 24 - ox, 140 + oy, 30, 54, f);
  ceiling(d, ox, f, [[60, 22, 5], [84, 34, 6], [112, 18, 4], [138, 30, 6], [166, 24, 5], [190, 20, 4]]);
  floor(d, 188 + oy, ox);
  d.light((xx, yy) => 1 - Math.hypot(xx - (24 - ox), (yy - 150 - oy) * 0.7) / 64);

  const gl: Pt = [150 - R(ox * 0.6), 112 + oy];
  const walk = f < 10 || (f >= 74 && f < 100);
  const ph = Math.floor(anim(f, 5) / 5) % 2;
  const x = R(f < 74 ? 66 : lerp(66, 86, ramp(f, 74, 100))) - ox;
  const flinch = f >= 8 && f < 34;
  const sees = f >= 50 && f < 76;
  const y = B1_FLOOR + oy;
  const base = { x, y, s: 2.3 };
  const [, shR] = frontShoulders({ ...base, eyes: "open", mouth: "line", handL: [0, 0], handR: [0, 0], shrug: flinch ? 1 : 0 });
  const torchHand: Pt = flinch ? [x - 13, y - 66] : [x - 14, y - 52];
  const point: Pt = sees ? [shR[0] + 13, shR[1] - 8] : flinch ? [x + 9, y - 74] : [x + 10, y - 30];
  const look = flinch ? (Math.floor(f / 6) % 2 ? -2 : 2) : sees || f >= 76 ? 2 : f >= 34 ? (Math.floor(f / 8) % 2 ? -1 : 1) : 0;
  const flame = actor((l) =>
    penjelajahDepan(
      l,
      {
        ...base,
        dy: walk ? -ph * 0.4 : 0,
        shrug: flinch ? 1 : 0,
        eyes: flinch || sees ? "wide" : f >= 76 ? "squint" : "open",
        mouth: flinch || sees ? "o" : f >= 76 ? "smile" : "line",
        brows: flinch || sees ? 1 : f >= 76 ? -1 : 0,
        look,
        handL: torchHand,
        handR: point,
        kindR: flinch ? "open" : sees ? "point" : "rest",
        torchSide: -1,
        feet: walk ? (ph ? [0.6, -0.6] : [-0.6, 0.6]) : [0, 0],
        lift: walk ? (ph ? [1.2, 0] : [0, 1.2]) : [0, 0],
      },
      f,
    ),
  );
  torchLight(d, [flame ?? [x, y - 80]], 58, flick(f));
  rimLight(L, -1, C.DAY, CLOTH, 1);
  d.stamp(L);
  rubble(d, f, 6, 40, 176, 4, 198 + oy, "b1", 16);
  // latar depan (20% bawah): siluet batu, kristal, genangan memantulkan obor
  boulder(d, 6 - R(ox * 1.4), 302, 44, 34, "bd1", true);
  boulder(d, 178 - R(ox * 1.4), 292, 32, 42, "bd2", true);
  crystals(d, 150 - R(ox * 1.3), 300, 30, "ungu", f, 1);
  crystals(d, 30 - R(ox * 1.3), 276, 18, "biru", f, 2);
  puddle(d, 92 - R(ox * 1.3), 284, 48, 9, f, [
    [R(flame?.[0] ?? x), C.FR2, C.FR0],
    [24 - ox, C.SKY1, C.SKY0],
    [150 - R(ox * 1.3), C.GH1, C.GH0],
  ]);
  if (f >= 44) {
    const k = Math.min(1, (f - 44) / 6);
    sparkle(d, gl[0], gl[1], k * (0.6 + 0.4 * (Math.floor(f / 5) % 2)));
    sfx(d, "ting!", gl[0], gl[1] - 26, f, 46, 74, C.GEM);
  }
  sfx(d, "GRUDUG!", 104, 34, f, 6, 42);
  if (flinch && f < 30) bang(d, x + 2, y - 108, f % 8 < 4 ? 1 : 0);
};

// =============================================================================================
// 2. TELUSUR: tampak samping, Tari berjalan ke kanan mengikuti kilau. Kamera ikut.

const B2_FLOOR = 204;

const drawTelusur = (d: Pix, f: number): void => {
  const t = f - 90;
  // berjalan (kamera ikut) -> berhenti melihat cabang -> bergegas keluar bingkai ke kanan
  const stop = f >= 166 && f < 182;
  const ox = R(lerp(0, 110, ramp(f, 90, 168, (k) => k)));
  rock(d, 0, 0, d.w, 192, ox, 0);
  caveArt(d, 150 - R(ox * 0.9), 62);
  ceiling(d, ox, f, [[20, 26, 5], [52, 16, 4], [90, 36, 7], [130, 22, 5], [170, 30, 6], [205, 18, 4], [240, 34, 6], [280, 24, 5]]);
  floor(d, 188, ox);
  const ahead = ramp(f, 130, 180);
  const step = Math.floor(anim(t, f >= 182 ? 3 : 5) / (f >= 182 ? 3 : 5)) % 4;
  const x = f < 182 ? R(lerp(64, 80, ramp(f, 90, 166))) : R(80 + (f - 182) * 2.6);
  const handF: Pt = stop ? [x + 14, B2_FLOOR - 64] : [x + 13, B2_FLOOR - 50 + (step % 2)];
  const flame = actor((l) =>
    penjelajahSamping(
      l,
      { x, y: B2_FLOOR, s: 2.4, face: 1, step, walking: !stop, eyes: stop ? "wide" : "open", mouth: stop ? "o" : "line", handF, torchAng: stop ? 0.1 : 0.3 },
      f,
    ),
  );
  torchLight(d, [flame], 62, flick(f));
  runeGlow(d, 200, 120, 110, ahead);
  rimLight(L, 1, C.RN1, CLOTH, ahead > 0.5 ? 2 : ahead > 0.2 ? 1 : 0);
  d.stamp(L);
  // kilau di depan menarik Tari
  const gx = 170 - R(ox * 0.25);
  sparkle(d, gx, 108, stop ? 1 : 0.4 + 0.3 * (Math.floor(f / 5) % 2));
  // latar depan melintas lebih cepat (parallax 1.5)
  stalagmite(d, 210 - R(ox * 1.5), 306, 50, 13, true);
  boulder(d, 300 - R(ox * 1.5), 300, 44, 30, "bd3", true);
  boulder(d, 40 - R(ox * 1.5), 310, 50, 28, "bd6", true);
  crystals(d, 120 - R(ox * 1.5), 296, 26, "biru", f, 3);
  crystals(d, 250 - R(ox * 1.5), 284, 20, "ungu", f, 4);
  puddle(d, 96 - R(ox * 0.4), 276, 46, 8, f, [
    [R(flame[0]), C.FR2, C.FR0],
    [120 - R(ox * 1.5), C.RN2, C.RN0],
  ]);
  if (stop) sfx(d, "?!", x + 2, B2_FLOOR - 128, f, 168, 182, C.UIA);
};

// =============================================================================================
// 3. CABANG: tampak belakang. Kiri pintu bersimbol menyala, kanan lorong memanggil "Tari...".

const B3_FLOOR = 206;

const forkScene = (d: Pix, f: number, glow: number, ox: number): { door: Pt; deep: Pt } => {
  rock(d, 0, 0, d.w, 192, ox, 40);
  ceiling(d, ox, f, [[14, 20, 4], [70, 30, 6], [92, 40, 7], [112, 26, 5], [176, 22, 5]]);
  floor(d, 178, ox);
  const door = runeDoor(d, 44 - ox, 182, 46, 96, glow, f);
  const deep = tunnel(d, 140 - ox, 184, 30, 90, f);
  return { door, deep };
};

const forkFront = (d: Pix, f: number, ox: number, flameX: number): void => {
  stalagmite(d, 6 - R(ox * 1.4), 306, 64, 16, true);
  boulder(d, 178 - R(ox * 1.4), 300, 38, 36, "bd4", true);
  crystals(d, 34 - R(ox * 1.3), 300, 30, "biru", f, 5);
  crystals(d, 150 - R(ox * 1.3), 262, 18, "ungu", f, 6);
  puddle(d, 90 - R(ox * 1.2), 280, 56, 10, f, [
    [R(flameX), C.FR2, C.FR0],
    [44 - ox, C.RN2, C.RN1],
    [140 - ox, C.GH0, C.RK0],
  ]);
};

const drawCabang = (d: Pix, f: number): void => {
  const ox = R(lerp(-3, 3, ramp(f, 200, 318)));
  const glow = ramp(f, 212, 240);
  const { door, deep } = forkScene(d, f, glow, ox);
  const look = f < 256 ? lerp(0, -1, ramp(f, 206, 220)) : f < 290 ? 1 : Math.floor((f - 290) / 9) % 2 ? 1 : -1;
  const startle = f >= 258 && f < 276 ? 1 : 0;
  const x = 92 - ox;
  const flame = actor((l) =>
    penjelajahBelakang(
      l,
      {
        x,
        y: B3_FLOOR,
        s: 2.2,
        shrug: startle * 0.8,
        look,
        handL: [x - 12, B3_FLOOR - 33],
        handR: [x + 13, B3_FLOOR - 58 + startle * 6],
        torchSide: 1,
        sway: look * -0.6,
      },
      f,
    ),
  );
  torchLight(d, [flame ?? [x, 130]], 54, flick(f), 0.8);
  runeGlow(d, door[0], door[1] + 20, 92, 0.3 + glow * 0.7);
  // pintu bercahaya sendiri: digambar ulang sesudah cahaya supaya simbolnya tajam
  runeDoor(d, 44 - ox, 182, 46, 96, glow, f);
  rimLight(L, -1, C.RN1, CLOTH, glow > 0.4 ? 1 : 0);
  d.stamp(L);
  forkFront(d, f, ox, flame?.[0] ?? x);
  if (f >= 256) ghostVoice(d, "Tari...", deep[0] - 4, deep[1] - 40, f, 258, 2);
  if (startle) bang(d, x + 18, B3_FLOOR - 104, f % 8 < 4 ? 1 : 0);
};

// =============================================================================================
// Ikon kartu vote (44x40)

const doorIcon = (d: Pix, x: number, y: number, f: number) => {
  d.rect(x, y, 44, 40, C.UISH);
  d.rect(x + 1, y + 1, 42, 38, C.RK1);
  d.ell(x + 22, y + 18, 13, 13, C.DR1);
  d.rect(x + 9, y + 18, 26, 21, C.DR1);
  d.ell(x + 22, y + 18, 10, 10, C.DR0);
  d.rect(x + 12, y + 18, 20, 21, C.DR0);
  d.rect(x + 22, y + 9, 1, 30, C.OUT);
  rune(d, 0, x + 13, y + 19, Math.floor(f / 6) % 2 ? C.RN2 : C.RN1, 1);
  rune(d, 1, x + 25, y + 26, Math.floor(f / 6) % 2 ? C.RN1 : C.RN2, 1);
  d.ell(x + 22, y + 11, 2.5, 2.5, C.RN2);
  d.rect(x + 12, y + 37, 20, 2, C.RN2);
};

const tunnelIcon = (d: Pix, x: number, y: number, f: number) => {
  d.rect(x, y, 44, 40, C.UISH);
  d.rect(x + 1, y + 1, 42, 38, C.RK2);
  d.poly([[x + 10, y + 39], [x + 12, y + 16], [x + 16, y + 8], [x + 22, y + 10], [x + 25, y + 22], [x + 26, y + 39]], C.OUT);
  const wob = Math.floor(f / 5) % 2;
  d.rect(x + 16, y + 20 + wob, 2, 2, C.GH1);
  d.rect(x + 20, y + 26 - wob, 2, 2, C.GH1);
  d.rect(x + 17, y + 32 + wob, 2, 2, C.GH0);
  textOutlined(d, "Tari", x + 23, y + 3 + wob, C.GH1, C.OUT);
};

// =============================================================================================
// 4. RAGU: dekat, wajah. Cahaya biru dari kiri, lorong gelap di kanan. Menoleh bolak-balik.

const drawRagu = (d: Pix, f: number): void => {
  rock(d, 0, 0, d.w, d.h, 30, 90, -0.3);
  ceiling(d, 0, f, [[20, 22, 5], [150, 30, 6], [176, 16, 4]]);
  // kiri: pinggir pintu menyala; kanan: mulut lorong hitam
  d.rect(0, 50, 8, 160, C.DR1);
  rune(d, 1, -4, 74, C.RN1, 2);
  rune(d, 4, -4, 110, Math.floor(f / 6) % 2 ? C.RN2 : C.RN1, 2);
  d.poly([[162, 36], [180, 26], [180, 210], [156, 210], [150, 120]], C.OUT);
  const t = f - 306;
  const s = 5.2;
  const x = 92;
  const y = 270;
  const phase = f < 342 ? "kiri" : f < 374 ? "kanan" : f < 398 ? "bolak" : "kamu";
  const flip = Math.floor(f / 8) % 2 ? 1 : -1;
  const look = phase === "kiri" ? -3 : phase === "kanan" ? 3 : phase === "bolak" ? flip * 3 : 0;
  const tilt = phase === "kiri" ? -0.6 : phase === "kanan" ? 0.6 : phase === "bolak" ? flip * 0.5 : 0;
  const breathe = Math.floor(anim(t, 10) / 10) % 2 ? -0.25 : 0;
  const flame = actor((l) =>
    penjelajahDepan(
      l,
      {
        x,
        y,
        s,
        dy: breathe,
        tilt,
        shrug: phase === "kanan" ? 0.5 : phase === "kamu" ? 0.3 : 0,
        eyes: phase === "kanan" ? "wide" : "worried",
        mouth: phase === "kiri" ? "wobble" : phase === "kanan" ? "o" : "bite",
        brows: phase === "kanan" ? 1 : "worry",
        look,
        handL: [x - 2, y - 23.6 * s],
        handR: [x + 7.6 * s, y - 22.4 * s],
        kindL: "grip",
        torchSide: 1,
        torchAng: 0.08,
        noLegs: true,
      },
      f,
    ),
  );
  torchLight(d, [flame ?? [140, 80]], 74, flick(f), 0.8);
  runeGlow(d, -24, 120, 120, 0.9);
  rimLight(L, -1, C.RN1, CLOTH, 2);
  d.stamp(L);
  // langkan batu latar depan menutup badan bawah, kristal mengisi bawah layar
  ledge(d, 198, 0);
  crystals(d, 22, 292, 34, "biru", f, 7);
  crystals(d, 162, 300, 26, "ungu", f, 8);
  if (phase === "kanan") ghostVoice(d, "Tari...", 150, 50, f, 346, 1);
  if (phase !== "kiri") sweat(d, x - 7.4 * s, y - 39.5 * s + (phase === "kanan" ? Math.min(8, (f - 342) / 3) : 4));
  if (phase === "kamu") ask(d, x + 44, y - 41 * s);
  // kartu vote muncul DI ATAS shot ini (tanpa transisi): tidak ada tokoh dobel
  if (f >= 400) {
    dimBehind(d, ramp(f, 400, 410));
    voteCard(d, f, {
      from: 404,
      ui: KIT_UI,
      a: { label: "Pintu bercahaya", icon: doorIcon, col: [C.UIA, C.UIA0] },
      b: { label: "Lorong bersuara", icon: tunnelIcon, col: [C.UIB, C.UIB0] },
    });
  }
};

// =============================================================================================

const SHOTS: Shot[] = [
  { from: 0, to: 108, draw: drawGuncang },
  { from: 90, to: 214, draw: drawTelusur, enter: { kind: "iris", close: [78, 122], open: [66, 122] } },
  { from: 200, to: 318, draw: drawCabang, enter: { kind: "wipe", dir: -1 } },
  { from: 306, to: DURATION, draw: drawRagu, enter: { kind: "fade" } },
];

export const CAPTIONS: readonly Caption[] = [
  { from: 6, text: "Gua tua itu tiba-tiba berguncang!" },
  { from: 50, text: "Lalu... ada yang berkilau di dalam." },
  { from: 112, text: "Tari mengikuti kilau itu, makin dalam." },
  { from: 166, text: "Sampai jalannya terbelah dua." },
  { from: 214, text: "Kiri: pintu batu, simbolnya menyala." },
  { from: 260, text: "Kanan: lorong sempit... ada yang memanggil." },
  { from: 318, text: "Tari ragu. Kiri... atau kanan?" },
  { from: 376, text: "Dia butuh bantuanmu." },
  { from: 414, text: "Tulis A atau B di komentar!" },
];

/** Tingkat cahaya palet: obor normal 0.5, berkedip saat guncang, sedikit terang saat pintu menyala. */
export const lightAt = (f: number): number => {
  if (f >= 8 && f < 34) return Math.floor(f / 4) % 2 ? 0.4 : 0.5;
  if (f >= 226 && f < 318) return 0.6;
  return 0.5;
};

const bufA = new Pix(undefined, undefined, KIT);
const bufB = new Pix(undefined, undefined, KIT);
const out = new Pix(undefined, undefined, KIT);

export const renderGua = (f: number): FrameOut => {
  const { bright } = composeShots(out, bufA, bufB, f, SHOTS);
  dialogBox(out, f, { ui: KIT_UI, captions: CAPTIONS, openAt: 2, icon: ICON_TORCH });
  return { buf: out, pal: KIT.at(lightAt(f), bright) };
};

export const COVER_FRAME = 304;

export const Contoh: React.FC = () => <PixelFrame frame={useCurrentFrame()} render={renderGua} />;

/** Sampul 4:5: potongan 180x225 dari frame cabang (pintu menyala, lorong memanggil, Tari menoleh). */
export const Sampul: React.FC = () => <PixelFrame frame={COVER_FRAME} render={renderGua} rowFrom={28} rows={225} />;
