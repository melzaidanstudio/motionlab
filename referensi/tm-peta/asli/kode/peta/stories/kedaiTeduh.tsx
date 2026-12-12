import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  C,
  CamKey,
  Compass,
  CTA,
  Headline,
  InfoCard,
  Label,
  Legend,
  MapData,
  MapView,
  P,
  Person,
  Pin,
  Radius,
  RadiusDim,
  River,
  Route,
  Vehicle,
  camAt,
  clamp01,
  gridCity,
  routeProgress,
} from "../kit";

/**
 * Cerita contoh: kedai kopi fiktif "Kedai Teduh" membuka cabang kedua.
 * 19 detik, tanpa suara. Skala peta: 250 satuan = 1 km.
 */
export const KEDAI_FRAMES = 570;

// ---------- Peta (data) ----------
const range = (a: number, b: number, step: number) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
const XS = range(-2000, 2000, 200);
const YS = range(-3200, 2400, 200);

const RIVER: River = {
  name: "Kali Jernih",
  width: 80,
  pts: [
    { x: -2600, y: 1300 },
    { x: -1400, y: 1060 },
    { x: -700, y: 770 },
    { x: -100, y: 565 },
    { x: 500, y: 525 },
    { x: 1100, y: 700 },
    { x: 1700, y: 640 },
    { x: 2600, y: 830 },
  ],
};

const B1: P = { x: -100, y: -42 }; // kedai lama, menghadap Jl. Flamboyan
const B2: P = { x: 300, y: 370 }; // cabang baru, menghadap Jl. Tepian
const HOME: P = { x: 290, y: 640 }; // rumah pemesan, seberang sungai

const ROUTE_BRANCH: P[] = [B1, { x: -100, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 400 }, { x: 300, y: 400 }, B2];
const ROUTE_HOME: P[] = [B2, { x: 300, y: 400 }, { x: 200, y: 400 }, { x: 200, y: 600 }, { x: 372, y: 600 }];

const NAMES: Record<string, { name: string; axis: "x" | "y"; v: number }> = {
  flam: { name: "Jl. Flamboyan", axis: "y", v: 0 },
  tepian: { name: "Jl. Tepian", axis: "y", v: 400 },
  melati: { name: "Jl. Melati", axis: "x", v: 200 },
  kenari: { name: "Jl. Raya Kenari", axis: "x", v: 600 },
};

const buildMap = (): MapData => {
  const city = gridCity({
    xs: XS,
    ys: YS,
    roadClassX: (x) => (x === 600 ? "arterial" : x === 200 || x === -600 || x === 1400 ? "collector" : "lane"),
    roadClassY: (y) => (y === 0 ? "arterial" : y === 400 || y === -800 || y === -1800 ? "collector" : "lane"),
    rivers: [RIVER],
    parks: [{ x: -100, y: 300 }, { x: 900, y: -700 }, { x: -900, y: -500 }],
    seed: "teduh",
  });
  // beri nama dan id ke jalan yang disebut di cerita
  for (const [id, n] of Object.entries(NAMES)) {
    const r = city.roads.find((rd) => (n.axis === "y" ? rd.pts[0].y === n.v && rd.pts[1].y === n.v : rd.pts[0].x === n.v && rd.pts[1].x === n.v));
    if (r) {
      r.id = id;
      r.name = n.name;
    }
  }
  const landmarks: MapData["landmarks"] = [
    { x: -500, y: -300, icon: "sekolah", name: "SD Tunas" },
    { x: 700, y: -100, icon: "pasar", name: "Pasar Pagi" },
    { x: -300, y: 300, icon: "masjid", name: "Masjid An-Nur" },
    { x: 700, y: 300, icon: "klinik", name: "Klinik Sehat" },
    { x: -100, y: 300, icon: "taman", name: "Taman Kenari" },
    { x: 100, y: -300, icon: "halte", name: "Halte Melati" },
  ];
  // kosongkan pelataran di sekitar kedai, rumah, dan landmark
  const clear: { p: P; r: number }[] = [
    { p: B1, r: 70 },
    { p: B2, r: 70 },
    { p: HOME, r: 60 },
    ...landmarks.map((l) => ({ p: { x: l.x, y: l.y }, r: 48 })),
  ];
  const free = (x: number, y: number, w: number, h: number) =>
    clear.every(({ p, r }) => {
      const nx = Math.max(x, Math.min(p.x, x + w));
      const ny = Math.max(y, Math.min(p.y, y + h));
      return Math.hypot(nx - p.x, ny - p.y) > r;
    });
  return {
    roads: city.roads,
    rivers: [RIVER],
    blocks: city.blocks,
    buildings: city.buildings.filter((b) => free(b.x, b.y, b.w, b.h)),
    trees: city.trees.filter((t) => clear.every(({ p, r }) => Math.hypot(t.x - p.x, t.y - p.y) > r * 0.8)),
    landmarks,
  };
};
const MAP = buildMap();

const roadAt = (id: string, p: P) => {
  const r = MAP.roads.find((rd) => rd.id === id)!;
  const a = r.pts[0];
  const b = r.pts[1];
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return { id, at: (Math.abs(p.x - a.x) + Math.abs(p.y - a.y)) / len };
};

// ---------- Kamera ----------
const mid = (a: P, b: P, t = 0.5): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const M12 = mid(B1, B2);
const KEYS: CamKey[] = [
  { f: 0, cx: B2.x, cy: B2.y, zoom: 1.55, tilt: 44, rot: -10, sy: 1120 },
  { f: 72, cx: B2.x, cy: B2.y, zoom: 1.4, tilt: 42, rot: -8, sy: 1120 },
  { f: 112, cx: M12.x, cy: M12.y, zoom: 1.0, tilt: 40, rot: -4, sy: 1080 },
  { f: 250, cx: M12.x + 20, cy: M12.y + 30, zoom: 1.04, tilt: 39, rot: -2, sy: 1060 },
  { f: 292, cx: B2.x, cy: B2.y - 40, zoom: 0.56, tilt: 36, rot: 0, sy: 1090 },
  { f: 345, cx: B2.x, cy: B2.y - 40, zoom: 0.6, tilt: 36, rot: 2, sy: 1090 },
  { f: 380, cx: 330, cy: 470, zoom: 1.25, tilt: 37, rot: 4, sy: 1080 },
  { f: 455, cx: 310, cy: 560, zoom: 1.32, tilt: 36, rot: 5, sy: 1060 },
  { f: 500, cx: B2.x + 20, cy: B2.y + 120, zoom: 0.95, tilt: 40, rot: 2, sy: 680 },
  { f: 570, cx: B2.x + 20, cy: B2.y + 110, zoom: 0.98, tilt: 40, rot: 1, sy: 680 },
];

// ---------- Waktu (frame) ----------
const T = {
  dropB2: 0,
  head1: 10,
  dropB1: 104,
  head2: 100,
  route: 168,
  routeDur: 54,
  head3: 176,
  radius: 274,
  head4: 270,
  legend: 300,
  dropHome: 350,
  head5: 352,
  ride: 376,
  rideDur: 70,
  card: 478,
  cta: 512,
};

export const KedaiTeduh: React.FC<{ at?: number }> = ({ at }) => {
  const live = useCurrentFrame();
  const frame = at ?? live;
  const cam = camAt(KEYS, frame);
  const arrived = frame >= T.ride + T.rideDur;
  const branchRouteFade = 1 - clamp01((frame - T.radius) / 20) * 0.75 - clamp01((frame - T.dropHome) / 12) * 0.25;
  const rideP = routeProgress(frame, T.ride, T.rideDur);

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper }}>
      <MapView
        data={MAP}
        cam={cam}
        frame={frame}
        pop={{ origin: B2, start: -16, speed: 26, maxDelay: 70 }}
        roadNames={[roadAt("flam", { x: -400, y: 0 }), roadAt("tepian", { x: 0, y: 400 }), roadAt("melati", { x: 200, y: -500 }), roadAt("kenari", { x: 600, y: 150 })]}
        showLandmarkNames={cam.zoom > 0.8}
        dim={clamp01((frame - T.card) / 20) * 0.25}
        haze={interpolate(frame, [T.card - 30, T.card], [760, 330], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        ground={<Radius layer="ground" center={B2} r={750} start={T.radius} dur={40} rulerLabel="3 km" rulerAngle={-28} rulerHideAt={T.dropHome} />}
      >
        <RadiusDim center={B2} r={750} start={T.radius} hideAt={T.dropHome} />
        <Radius layer="top" center={B2} r={750} start={T.radius} dur={40} rulerLabel="3 km" rulerAngle={-28} rulerHideAt={T.dropHome} />
        {/* rute antar-cabang */}
        {branchRouteFade > 0.01 ? <Route pts={ROUTE_BRANCH} start={T.route} dur={T.routeDur} opacity={branchRouteFade} /> : null}
        {/* rute antar ke rumah, digambar di belakang motor */}
        <Route pts={ROUTE_HOME} start={T.ride} dur={T.rideDur} color={C.route} />
        <Pin at={HOME} dropAt={T.dropHome} glyph="house" color={C.house} size={0.9} />
        <Pin at={B1} dropAt={T.dropB1} color={C.brand} size={0.95} />
        <Pin at={B2} dropAt={T.dropB2} color={C.brand} size={interpolate(frame, [60, 112], [1.7, 1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} pulseEvery={frame > T.card ? 40 : 0} />
        {/* barista menyambut di depan cabang baru, barista lama melambai */}
        <Person at={B2} pose="cheer" appear={18} apron shirt={C.brand} dx={-56} size={1.25} />
        <Person at={B1} pose="wave" appear={T.dropB1 + 12} apron shirt={C.brandDark} dx={50} hair="#1E1A18" skin="#B97E57" size={1.2} />
        {/* pemesan di rumah: melambai menunggu, lalu memegang kopi */}
        <Person at={HOME} pose={arrived ? "hold" : "wave"} appear={T.dropHome + 10} shirt={C.house} dx={-50} hair="#5A3A2A" skin="#E2AE88" size={1.2} />
        <Vehicle pts={ROUTE_HOME} start={T.ride} dur={T.rideDur} hideBefore={T.ride - 4} size={0.95} />
        {/* label */}
        <Label at={B2} appear={30} hideAt={T.route + T.routeDur - 8} title="Kedai Teduh 2" sub="Tepi Kali Jernih" variant="brand" lift={128} />
        <Label at={B1} appear={T.dropB1 + 18} hideAt={T.route + T.routeDur - 8} title="Kedai Teduh 1" sub="Jl. Flamboyan" variant="light" lift={118} />
        <Label at={{ x: 200, y: 180 }} appear={T.route + T.routeDur - 4} hideAt={T.radius - 6} title="3,5 km" sub="± 11 menit naik motor" variant="route" lift={18} />
        <Label at={HOME} appear={T.dropHome + 14} hideAt={T.ride + 6} title="Pesanan masuk!" sub="2 km dari cabang 2" variant="house" lift={14} below />
        <Label at={HOME} appear={T.ride + T.rideDur + 2} hideAt={T.card - 4} title="Kopi sampai!" sub="2 km · ± 6 menit" variant="route" lift={14} below />
        <Label at={B2} appear={T.card + 6} title="Kedai Teduh 2" variant="brand" lift={124} />
      </MapView>

      <Headline frame={frame} appear={T.head1} hideAt={T.head2 - 6} kicker="Kedai Teduh" title="Cabang baru!" sub="Buka minggu ini" size={112} />
      <Headline frame={frame} appear={T.head2} hideAt={T.head3 - 6} title="Sekarang ada dua kedai" sub="Kopi yang sama, lebih dekat" tilt={1.5} />
      <Headline frame={frame} appear={T.head3} hideAt={T.head4 - 6} title="11 menit dari kedai lama" accent={C.route} tilt={-1.5} />
      <Headline frame={frame} appear={T.head4} hideAt={T.head5 - 6} kicker="Promo cabang baru" title="Gratis antar radius 3 km" accent={C.radius} tilt={1.5} />
      <Headline
        frame={frame}
        appear={T.head5}
        hideAt={T.card - 6}
        title={rideP > 0 && !arrived ? "Kopi meluncur..." : arrived ? "Sampai, masih hangat" : "Pesan dari rumah"}
        accent={C.house}
        tilt={-1.5}
        size={84}
      />
      <Legend
        frame={frame}
        appear={T.legend}
        hideAt={T.dropHome}
        items={[
          { kind: "pin", label: "Kedai Teduh" },
          { kind: "route", label: "Rute antar" },
          { kind: "radius", label: "Gratis antar" },
          { kind: "park", label: "Taman" },
          { kind: "water", label: "Sungai" },
        ]}
      />
      <InfoCard
        frame={frame}
        appear={T.card}
        title="Kedai Teduh 2"
        badge="BARU"
        y={880}
        rows={[
          { icon: "hari", strong: "Buka tiap hari", text: "" },
          { icon: "jam", strong: "07.00–22.00", text: "WIB" },
          { icon: "alamat", strong: "Jl. Tepian No. 12", text: "" },
          { icon: "antar", strong: "Gratis antar", text: "sampai 3 km" },
        ]}
      />
      <CTA frame={frame} appear={T.cta} text="Mampir, ya!" y={1330} />
      <Compass rot={cam.rot} opacity={frame >= T.card ? 1 - clamp01((frame - T.card) / 10) : 1} />
    </AbsoluteFill>
  );
};
