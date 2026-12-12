/**
 * Jalur terbang kertas: titik kendali + frame tiba di tiap titik.
 * - posisi: kurva Catmull-Rom sentripetal melewati semua titik;
 * - waktu: interpolasi kubik monoton (frame -> parameter kurva), jadi kecepatan halus tanpa sentakan;
 * - arah: depan = tangen; atas = transport sejajar (aman untuk loop vertikal) + miring saat berbelok.
 * Semua dihitung sekali di awal dan hanya bergantung pada nomor frame.
 */
import * as THREE from "three";
import { clamp, type V3 } from "./motion";

export type FlightKey = { at: V3; f: number };

/** Interpolasi kubik monoton Fritsch-Carlson. */
const monotone = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m.push(d[0]);
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
  m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
};

export type Flight = {
  start: number;
  end: number;
  pos: (f: number) => V3;
  quat: (f: number) => THREE.Quaternion;
  forward: (f: number) => V3;
};

export const makeFlight = (keys: FlightKey[], bankGain = 9, maxBank = 0.75): Flight => {
  const curve = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.at)), false, "centripetal", 0.5);
  const n = keys.length;
  const tOf = monotone(
    keys.map((k) => k.f),
    keys.map((_, i) => i / (n - 1)),
  );
  // frame orientasi di sepanjang kurva
  const N = 1400;
  const ups: THREE.Vector3[] = [];
  const fws: THREE.Vector3[] = [];
  let up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= N; i++) {
    const fw = curve.getTangent(i / N).normalize();
    up = up.sub(fw.clone().multiplyScalar(up.dot(fw))).normalize();
    ups.push(up.clone());
    fws.push(fw);
  }
  // kemiringan (bank) dari laju belok horizontal, dihaluskan
  const bank: number[] = [];
  for (let i = 0; i <= N; i++) {
    const a = fws[Math.max(0, i - 6)];
    const b = fws[Math.min(N, i + 6)];
    const ha = Math.atan2(a.x, -a.z);
    const hb = Math.atan2(b.x, -b.z);
    let dh = hb - ha;
    while (dh > Math.PI) dh -= Math.PI * 2;
    while (dh < -Math.PI) dh += Math.PI * 2;
    const horiz = Math.min(1 - a.y * a.y, 1 - b.y * b.y);
    bank.push(clamp(dh * bankGain * horiz, -maxBank, maxBank));
  }
  const sm: number[] = bank.map((_, i) => {
    let s = 0;
    let c = 0;
    for (let k = -20; k <= 20; k++) {
      const j = Math.min(N, Math.max(0, i + k));
      s += bank[j];
      c++;
    }
    return s / c;
  });
  const at = (f: number) => clamp(tOf(f));
  const idx = (t: number) => Math.round(t * N);
  return {
    start: keys[0].f,
    end: keys[n - 1].f,
    pos: (f) => {
      const p = curve.getPoint(at(f));
      return [p.x, p.y, p.z];
    },
    forward: (f) => {
      const v = fws[idx(at(f))];
      return [v.x, v.y, v.z];
    },
    quat: (f) => {
      const i = idx(at(f));
      const fw = fws[i];
      const u = ups[i].clone().applyAxisAngle(fw, sm[i]);
      const right = new THREE.Vector3().crossVectors(fw, u).normalize();
      const u2 = new THREE.Vector3().crossVectors(right, fw).normalize();
      const back = fw.clone().negate();
      const m = new THREE.Matrix4().makeBasis(right, u2, back);
      return new THREE.Quaternion().setFromRotationMatrix(m);
    },
  };
};
