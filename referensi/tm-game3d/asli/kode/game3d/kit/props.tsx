/**
 * Properti gaya Karakter 3D Game: gelas es teh (kaca, teh, es batu, sedotan), kerupuk, bangku kayu panjang,
 * dan anak kucing oranye 3D (badan, kepala, telinga, 4 kaki berjalan, ekor beruas, wajah dicat, bisa mengeong).
 * Titik asal benda pegangan = pusat genggaman, sumbu tegak = +y.
 */
import React from "react";
import * as THREE from "three";
import { paintCatBody, paintCatFace, paintKerupuk, paintPlanks, toTex } from "./paint";
import type { V3 } from "./motion";

const cache = new Map<string, THREE.Material>();
const mat = (k: string, make: () => THREE.Material) => {
  let m = cache.get(k);
  if (!m) {
    m = make();
    cache.set(k, m);
  }
  return m;
};

// ---------------------------------------------------------------- gelas es teh
export const EsTeh: React.FC<{ level?: number; splash?: number }> = ({ level = 0.8, splash = 0 }) => {
  const glass = mat("glass", () => new THREE.MeshStandardMaterial({ color: "#e8f4f4", transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0, depthWrite: false }));
  const tea = mat("tea", () => new THREE.MeshStandardMaterial({ color: "#b3561a", roughness: 0.25, transparent: true, opacity: 0.92 }));
  const ice = mat("ice", () => new THREE.MeshStandardMaterial({ color: "#f4fbff", transparent: true, opacity: 0.75, roughness: 0.1 }));
  const straw = mat("straw", () => new THREE.MeshStandardMaterial({ color: "#e8423a", roughness: 0.5 }));
  const H = 0.13;
  const h = H * level;
  return (
    <group position={[0, -0.03, 0]}>
      <mesh position={[0, h / 2 - H / 2 + 0.006, 0]} material={tea}>
        <cylinderGeometry args={[0.032 - 0.004 * (1 - level), 0.028, h, 12]} />
      </mesh>
      {[
        [0.012, 0.03, 0.008, 0.5],
        [-0.012, 0.025, -0.01, 1.2],
        [0.0, 0.045, 0.012, 2.1],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, -H / 2 + h - 0.012 + y * 0.2, z]} rotation={[r, r * 0.7, 0]} material={ice}>
          <boxGeometry args={[0.024, 0.024, 0.024]} />
        </mesh>
      ))}
      <mesh material={glass} castShadow>
        <cylinderGeometry args={[0.036, 0.031, H, 14, 1, true]} />
      </mesh>
      <mesh position={[0, -H / 2 + 0.003, 0]} material={glass}>
        <cylinderGeometry args={[0.031, 0.031, 0.006, 14]} />
      </mesh>
      <mesh position={[0.012, H * 0.42, 0.004]} rotation={[0, 0, -0.18]} material={straw} castShadow>
        <cylinderGeometry args={[0.0045, 0.0045, 0.2, 6]} />
      </mesh>
      {/* cipratan teh saat kaget */}
      {splash > 0
        ? [0, 1, 2, 3, 4].map((i) => {
            const a = i * 1.3;
            const t = splash;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.05 * t, H / 2 + 0.02 + 0.12 * t - 0.2 * t * t, Math.sin(a) * 0.05 * t]} material={tea} scale={1 - t * 0.6}>
                <sphereGeometry args={[0.011, 6, 5]} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

// ---------------------------------------------------------------- kerupuk
export const Kerupuk: React.FC<{ bite?: number }> = ({ bite = 0 }) => {
  const m = mat("kerupuk", () => {
    const t = toTex(paintKerupuk(), 6.6, 6.6);
    t.offset.set(0.5, 0.5);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
  });
  // keping bulat bergelombang; `bite` (0..3) = berapa gigitan sudah hilang di sisi atas
  const shape = React.useMemo(() => {
    const s = new THREE.Shape();
    const n = 60;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      let r = 0.075 + Math.sin(a * 9) * 0.004;
      for (let k = 0; k < Math.floor(bite); k++) {
        const c = 1.2 + k * 0.45;
        const d = Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c)));
        if (d < 0.32) r -= 0.028 * Math.cos((d / 0.32) * (Math.PI / 2));
      }
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    return s;
  }, [bite]);
  return (
    <mesh material={m} castShadow position={[0, 0, -0.004]}>
      <extrudeGeometry args={[shape, { depth: 0.008, bevelEnabled: false }]} />
    </mesh>
  );
};

// ---------------------------------------------------------------- bangku panjang
export const BENCH_H = 0.46;
export const Bench: React.FC<{ p: V3; len: number; yaw?: number; jolt?: number }> = ({ p, len, yaw = 0, jolt = 0 }) => {
  const wood = mat("benchwood", () => new THREE.MeshStandardMaterial({ map: toTex(paintPlanks("bench", "#7d4f2c", 2, 512, 128), 2, 1), roughness: 0.8 }));
  const leg = mat("benchleg", () => new THREE.MeshStandardMaterial({ map: toTex(paintPlanks("benchleg", "#6a4024", 1, 128, 256)), roughness: 0.85 }));
  return (
    <group position={[p[0], p[1] - jolt * 0.015, p[2]]} rotation={[0, yaw, jolt * 0.03]}>
      <mesh position={[0, BENCH_H - 0.025, 0]} material={wood} castShadow receiveShadow>
        <boxGeometry args={[len, 0.05, 0.34]} />
      </mesh>
      {[-1, 1].map((s) =>
        [-1, 1].map((t) => (
          <mesh key={`${s}${t}`} position={[s * (len / 2 - 0.12), (BENCH_H - 0.05) / 2, t * 0.12]} material={leg} castShadow receiveShadow>
            <boxGeometry args={[0.06, BENCH_H - 0.05, 0.06]} />
          </mesh>
        )),
      )}
      <mesh position={[0, 0.14, 0]} material={leg} castShadow>
        <boxGeometry args={[len - 0.2, 0.05, 0.035]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- anak kucing
export type CatPose = {
  pos: V3;
  yaw: number;
  walk: number; // fase jalan (naik terus saat berjalan), 0 = diam
  moving: number; // 0..1 kekuatan langkah
  sit: number; // 0 berdiri, 1 duduk
  headYaw: number;
  headPitch: number; // - mendongak
  meow: boolean;
  blink: boolean;
  tail: number; // fase kibas ekor
  lick?: number; // 0..1 kaki depan diangkat ke mulut
};

const catBodyCache: { g?: THREE.BufferGeometry } = {};
const catBody = () => {
  if (!catBodyCache.g) {
    const pts: [number, number][] = [
      [0, -0.08], [0.022, -0.077], [0.036, -0.065], [0.043, -0.045], [0.041, -0.018], [0.038, 0.008], [0.042, 0.032], [0.04, 0.055], [0.029, 0.07], [0, 0.078],
    ];
    const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 12, Math.PI, Math.PI * 2);
    g.rotateX(Math.PI / 2);
    catBodyCache.g = g;
  }
  return catBodyCache.g;
};

/** Ekor: ruas silinder meruncing di sepanjang kurva, sambungan bola, ujung lebih gelap. */
const Tail: React.FC<{ sway: number; sit: number; mat: THREE.Material; tip: THREE.Material }> = ({ sway, sit, mat: m, tip }) => {
  const up: V3[] = [[0, 0.015, -0.072], [sway * 0.012, 0.045, -0.1], [sway * 0.03, 0.09, -0.112], [sway * 0.045, 0.125, -0.1], [sway * 0.05 + 0.012, 0.142, -0.075]];
  const down: V3[] = [[0, -0.01, -0.075], [0.022, -0.04, -0.095], [0.05, -0.055, -0.075], [0.068, -0.058, -0.035], [0.066, -0.056, 0.005]];
  const ctrl = up.map((p, i) => new THREE.Vector3(...p).lerp(new THREE.Vector3(...down[i]), sit));
  const curve = new THREE.CatmullRomCurve3(ctrl);
  const N = 9;
  const pts = curve.getPoints(N);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dir = b.clone().sub(a);
    const len = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize());
    const r1 = 0.0115 - i * 0.0006;
    const r2 = 0.0115 - (i + 1) * 0.0006;
    const mm = i >= N - 2 ? tip : m;
    out.push(
      <group key={i} position={a} quaternion={q}>
        <mesh material={mm} castShadow position={[0, -len / 2, 0]}>
          <cylinderGeometry args={[r1, r2, len, 7]} />
        </mesh>
        <mesh material={mm}>
          <sphereGeometry args={[r1, 7, 5]} />
        </mesh>
      </group>,
    );
  }
  out.push(
    <mesh key="tip" position={pts[N]} material={tip}>
      <sphereGeometry args={[0.0062, 7, 5]} />
    </mesh>,
  );
  return <>{out}</>;
};

export const Kitten: React.FC<{ pose: CatPose; scale?: number }> = ({ pose, scale = 1 }) => {
  const face = (meow: boolean, blink: boolean) => mat(`catface-${meow}-${blink}`, () => new THREE.MeshStandardMaterial({ map: toTex(paintCatFace(meow, blink)), roughness: 0.85 }));
  const pink = mat("catpink", () => new THREE.MeshStandardMaterial({ color: "#e9a39a", roughness: 0.8 }));
  const plain = mat("catplain", () => new THREE.MeshStandardMaterial({ color: "#e39a4a", roughness: 0.9 }));
  const cream = mat("catcream", () => new THREE.MeshStandardMaterial({ color: "#f7e3c4", roughness: 0.9 }));
  const body = mat("catbody", () => new THREE.MeshStandardMaterial({ map: toTex(paintCatBody("cb")), roughness: 0.9 }));
  const tipMat = mat("cattip", () => new THREE.MeshStandardMaterial({ color: "#a85620", roughness: 0.9 }));
  const s = pose.sit;
  const legLen = 0.075;
  const stride = (k: number) => Math.sin(pose.walk + k) * 0.55 * pose.moving;
  const bodyY = legLen + 0.035 - s * 0.03 + Math.abs(Math.sin(pose.walk * 2)) * 0.006 * pose.moving;
  const lick = pose.lick ?? 0;
  return (
    <group position={pose.pos} rotation={[0, pose.yaw, 0]} scale={scale}>
      <group position={[0, bodyY, 0]} rotation={[-s * 0.55, 0, 0]}>
        {/* badan meruncing: dada besar, pinggang ramping, pinggul membulat */}
        <mesh geometry={catBody()} scale={[0.82, 0.95, 1]} material={body} castShadow receiveShadow />
        {[1, -1].map((sd) => (
          <mesh key={sd} position={[sd * 0.024, -0.006, -0.045 + s * 0.01]} scale={[0.65, 0.95, 1.1]} material={plain} castShadow>
            <sphereGeometry args={[0.028, 10, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 0.02, 0.06]} scale={[0.85, 0.9, 0.9]} material={plain} castShadow>
          <sphereGeometry args={[0.032, 10, 8]} />
        </mesh>
        {/* kaki depan */}
        {[1, -1].map((sd, i) => (
          <group key={`f${sd}`} position={[sd * 0.024, -0.01, 0.045]} rotation={[stride(i * Math.PI) + s * 0.55 - (sd === 1 ? lick * 2.2 : 0), 0, 0]}>
            <mesh position={[0, -legLen / 2, 0]} material={plain} castShadow>
              <cylinderGeometry args={[0.012, 0.011, legLen, 7]} />
            </mesh>
            <mesh position={[0, -legLen, 0.006]} scale={[1, 0.7, 1.3]} material={cream} castShadow>
              <sphereGeometry args={[0.013, 7, 5]} />
            </mesh>
          </group>
        ))}
        {/* kaki belakang */}
        {[1, -1].map((sd, i) => (
          <group key={`b${sd}`} position={[sd * 0.027, -0.005, -0.045]} rotation={[stride(i * Math.PI + Math.PI) - s * 0.9, 0, 0]}>
            <mesh position={[0, -legLen / 2, 0]} material={plain} castShadow>
              <cylinderGeometry args={[0.015, 0.011, legLen, 7]} />
            </mesh>
            <mesh position={[0, -legLen, 0.008]} scale={[1, 0.7, 1.4]} material={cream} castShadow>
              <sphereGeometry args={[0.013, 7, 5]} />
            </mesh>
          </group>
        ))}
        {/* ekor melengkung meruncing (tanda tanya saat berdiri, melingkar di lantai saat duduk) */}
        <Tail sway={Math.sin(pose.tail)} sit={s} mat={plain} tip={tipMat} />
        {/* kepala */}
        <group position={[0, 0.045, 0.07]} rotation={[pose.headPitch + s * 0.55, pose.headYaw, 0, "YXZ"]}>
          <mesh scale={[1.05, 0.95, 0.95]} material={face(pose.meow, pose.blink)} castShadow rotation={[0, -Math.PI / 2, 0]}>
            <sphereGeometry args={[0.045, 14, 10]} />
          </mesh>
          <mesh position={[0, -0.014, 0.034]} scale={[1.1, 0.75, 0.8]} material={cream}>
            <sphereGeometry args={[0.02, 8, 6]} />
          </mesh>
          {[1, -1].map((sd) => (
            <group key={sd} position={[sd * 0.027, 0.04, -0.006]} rotation={[-0.1, 0, -sd * 0.32]}>
              <mesh scale={[1, 1, 0.55]} material={plain} castShadow>
                <coneGeometry args={[0.021, 0.046, 5]} />
              </mesh>
              <mesh position={[0, 0.019, -0.002]} scale={[1, 1, 0.55]} material={tipMat}>
                <coneGeometry args={[0.007, 0.012, 5]} />
              </mesh>
              <mesh position={[0, -0.004, 0.007]} scale={[0.62, 0.78, 0.3]} material={pink}>
                <coneGeometry args={[0.021, 0.046, 5]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};
