/**
 * Cerita contoh: "Rumah Tipe 36/72, Perumahan Asri" (FIKTIF) dijual.
 * 19 detik, tanpa suara. Denah menggambar dirinya -> dinding naik -> perabot muncul per ruang
 * (tampak potongan) -> tur setinggi mata: ruang tamu, dapur, kamar tidur -> naik keluar ke tampak
 * depan, atap turun, kartu harga.
 *
 * Untuk rumah lain: ganti `PLAN` (dinding, bukaan, ruang, perabot), lalu sesuaikan kunci kamera tur
 * (`CAM`) supaya jalurnya lewat pintu/bukaan, dan teks di `CUES`, kartu ruang, dan kartu harga.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { camAt, type Cam, type CamMove, orbitPos, toScreen, type V3 } from "../kit/camera";
import { Piece } from "../kit/Furniture";
import { DimLine, House, type HouseState, LotLine, penAt } from "../kit/House";
import { Caption, type Cue, DimText, PenDot, PlanLabel, PlanMini, PriceCard, RoomCard, RoomTag, TitleBlock } from "../kit/Overlay";
import { PAL, SANS, SERIF } from "../kit/palette";
import { fmtArea, fmtLen, type Plan, polyArea, rect, roomLabelAt } from "../kit/plan";
import { CameraRig, DAY, GOLDEN, Ground, INTERIOR, Lights, mixLight, Renderer } from "../kit/Scene";
import { LowFence, Neighbors, Street } from "../kit/Site";

export const DURATION = 570;

// ------------------------------------------------------------------
// DENAH (meter). x ke kanan, y ke bawah, depan rumah (jalan) di bawah.
// Bangunan 6 x 6 = 36 m². Kavling 6 x 12 = 72 m² (taman belakang 1 m, carport 5 m).
// ------------------------------------------------------------------
const EXT = 0.15;
const INT = 0.1;

export const PLAN: Plan = {
  name: "Rumah Tipe 36/72",
  lot: [0, -1, 6, 11],
  building: [0, 0, 6, 6],
  height: 2.8,
  roof: { pitch: 0.52, overhang: 0.5, color: "#5C6168" },
  walls: [
    // 0 belakang (kiri -> kanan)
    {
      a: [0, 0],
      b: [6, 0],
      t: EXT,
      open: [
        { kind: "jendela", at: 0.45, w: 0.6, sill: 1.5 },
        { kind: "jendela", at: 1.65, w: 0.6, sill: 1.2 },
      ],
    },
    // 1 kanan (belakang -> depan)
    { a: [6, 0], b: [6, 6], t: EXT, open: [{ kind: "jendela", at: 0.75, w: 1.3 }] },
    // 2 depan (kanan -> kiri), dipotong rendah saat tampak potongan
    {
      a: [6, 6],
      b: [0, 6],
      t: EXT,
      cut: true,
      open: [
        { kind: "jendela", at: 0.8, w: 1.3 },
        { kind: "pintu", at: 3.2, w: 0.9, hinge: "b", side: 1, main: true },
        { kind: "jendela", at: 4.5, w: 1.1 },
      ],
    },
    // 3 kiri (depan -> belakang), dipotong rendah saat tampak potongan
    { a: [0, 6], b: [0, 0], t: EXT, cut: true, open: [{ kind: "jendela", at: 1.0, w: 1.3 }] },
    // 4 tengah memanjang: pintu kamar 2 (dari dapur) dan kamar 1 (dari ruang tamu)
    {
      a: [3, 0],
      b: [3, 6],
      t: INT,
      open: [
        { kind: "pintu", at: 2.0, w: 0.8, hinge: "b", side: -1 },
        { kind: "pintu", at: 3.3, w: 0.8, hinge: "b", side: -1 },
      ],
    },
    // 5 antara kamar 1 dan kamar 2
    { a: [3, 3], b: [6, 3], t: INT },
    // 6 antara ruang tamu dan dapur: bukaan lebar
    { a: [0, 3], b: [3, 3], t: INT, open: [{ kind: "bukaan", at: 1.55, w: 1.3 }] },
    // 7-8 kamar mandi
    { a: [1.5, 0], b: [1.5, 2], t: INT },
    { a: [0, 2], b: [1.5, 2], t: INT, open: [{ kind: "pintu", at: 0.4, w: 0.7, hinge: "a", side: -1 }] },
  ],
  rooms: [
    { id: "tamu", name: "Ruang Tamu", poly: rect(0, 3, 3, 6), floor: "kayu", label: [1.5, 4.55] },
    { id: "dapur", name: "Dapur", poly: [[0, 2], [1.5, 2], [1.5, 0], [3, 0], [3, 3], [0, 3]], floor: "teras", label: [2.25, 1.3], tag: [2.2, 2.5] },
    { id: "km", name: "Kamar Mandi", poly: rect(0, 0, 1.5, 2), floor: "keramik", label: [0.75, 0.75], short: "K. Mandi", tag: [1.3, 0.6] },
    { id: "k1", name: "Kamar Tidur 1", poly: rect(3, 3, 6, 6), floor: "kayu", label: [4.5, 4.5] },
    { id: "k2", name: "Kamar Tidur 2", poly: rect(3, 0, 6, 3), floor: "kayu", label: [4.5, 1.5] },
    { id: "carport", name: "Carport", poly: rect(0, 6, 6, 11), floor: "paving", outside: true, label: [3, 8.6] },
    { id: "taman", name: "Taman", poly: rect(0, -1, 6, 0), floor: "rumput", outside: true, label: [3, -0.5] },
  ],
  furniture: [
    { type: "karpet", at: [1.45, 4.6], rot: 90, room: "tamu", size: [2.0, 1.4] },
    { type: "sofa", at: [0.52, 4.6], rot: 90, room: "tamu" },
    { type: "mejaTamu", at: [1.45, 4.6], rot: 90, room: "tamu" },
    { type: "rakTv", at: [2.76, 5.0], rot: -90, room: "tamu" },
    { type: "tanaman", at: [0.4, 3.4], room: "tamu" },
    { type: "dapur", at: [2.645, 1.35], rot: -90, room: "dapur", size: [1.3, 0.6] },
    { type: "kulkas", at: [2.62, 0.4], rot: -90, room: "dapur" },
    { type: "kloset", at: [0.4, 0.38], room: "km" },
    { type: "wastafel", at: [1.24, 0.75], rot: -90, room: "km" },
    { type: "kasur", at: [4.95, 4.6], rot: -90, room: "k1" },
    { type: "nakas", at: [5.66, 5.63], rot: -90, room: "k1" },
    { type: "lemari", at: [4.3, 3.36], room: "k1", size: [1.2, 0.58] },
    { type: "kasur", at: [4.75, 1.13], room: "k2", color: "#C9B79C" },
    { type: "nakas", at: [3.62, 0.3], room: "k2" },
    { type: "lemari", at: [5.3, 2.66], rot: 180, room: "k2", size: [1.1, 0.55] },
    { type: "mobil", at: [4.2, 8.7], room: "carport" },
    { type: "tanaman", at: [1.2, 6.45], room: "carport" },
    { type: "pohon", at: [0.9, 10.1], room: "carport" },
    { type: "tanaman", at: [5.3, -0.5], room: "taman" },
    { type: "tanaman", at: [0.7, -0.5], room: "taman" },
  ],
};

// ------------------------------------------------------------------
// WAKTU (frame, 30 fps)
// ------------------------------------------------------------------
const T = {
  drawFrom: 0,
  drawTo: 40,
  inkIn: [16, 38] as const,
  inkOut: [56, 80] as const,
  rise: [50, 108] as const,
  sheet: [60, 102] as const,
  cutRise: [250, 282] as const,
  /** urutan perabot muncul per ruang: [ruang, frame mulai] */
  furnish: [
    ["tamu", 104],
    ["dapur", 122],
    ["km", 136],
    ["k1", 150],
    ["k2", 166],
    ["carport", 182],
    ["taman", 192],
  ] as [string, number][],
  tagsOut: 240,
  golden: [455, 520] as const,
  roof: [492, 528] as const,
  price: 505,
};

// ------------------------------------------------------------------
// KAMERA. Tur di dalam memakai tinggi mata EYE dan lewat bukaan/pintu.
// ------------------------------------------------------------------
const DOLL_T: V3 = [3, 0.3, 3.9];
const DOLL_A = orbitPos(DOLL_T, 23, 54, -34);
const DOLL_B = orbitPos(DOLL_T, 22, 51, -24);

const CAM: CamMove[] = [
  // 1. denah tegak dari atas, sedikit mendorong masuk
  {
    keys: [
      { f: 0, pos: [3, 25.5, 3.15], look: [3, 0, 2.75], fov: 35 },
      { f: 50, pos: [3, 24, 3.1], look: [3, 0, 2.7], fov: 35 },
    ],
    ease: (t) => t,
  },
  // 2. dinding naik, kamera miring ke tampak potongan
  {
    keys: [
      { f: 50, pos: [3, 24, 3.1], look: [3, 0, 2.7], fov: 35 },
      { f: 84, pos: [2.2, 18.5, 12], look: [3, 0.2, 3.6], fov: 38 },
      { f: 122, pos: DOLL_A, look: DOLL_T, fov: 40 },
    ],
    ease: Easing.inOut(Easing.cubic),
  },
  // 3. melayang pelan di tampak potongan
  { keys: [{ f: 122, pos: DOLL_A, look: DOLL_T, fov: 40 }, { f: 236, pos: DOLL_B, look: DOLL_T, fov: 40 }], ease: Easing.inOut(Easing.sin) },
  // 4. turun masuk ke ruang tamu
  {
    keys: [
      { f: 236, pos: DOLL_B, look: DOLL_T, fov: 40 },
      { f: 262, pos: [1.2, 5.0, 10.5], look: [1.6, 0.8, 4.2], fov: 60 },
      { f: 292, pos: [2.55, 1.6, 5.75], look: [0.3, 0.85, 3.9], fov: 80 },
    ],
    ease: Easing.inOut(Easing.cubic),
  },
  // 5. tur: ruang tamu -> bukaan -> dapur -> pintu kamar 2 -> kamar 2
  {
    keys: [
      { f: 292, pos: [2.55, 1.6, 5.75], look: [0.3, 0.85, 3.9], fov: 80 },
      { f: 325, pos: [2.4, 1.6, 5.3], look: [1.9, 1.0, 1.5], fov: 80 },
      { f: 352, pos: [1.9, 1.6, 3.7], look: [2.6, 0.9, 1.0], fov: 80 },
      { f: 378, pos: [1.75, 1.6, 2.7], look: [2.7, 0.95, 0.9], fov: 80 },
      { f: 400, pos: [1.8, 1.6, 2.42], look: [4.4, 1.2, 2.4], fov: 80 },
      { f: 428, pos: [3.4, 1.6, 2.5], look: [4.8, 0.85, 0.3], fov: 80 },
      { f: 452, pos: [3.5, 1.7, 2.65], look: [4.9, 0.7, 0.2], fov: 80 },
    ],
    ease: Easing.inOut(Easing.sin),
  },
  // 6. naik menembus plafon, keluar ke depan rumah
  {
    keys: [
      { f: 452, pos: [3.5, 1.7, 2.65], look: [4.9, 0.7, 0.2], fov: 80 },
      { f: 474, pos: [3.9, 7.0, 5.5], look: [3.2, 0.5, 3.0], fov: 52 },
      { f: 505, pos: [5.6, 4.0, 22], look: [3.1, 1.0, 5.5], fov: 44 },
      { f: 540, pos: [4.0, 1.6, 27], look: [3.0, -0.05, 6], fov: 40 },
    ],
    ease: Easing.inOut(Easing.cubic),
  },
  // 7. tahan, dorong sangat pelan
  { keys: [{ f: 540, pos: [4.0, 1.6, 27], look: [3.0, -0.05, 6], fov: 40 }, { f: 570, pos: [3.85, 1.6, 26.4], look: [3.0, -0.05, 6], fov: 40 }], ease: (t) => t },
];

// ------------------------------------------------------------------
// TEKS
// ------------------------------------------------------------------
const CUES: Cue[] = [
  { from: 0, to: 54, kicker: "RUMAH TIPE 36/72", text: "Dari selembar denah…" },
  { from: 54, to: 118, kicker: "PERUMAHAN ASRI", text: "…dinding naik jadi rumah" },
  { from: 118, to: 182, kicker: "ISI RUMAH", text: "2 kamar tidur, 1 kamar mandi" },
  { from: 182, to: 244, kicker: "PLUS", text: "Ruang tamu, dapur, carport" },
  { from: 250, to: 332, kicker: "TUR RUMAH", text: "Yuk, masuk ke dalam" },
  { from: 332, to: 404, kicker: "TUR RUMAH", text: "Dapur dekat ruang tamu" },
  { from: 404, to: 460, kicker: "TUR RUMAH", text: "Muat kasur 160 x 200" },
  { from: 466, to: 512, kicker: "LUAS TANAH 72 M²", text: "Carport muat 1 mobil" },
];

const ROOM_CARDS = [
  { from: 296, to: 346, no: "01", name: "Ruang Tamu", info: "3 x 3 m · 9 m²" },
  { from: 350, to: 400, no: "02", name: "Dapur", info: "6 m² · dekat kamar mandi" },
  { from: 410, to: 460, no: "03", name: "Kamar Tidur 2", info: "3 x 3 m · 9 m²" },
];

// ------------------------------------------------------------------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (f: number, a: number, b: number, e: (t: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

const houseState = (f: number): HouseState => ({
  draw: interpolate(f, [T.drawFrom, T.drawTo], [0.16, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }),
  ink: Math.min(ramp(f, T.inkIn[0], T.inkIn[1]), 1 - ramp(f, T.inkOut[0], T.inkOut[1])),
  rise: ramp(f, T.rise[0], T.rise[1]),
  cutH: interpolate(ramp(f, T.cutRise[0], T.cutRise[1]), [0, 1], [1.05, PLAN.height]),
  sheet: 1 - ramp(f, T.sheet[0], T.sheet[1]),
  roof: ramp(f, T.roof[0], T.roof[1], Easing.out(Easing.cubic)),
});

const roomStart = (id: string) => T.furnish.find(([r]) => r === id)?.[1] ?? 9999;

const World: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const st = houseState(f);
  const tour = Math.min(ramp(f, 255, 292), 1 - ramp(f, 452, 485));
  const light = mixLight(mixLight(DAY, INTERIOR, tour), GOLDEN, ramp(f, T.golden[0], T.golden[1]));
  const paper = 1 - ramp(f, T.sheet[0], T.sheet[1]);
  const perRoom = new Map<string, number>();
  const outside = ramp(f, 440, 500);
  return (
    <>
      <Renderer exposure={1.0} />
      <CameraRig cam={cam} />
      <fog attach="fog" args={[PAL.horizon, 38, 110]} />
      <Lights d={light} focus={[3, 0, 4]} span={12} />
      <Ground paper={paper} />
      <House plan={PLAN} st={st} />
      <LotLine plan={PLAN} k={st.ink} />
      <DimLine a={[0, 6]} b={[6, 6]} off={0.65} k={st.ink} />
      <DimLine a={[6, 0]} b={[6, 6]} off={-0.75} k={st.ink} />
      {PLAN.furniture.map((fu, i) => {
        const n = perRoom.get(fu.room) ?? 0;
        perRoom.set(fu.room, n + 1);
        const k = clamp01((f - roomStart(fu.room) - n * 3) / 14);
        return <Piece key={i} f={fu} k={k} />;
      })}
      <Street plan={PLAN} k={1} />
      <LowFence plan={PLAN} gap={[2.9, 6]} />
      <Neighbors plan={PLAN} k={outside} />
    </>
  );
};

// ------------------------------------------------------------------
const Overlays: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const st = houseState(f);
  const scr = (x: number, y: number, h = 0) => toScreen(cam, [x, h, y]);
  const pen = penAt(PLAN, st.draw);
  const penK = f < T.drawTo + 4 ? 1 - ramp(f, T.drawTo - 4, T.drawTo + 4) : 0;
  return (
    <AbsoluteFill>
      {/* tahap denah: label ruang + ukuran */}
      {PLAN.rooms.map((r, i) => {
        const [x, y] = roomLabelAt(r);
        const p = scr(x, y, 0.05);
        const k = Math.min(ramp(f, 20 + i * 3, 32 + i * 3), 1 - ramp(f, 56, 76));
        return <PlanLabel key={r.id} x={p.x} y={p.y} name={r.short ?? r.name} area={fmtArea(polyArea(r.poly))} k={k} />;
      })}
      {(() => {
        const k = st.ink;
        const a = scr(3, 6.65, 0.05);
        const b = scr(6.75, 3, 0.05);
        return (
          <>
            <DimText x={a.x} y={a.y} text={`${fmtLen(6)} m`} k={k} />
            <DimText x={b.x} y={b.y} text={`${fmtLen(6)} m`} k={k} rotate={90} />
          </>
        );
      })()}
      {pen ? (() => {
        const p = scr(pen[0], pen[1], 0.05);
        return <PenDot x={p.x} y={p.y} k={penK} />;
      })() : null}
      <TitleBlock k={Math.min(ramp(f, 10, 26), 1 - ramp(f, 56, 72))} title="Denah Tipe 36/72" sub="SKALA 1 : 100 · LT 72 M²" y={1560} />

      {/* tampak potongan: pil nama ruang */}
      {PLAN.rooms.map((r) => {
        const [x, y] = r.tag ?? roomLabelAt(r);
        const p = scr(x, y, r.id === "carport" ? 1.8 : 1.4);
        const start = roomStart(r.id);
        const k = Math.min(clamp01((f - start - 4) / 12), 1 - ramp(f, T.tagsOut - 8, T.tagsOut + 4));
        if (r.id === "taman") return null;
        return <RoomTag key={`t${r.id}`} x={p.x} y={p.y} text={r.name} area={fmtArea(polyArea(r.poly))} k={k} />;
      })}

      {/* tur */}
      {ROOM_CARDS.map((c) => (
        <RoomCard key={c.no} frame={f} {...c} />
      ))}

      <Caption frame={f} cues={CUES} />

      <PriceCard
        frame={f}
        from={T.price}
        kicker="PERUMAHAN ASRI · DIJUAL"
        title="Rumah Tipe 36/72"
        specs={[
          { icon: "kasur", value: "2", label: "kamar tidur" },
          { icon: "mandi", value: "1", label: "kamar mandi" },
          { icon: "tanah", value: "72 m²", label: "tanah" },
          { icon: "bangunan", value: "36 m²", label: "bangunan" },
          { icon: "mobil", value: "1", label: "carport" },
        ]}
        priceNote="Harga"
        price="Rp385 juta"
        cta="Hubungi agen"
        bottom={440}
      />
    </AbsoluteFill>
  );
};

export const RumahAsri: React.FC<{ frameOverride?: number }> = ({ frameOverride }) => {
  const cur = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const f = frameOverride ?? cur;
  const cam = camAt(f, CAM);
  return (
    <AbsoluteFill style={{ background: PAL.paper }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 35, near: 0.05, far: 200, position: [3, 20, 3] }}>
        <World f={f} cam={cam} />
      </ThreeCanvas>
      <Overlays f={f} cam={cam} />
    </AbsoluteFill>
  );
};

/** Sampul 1080x1350: tampak potongan lengkap dengan perabot dan judul. */
export const RumahAsriSampul: React.FC = () => {
  const f = 232;
  const look: V3 = [3.0, 0.2, 1.6];
  const coverCam: Cam = { pos: orbitPos(look, 22, 55, -30), look, fov: 40 };
  return (
    <AbsoluteFill style={{ background: PAL.paper }}>
      <ThreeCanvas width={1080} height={1350} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 40, near: 0.05, far: 200, position: [3, 20, 3] }}>
        <World f={f} cam={coverCam} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 60, top: 64, right: 60 }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: 7, color: PAL.accent }}>DARI DENAH KE RUMAH</div>
        <div style={{ fontFamily: SERIF, fontSize: 112, lineHeight: 0.98, color: PAL.ink, marginTop: 8 }}>Rumah Tipe 36/72</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: PAL.inkSoft, marginTop: 10 }}>Perumahan Asri · 2 KT · 1 KM · carport</div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 50,
          bottom: 60,
          background: "#fff",
          borderRadius: 28,
          padding: 18,
          boxShadow: "0 20px 50px rgba(20,25,35,0.25)",
        }}
      >
        <PlanMini plan={PLAN} size={250} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: PAL.inkSoft, textAlign: "center" }}>DENAH 6 x 6 M</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          bottom: 70,
          background: PAL.accent,
          color: "#fff",
          borderRadius: 24,
          padding: "14px 30px 18px",
          fontFamily: SERIF,
          fontSize: 76,
          lineHeight: 1,
          boxShadow: "0 16px 40px rgba(200,100,59,0.35)",
        }}
      >
        Rp385 juta
      </div>
    </AbsoluteFill>
  );
};
