/**
 * Bahan yang jatuh dalam slow-motion (cabai, bawang putih, bawang merah) dan percikan sambal.
 * - fall(): fisika sederhana (gravitasi, pantul, lalu rebah) yang dihitung ulang dari waktu simulasi,
 *   jadi tiap frame bisa dirender terpisah dan hasilnya tetap sama.
 * - SauceRibbon: pita sambal kental yang meliuk mengelilingi botol, kepala membulat, ekor meruncing,
 *   tetes yang terlepas dari kepala.
 */
import React, { useEffect, useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./core";
import { makeCalyxGeometry, makeChiliGeometry, makeCloveGeometry, makeShallotGeometry, makeStemGeometry } from "./geometry";

// ---------------- material ----------------
/** Kulit bawang merah: garis-garis tipis memanjang ungu-merah muda. */
const shallotSkin = (() => {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#d9b38f"); // ujung kering di atas
    grad.addColorStop(0.18, "#9c3a5a");
    grad.addColorStop(0.7, "#7a2343");
    grad.addColorStop(1, "#c98a7a");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 90; i++) {
      const x = random(`sh${i}`) * 512;
      g.strokeStyle = random(`shc${i}`) > 0.5 ? "rgba(255,190,210,0.35)" : "rgba(60,5,25,0.35)";
      g.lineWidth = 1 + random(`shw${i}`) * 3;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + (random(`shd${i}`) - 0.5) * 20, 256);
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const M = {
  chili: new THREE.MeshPhysicalMaterial({ color: "#c8120c", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.3, sheenColor: new THREE.Color("#ff6a3a") }),
  green: new THREE.MeshPhysicalMaterial({ color: "#2f6a1d", roughness: 0.5, clearcoat: 0.4, side: THREE.DoubleSide }),
  clove: new THREE.MeshPhysicalMaterial({ color: "#f1e6cf", roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color("#fff3df"), clearcoat: 0.25 }),
  shallot: new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: shallotSkin, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25, sheen: 0.4, sheenColor: new THREE.Color("#d97a95") }),
  sauce: new THREE.MeshPhysicalMaterial({ color: "#a3130a", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.02, emissive: new THREE.Color("#3a0400"), emissiveIntensity: 0.7 }),
  seed: new THREE.MeshStandardMaterial({ color: "#f0d48a", roughness: 0.5 }),
};
export const SAUCE_MATERIAL = M.sauce;

const G = {
  chili: makeChiliGeometry(),
  chiliStraight: makeChiliGeometry(0.12, 0.1),
  calyx: makeCalyxGeometry(),
  stem: makeStemGeometry(),
  clove: makeCloveGeometry(),
  shallot: makeShallotGeometry(),
  blob: new THREE.SphereGeometry(1, 28, 18),
};

export type Kind = "cabai" | "bawangPutih" | "bawangMerah";

/** Satu bahan; sumbu panjangnya Y lokal, pusat massa di tengah panjang. */
export const Ingredient: React.FC<{ kind: Kind; variant?: number }> = ({ kind, variant = 0 }) => {
  if (kind === "cabai") {
    return (
      <group position={[0, -0.54, 0]}>
        <mesh geometry={variant % 2 ? G.chiliStraight : G.chili} material={M.chili} castShadow />
        <mesh geometry={G.calyx} material={M.green} position={[0, 1.06, 0]} castShadow />
        <mesh geometry={G.stem} material={M.green} position={[0, 1.09, 0]} castShadow />
      </group>
    );
  }
  if (kind === "bawangPutih") {
    return <mesh geometry={G.clove} material={M.clove} position={[0, -0.24, 0]} castShadow />;
  }
  return <mesh geometry={G.shallot} material={M.shallot} position={[0, -0.33, 0]} castShadow />;
};

/** Setengah tebal saat rebah (untuk tinggi diam di lantai), per skala 1. */
const REST_HALF: Record<Kind, number> = { cabai: 0.1, bawangPutih: 0.07, bawangMerah: 0.19 };

export type Drop = {
  kind: Kind;
  p0: V3;
  v0: V3;
  spin: V3;
  rot0: V3;
  scale: number;
  variant?: number;
  /** tinggi lantai di bawahnya (0 = lantai studio, 0.12 = di atas alas putar). */
  floor?: number;
};

const G_ACC = -7.5;

/** Posisi + orientasi bahan pada waktu simulasi t (detik). Pantul dua kali, lalu rebah. */
export const fall = (d: Drop, t: number): { pos: V3; quat: THREE.Quaternion } => {
  const p = new THREE.Vector3(...d.p0);
  const v = new THREE.Vector3(...d.v0);
  const e = new THREE.Euler(...d.rot0, "XYZ");
  const spin = new THREE.Vector3(...d.spin);
  const rest = d.floor ?? 0;
  const half = REST_HALF[d.kind] * d.scale;
  let landed = -1;
  const dt = 1 / 240;
  const steps = Math.floor(Math.max(0, t) / dt);
  for (let i = 0; i < steps; i++) {
    v.y += G_ACC * dt;
    p.addScaledVector(v, dt);
    if (p.y < rest + half) {
      p.y = rest + half;
      if (landed < 0) landed = i * dt;
      if (v.y < 0) v.y = Math.abs(v.y) < 0.4 ? 0 : -v.y * 0.28;
      v.x *= 0.82;
      v.z *= 0.82;
      spin.multiplyScalar(0.7);
    }
    if (landed < 0 || i * dt - landed < 0.12) {
      e.x += spin.x * dt;
      e.y += spin.y * dt;
      e.z += spin.z * dt;
    }
  }
  const q = new THREE.Quaternion().setFromEuler(e);
  if (landed >= 0) {
    // rebah: sumbu panjang mendatar, arah hadap ikut putaran Y terakhir
    const yaw = e.y;
    const lie = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, Math.PI / 2, "YXZ"));
    if (d.kind === "bawangMerah") lie.setFromEuler(new THREE.Euler(0.25, yaw, 1.2, "YXZ"));
    const k = Math.min(1, (t - landed) / 0.35);
    q.slerp(lie, 1 - (1 - k) * (1 - k));
  }
  return { pos: [p.x, p.y, p.z], quat: q };
};

export const FallingIngredients: React.FC<{ drops: readonly Drop[]; t: number }> = ({ drops, t }) => (
  <>
    {drops.map((d, i) => {
      const s = fall(d, t);
      return (
        <group key={i} position={s.pos} quaternion={s.quat} scale={d.scale}>
          <Ingredient kind={d.kind} variant={d.variant} />
        </group>
      );
    })}
  </>
);

/** Membuat sekumpulan bahan jatuh yang tersebar rapi di sekitar produk. */
export const scatter = (seed: string, kinds: Kind[], n: number, around: { r: [number, number]; arc: [number, number]; y: [number, number] }, scale: number): Drop[] =>
  Array.from({ length: n }, (_, i) => {
    const R = (k: string) => random(`${seed}-${k}-${i}`);
    const a = around.arc[0] + (around.arc[1] - around.arc[0]) * ((i + 0.5 + (R("a") - 0.5) * 0.5) / n);
    const r = around.r[0] + (around.r[1] - around.r[0]) * R("r");
    return {
      kind: kinds[i % kinds.length],
      p0: [Math.sin(a) * r, around.y[0] + (around.y[1] - around.y[0]) * R("y"), Math.cos(a) * r],
      v0: [(R("vx") - 0.5) * 0.4, -0.4 - R("vy") * 0.6, (R("vz") - 0.5) * 0.4],
      spin: [(R("sx") - 0.5) * 6, (R("sy") - 0.5) * 3, (R("sz") - 0.5) * 6],
      rot0: [R("rx") * 6, R("ry") * 6, R("rz") * 6],
      scale: scale * (0.85 + R("s") * 0.3),
      variant: i,
    };
  });

// ---------------- pita sambal ----------------
export type RibbonSpec = { points: V3[]; radius: number; length: number };

/**
 * Pita sambal di sepanjang kurva. head = posisi kepala (0..1+), panjang pita = spec.length (dalam 0..1).
 * t = waktu simulasi untuk goyang permukaan dan tetes yang lepas.
 */
export const SauceRibbon: React.FC<{ spec: RibbonSpec; head: number; t: number; drops?: number; seed?: string }> = ({ spec, head, t, drops = 34, seed = "rb" }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(spec.points.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [spec]);
  const frames = useMemo(() => curve.computeFrenetFrames(400, false), [curve]);
  const geo = useMemo(() => {
    const N = 140;
    const RS = 20;
    const tail = head - spec.length;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      const u = Math.min(1, Math.max(0, tail + s * spec.length));
      const c = curve.getPointAt(u).addScaledVector(frames.normals[Math.min(400, Math.round(u * 400))], 0.05 * Math.sin(s * 11 + t * 5) * spec.radius * 8);
      const fi = Math.min(400, Math.round(u * 400));
      const n = frames.normals[fi];
      const b = frames.binormals[fi];
      const cap = s > 0.93 ? Math.sqrt(Math.max(0, 1 - ((s - 0.93) / 0.07) ** 2)) : 1;
      const tailCap = s < 0.05 ? Math.sqrt(Math.max(0, 1 - ((0.05 - s) / 0.05) ** 2)) : 1;
      const wob = 1 + 0.2 * Math.sin(s * 17 - t * 6) + 0.08 * Math.sin(s * 43 + t * 2) + 0.45 * Math.pow(Math.max(0, Math.sin(s * 9 - t * 4)), 4);
      const r = spec.radius * (0.22 + 0.78 * Math.pow(s, 0.6)) * cap * tailCap * wob;
      for (let j = 0; j <= RS; j++) {
        const a = (j / RS) * Math.PI * 2;
        const flat = 0.75; // pita sedikit pipih, terasa cair
        const off = n.clone().multiplyScalar(Math.cos(a) * r).add(b.clone().multiplyScalar(Math.sin(a) * r * flat));
        pos.push(c.x + off.x, c.y + off.y, c.z + off.z);
      }
    }
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < RS; j++) {
        const a = i * (RS + 1) + j;
        const b2 = a + RS + 1;
        idx.push(a, b2, a + 1, b2, b2 + 1, a + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [curve, frames, head, spec.length, spec.radius, t]);
  useEffect(() => () => geo.dispose(), [geo]);

  // tetes yang lepas dari kepala: lahir di sepanjang lintasan kepala, lalu terbang balistik
  const blobs = useMemo(() => {
    const out: { p: V3; r: number; q: THREE.Quaternion; sy: number }[] = [];
    for (let i = 0; i < drops; i++) {
      const R = (k: string) => random(`${seed}-${k}-${i}`);
      const born = 0.08 + (i / drops) * 0.9; // posisi kepala saat lahir
      if (head < born) continue;
      const age = (head - born) * 2.2 + R("age") * 0.05;
      const c = curve.getPointAt(Math.min(1, born));
      const tan = curve.getTangentAt(Math.min(1, born));
      const side = new THREE.Vector3(R("x") - 0.5, R("y") - 0.3, R("z") - 0.5).normalize();
      const v = tan.clone().multiplyScalar(1.2 + R("v") * 1.4).add(side.multiplyScalar(0.9 + R("w") * 0.9));
      const p = c.clone().addScaledVector(v, age).add(new THREE.Vector3(0, -2.2 * age * age, 0));
      const vel = v.clone().add(new THREE.Vector3(0, -4.4 * age, 0));
      const r = (0.018 + R("r") ** 2 * 0.07) * Math.max(0, 1 - age * 0.35);
      if (r <= 0.004 || p.y < 0.02) continue;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vel.clone().normalize());
      out.push({ p: [p.x, p.y, p.z], r, q, sy: 1 + Math.min(1.6, vel.length() * 0.35) });
    }
    return out;
  }, [curve, head, drops, seed]);

  return (
    <>
      {head > 0 ? <mesh geometry={geo} material={M.sauce} castShadow /> : null}
      {blobs.map((b, i) => (
        <mesh key={i} geometry={G.blob} material={i % 6 === 5 ? M.seed : M.sauce} position={b.p} quaternion={b.q} scale={[b.r, b.r * (i % 6 === 5 ? 0.5 : b.sy), b.r]} castShadow />
      ))}
    </>
  );
};

