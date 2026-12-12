import React from "react";
import { useCurrentFrame } from "remotion";
import {
  At,
  BEAT,
  C,
  CamKey,
  Flip,
  Letters,
  Light,
  MaskLine,
  Plane,
  Slam,
  Stage,
  StairLine,
  StairWord,
  Tread,
  Word,
  camAt,
  clamp01,
  lerp,
  ramp,
  scatterPose,
  shake,
  E,
  StepCounter,
} from "../kit";

/**
 * "Langkah" — kutipan kinetik 19 detik, tanpa suara.
 *   Nggak harus langsung BESAR.  ->  Mulai dari SATU LANGKAH.  ->  Lalu satu lagi. LAGI. LAGI.
 *   ->  PELAN tetap JALAN.  ->  Besok, kamu sudah JAUH.  (mulai hari ini.)
 * Semua kata hidup di satu dunia tipografi raksasa. Kalimat-kalimat itu menjadi anak tangga;
 * kamera memanjat dari bawah ke atas, lalu mundur memperlihatkan tangganya.
 */
export const LANGKAH_FRAMES = 570;

// ---------- tata letak dunia (px, y negatif = naik) ----------
const S1 = { x: 0, y: 0 };
const S2 = { x: 200, y: -900, L: -230 };
const S3 = { y0: -1560, dx: 220, dy: 230, L: -90 };
const S4 = { x: 520, y: -2660, L: 90 };
const S5 = { x: 380, y: -3520, L: -60 };
/** Kata yang sudah dilewati meredup: pembaca selalu tahu kalimat mana yang sedang bicara. */
const past = (f: number, a: number, lo = 0.3): number =>
  lerp(1, lo, clamp01(ramp(f, a, a + 20) * (1 - ramp(f, 400, 428) + ramp(f, 476, 500))));
// Catatan: saat kamera mundur (400-428) semua anak tangga menyala lagi, lalu meredup saat JAUH tiba.

const LAGI_SIZE = 180;
const lagiPos = (i: number) => ({ x: S3.L + i * S3.dx, y: S3.y0 - i * S3.dy });

/** Tapak tangga: SATU, tiga LAGI, JALAN, JAUH. Garis volt menyambungkan semuanya. */
const TREADS: Tread[] = [
  { x0: S2.L - 30, x1: S2.L + 640, y: S2.y + 12 },
  ...[0, 1, 2].map((i) => ({ x0: lagiPos(i).x - 20, x1: lagiPos(i).x + 520, y: lagiPos(i).y + 12 })),
  { x0: S4.L - 30, x1: S4.L + 900, y: S4.y + 330 },
  { x0: S5.L - 30, x1: S5.L + 1180, y: S5.y + 12 },
];

const CAM: CamKey[] = [
  { f: 0, x: S1.x, y: S1.y - 90, z: 1.0 },
  { f: 84, x: S1.x, y: S1.y - 100, z: 1.04, r: -1.5 },
  { f: 114, x: S2.x, y: S2.y + 10, z: 1.0, r: 0 },
  { f: 168, x: S2.x + 60, y: S2.y - 60, z: 0.97, r: 1 },
  { f: 205, x: 260, y: -1520, z: 1.0, r: 0 },
  { f: 270, x: 460, y: -1880, z: 0.98, r: -1 },
  { f: 300, x: S4.x, y: S4.y, z: 1.0, r: 0 },
  { f: 392, x: S4.x + 30, y: S4.y + 20, z: 1.05, r: 1 },
  { f: 440, x: 380, y: -1950, z: 0.47, r: 0, tilt: 14 },
  { f: 482, x: S5.L + 590, y: S5.y - 100, z: 0.7, r: -2, tilt: 0 },
  { f: 570, x: S5.L + 600, y: S5.y - 110, z: 0.75, r: 0 },
];

const HITS = [7, 114, 212, 227, 242, 372, 476];

/** Huruf hantu besar di bidang jauh (parallax): menegaskan ruang tipografi yang dalam. */
const GHOSTS = [
  { x: -330, y: 260, t: "MULAI", s: 480, r: -90 },
  { x: 300, y: -330, t: "KECIL", s: 420, r: 0 },
  { x: -260, y: -900, t: "LAGI", s: 520, r: 0 },
  { x: 640, y: -1380, t: "JALAN", s: 420, r: 90 },
  { x: -300, y: -1880, t: "TERUS", s: 420, r: 0 },
];

export const Langkah: React.FC<{ at?: number }> = ({ at }) => {
  const live = useCurrentFrame();
  const f = at ?? live;
  const cam = camAt(f, CAM);
  const sh = shake(f, HITS, 16);

  // ---- S1: BESAR menghantam, lalu remuk, lalu pecah ----
  const crush = ramp(f, 3 * BEAT, 5 * BEAT + 5, E.move);
  const besarScatter = ramp(f, 80, 102, (t) => t);
  // ---- S2: SATU berkumpul dari pecahan ----
  const satuGather = ramp(f, 92, 114, E.move);
  const langkahShown = clamp01((f - 120) / 40) * 8;
  // ---- S4: PELAN melebar pelan, JALAN menebal sambil masuk ----
  const pelanStretch = ramp(f, 306, 384, E.move);
  const jalanIn = ramp(f, 358, 372, E.slam);
  // ---- penghitung langkah: naik di tiap hentakan, lalu menggulung cepat ke 365 saat JAUH ----
  const steps = [112, 215, 230, 245, 372].reduce((n, h) => n + ramp(f, h - 6, h + 2, E.soft), 0);
  const count = steps + ramp(f, 470, 530, E.move) * 360;
  // ---- garis tangga tergambar sepanjang film ----
  const stair = ramp(f, 108, 480, (t) => t);

  return (
    <Stage>
      {/* bidang jauh: huruf garis tipis raksasa */}
      <Plane cam={cam} depth={0.45} shake={sh}>
        {GHOSTS.map((g, i) => (
          <At key={i} x={g.x} y={g.y} rot={g.r}>
            <Word size={g.s} outline={3} color={C.ghost} wdth={70}>
              {g.t}
            </Word>
          </At>
        ))}
      </Plane>

      {/* bidang utama */}
      <Plane cam={cam} shake={sh}>
        <StairLine treads={TREADS} progress={stair} />

        {/* S1 */}
        <At x={S1.x} y={S1.y - 200} anchor="bc">
          <MaskLine inT={ramp(f, 10, 28)} outT={ramp(f, 78, 92)}>
            <Light size={96}>Nggak harus langsung</Light>
          </MaskLine>
        </At>
        {f < 104 && (
          <At x={S1.x} y={S1.y + 20}>
            <Slam t={f} dur={8} from={2.8}>
              <div style={{ transform: `scale(${lerp(1, 0.62, crush)}, ${lerp(1, 0.78, crush)})` }}>
                <Letters
                  text="BESAR."
                  size={215}
                  wght={lerp(900, 120, crush)}
                  wdth={lerp(125, 62, crush)}
                  color={crush > 0.5 ? C.dim : C.paper}
                  pose={(i, n) => {
                    const sag = Math.sin((i / (n - 1)) * Math.PI) * 30 * crush;
                    const s = scatterPose("besar", besarScatter, 1100)(i);
                    return { ...s, y: (s.y ?? 0) + sag };
                  }}
                />
              </div>
            </Slam>
          </At>
        )}

        {/* S2 */}
        <At x={S2.L} y={S2.y - 330} anchor="bl" style={{ opacity: past(f, 180) }}>
          <MaskLine inT={ramp(f, 100, 118)}>
            <Light size={96}>Mulai dari</Light>
          </MaskLine>
        </At>
        {f >= 92 && (
          <At x={S2.L} y={S2.y} anchor="bl" style={{ opacity: past(f, 200, 0.45) }}>
            <Letters
              text="SATU"
              size={300}
              wght={900}
              wdth={100}
              color={C.volt}
              pose={(i) => scatterPose("satu", 1 - satuGather, 1200)(i)}
            />
          </At>
        )}
        <At x={S2.L + 20} y={S2.y + 520} anchor="bl" style={{ opacity: past(f, 200, 0.4) }}>
          <StairWord text="LANGKAH." size={170} shown={langkahShown} rise={44} advance={96} wdth={78} />
        </At>

        {/* S3 */}
        <At x={S3.L} y={S3.y0 + 140} anchor="bl" style={{ opacity: past(f, 290) }}>
          <MaskLine inT={ramp(f, 188, 206)}>
            <Light size={92}>Lalu satu lagi.</Light>
          </MaskLine>
        </At>
        {[0, 1, 2].map((i) => {
          const p = lagiPos(i);
          const t0 = 205 + i * BEAT;
          return (
            <At key={i} x={p.x} y={p.y} anchor="bl" style={{ opacity: past(f, 300, 0.4) }}>
              <Flip t={(f - t0) / 10}>
                <Word size={LAGI_SIZE} wdth={lerp(70, 110, i / 2)} wght={lerp(500, 900, i / 2)} color={i === 2 ? C.volt : C.paper}>
                  LAGI.
                </Word>
              </Flip>
            </At>
          );
        })}

        {/* S4 */}
        <At x={S4.L} y={S4.y - 60} anchor="bl" style={{ opacity: past(f, 470, 0.45) }}>
          <MaskLine inT={ramp(f, 294, 312)}>
            <Word size={200} wght={lerp(200, 700, pelanStretch)} wdth={lerp(62, 125, pelanStretch)} tracking={lerp(-0.02, 0.04, pelanStretch)}>
              PELAN
            </Word>
          </MaskLine>
        </At>
        <At x={S4.L + 8} y={S4.y + 90} anchor="bl" style={{ opacity: past(f, 470) }}>
          <MaskLine inT={ramp(f, 334, 350)}>
            <Light size={110}>tetap</Light>
          </MaskLine>
        </At>
        {f >= 358 && (
          <At x={S4.L + lerp(900, 0, jalanIn)} y={S4.y + 320} anchor="bl" style={{ opacity: past(f, 470, 0.5) }}>
            <Word size={250} wght={lerp(100, 900, jalanIn)} wdth={lerp(125, 92, jalanIn)} color={C.volt}>
              JALAN.
            </Word>
          </At>
        )}

        {/* S5 */}
        <At x={S5.L} y={S5.y - 380} anchor="bl">
          <MaskLine inT={ramp(f, 448, 466)}>
            <Light size={120}>Besok, kamu sudah</Light>
          </MaskLine>
        </At>
        <At x={S5.L} y={S5.y} anchor="bl">
          <Flip t={(f - 462) / 14}>
            <Word size={440} wdth={lerp(62, 84, ramp(f, 462, 520))} color={C.volt}>
              JAUH.
            </Word>
          </Flip>
        </At>
        <At x={S5.L + 4} y={S5.y + 150} anchor="bl">
          <MaskLine inT={ramp(f, 498, 516)}>
            <Light size={96} color={C.paper}>
              Mulai hari ini.
            </Light>
          </MaskLine>
        </At>
      </Plane>

      <StepCounter value={count} label="langkah ke-" x={110} y={170} opacity={ramp(f, 14, 26)} />
    </Stage>
  );
};
