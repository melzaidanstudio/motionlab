/**
 * Akting gaya game: pose kunci ditahan, lalu pindah cepat (default 8 frame) ke pose berikutnya, seperti
 * animasi cutscene game lama. Plus pose siap pakai (duduk, pamer otot, teriak, takut, tertawa, minum, jempol).
 */
import { easeInOut, ramp } from "./motion";
import { mixPose, type ArmPose, type LegPose, type Pose } from "./rig";

export type Key = { f: number; p: Pose; in?: number };

/** Pose pada frame f dari daftar kunci (urut naik). Transisi selama `in` frame sebelum kunci tercapai. */
export const track = (f: number, keys: Key[]): Pose => {
  if (f <= keys[0].f) return keys[0].p;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f < b.f) {
      const len = Math.min(b.in ?? 8, b.f - a.f);
      return mixPose(a.p, b.p, ramp(f, b.f - len, b.f, easeInOut));
    }
  }
  return keys[keys.length - 1].p;
};

// ---------------------------------------------------------------- lengan
export const ARM = {
  turun: { raise: 0.1, fwd: 0, twist: 0, elbow: 0.15, hand: "rileks" } as ArmPose,
  pinggang: { raise: 0.55, fwd: 0.25, twist: -0.2, elbow: 1.9, hand: "kepal" } as ArmPose, // tangan di pinggang
  bisep: { raise: 1.4, fwd: -0.15, twist: 1.45, elbow: 2.25, hand: "kepal" } as ArmPose, // pamer bisep
  bisepSetengah: { raise: 0.9, fwd: -0.25, twist: 1.3, elbow: 1.8, hand: "kepal" } as ArmPose,
  tepukLengan: { raise: -0.15, fwd: -0.95, twist: -1.3, elbow: 1.75, hand: "buka" } as ArmPose, // menepuk lengan seberang
  angkatTinggi: { raise: 2.55, fwd: -0.35, twist: 0, elbow: 0.45, hand: "buka" } as ArmPose, // teriak, tangan ke atas
  kepalDagu: { raise: 0.32, fwd: -0.7, twist: -0.2, elbow: 2.45, hand: "kepal" } as ArmPose, // takut, kepalan di dagu
  peluk: { raise: 0.05, fwd: -1.05, twist: -0.7, elbow: 1.95, hand: "buka" } as ArmPose, // memeluk badan sendiri
  tutupMuka: { raise: 0.18, fwd: -1.35, twist: -0.35, elbow: 2.4, wrist: -0.3, hand: "buka" } as ArmPose,
  tunjuk: { raise: 0.25, fwd: -1.35, twist: 0.15, elbow: 0.5, wrist: 0.25, wristSide: 0.1, hand: "tunjuk" } as ArmPose,
  jempol: { raise: 0.2, fwd: -1.1, twist: 0, elbow: 1.35, hand: "jempol" } as ArmPose,
  pegangPerut: { raise: 0.08, fwd: -0.35, twist: -0.55, elbow: 1.75, hand: "buka" } as ArmPose,
  diLutut: { raise: 0.15, fwd: -0.7, twist: 0, elbow: 0.75, hand: "rileks" } as ArmPose, // tangan di paha saat duduk
  gelasPangku: { raise: 0.12, fwd: -0.5, twist: 0.2, elbow: 1.35, hand: "genggam" } as ArmPose,
  gelasMinum: { raise: 0.32, fwd: -1.2, twist: 0.25, elbow: 2.42, hand: "genggam" } as ArmPose,
  gelasAngkat: { raise: 0.45, fwd: -1.75, twist: 0, elbow: 0.9, hand: "genggam" } as ArmPose,
  pegangDepan: { raise: 0.1, fwd: -0.7, twist: 0.2, elbow: 1.45, hand: "genggam" } as ArmPose,
  gigit: { raise: 0.28, fwd: -1.0, twist: 0.35, elbow: 2.45, hand: "genggam" } as ArmPose,
};

// ---------------------------------------------------------------- kaki
export const LEG = {
  berdiri: { swing: 0, spread: 0.04, knee: 0 } as LegPose,
  kuda: { swing: -0.25, spread: 0.2, knee: 0.45 } as LegPose, // kuda-kuda pamer
  duduk: { swing: -1.5, spread: 0.12, knee: 1.5 } as LegPose,
  dudukLebar: { swing: -1.45, spread: 0.3, knee: 1.35 } as LegPose,
  jongkok: { swing: -1.05, spread: 0.22, knee: 1.9 } as LegPose, // jongkok takut di atas bangku
  tekuk: { swing: -0.95, spread: 0.12, knee: 1.6 } as LegPose, // kaki ditarik saat melompat
  jinjit: { swing: -0.35, spread: 0.08, knee: 0.75 } as LegPose,
};

/** Pose dasar untuk tokoh duduk di dudukan setinggi `seat`. */
export const seated = (p: Pose, seat: number): Pose => ({ ...p, sit: seat, legL: LEG.duduk, legR: LEG.duduk });
