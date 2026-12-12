import React from "react";
import { AbsoluteFill, Easing, Sequence, useCurrentFrame } from "remotion";
import { type ArmSpec, type Expr, Figure, type FigureProps, toLocal } from "../kit/figure";
import { mix, type Pt } from "../kit/geom";
import { Burst, Doodle, Hand, Ransom, shapes, Typed } from "../kit/letters";
import { lerp, shake, step, twos } from "../kit/motion";
import { Desk, DeskClutter, KolaseDefs, PageSheet, Place, Scrap, Stamp, Staple, Tape, Toner } from "../kit/paper";
import { C, NUMBER_FONT } from "../kit/palette";
import { AlarmClock, Bed, GlassG, Headboard, PencilG, Pillow, RisoBlobs, StickyNote, Sun, TableTop } from "../kit/props";
import { Camera, PageSlot, Rip, ripProgress } from "../kit/stack";

/**
 * CERITA CONTOH: "3 kebiasaan pagi yang bikin hari lebih ringan" (listicle), 18,5 detik, tanpa suara.
 * Hal 0 (hook): weker berdering, tokoh menguap, "PAGIMU BERAT?" ditempel huruf demi huruf.
 * Hal 1: minum segelas air.   Hal 2: rapikan tempat tidur.
 * Hal 3: tulis satu hal yang mau diselesaikan hari ini.   Hal 4: penutup.
 * Tiap halaman lama disobek, halaman berikut sudah menunggu di bawahnya.
 */
export const DURATION = 555;
const RIP = 14;
const PAGES = [0, 112, 232, 352, 462, DURATION];

type FigPlace = { x: number; y: number; s: number };

const Fig: React.FC<{ at: FigPlace; seed: string; slapAt?: number } & Omit<FigureProps, "seed">> = ({ at, seed, slapAt, ...p }) => (
  <Place x={at.x} y={at.y} scale={at.s} seed={seed} at={slapAt} jit={0.6} shadow={false}>
    <Figure seed={seed} {...p} />
  </Place>
);

const blinkAt = (f: number, off: number) => ((f + off) % 88 < 4 ? 1 : 0);

/** Angka besar digunting dari kertas, ditempel selotip. */
const BigNumber: React.FC<{ n: string; color: string; ink: string; at: number; seed: string }> = ({ n, color, ink, at, seed }) => (
  <>
    <Place x={185} y={400} rot={-6} at={at} seed={`${seed}n`}>
      <Scrap w={250} h={300} color={color} seed={`${seed}n`}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: NUMBER_FONT, fontSize: 290, lineHeight: 1, color: ink, paddingTop: 10 }}>
          {n}
        </div>
      </Scrap>
    </Place>
    <Place x={170} y={258} rot={-14} at={at + 6} seed={`${seed}t`} jit={0.4}>
      <Tape w={190} kind="masking" seed={`${seed}t`} />
    </Place>
  </>
);

// ======================= HALAMAN 0: HOOK =======================
const PageHook: React.FC = () => {
  const f = useCurrentFrame();
  const fig = { x: 380, y: 1175, s: 1.08 };
  const ringing = f < 40;
  const reach = step(f, 26, 38, Easing.in(Easing.quad));
  const smash = f >= 38 && f < 46;
  const clockPos: Pt = [750, 1190];
  const sh = ringing ? shake(f, "clk", 9) : smash ? { x: 0, r: 0 } : { x: 0, r: 0 };
  // tangan kanan: tergantung -> menghantam lonceng weker
  const rest = toLocal(fig, [520, 1440]);
  const hit = toLocal(fig, [clockPos[0] - 40, clockPos[1] - 150 + (smash ? 30 : 0)]);
  const back = toLocal(fig, [560, 1360]);
  const rTarget = f < 46 ? mix(rest, hit, reach) : mix(hit, back, step(f, 50, 62));
  // tangan kiri: mengucek mata, lalu turun
  const rub = Math.sin(twos(f) * 0.9) * 14;
  const eyeL = toLocal(fig, [335 + rub, 1000 + rub * 0.4]);
  const lowL = toLocal(fig, [190, 1360]);
  const lTarget = mix(eyeL, lowL, step(f, 40, 50));
  const awake = f >= 44;
  const expr: Expr = awake ? (f < 60 ? "kaget" : "bingung") : "ngantuk";
  const yawn = awake ? 0.4 : 0.55 + 0.45 * Math.sin(twos(f) * 0.16);
  const armL: ArmSpec = { target: lTarget, hand: "mitt", bend: 1 };
  const armR: ArmSpec = { target: rTarget, hand: f >= 34 && f < 50 ? "open" : "mitt", bend: 1 };
  return (
    <PageSheet num="1">
      <Place x={480} y={1110} seed="h-blob" jit={0.3} shadow={false}>
        <RisoBlobs w={880} h={720} seed="hb" />
      </Place>
      <Fig at={fig} seed="tok" expr={expr} talk={yawn} messy look={awake ? [-0.4, -0.8] : [0, 0]} tilt={awake ? -4 : 8} armL={armL} armR={armR} armRLayer="front" armLLayer="front" />
      <Place x={clockPos[0] + sh.x} y={clockPos[1]} rot={sh.r + (smash ? 0 : 0)} seed="clock" jit={0.5} scale={smash && f < 42 ? 0.9 : 1}>
        <AlarmClock size={280} />
      </Place>
      {ringing && (
        <>
          <Place x={clockPos[0]} y={clockPos[1] - 20} seed="clkb" jit={0} shadow={false}>
            <Burst at={0} r0={170} r1={225} n={9} color={C.toner} width={9} a0={-Math.PI * 0.95} a1={-Math.PI * 0.05} seed="clkb" />
          </Place>
          <Place x={735} y={850} rot={-9} seed="kri" jit={2} shadow={false}>
            <Hand text="KRIIING!!" at={0} cps={60} size={84} color={C.stampRed} />
          </Place>
        </>
      )}
      {smash && (
        <Place x={clockPos[0] - 30} y={clockPos[1] - 230} seed="tak" jit={1} shadow={false}>
          <Hand text="TAK!" at={38} cps={60} size={80} color={C.toner} rot={8} />
        </Place>
      )}
      {!awake && (
        <Place x={190} y={840} seed="zz" jit={1.5} shadow={false}>
          <Hand text="z z Z" at={6} cps={10} size={64} color={C.blue} rot={-16} />
        </Place>
      )}
      <Place x={490} y={420} seed="ttl0" jit={0} shadow={false}>
        <Ransom lines={["PAGIMU", "BERAT?"]} at={2} size={138} seed="h" gap={2} />
      </Place>
      <Place x={490} y={710} rot={1.5} at={52} seed="slip0">
        <Scrap w={800} h={112} color={C.white} seed="slip0" edges={["cut", "torn", "cut", "torn"]}>
          <div style={{ position: "absolute", left: 40, top: 26 }}>
            <Typed text="coba 3 kebiasaan kecil ini:" at={56} size={50} cps={36} />
          </div>
        </Scrap>
      </Place>
      <Place x={110} y={690} rot={-70} at={58} seed="tp0" jit={0.4}>
        <Tape w={150} kind="washiPink" seed="tp0" />
      </Place>
      <Place x={870} y={850} seed="arr0" jit={0} shadow={false}>
        <Doodle pts={shapes.arc([20, 0], [40, 230], -0.5)} at={74} dur={10} w={100} h={260} color={C.pink} width={11} arrow seed="arr0" />
      </Place>
    </PageSheet>
  );
};

// ======================= HALAMAN 1: AIR =======================
const PageAir: React.FC = () => {
  const f = useCurrentFrame();
  const fig = { x: 470, y: 1190, s: 1.0 };
  const lift = step(f, 18, 34);
  const drink = step(f, 34, 78, Easing.inOut(Easing.quad));
  const done = step(f, 80, 90);
  const chest = toLocal(fig, [610, 1270]);
  const mouth = toLocal(fig, [552, 1132]);
  const after = toLocal(fig, [650, 1250]);
  const rT = done > 0 ? mix(mouth, after, done) : mix(chest, mouth, lift);
  const glassRot = lerp(0, -48, lift) * (1 - done) + drink * -14 * (1 - done);
  const level = lerp(0.85, 0.18, drink);
  const glass = <GlassG level={level} tilt={glassRot} id="gl1" />;
  const thumb = step(f, 84, 92, Easing.out(Easing.back(2)));
  const lT = mix(toLocal(fig, [270, 1430]), toLocal(fig, [205, 1090]), thumb);
  const expr: Expr = f < 18 ? "bingung" : f < 82 ? "minum" : "senang";
  return (
    <PageSheet num="2" tint={C.paper}>
      <BigNumber n="1" color={C.blue} ink={C.white} at={6} seed="p1" />
      <Place x={640} y={430} seed="ttl1" jit={0} shadow={false}>
        <Ransom lines={["MINUM", "SEGELAS", "AIR"]} at={10} size={100} seed="a" gap={2} />
      </Place>
      <Place x={500} y={1110} seed="b1" jit={0.3} shadow={false}>
        <RisoBlobs w={860} h={700} seed="air" a={C.blue} b={C.yellow} />
      </Place>
      <Fig
        at={fig} seed="tok" expr={expr} talk={0.6} messy blink={f > 90 ? blinkAt(f, 9) : 0} look={f < 18 ? [0.7, 0.5] : [0, 0]} tilt={f < 82 ? -6 * lift : 3}
        armL={{ target: lT, hand: thumb > 0.5 ? "fist" : "mitt", bend: 1 }}
        armR={{ target: rT, hand: "fist", hold: glass, holdRot: glassRot, bend: 1 }}
        armRLayer="front"
      />
      <Place x={790} y={860} seed="n1" jit={1} shadow={false}>
        <Hand text={"pas baru\nbangun!"} at={44} size={52} color={C.pink} rot={6} align="center" />
      </Place>
      <Place x={760} y={960} seed="arr1" jit={0} shadow={false}>
        <Doodle pts={shapes.arc([30, 10], [-60, 150], 0.3)} at={60} dur={8} w={120} h={180} color={C.pink} width={9} arrow seed="arr1" />
      </Place>
      {f >= 84 && (
        <Place x={480} y={1080} seed="sp1" jit={0} shadow={false}>
          <Burst at={84} r0={170} r1={220} n={8} color={C.blue} width={10} a0={-Math.PI} a1={0} seed="sp1" />
        </Place>
      )}
      <Place x={190} y={940} seed="st1" jit={0} shadow={false}>
        <Stamp lines={["SEGAR!"]} at={86} color={C.stampRed} size={66} rot={-12} />
      </Place>
    </PageSheet>
  );
};

// ======================= HALAMAN 2: KASUR =======================
const PageKasur: React.FC = () => {
  const f = useCurrentFrame();
  const fig = { x: 490, y: 1130, s: 0.92 };
  const pull = step(f, 26, 62, Easing.inOut(Easing.quad));
  const messy = 1 - pull;
  // tangan mengikuti tepi atas selimut: kusut (tinggi, ke tengah) -> rapi (rendah, ke tepi)
  const tug = Math.sin(twos(f) * 0.8) * 10 * (f > 26 && f < 62 ? 1 : 0);
  const lL = toLocal(fig, [lerp(390, 300, pull), lerp(1250, 1318, pull) + tug]);
  const lR = toLocal(fig, [lerp(620, 680, pull), lerp(1200, 1318, pull) - tug]);
  const after = step(f, 70, 80);
  const lL2 = mix(lL, toLocal(fig, [250, 1120]), after);
  const lR2 = mix(lR, toLocal(fig, [730, 1120]), after);
  const expr: Expr = f < 26 ? "bingung" : f < 66 ? "fokus" : "senang";
  const armL: ArmSpec = { target: lL2, hand: after > 0.5 ? "open" : "fist", bend: -1 };
  const armR: ArmSpec = { target: lR2, hand: after > 0.5 ? "open" : "fist", bend: 1 };
  const figProps = { expr, talk: 0.5, messy: f < 70, look: (f < 66 ? [0, 0.9] : [0, 0]) as Pt, tilt: f < 66 ? 4 : -3, armL, armR };
  return (
    <PageSheet num="3">
      <BigNumber n="2" color={C.yellow} ink={C.toner} at={6} seed="p2" />
      <Place x={640} y={430} seed="ttl2" jit={0} shadow={false}>
        <Ransom lines={["RAPIKAN", "TEMPAT", "TIDUR"]} at={10} size={100} seed="k" gap={2} />
      </Place>
      <Place x={490} y={1090} seed="hb2" jit={0.3}>
        <Headboard w={860} />
      </Place>
      <Place x={255} y={1255} rot={-6} at={62} seed="pilL">
        <Pillow w={240} />
      </Place>
      <Place x={725} y={1255} rot={5} at={66} seed="pilR">
        <Pillow w={240} />
      </Place>
      <Fig at={fig} seed="tok" part="body" {...figProps} />
      <Place x={490} y={1350} seed="bed" jit={0.4} shadow={false}>
        <Bed messy={messy} w={820} />
      </Place>
      <Fig at={fig} seed="tok" part="arms" {...figProps} />
      <Place x={790} y={880} seed="st2" jit={0} shadow={false}>
        <Stamp lines={["BERES!"]} at={72} color={C.blue} size={70} rot={9} />
      </Place>
      <Place x={215} y={870} seed="n2" jit={1} shadow={false}>
        <Hand text={"menang\nkecil\npertama"} at={80} size={46} color={C.pink} rot={-7} cps={22} align="center" />
      </Place>
      <Place x={215} y={870} seed="c2" jit={0} shadow={false}>
        <Doodle pts={shapes.circle(130, 100, 125, 95)} at={92} dur={8} w={260} h={200} color={C.pink} width={7} seed="c2" />
      </Place>
    </PageSheet>
  );
};

// ======================= HALAMAN 3: TULIS =======================
const PageTulis: React.FC = () => {
  const f = useCurrentFrame();
  const fig = { x: 470, y: 1110, s: 0.92 };
  const write = step(f, 34, 74, Easing.linear);
  const wig = Math.sin(twos(f) * 1.3) * 10 * (f > 34 && f < 74 ? 1 : 0);
  const tip: Pt = [lerp(470, 720, write), 1360 + wig];
  const palm: Pt = [tip[0] + 72, tip[1] - 70];
  const rest = toLocal(fig, [700, 1260]);
  const reach = step(f, 22, 34);
  const done = step(f, 76, 86);
  const rT = done > 0 ? mix(toLocal(fig, palm), toLocal(fig, [760, 1080]), done) : mix(rest, toLocal(fig, palm), reach);
  const lT = toLocal(fig, [400, 1290]);
  const expr: Expr = f < 22 ? "bingung" : f < 78 ? "fokus" : "senang";
  return (
    <PageSheet num="4">
      <BigNumber n="3" color={C.pink} ink={C.toner} at={6} seed="p3" />
      <Place x={640} y={400} seed="ttl3" jit={0} shadow={false}>
        <Ransom lines={["TULIS", "SATU HAL"]} at={10} size={108} seed="t" gap={2} />
      </Place>
      <Place x={500} y={665} rot={-1.5} at={30} seed="slip3">
        <Scrap w={860} h={120} color={C.white} seed="slip3" edges={["cut", "torn", "cut", "torn"]}>
          <div style={{ position: "absolute", left: 30, top: 32 }}>
            <Typed text="yang mau kamu selesaikan hari ini" at={34} size={42} cps={40} />
          </div>
        </Scrap>
      </Place>
      <Place x={880} y={600} rot={30} at={36} seed="stp3" jit={0.3}>
        <Staple w={70} />
      </Place>
      <Place x={490} y={1080} seed="b3" jit={0.3} shadow={false}>
        <RisoBlobs w={820} h={560} seed="tls" a={C.pink} b={C.blue} />
      </Place>
      <Fig
        at={fig} seed="tok" expr={expr} talk={0.6} look={f < 78 ? [0.3, 0.95] : [0, 0]} tilt={f < 78 ? 7 : -2} blink={f > 86 ? blinkAt(f, 3) : 0}
        armL={{ target: lT, hand: "mitt", bend: 1 }}
        armR={{ target: rT, hand: "fist", hold: <PencilG />, holdRot: done > 0.5 ? 200 : 133, bend: 1 }}
        armLLayer="back" armRLayer="back" part="body"
      />
      <Place x={490} y={1500} seed="tbl" jit={0.3}>
        <TableTop w={1000} h={330} />
      </Place>
      <Place x={590} y={1360} rot={-3} seed="note" jit={0.5}>
        <StickyNote size={350}>
          <div style={{ position: "absolute", left: 28, top: 30 }}>
            <Hand text="hari ini:" at={0} cps={60} font="pen" size={46} color={C.toner} />
          </div>
          <div style={{ position: "absolute", left: 28, top: 104 }}>
            <Hand text={"kirim\nlaporan"} at={36} cps={7} size={66} color={C.blue} />
          </div>
        </StickyNote>
      </Place>
      <Fig
        at={fig} seed="tok" expr={expr} talk={0.6} look={[0, 0]}
        armL={{ target: lT, hand: "mitt", bend: 1 }}
        armR={{ target: rT, hand: "fist", hold: <PencilG />, holdRot: done > 0.5 ? 200 : 133, bend: 1 }}
        part="arms"
      />
      <Place x={600} y={1190} rot={6} at={80} seed="tp3" jit={0.4}>
        <Tape w={200} kind="washiBlue" seed="tp3" />
      </Place>
      <Place x={590} y={1380} seed="c3" jit={0} shadow={false}>
        <Doodle pts={shapes.underline(0, 260, 0)} at={78} dur={6} w={260} h={20} color={C.stampRed} width={9} seed="c3" />
      </Place>
      <Place x={210} y={900} seed="n3" jit={1} shadow={false}>
        <Hand text={"satu aja\ncukup!"} at={86} size={52} color={C.pink} rot={-8} cps={22} align="center" />
      </Place>
      <Place x={840} y={1040} seed="star3" jit={0} shadow={false}>
        <Doodle pts={shapes.star(60, 60, 55)} at={88} dur={8} w={120} h={120} color={C.yellow} width={10} close fill={C.yellow} seed="star3" />
      </Place>
    </PageSheet>
  );
};

// ======================= HALAMAN 4: PENUTUP =======================
const PagePenutup: React.FC = () => {
  const f = useCurrentFrame();
  const fig = { x: 490, y: 1290, s: 1.0 };
  const up = step(f, 8, 20, Easing.out(Easing.back(1.6)));
  const wave = Math.sin(twos(f) * 0.35) * 22;
  const lT = mix(toLocal(fig, [300, 1520]), toLocal(fig, [215 - wave * 0.4, 960 + wave]), up);
  const rT = mix(toLocal(fig, [680, 1520]), toLocal(fig, [765 + wave * 0.4, 960 - wave]), up);
  const items = [
    { x: 190, t: "air", c: C.blue, at: 22 },
    { x: 490, t: "kasur", c: C.yellow, at: 28 },
    { x: 790, t: "tulis", c: C.pink, at: 34 },
  ];
  return (
    <PageSheet num="5" tint={C.paper}>
      <Place x={490} y={1080} seed="sun" jit={0.4} shadow={false}>
        <Sun r={230} />
      </Place>
      <Fig at={fig} seed="tok" expr="senang" talk={0.8} blink={blinkAt(f, 40)} tilt={Math.sin(twos(f) * 0.2) * 4} armL={{ target: lT, hand: "open", bend: -1 }} armR={{ target: rT, hand: "open", bend: 1 }} />
      <Place x={490} y={390} seed="ttl4" jit={0} shadow={false}>
        <Ransom lines={["HAL KECIL,", "HARI RINGAN."]} at={2} size={92} seed="e" gap={1} />
      </Place>
      {items.map((it, i) => (
        <React.Fragment key={it.t}>
          <Place x={it.x} y={680} rot={[-5, 3, -2][i]} at={it.at} seed={`it${i}`}>
            <Scrap w={240} h={130} color={C.white} seed={`it${i}`} edges={["torn", "cut", "torn", "cut"]}>
              <div style={{ position: "absolute", left: 18, top: 22 }}>
                <Hand text={`${i + 1}. ${it.t}`} at={it.at} cps={60} size={54} color={C.toner} />
              </div>
            </Scrap>
          </Place>
          <Place x={it.x + 118} y={615} seed={`ck${i}`} jit={0} shadow={false}>
            <Doodle pts={shapes.check(10, 50, 70)} at={it.at + 10} dur={6} w={100} h={100} color={it.c === C.yellow ? C.stampRed : it.c} width={13} seed={`ck${i}`} />
          </Place>
        </React.Fragment>
      ))}
      <Place x={490} y={830} rot={-1} at={44} seed="slip4">
        <Scrap w={700} h={100} color={C.yellow} seed="slip4" edges={["cut", "torn", "cut", "torn"]}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 22 }}>
            <Typed text="mulai besok pagi, ya!" at={46} size={48} cps={40} width={700} align="center" />
          </div>
        </Scrap>
      </Place>
      <Place x={160} y={815} rot={-60} at={50} seed="tp4" jit={0.4}>
        <Tape w={130} kind="masking" seed="tp4" />
      </Place>
    </PageSheet>
  );
};

const PAGE_COMPONENTS = [PageHook, PageAir, PageKasur, PageTulis, PagePenutup];
const PAGE_ROT = [-1.2, 0.9, -0.7, 1.1, -0.5];

/** Komposisi utama: meja, tumpukan halaman (yang atas disobek), partikel toner. */
export const PagiRingan: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.mat }}>
      <KolaseDefs />
      <Camera>
        <Desk />
        <DeskClutter />
        {[4, 3, 2, 1, 0].map((i) => {
          const P = PAGE_COMPONENTS[i];
          const start = PAGES[i];
          const end = PAGES[i + 1];
          const isLast = i === PAGE_COMPONENTS.length - 1;
          const until = isLast ? end : end + RIP;
          if (frame < start || frame >= until) return null;
          const p = isLast ? 0 : ripProgress(frame, end, RIP);
          return (
            <Sequence key={i} from={start} durationInFrames={until - start} layout="none">
              <PageSlot rot={PAGE_ROT[i]}>
                <Rip p={p} seed={`rip${i}`}>
                  <P />
                </Rip>
              </PageSlot>
            </Sequence>
          );
        })}
      </Camera>
      <Toner streakSeed="zine" />
    </AbsoluteFill>
  );
};

/** Sampul 1080x1350: halaman kolase dengan judul surat kaleng dan tokoh memegang gelas. */
export const PagiRinganCover: React.FC = () => {
  const fig = { x: 500, y: 1010, s: 0.95 };
  return (
    <AbsoluteFill style={{ background: C.mat }}>
      <KolaseDefs />
      <Desk />
      <div style={{ position: "absolute", left: 50, top: 40, width: 980, height: 1270, transform: "rotate(-1deg)", filter: "drop-shadow(6px 12px 10px rgba(10,20,15,0.5))" }}>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <PageSheet>
            <Place x={490} y={930} seed="cb" jit={0} shadow={false}>
              <RisoBlobs w={900} h={640} seed="cov" />
            </Place>
            <Fig
              at={fig} seed="tok" expr="senang" talk={0.8}
              armL={{ target: toLocal(fig, [210, 760]), hand: "open", bend: -1 }}
              armR={{ target: toLocal(fig, [650, 940]), hand: "fist", hold: <GlassG level={0.7} id="gcov" />, holdRot: 0, bend: 1 }}
              armRLayer="front"
            />
            <Place x={490} y={300} seed="ct" jit={0} shadow={false}>
              <Ransom lines={["3 KEBIASAAN", "PAGI"]} at={-100} size={96} seed="cov" />
            </Place>
            <Place x={490} y={560} rot={1.5} seed="cs">
              <Scrap w={760} h={104} color={C.white} seed="cs" edges={["cut", "torn", "cut", "torn"]}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 24 }}>
                  <Typed text="biar harimu lebih ringan" at={-100} size={50} width={760} align="center" />
                </div>
              </Scrap>
            </Place>
            <Place x={100} y={545} rot={-70} seed="ctp">
              <Tape w={140} kind="washiPink" seed="ctp" />
            </Place>
            <Place x={820} y={760} seed="cst" jit={0} shadow={false}>
              <Stamp lines={["PAGI", "1·2·3"]} at={-100} color={C.stampRed} size={54} rot={10} shape="circle" />
            </Place>
          </PageSheet>
        </div>
      </div>
      <Toner streakSeed="cov" />
    </AbsoluteFill>
  );
};
