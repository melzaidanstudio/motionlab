/**
 * Kamera cutscene game: daftar shot (posisi/target/fov awal -> akhir, dorong pelan di dalam shot),
 * pindah shot dengan "whip" (kamera menyapu cepat ke samping + blur arah gerak) atau "zoom punch"
 * (fov menyempit cepat dengan pantulan) untuk close-up reaksi. Tidak ada potong keras tanpa gerak.
 */
import React, { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { easeInOut, lerp, mix3, ramp, type V3 } from "./motion";

export type Shot = {
  from: number; // frame mulai
  pos: [V3, V3]; // posisi kamera awal, akhir shot
  look: [V3, V3]; // titik tatap awal, akhir
  fov: [number, number];
  punch?: { at: number; fov: number; look?: V3; len?: number }; // zoom cepat ke reaksi
  shake?: { at: number; len: number; amp: number }[];
  whipDir?: 1 | -1; // arah sapuan saat MASUK ke shot ini
};

export const WHIP = 8; // panjang total sapuan (frame), setengah keluar + setengah masuk

export type CamState = { pos: V3; look: V3; fov: number; blur: number; roll: number };

const shotAt = (shots: Shot[], f: number) => {
  let i = 0;
  while (i < shots.length - 1 && f >= shots[i + 1].from) i++;
  return i;
};

const inside = (s: Shot, end: number, f: number): CamState => {
  const t = ramp(f, s.from, end, (x) => x);
  const tt = easeInOut(t) * 0.5 + t * 0.5;
  let pos = mix3(s.pos[0], s.pos[1], tt);
  let look = mix3(s.look[0], s.look[1], tt);
  let fov = lerp(s.fov[0], s.fov[1], tt);
  if (s.punch) {
    const len = s.punch.len ?? 6;
    const k = ramp(f, s.punch.at, s.punch.at + len, (x) => {
      // naik cepat, sedikit lewat, lalu mantap
      const o = 1 - Math.pow(1 - x, 3);
      return o + Math.sin(x * Math.PI) * 0.12;
    });
    fov = lerp(fov, s.punch.fov, k);
    if (s.punch.look) look = mix3(look, s.punch.look, Math.min(1, k));
  }
  for (const sh of s.shake ?? []) {
    const u = f - sh.at;
    if (u >= 0 && u < sh.len) {
      const a = sh.amp * (1 - u / sh.len);
      pos = [pos[0] + Math.sin(u * 2.7) * a, pos[1] + Math.sin(u * 3.9 + 1) * a, pos[2]];
    }
  }
  // napas kamera genggam kecil
  pos = [pos[0] + Math.sin(f * 0.05) * 0.008, pos[1] + Math.sin(f * 0.037) * 0.006, pos[2]];
  return { pos, look, fov, blur: 0, roll: 0 };
};

/** Arah sapuan (kanan kamera) untuk memutar titik tatap. */
const sideOf = (pos: V3, look: V3): V3 => {
  const d = new THREE.Vector3(look[0] - pos[0], 0, look[2] - pos[2]).normalize();
  return [-d.z, 0, d.x];
};

export const camAt = (shots: Shot[], f: number, total: number): CamState => {
  const i = shotAt(shots, f);
  const s = shots[i];
  const end = i < shots.length - 1 ? shots[i + 1].from : total;
  const base = inside(s, end, f);
  const half = WHIP / 2;
  // keluar: menyapu menjelang shot berikutnya
  if (i < shots.length - 1 && f > end - half) {
    const k = ramp(f, end - half, end, (x) => x * x);
    const dir = shots[i + 1].whipDir ?? 1;
    const sd = sideOf(base.pos, base.look);
    const dist = Math.hypot(base.look[0] - base.pos[0], base.look[2] - base.pos[2]);
    const look: V3 = [base.look[0] + sd[0] * dir * dist * 1.1 * k, base.look[1], base.look[2] + sd[2] * dir * dist * 1.1 * k];
    return { ...base, look, blur: k, roll: dir * 0.05 * k };
  }
  // masuk: datang dari sisi berlawanan, melambat
  if (i > 0 && f < s.from + half) {
    const k = 1 - ramp(f, s.from, s.from + half, (x) => 1 - (1 - x) * (1 - x));
    const dir = s.whipDir ?? 1;
    const sd = sideOf(base.pos, base.look);
    const dist = Math.hypot(base.look[0] - base.pos[0], base.look[2] - base.pos[2]);
    const look: V3 = [base.look[0] - sd[0] * dir * dist * 1.1 * k, base.look[1], base.look[2] - sd[2] * dir * dist * 1.1 * k];
    return { ...base, look, blur: k, roll: -dir * 0.05 * k };
  }
  return base;
};

/**
 * Pasang ke kamera R3F tiap frame. `fill` = lampu pengisi lembut dari arah kamera (seperti cutscene game:
 * wajah yang menghadap kamera tidak pernah gelap total walau di bawah atap).
 */
export const CutsceneCamera: React.FC<{ state: CamState; fill?: number }> = ({ state, fill = 0.55 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const light = useMemo(() => new THREE.DirectionalLight("#fff1dc", fill), []);
  light.intensity = fill;
  light.position.set(state.pos[0], state.pos[1] + 0.4, state.pos[2]);
  light.target.position.set(...state.look);
  light.target.updateMatrixWorld();
  useFrame(() => {
    camera.position.set(...state.pos);
    camera.fov = state.fov;
    camera.near = 0.05;
    camera.far = 120;
    camera.up.set(Math.sin(state.roll), Math.cos(state.roll), 0);
    camera.lookAt(...state.look);
    camera.updateProjectionMatrix();
  }, -1);
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};
