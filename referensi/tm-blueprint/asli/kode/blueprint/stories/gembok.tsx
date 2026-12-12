// Cerita contoh Cetak Biru: cara kerja gembok pin silinder (explainer, 18 detik, tanpa suara).
// Satu lembar besar berisi 4 gambar (tampak depan, tampak urai, potongan A-A, tampak ujung B) dan kotak judul.
// Kamera berpindah antar gambar; tiap gambar tergambar sendiri saat kamera datang.
import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Easing, keys, pop, span } from "../kit/anim";
import { ArcArrow, Arrow, Callout, CLine, Dim, Guides, Hatch, Line, Stamp, TitleBlock, Txt } from "../kit/draw";
import { circle, poly, Pt, rect, rrect, shackle, spring } from "../kit/geom";
import { Note, NoteSpec } from "../kit/Note";
import { C, COND, H, W } from "../kit/palette";
import { camAt, CamKey, Sheet } from "../kit/Sheet";

export const GEMBOK_FRAMES = 540;

// ---------- tata letak lembar (koordinat dunia) ----------
export const SHEET = { x: 0, y: -520, w: 2300, h: 3600 };
const A: Pt = [600, 860]; // tampak depan
const B: Pt = [1760, 800]; // tampak urai
const CO: Pt = [400, 1600]; // potongan A-A (titik asal lokal)
const D: Pt = [1820, 2130]; // tampak ujung B
export const CREASES = { x: [1150], y: [1540] };

const CAM: CamKey[] = [
  { f: 0, x: 600, y: 860, s: 1.13 },
  { f: 72, x: 600, y: 860, s: 1.03 },
  { f: 102, x: 1760, y: 780, s: 1.0 },
  { f: 172, x: 1760, y: 800, s: 1.04 },
  { f: 206, x: 880, y: 2140, s: 0.96 },
  { f: 300, x: 880, y: 2140, s: 0.98 },
  { f: 388, x: 880, y: 2150, s: 1.03 },
  { f: 418, x: 1820, y: 2120, s: 1.0 },
  { f: 456, x: 1820, y: 2120, s: 1.04 },
  { f: 480, x: 600, y: 800, s: 1.02 },
  { f: 496, x: 600, y: 800, s: 1.0 },
  { f: 528, x: 1150, y: 1330, s: 0.45 },
  { f: 540, x: 1150, y: 1330, s: 0.445 },
];

export const NOTES: NoteSpec[] = [
  { from: -8, to: 78, tag: "PERTANYAAN", text: "Kenapa cuma [c:kunci ini]\nyang bisa membuka gembok ini?" },
  { from: 78, to: 176, tag: "TAMPAK URAI", text: "Isinya: [c:silinder] dan\n[c:5 pasang pin] yang ditekan pegas." },
  { from: 176, to: 248, tag: "POTONGAN A-A", text: "Pin bawah panjangnya [c:beda-beda].\nPegas menekan semuanya ke bawah." },
  { from: 248, to: 306, tag: "TANPA KUNCI", text: "Pin atas nyangkut di [c:garis geser],\nsilinder [r:tidak bisa berputar]." },
  { from: 306, to: 362, tag: "KUNCI MASUK", text: "Tiap gerigi kunci mengangkat\nsatu pasang pin..." },
  { from: 362, to: 406, tag: "PAS!", text: "...sampai semua celahnya\nsejajar [c:garis geser]." },
  { from: 406, to: 462, tag: "TAMPAK UJUNG B", text: "Silinder bebas berputar,\n[c:kait pengunci] tertarik masuk." },
  { from: 462, to: 560, tag: "HASILNYA", text: "KLIK, gagang lepas. Kunci lain?\nSatu pin meleset, [r:tetap terkunci]." },
];

const sid = (s: string) => "bp" + s.replace(/[^a-zA-Z0-9_-]/g, "");
const fade = (f: number, a: number, b: number) => 1 - span(f, a, b);

// ---------- A: tampak depan ----------
const PadlockFront: React.FC<{ f: number }> = ({ f }) => {
  const id = sid(useId());
  const tA = 0.32 + 0.68 * span(f, 0, 16, Easing.out(Easing.quad));
  const keyDy = f < 110 ? keys(f, [0, 26], [300, 0], Easing.out(Easing.cubic)) : f >= 440 ? 0 : null;
  const turn = f < 110 ? span(f, 28, 36) : 1;
  const open = f < 110 ? pop(f, 38) : f < 126 ? 1 - span(f, 110, 126) : pop(f, 486);
  const up = -80 * open;
  const klik = (f >= 40 && f < 100) || f >= 486;
  const kf = f >= 486 ? f - 486 : f - 40;
  const lam: string[] = [];
  for (let y = -20; y < 340; y += 40) lam.push(`M-226 ${y}H226`);
  const sh = shackle(170, 110, -200, 60, -10);
  return (
    <g transform={`translate(${A[0]} ${A[1]})`}>
      <defs>
        <clipPath id={id + "o"}>
          <rect x={-400} y={-700} width={800} height={640} />
        </clipPath>
        <clipPath id={id + "i"}>
          <rect x={-400} y={-60} width={800} height={400} />
        </clipPath>
        <clipPath id={id + "k"}>
          <rect x={-400} y={340} width={800} height={900} />
        </clipPath>
      </defs>
      {/* gagang: bagian di luar badan garis penuh, di dalam badan garis tersembunyi */}
      <g clipPath={`url(#${id}o)`}>
        <g transform={`translate(0 ${up})`}>
          <Line d={sh} t={tA} w={4} fill={C.fill} />
        </g>
      </g>
      <g clipPath={`url(#${id}i)`}>
        <g transform={`translate(0 ${up})`}>
          <Line d={sh} t={tA} w={2} dash="12 9" c={C.faint} />
        </g>
      </g>
      <Guides h={[-60, 340, -370]} v={[-230, 230, -170, 170, -110, 110]} box={[-420, -470, 420, 560]} t={span(f, 0, 12)} />
      <Line d={rrect(-230, -60, 460, 400, 34)} t={tA} w={4.5} fill={C.fill} />
      <Line d={lam.join("")} t={span(f, 4, 22)} w={1.6} op={0.55} glow={false} />
      {[-190, 190].map((x) => (
        <Line key={x} d={circle(x, -24, 9) + circle(x, 304, 9)} t={span(f, 8, 20)} w={2} />
      ))}
      <Line d={rect(-46, 150, 92, 190)} t={tA} w={2} dash="12 9" c={C.faint} />
      {keyDy !== null ? (
        <g transform={`translate(0 ${keyDy})`}>
          <g transform={`scale(${1 - 0.72 * turn} 1)`}>
            <g clipPath={`url(#${id}k)`}>
              <Line d={rect(-16, 150, 32, 240) + rrect(-75, 388, 150, 150, 44) + circle(0, 464, 22)} t={1} w={3.4} fill={C.fill} />
            </g>
            <Line d={rect(-16, 150, 32, 190)} t={1} w={2} dash="10 8" c={C.faint} />
          </g>
          {turn > 0.02 && turn < 1 ? <ArcArrow cx={0} cy={464} r={120} a0={200} a1={340} t={turn * 1.4} c={C.cyan} w={4} /> : null}
        </g>
      ) : null}
      <Dim p1={[-230, 340]} p2={[-230, -60]} off={-72} label="40" t={span(f, 14, 34)} />
      <Dim p1={[230, -60]} p2={[230, -370 + up]} off={72} label={String(Math.round((310 - up) / 10))} t={span(f, 18, 38)} c={open > 0.05 ? C.cyan : C.line} />
      <CLine a={[0, -480]} b={[0, 620]} t={span(f, 10, 40)} kind="center" />
      {klik ? (
        <g transform={`translate(-370 -250) scale(${0.6 + 0.4 * pop(kf, 0, 0.7)})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={104} fill={C.cyan} letterSpacing="0.04em">
            KLIK!
          </text>
          {[-150, -110, -70].map((a) => (
            <path
              key={a}
              d={`M${Math.cos((a * Math.PI) / 180) * 120 + 20} ${Math.sin((a * Math.PI) / 180) * 70 - 30}l${Math.cos((a * Math.PI) / 180) * 34} ${Math.sin((a * Math.PI) / 180) * 34}`}
              stroke={C.cyan}
              strokeWidth={5}
              strokeLinecap="round"
            />
          ))}
        </g>
      ) : null}
      <Txt x={0} y={580} text="TAMPAK DEPAN" size={38} anchor="middle" weight={600} t={span(f, 20, 44)} />
      <Line d="M-130 596H130" t={span(f, 30, 46)} w={2} glow={false} />
      <Txt x={0} y={628} text="SKALA 1:1" size={24} anchor="middle" c={C.faint} t={span(f, 34, 50)} />
    </g>
  );
};

// ---------- B: tampak urai (exploded view) ----------
const LS = [120, 80, 150, 100, 130]; // panjang pin bawah (lokal potongan)

const Exploded: React.FC<{ f: number }> = ({ f }) => {
  const tB = span(f, 72, 100);
  const e = f < 168 ? span(f, 94, 128, Easing.out(Easing.back(1.5))) : 1 - span(f, 170, 200);
  const partOp = 0.3 + 0.7 * Math.min(1, e * 2.5);
  const lam: string[] = [];
  for (let y = 0; y < 260; y += 40) lam.push(`M-166 ${y}H166`);
  const callOp = fade(f, 166, 174);
  const tc = (k: number) => span(f, 122 + k * 5, 138 + k * 5) * callOp;
  return (
    <g transform={`translate(${B[0]} ${B[1]}) scale(1.2)`}>
      <CLine a={[0, -480]} b={[0, 330]} t={tB} kind="center" />
      {e > 0.05 ? (
        <>
          <CLine a={[0, 140 - 30 * e]} b={[-330 * e, 140 - 30 * e]} t={1} kind="center" op={0.7 * Math.min(1, e)} />
          <CLine a={[0, 20]} b={[350 * e, 20 - 40 * e]} t={1} kind="center" op={0.7 * Math.min(1, e)} />
          <Line d={rrect(-34, 40, 68, 200, 10)} t={1} w={2} dash="10 8" c={C.faint} op={Math.min(1, e)} />
        </>
      ) : null}
      <Line d={rrect(-170, -40, 340, 300, 26)} t={tB} w={4} fill={C.fill} />
      <Line d={lam.join("")} t={tB} w={1.5} op={0.5} glow={false} />
      <g transform={`translate(0 ${-150 * e})`}>
        <Line d={shackle(125, 82, -150, 40, -10)} t={tB} w={3.6} fill={C.fill} />
      </g>
      <g transform={`translate(${-330 * e} ${-30 * e})`} opacity={partOp}>
        <Line d={rrect(-34, 40, 68, 200, 10) + rect(-44, 226, 88, 24)} t={tB} w={3.2} fill={C.fill} />
        <Line d="M0 70V220" t={tB} w={2} dash="10 8" c={C.faint} />
        {[80, 112, 144, 176, 208].map((y) => (
          <Line key={y} d={`M-34 ${y}h-0M-20 ${y}h40`} t={tB} w={1.6} op={0.6} glow={false} />
        ))}
      </g>
      {LS.map((L, i) => {
        const sx = -64 + 32 * i + (200 + 34 * i - (-64 + 32 * i)) * e;
        const sy = -20 - 40 * e;
        const kl = L * 0.42;
        return (
          <g key={i} opacity={partOp}>
            <Line d={spring(sx, sy, sy + 44, 22, 4)} t={tB} w={2} glow={false} />
            <Line d={rect(sx - 12, sy + 44, 24, 40)} t={tB} w={2.6} fill="rgba(238,246,255,0.16)" />
            <Line d={poly([[sx - 12, sy + 86], [sx + 12, sy + 86], [sx + 12, sy + 86 + kl - 10], [sx, sy + 86 + kl], [sx - 12, sy + 86 + kl - 10]])} t={tB} w={2.6} fill="rgba(143,232,255,0.2)" c={C.cyan} />
          </g>
        );
      })}
      <g opacity={callOp}>
        <Callout n={1} at={[-125, -300]} bubble={[-300, -300]} label="GAGANG" side="b" t={tc(0)} />
        <Callout n={2} at={[170, 230]} bubble={[220, 400]} label="BADAN" side="r" t={tc(1)} />
        <Callout n={3} at={[-330, 150]} bubble={[-330, 330]} label="SILINDER" side="b" t={tc(2)} />
        <Callout n={4} at={[280, 50]} bubble={[310, 200]} label="PIN" side="b" t={tc(3)} c={C.cyan} />
        <Callout n={5} at={[234, -40]} bubble={[300, -220]} label="PEGAS" side="b" t={tc(4)} c={C.cyan} />
      </g>
      <Txt x={0} y={530} text="TAMPAK URAI" size={32} anchor="middle" weight={600} t={span(f, 80, 104)} />
      <Line d="M-100 543H100" t={span(f, 86, 106)} w={1.7} glow={false} />
      <Txt x={0} y={570} text="SKALA 1:1 · BAGIAN DIURAI" size={20} anchor="middle" c={C.faint} t={span(f, 90, 110)} />
    </g>
  );
};

// ---------- C: potongan A-A (inti cerita) ----------
const COLS = [230, 350, 470, 590, 710];
const SHEAR = 520;
const REST = 700;
const DRV = 110;
const KEY_BOTTOM = 735;

/** Permukaan atas kunci (y) di titik x lokal kunci; null = di luar ujung kunci. */
const keyProfile = (x: number): number | null => {
  if (x > 870 || x < 60) return null;
  let y = 590;
  COLS.forEach((c, i) => {
    const yi = SHEAR + LS[i];
    y = Math.max(y, yi - Math.max(0, Math.abs(x - c) - 14));
  });
  if (x > 800) y = Math.max(y, 590 + (x - 800) * 2);
  return y;
};

const keyOutline = (() => {
  const pts: Pt[] = [[80, KEY_BOTTOM]];
  for (let x = 80; x <= 870; x += 3) pts.push([x, keyProfile(x) ?? 735]);
  pts.push([870, KEY_BOTTOM]);
  return poly(pts);
})();

const keyPinPath = (c: number, top: number, bot: number) =>
  poly([
    [c - 22, top],
    [c + 22, top],
    [c + 22, bot - 16],
    [c + 8, bot],
    [c - 8, bot],
    [c - 22, bot - 16],
  ]);

export const keyShiftAt = (f: number) => keys(f, [300, 322, 388], [1400, 900, 0]);

export const SectionView: React.FC<{ f: number; still?: boolean }> = ({ f }) => {
  const tO = span(f, 172, 198);
  const tH = span(f, 186, 214);
  const tP = span(f, 192, 218);
  const shift = keyShiftAt(f);
  const keyOn = f >= 300;
  const al = span(f, 386, 398);
  const pins = COLS.map((c, i) => {
    const kp = keyOn ? keyProfile(c + shift) : null;
    const bot = Math.min(REST, kp ?? REST);
    const top = bot - LS[i];
    return { c, bot, top, dtop: top - DRV };
  });
  const housingHoles = [rect(80, 520, 820, 260), ...COLS.map((c) => rect(c - 26, 236, 52, 300))];
  const plugHoles = [rect(60, 600, 820, 140), ...COLS.map((c) => rect(c - 26, 510, 52, 100))];
  const callOp = fade(f, 242, 250);
  const tc = (k: number) => span(f, 206 + k * 7, 224 + k * 7) * callOp;
  const dimOp = fade(f, 300, 312);
  const blockOp = fade(f, 298, 306);
  const shearC = al > 0 ? C.cyan : C.line;
  return (
    <g transform={`translate(${CO[0]} ${CO[1]})`}>
      {/* badan (diam) dan silinder (berputar): arah arsir berlawanan */}
      <Hatch outer={rect(80, 170, 880, 690)} holes={housingHoles} pat="a" t={tH} box={[80, 170, 880, 690]} />
      <Hatch outer={rect(80, 520, 820, 260)} holes={plugHoles} pat="b" t={tH} box={[80, 520, 820, 260]} />
      <Guides h={[170, 600, 740, 860]} v={[80, 900, 960]} box={[0, 60, 1040, 900]} t={span(f, 166, 182)} />
      {COLS.map((c) => (
        <CLine key={c} a={[c, 200]} b={[c, 890]} t={span(f, 168, 186)} kind="center" op={0.45} />
      ))}
      <Line d={rect(80, 170, 880, 690)} t={tO} w={4.5} />
      <Line d={rect(80, 520, 820, 260)} t={tO} w={3.4} />
      <Line d={rect(80, 600, 800, 140)} t={tO} w={2.4} />
      <Line d={COLS.map((c) => `M${c - 26} 600V236H${c + 26}V600`).join("")} t={tO} w={2.6} />
      <Txt x={520} y={222} text="BADAN (DIAM)" size={26} anchor="middle" chip t={span(f, 200, 222)} c={C.faint} />
      <Txt x={300} y={770} text="SILINDER (BISA BERPUTAR)" size={24} anchor="middle" chip t={span(f, 204, 226)} c={C.faint} />

      {/* kunci */}
      {keyOn ? (
        <g transform={`translate(${-shift} 0)`}>
          <Line d={keyOutline} t={1} w={3.2} fill="rgba(143,232,255,0.10)" c={al > 0 ? C.cyan : C.line} />
          <Line d="M90 712H790" t={1} w={1.6} dash="12 8" c={C.faint} />
          <Line d={rect(60, 575, 20, 175) + rrect(-200, 540, 260, 250, 70) + circle(-90, 665, 34)} t={1} w={3.4} fill={C.fill} />
        </g>
      ) : null}

      {/* pin dan pegas */}
      {pins.map((p, i) => (
        <g key={i}>
          <Line d={spring(p.c, 238, p.dtop, 38, 6)} t={span(f, 196 + i * 3, 220 + i * 3)} w={2.4} glow={false} />
          <Line d={rrect(p.c - 22, p.dtop, 44, DRV, 5)} t={tP} w={3} fill="rgba(238,246,255,0.16)" />
          <Line d={keyPinPath(p.c, p.top, p.bot)} t={tP} w={3} fill="rgba(143,232,255,0.20)" c={al > 0.5 ? C.cyan : C.line} />
        </g>
      ))}

      {/* panjang pin bawah */}
      {dimOp > 0
        ? pins.map((p, i) => (
            <g key={i} opacity={dimOp}>
              <Dim p1={[p.c + 22, p.top]} p2={[p.c + 22, p.bot]} off={-24} label={String(LS[i] / 10)} t={span(f, 212 + i * 5, 232 + i * 5)} size={22} c={C.cyan} w={1.6} />
            </g>
          ))
        : null}

      {/* garis geser */}
      {al > 0 ? <path d={`M50 ${SHEAR}H1000`} stroke={C.cyan} strokeWidth={22} opacity={0.18 * al} /> : null}
      <Line d={`M50 ${SHEAR}H1000`} t={span(f, 248, 262)} w={3 + 2 * al} c={shearC} dash={al > 0.5 ? undefined : "26 12"} />
      <Txt x={950} y={505} text="GARIS GESER" size={26} anchor="end" chip weight={600} c={shearC} t={span(f, 254, 268)} />
      {al > 0
        ? COLS.map((c) => <path key={c} d={`M${c - 40} ${SHEAR}H${c - 26}M${c + 26} ${SHEAR}H${c + 40}`} stroke={C.cyan} strokeWidth={7} strokeLinecap="round" opacity={al} />)
        : null}

      {/* tanpa kunci: tertahan (pensil merah) */}
      {blockOp > 0 && f >= 262 ? (
        <g opacity={blockOp}>
          {COLS.map((c, i) => (
            <Line key={c} d={circle(c, SHEAR, 36)} t={span(f, 262 + i * 3, 272 + i * 3)} w={3.4} c={C.red} />
          ))}
          <Txt x={520} y={128} text="SILINDER TERTAHAN" size={40} anchor="middle" weight={600} c={C.red} t={span(f, 270, 286)} />
        </g>
      ) : null}

      {/* callout bagian */}
      <g opacity={callOp}>
        <Callout n={1} at={[230, 300]} bubble={[150, 92]} label="PEGAS" t={tc(0)} />
        <Callout n={2} at={[350, 560]} bubble={[430, 92]} label="PIN ATAS" t={tc(1)} />
        <Callout n={3} at={[710, 650]} bubble={[740, 92]} label="PIN BAWAH" t={tc(2)} c={C.cyan} />
      </g>

      {/* sejajar */}
      {al > 0 ? (
        <g opacity={al}>
          <path d="M968 470l14 16l28 -34" stroke={C.cyan} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}

      <Txt x={520} y={930} text="POTONGAN A-A" size={38} anchor="middle" weight={600} t={span(f, 196, 220)} />
      <Line d="M370 946H670" t={span(f, 202, 224)} w={2} glow={false} />
      <Txt x={520} y={978} text="SKALA 2:1 · DIPUTAR 90°" size={24} anchor="middle" c={C.faint} t={span(f, 206, 228)} />
    </g>
  );
};

// ---------- D: tampak ujung B ----------
const KEYWAY: Pt[] = [
  [-18, -70],
  [18, -70],
  [18, -20],
  [30, 0],
  [18, 20],
  [18, 80],
  [28, 100],
  [18, 120],
  [-18, 120],
  [-18, 60],
  [-30, 40],
  [-18, 20],
];

const EndView: React.FC<{ f: number }> = ({ f }) => {
  const tD = span(f, 383, 416);
  const ang = 90 * span(f, 424, 450);
  const ret = span(f, 432, 452);
  const free = span(f, 450, 460);
  const camShape = (() => {
    const r = 132;
    const fl = 104;
    const hx = Math.sqrt(r * r - fl * fl);
    return `M${-hx} ${-fl}L${hx} ${-fl}A${r} ${r} 0 0 1 ${hx} ${fl}L${-hx} ${fl}A${r} ${r} 0 0 1 ${-hx} ${-fl}Z`;
  })();
  const housingHoles = [circle(0, 0, 150), rect(-26, -392, 52, 250), circle(-232, 0, 40), circle(232, 0, 40), rect(-240, -20, 480, 40)];
  return (
    <g transform={`translate(${D[0]} ${D[1]})`}>
      <Hatch outer={rrect(-300, -400, 600, 660, 44)} holes={housingHoles} pat="a" t={span(f, 395, 418)} box={[-300, -400, 600, 660]} />
      <CLine a={[-340, 0]} b={[340, 0]} t={span(f, 380, 396)} kind="center" />
      <CLine a={[0, -430]} b={[0, 300]} t={span(f, 380, 396)} kind="center" />
      <Line d={rrect(-300, -400, 600, 660, 44)} t={tD} w={4.5} />
      <Line d={`M-26 -146V-392H26V-146`} t={tD} w={2.6} />
      {/* kaki gagang (terlihat dari ujung) */}
      {[-232, 232].map((x) => (
        <g key={x} transform={`translate(${x} 0) scale(${1 + 0.1 * free})`}>
          {free > 0 ? <circle r={58} fill={C.cyan} opacity={0.16 * free} /> : null}
          <Hatch outer={circle(0, 0, 40)} pat="c" t={tD} box={[-40, -40, 80, 80]} />
          <Line d={circle(0, 0, 40)} t={tD} w={3.4} c={free > 0.5 ? C.cyan : C.line} />
          {free > 0 ? <circle r={8} fill={C.cyan} opacity={free} /> : null}
        </g>
      ))}
      {/* pin atas + pegas di badan (tidak ikut berputar) */}
      <Line d={spring(0, -390, -262, 36, 4)} t={tD} w={2.4} glow={false} />
      <Line d={rrect(-22, -262, 44, 112, 5)} t={tD} w={3} fill="rgba(238,246,255,0.16)" />
      {/* silinder berputar */}
      <g transform={`rotate(${ang})`}>
        <Hatch outer={circle(0, 0, 148)} holes={[rect(-24, -152, 48, 84), poly(KEYWAY)]} pat="b" t={span(f, 398, 420)} box={[-150, -150, 300, 300]} />
        <Line d={circle(0, 0, 148)} t={tD} w={3.4} />
        <Line d={camShape} t={tD} w={2} dash="10 8" c={C.faint} />
        <Line d={poly(KEYWAY)} t={tD} w={2.4} />
        <Line d={poly(KEYWAY.map(([x, y]) => [x * 0.72, y < 0 ? y + 4 : y - 4] as Pt))} t={tD} w={2.4} c={C.cyan} fill="rgba(143,232,255,0.18)" />
        <Line d={keyPinPath(0, -148, -70)} t={tD} w={3} c={C.cyan} fill="rgba(143,232,255,0.2)" />
      </g>
      <Line d={circle(0, 0, 150)} t={span(f, 400, 416)} w={2.4} dash="18 10" c={C.cyan} />
      {/* kait pengunci: masuk ke takik kaki gagang, lalu tertarik ke silinder */}
      {[-1, 1].map((sg) => (
        <g key={sg} transform={`translate(${-sg * 28 * ret} 0)`}>
          <Line d={sg > 0 ? rect(132, -16, 72, 32) : rect(-204, -16, 72, 32)} t={tD} w={3.2} fill="rgba(238,246,255,0.22)" c={ret > 0.5 ? C.cyan : C.line} />
        </g>
      ))}
      {ret > 0 && ret < 1
        ? [-1, 1].map((sg) => <Arrow key={sg} pts={[[sg * 250, -70], [sg * 180, -70]]} t={1} c={C.cyan} w={3} />)
        : null}
      <ArcArrow cx={0} cy={0} r={196} a0={-150} a1={-150 + 90 * span(f, 424, 450)} t={1} c={C.cyan} w={4} />
      {f >= 424 ? <Txt x={150} y={-200} text="90°" size={40} weight={600} c={C.cyan} chip t={span(f, 428, 438)} /> : null}
      <Txt x={0} y={-150 - 300} text="GARIS GESER = LINGKARAN" size={24} anchor="middle" chip c={C.cyan} t={span(f, 404, 422)} />
      <Callout n={6} at={[-170, 0]} bubble={[-220, 340]} label="KAIT" t={span(f, 410, 426)} />
      <Callout n={1} at={[232, 30]} bubble={[120, 340]} label="KAKI GAGANG" t={span(f, 414, 430)} />
      {free > 0 ? <Txt x={0} y={225} text="BEBAS!" size={46} anchor="middle" font="cond" weight={700} c={C.cyan} chip t={free} /> : null}
      <Txt x={0} y={430} text="TAMPAK UJUNG B" size={38} anchor="middle" weight={600} t={span(f, 400, 424)} />
      <Line d="M-150 446H150" t={span(f, 406, 426)} w={2} glow={false} />
      <Txt x={0} y={478} text="SKEMA DISEDERHANAKAN" size={24} anchor="middle" c={C.faint} t={span(f, 410, 430)} />
    </g>
  );
};

// ---------- catatan dan kotak judul ----------
const SheetNotes: React.FC<{ f: number }> = ({ f }) => {
  const t = span(f, 494, 518);
  const lines = ["CATATAN UMUM:", "1. SKEMA DISEDERHANAKAN.", "2. UKURAN DALAM mm.", "3. TIAP LUBANG: PEGAS + PIN ATAS", "   + PIN BAWAH (BEDA PANJANG)."];
  return (
    <g>
      {lines.map((l, i) => (
        <Txt key={i} x={110} y={2690 + i * 52} text={l} size={34} t={span(f, 494 + i * 4, 512 + i * 4)} c={i ? C.line : C.cyan} weight={i ? 500 : 600} />
      ))}
      <TitleBlock
        x={1280}
        y={2620}
        w={920}
        rowH={60}
        title="CETAK BIRU · CARA KERJA"
        rows={[
          ["NAMA", "GEMBOK PIN SILINDER"],
          ["ISI", "KUNCI, PIN, GARIS GESER"],
          ["SKALA", "1:1 / 2:1"],
          ["LEMBAR", "1 / 1"],
          ["NO.", "CB-09"],
        ]}
        t={t}
      />
      <Stamp x={1880} y={2880} text="TERBUKA" t={span(f, 516, 524)} size={60} />
    </g>
  );
};

// ---------- komposisi ----------
export const Gembok: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f, CAM);
  const note = NOTES.findIndex((n) => f >= n.from && f < n.to);
  return (
    <AbsoluteFill style={{ backgroundColor: C.table }}>
      <Sheet
        cam={cam}
        sheet={SHEET}
        vw={W}
        vh={H}
        focus={[540, 1150]}
        creases={CREASES}
        overlay={note >= 0 ? <Note frame={f} note={NOTES[note]} index={note + 1} /> : null}
      >
        <PadlockFront f={f} />
        {f >= 60 ? <Exploded f={f} /> : null}
        {f >= 160 ? <SectionView f={f} /> : null}
        {f >= 370 ? <EndView f={f} /> : null}
        {f >= 480 ? <SheetNotes f={f} /> : null}
      </Sheet>
    </AbsoluteFill>
  );
};
