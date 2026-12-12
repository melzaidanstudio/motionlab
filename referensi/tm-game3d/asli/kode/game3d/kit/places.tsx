/**
 * Tempat gaya Karakter 3D Game: gang kampung dengan warung, dibangun dari kotak/silinder sederhana
 * bertekstur dicat (seperti level game konsol lama), plus rig matahari.
 *
 * Tata letak WarungGang (meter, +z = ke arah gang/kamera depan, gang memanjang di sumbu x):
 *   tembok belakang warung z=-2.3 (x -3..1.6), meja etalase z=-1.35, bangku panjang z=-0.55,
 *   atap seng miring 2.55 -> 2.3 sampai z=0.85 dengan tiang di x=-2.95 dan 2.62,
 *   rumah tetangga kanan (x 1.6..6, dinding di z=-1.7), tiang listrik (2.5, 1.2) dengan kabel kusut,
 *   motor parkir (2.9, 2.4), gerobak bakso (-3.6, 1.5), tembok seberang gang z=3.9.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { paintStencil, paintGround, paintPlanks, paintSachets, paintSign, paintSky, paintTin, paintWall, paintZinc, toTex } from "./paint";
import type { V3 } from "./motion";

const cache = new Map<string, THREE.Material>();
const M = (k: string, make: () => THREE.Material) => {
  let m = cache.get(k);
  if (!m) {
    m = make();
    cache.set(k, m);
  }
  return m;
};
const tex = (c: HTMLCanvasElement, rx = 1, ry = 1) => toTex(c, rx, ry);
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });

// ---------------------------------------------------------------- cahaya
export type Sun = { dir: V3; color: string; power: number; sky: string; ground: string; ambient: number; haze: string };
export const SIANG: Sun = { dir: [3.5, 7, 5.5], color: "#ffe1b0", power: 3.1, sky: "#cfe3ff", ground: "#a88a62", ambient: 1.4, haze: "#efe3c8" };
export const SORE: Sun = { dir: [6, 3.2, 4], color: "#ffb36b", power: 3.0, sky: "#f6cfa0", ground: "#8a6040", ambient: 0.9, haze: "#f3c99a" };

/** Matahari keras-hangat + bayangan lembut + langit; `focus` = pusat aksi supaya peta bayangan tajam di sana. */
export const SunRig: React.FC<{ sun: Sun; focus: V3 }> = ({ sun, focus }) => {
  const scene = useThree((s) => s.scene);
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight(sun.color, sun.power);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera;
    c.left = -6;
    c.right = 6;
    c.top = 6;
    c.bottom = -6;
    c.near = 0.5;
    c.far = 30;
    l.shadow.radius = 4;
    l.shadow.bias = -0.0005;
    l.shadow.normalBias = 0.025;
    return l;
  }, []);
  light.color.set(sun.color);
  light.intensity = sun.power;
  light.position.set(focus[0] + sun.dir[0], focus[1] + sun.dir[1], focus[2] + sun.dir[2]);
  light.target.position.set(...focus);
  light.target.updateMatrixWorld();
  useLayoutEffect(() => {
    scene.fog = new THREE.Fog(sun.haze, 16, 48);
  }, [scene, sun.haze]);
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
      <hemisphereLight args={[sun.sky, sun.ground, sun.ambient]} />
      {/* pantulan hangat dari jalan, mengisi bayangan wajah */}
      <directionalLight position={[focus[0] - 2, focus[1] - 1.5, focus[2] + 4]} intensity={0.45} color="#ffd9a8" />
    </>
  );
};

// ---------------------------------------------------------------- bagian kecil
const Box: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: V3; shadow?: boolean }> = ({ p, s, m, r = [0, 0, 0], shadow = true }) => (
  <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow>
    <boxGeometry args={s} />
  </mesh>
);
const Cyl: React.FC<{ p: V3; r: number; r2?: number; h: number; m: THREE.Material; rot?: V3; seg?: number }> = ({ p, r, r2, h, m, rot = [0, 0, 0], seg = 10 }) => (
  <mesh position={p} rotation={rot} material={m} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
  </mesh>
);

/** Kabel listrik melengkung (catenary sederhana) dari a ke b. */
export const Cable: React.FC<{ a: V3; b: V3; sag: number; r?: number }> = ({ a, b, sag, r = 0.012 }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * sag * t * (1 - t), a[2] + (b[2] - a[2]) * t));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 4, false);
  }, [a, b, sag, r]);
  return <mesh geometry={geo} material={M("cable", () => std({ color: "#1b1b1d", roughness: 0.6 }))} castShadow />;
};

export const Wheel: React.FC<{ p: V3; r: number; w: number; rot?: V3 }> = ({ p, r, w, rot = [0, 0, Math.PI / 2] }) => (
  <group position={p} rotation={rot}>
    <mesh material={M("tyre", () => std({ color: "#1f1f20", roughness: 0.95 }))} castShadow>
      <cylinderGeometry args={[r, r, w, 14]} />
    </mesh>
    <mesh material={M("rim", () => std({ color: "#b8bcbf", roughness: 0.35, metalness: 0.6 }))}>
      <cylinderGeometry args={[r * 0.62, r * 0.62, w + 0.01, 10]} />
    </mesh>
  </group>
);

/** Motor bebek sederhana (body plastik, jok hitam, setang, spion). */
export const Motor: React.FC<{ p: V3; yaw: number; color?: string }> = ({ p, yaw, color = "#b3262a" }) => {
  const body = M("motorbody" + color, () => std({ color, roughness: 0.35, metalness: 0.1 }));
  const black = M("motorblack", () => std({ color: "#232325", roughness: 0.6 }));
  const chrome = M("chrome", () => std({ color: "#c9cdd0", roughness: 0.25, metalness: 0.8 }));
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Wheel p={[0, 0.27, 0.62]} r={0.27} w={0.08} />
      <Wheel p={[0, 0.27, -0.62]} r={0.27} w={0.09} />
      <Box p={[0, 0.5, -0.25]} s={[0.3, 0.32, 0.75]} m={body} />
      <Box p={[0, 0.72, -0.3]} s={[0.28, 0.1, 0.62]} m={black} />
      <Box p={[0, 0.42, 0.2]} s={[0.16, 0.1, 0.4]} m={black} />
      <Box p={[0, 0.7, 0.45]} s={[0.32, 0.5, 0.16]} m={body} r={[-0.25, 0, 0]} />
      <Cyl p={[0, 0.55, 0.6]} r={0.025} h={0.6} m={chrome} rot={[-0.35, 0, 0]} />
      <Box p={[0, 1.0, 0.52]} s={[0.24, 0.16, 0.14]} m={body} r={[-0.3, 0, 0]} />
      <Cyl p={[0, 1.02, 0.5]} r={0.015} h={0.66} m={black} rot={[0, 0, Math.PI / 2]} />
      <Box p={[0, 0.98, 0.6]} s={[0.12, 0.08, 0.04]} m={M("lamp", () => std({ color: "#fff6d6", emissive: "#ffe9a8", emissiveIntensity: 0.3 }))} r={[-0.3, 0, 0]} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Cyl p={[s * 0.25, 1.15, 0.47]} r={0.006} h={0.22} m={black} rot={[0, 0, s * 0.3]} />
          <Box p={[s * 0.29, 1.27, 0.47]} s={[0.08, 0.05, 0.015]} m={chrome} />
        </group>
      ))}
      <Cyl p={[0.14, 0.32, -0.5]} r={0.035} h={0.5} m={chrome} rot={[Math.PI / 2 - 0.15, 0, 0]} />
    </group>
  );
};

/** Gerobak bakso: kotak kayu, etalase kaca, panci, atap kain, roda sepeda. */
export const Gerobak: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => {
  const wood = M("gerobakwood", () => std({ map: tex(paintPlanks("gerobak", "#2d6a8a", 4)) }));
  const glass = M("gerobakglass", () => std({ color: "#dff2f4", transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false }));
  const steel = M("steel", () => std({ color: "#c3c7c9", roughness: 0.3, metalness: 0.7 }));
  const sign = M("baksosign", () => std({ map: tex(paintSign([{ text: "BAKSO MANTAP", size: 120, color: "#c62b26" }], "#f4e9cf")) }));
  const canopy = M("canopy", () => std({ color: "#d9442f", side: THREE.DoubleSide }));
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Box p={[0, 0.65, 0]} s={[1.2, 0.6, 0.55]} m={wood} />
      <mesh position={[0, 0.65, 0.278]} material={sign}>
        <planeGeometry args={[1.1, 0.27]} />
      </mesh>
      <Box p={[-0.15, 1.17, 0]} s={[0.8, 0.44, 0.5]} m={glass} shadow={false} />
      <Cyl p={[0.42, 1.08, 0]} r={0.14} h={0.26} m={steel} seg={14} />
      <Cyl p={[0.42, 1.23, 0]} r={0.15} r2={0.15} h={0.03} m={steel} seg={14} />
      {[-0.45, 0.45].map((x) => (
        <Cyl key={x} p={[x, 1.6, 0]} r={0.015} h={0.9} m={steel} />
      ))}
      <mesh position={[0, 2.05, 0]} rotation={[0, 0, 0]} material={canopy} castShadow>
        <boxGeometry args={[1.35, 0.03, 0.75]} />
      </mesh>
      <Wheel p={[0, 0.32, 0.33]} r={0.32} w={0.05} rot={[Math.PI / 2, 0, 0]} />
      <Wheel p={[0, 0.32, -0.33]} r={0.32} w={0.05} rot={[Math.PI / 2, 0, 0]} />
      <Cyl p={[-0.75, 0.75, 0]} r={0.02} h={0.6} m={steel} rot={[0, 0, Math.PI / 2]} />
      <Cyl p={[0.6, 0.18, 0]} r={0.02} h={0.36} m={steel} />
    </group>
  );
};

/** Rumah latar sederhana: dinding bercat + atap genteng pelana. */
const House: React.FC<{ p: V3; w: number; d: number; h: number; color: string; yaw?: number }> = ({ p, w, d, h, color, yaw = 0 }) => {
  const wall = M("house" + color, () => std({ map: tex(paintWall("h" + color, color, 0.95, 512, 256), Math.max(1, w / 3), 1) }));
  const roof = M("genteng", () => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#a6492c";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      g.fillStyle = "rgba(60,20,10,0.5)";
      g.fillRect(0, y, 256, 6);
      for (let x = (y / 32) % 2 ? 16 : 0; x < 256; x += 32) {
        g.fillStyle = "rgba(255,200,170,0.15)";
        g.fillRect(x + 4, y + 8, 22, 20);
      }
    }
    return std({ map: toTex(c, 4, 2) });
  });
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Box p={[0, h / 2, 0]} s={[w, h, d]} m={wall} />
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, h + 0.245 * d, (s * d) / 4]} rotation={[-s * 0.75, 0, 0]} material={roof} castShadow receiveShadow>
          <boxGeometry args={[w + 0.4, 0.06, d * 0.72]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- set lengkap
export const WarungGang: React.FC<{ sachetSway?: number }> = ({ sachetSway = 0 }) => {
  const scene = useThree((s) => s.scene);
  const sky = useMemo(() => {
    const t = toTex(paintSky());
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  }, []);
  useLayoutEffect(() => {
    scene.background = new THREE.Color("#a9cdef");
  }, [scene]);
  const ground = M("ground", () => std({ map: tex(paintGround("gang"), 5, 5) }));
  const backWall = M("backwall", () => std({ map: tex(paintWall("warung", "#3e8c6c", 0.4), 1, 1) }));
  const sideWall = M("sidewall", () => std({ map: tex(paintWall("tetangga", "#e8d68e", 0.95), 1.5, 1) }));
  const farWall = M("farwall", () => std({ map: tex(paintWall("seberang", "#e7e1d3", 0.5), 3, 1) }));
  const plainWall = M("plainwall", () => std({ map: tex(paintWall("polos"), 2, 1) }));
  const zinc = M("zinc", () => std({ map: tex(paintZinc("atap"), 3, 2), roughness: 0.55, metalness: 0.3, side: THREE.DoubleSide }));
  const counterWood = M("counter", () => std({ map: tex(paintPlanks("etalase", "#9a6a3e", 3), 2, 1) }));
  const post = M("post", () => std({ map: tex(paintPlanks("tiang", "#6f4a2a", 1, 128, 512)) }));
  const glass = M("etalaseglass", () => std({ color: "#e6f3f3", transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }));
  const tinSide = M("tin", () => std({ map: tex(paintTin()), roughness: 0.4, metalness: 0.3 }));
  const sachet = M("sachet", () => std({ map: tex(paintSachets("s")), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
  const sign = M("warungsign", () =>
    std({
      map: tex(
        paintSign(
          [
            { text: "WARUNG BU TINI", size: 118, color: "#fff3cf" },
            { text: "ES TEH • KOPI • GORENGAN", size: 62, color: "#ffd24a" },
          ],
          "#1f5f9c",
        ),
      ),
    }),
  );
  const stencil = M("stencil", () =>
    std({
      map: tex(paintStencil(["SEDOT WC", "0812-XXXX-XXX"])),
      transparent: true,
      alphaTest: 0.3,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  const concrete = M("concrete", () => std({ color: "#9b9890", roughness: 0.95 }));
  const door = M("door", () => std({ map: tex(paintPlanks("pintu", "#5b3a22", 6, 256, 512)) }));
  const window = M("window", () => std({ color: "#2d3b40", roughness: 0.2, metalness: 0.3 }));
  const frame = M("frame", () => std({ color: "#f1ede2" }));
  const pot = M("pot", () => std({ color: "#b5562f" }));
  const leaf = M("leaf", () => std({ color: "#3f7d35", roughness: 0.8 }));
  const shelf = M("shelf", () => std({ color: "#5d3c22" }));
  const goods = ["#d23b2f", "#f0c330", "#2f6db5", "#e9e4d6", "#3a8f4a", "#e07a1f"].map((c) => M("goods" + c, () => std({ color: c, roughness: 0.6 })));
  const jar = M("jar", () => std({ color: "#f2f0e8", transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false }));
  const lid = M("jarlid", () => std({ color: "#d53a2f", roughness: 0.5 }));
  const thermos = M("thermos", () => std({ color: "#2a7fbf", roughness: 0.35 }));

  return (
    <group>
      {/* langit (kubah) */}
      <mesh scale={[60, 60, 60]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshBasicMaterial map={sky} side={THREE.BackSide} fog={false} />
      </mesh>
      {/* jalan gang */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={ground} receiveShadow>
        <planeGeometry args={[40, 40]} />
      </mesh>
      {/* lantai warung (cor lebih tinggi sedikit) */}
      <Box p={[-0.7, 0.02, -1.2]} s={[4.8, 0.04, 2.4]} m={concrete} />

      {/* tembok belakang warung + rak */}
      <Box p={[-0.7, 1.3, -2.4]} s={[4.8, 2.6, 0.2]} m={backWall} />
      {[0.95, 1.35, 1.75].map((y) => (
        <group key={y}>
          <Box p={[-0.9, y, -2.18]} s={[2.6, 0.04, 0.26]} m={shelf} />
          {Array.from({ length: 11 }, (_, i) => (
            <Box key={i} p={[-2.05 + i * 0.23, y + 0.1, -2.18]} s={[0.15, 0.16 + ((i * 7) % 5) * 0.02, 0.14]} m={goods[(i + Math.round(y * 10)) % goods.length]} />
          ))}
        </group>
      ))}
      {/* tembok samping kiri warung */}
      <Box p={[-3.2, 1.3, -0.8]} s={[0.2, 2.6, 3.4]} m={plainWall} />

      {/* etalase / meja warung */}
      <Box p={[-0.85, 0.48, -1.38]} s={[2.9, 0.92, 0.5]} m={counterWood} />
      <Box p={[-0.85, 0.955, -1.38]} s={[3.0, 0.035, 0.56]} m={M("countertop", () => std({ color: "#e9e2d2", roughness: 0.5 }))} />
      {/* kaleng kerupuk + toples + termos di atas meja */}
      {[-2.0, -1.55].map((x) => (
        <group key={x}>
          <Box p={[x, 1.15, -1.42]} s={[0.36, 0.36, 0.36]} m={tinSide} />
          <Box p={[x, 1.335, -1.42]} s={[0.34, 0.01, 0.34]} m={glass} shadow={false} />
        </group>
      ))}
      {[-0.95, -0.7, -0.45].map((x, i) => (
        <group key={x}>
          <Cyl p={[x, 1.08, -1.45]} r={0.09} h={0.22} m={jar} seg={12} />
          <Cyl p={[x, 1.2, -1.45]} r={0.07} h={0.03} m={lid} seg={12} />
          <Cyl p={[x, 1.03, -1.45]} r={0.075} h={0.1} m={goods[(i + 1) % goods.length]} seg={10} />
        </group>
      ))}
      <Cyl p={[0.15, 1.12, -1.45]} r={0.08} h={0.3} m={thermos} seg={12} />
      <Cyl p={[0.15, 1.29, -1.45]} r={0.05} h={0.05} m={M("thermostop", () => std({ color: "#e9e2d2" }))} seg={10} />

      {/* tiang + balok + atap seng */}
      {[-2.95, 2.62].map((x) => (
        <Box key={x} p={[x, 1.17, 0.85]} s={[0.12, 2.34, 0.12]} m={post} />
      ))}
      <Box p={[-0.2, 2.33, 0.85]} s={[5.75, 0.14, 0.14]} m={post} />
      <mesh position={[-0.24, 2.45, -0.75]} rotation={[0.08, 0, 0]} material={zinc} castShadow receiveShadow>
        <boxGeometry args={[5.98, 0.03, 3.5]} />
      </mesh>
      {/* papan nama di balok depan */}
      <mesh position={[-0.6, 2.62, 0.93]} rotation={[-0.05, 0, 0]} material={sign} castShadow>
        <boxGeometry args={[2.6, 0.62, 0.04]} />
      </mesh>
      {/* renceng sachet menggantung, berayun */}
      {[-2.45, -2.27, -2.09].map((x, i) => (
        <mesh key={x} position={[x, 1.92, 0.78]} rotation={[Math.sin(sachetSway + i) * 0.06, 0, Math.sin(sachetSway * 0.8 + i * 2) * 0.05]} material={sachet}>
          <planeGeometry args={[0.16, 0.75]} />
        </mesh>
      ))}

      {/* rumah tetangga kanan: dinding kuning, pintu, jendela berteralis, pot */}
      <Box p={[3.9, 1.5, -1.8]} s={[4.6, 3.0, 0.2]} m={sideWall} />
      <Box p={[1.62, 1.5, -1.0]} s={[0.2, 3.0, 1.8]} m={sideWall} />
      <Box p={[2.7, 1.05, -1.69]} s={[0.9, 2.1, 0.06]} m={door} />
      {/* iklan sablon di dinding samping (nomor fiktif) */}
      <mesh position={[1.511, 1.45, -1.0]} rotation={[0, -Math.PI / 2, 0]} material={stencil}>
        <planeGeometry args={[1.3, 0.65]} />
      </mesh>
      <Box p={[4.3, 1.55, -1.69]} s={[1.3, 0.95, 0.04]} m={frame} />
      <Box p={[4.3, 1.55, -1.67]} s={[1.18, 0.83, 0.04]} m={window} />
      {[-0.4, -0.2, 0, 0.2, 0.4].map((dx) => (
        <Box key={dx} p={[4.3 + dx, 1.55, -1.62]} s={[0.025, 0.85, 0.025]} m={frame} />
      ))}
      <House p={[4.2, 0, -5.0]} w={5} d={6} h={3.1} color="#e8d68e" />
      {[3.4, 5.4].map((x) => (
        <group key={x}>
          <Cyl p={[x, 0.18, -1.45]} r={0.17} r2={0.12} h={0.36} m={pot} seg={10} />
          {[0, 1, 2, 3, 4].map((k) => (
            <mesh key={k} position={[x + Math.cos(k * 1.3) * 0.12, 0.55 + (k % 2) * 0.1, -1.45 + Math.sin(k * 1.3) * 0.12]} rotation={[Math.cos(k) * 0.5, k, Math.sin(k) * 0.5]} scale={[1, 0.35, 0.55]} material={leaf} castShadow>
              <sphereGeometry args={[0.2, 6, 4]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* tembok seberang gang + rumah di baliknya */}
      <Box p={[2, 1.2, 4.7]} s={[30, 2.4, 0.2]} m={farWall} />
      <House p={[9.0, 0, -3.6]} w={5} d={5} h={3.0} color="#d9c7e6" />
      <House p={[13.5, 0, -3.4]} w={4} d={5} h={3.4} color="#cfe0e6" />
      <House p={[9.5, 0, 7.4]} w={5.5} d={5} h={3.1} color="#e8d68e" />
      <House p={[15.0, 0, 7.2]} w={5} d={5} h={3.0} color="#ead9c2" />
      <Box p={[6.6, 1.0, -1.4]} s={[0.2, 2.0, 1.0]} m={farWall} />
      <Cyl p={[8.6, 3.5, 1.5]} r={0.09} r2={0.13} h={7} m={concrete} seg={8} />
      <Box p={[8.6, 6.4, 1.5]} s={[1.4, 0.1, 0.1]} m={concrete} />
      <Cable a={[3.15, 6.42, 1.2]} b={[7.9, 6.42, 1.5]} sag={0.5} />
      <Cable a={[1.85, 6.42, 1.2]} b={[9.3, 6.42, 1.5]} sag={0.65} />
      <House p={[-2.0, 0, 7.4]} w={5.5} d={5} h={3.0} color="#cfe0e6" />
      <House p={[4.0, 0, 7.4]} w={5} d={5} h={3.2} color="#f0c9a4" />
      <House p={[-5.6, 0, -4.4]} w={4} d={5} h={3.0} color="#d8e6c4" />
      <House p={[-0.6, 0, -5.4]} w={5} d={5} h={3.3} color="#ead9c2" />

      {/* tiang listrik beton + kabel kusut */}
      <Cyl p={[2.5, 3.5, 1.2]} r={0.09} r2={0.13} h={7} m={concrete} seg={8} />
      <Box p={[2.5, 6.4, 1.2]} s={[1.4, 0.1, 0.1]} m={concrete} />
      <Box p={[2.5, 4.6, 1.33]} s={[0.25, 0.35, 0.12]} m={M("meterbox", () => std({ color: "#7b8a86" }))} />
      <Cable a={[1.85, 6.42, 1.2]} b={[-6, 6.0, 1.6]} sag={0.55} />
      <Cable a={[3.15, 6.42, 1.2]} b={[-6, 6.3, 0.9]} sag={0.75} />
      <Cable a={[2.5, 6.35, 1.2]} b={[10, 6.0, 1.4]} sag={0.5} />
      <Cable a={[1.85, 6.42, 1.2]} b={[10, 6.1, 0.8]} sag={0.6} />
      <Cable a={[2.5, 5.9, 1.2]} b={[-0.6, 2.75, 0.9]} sag={0.4} r={0.008} />
      <Cable a={[2.5, 5.7, 1.25]} b={[3.0, 2.9, -1.7]} sag={0.3} r={0.008} />
      <Cable a={[2.5, 5.5, 1.2]} b={[0, 3.2, 4.7]} sag={0.45} r={0.009} />
      <Cable a={[3.15, 6.3, 1.2]} b={[4.5, 3.0, 4.7]} sag={0.5} r={0.009} />
      {/* gulungan kabel kusut di tiang */}
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[2.5, 5.0 - k * 0.12, 1.2]} rotation={[Math.PI / 2 + k * 0.2, 0, k * 0.4]} material={M("cable", () => std({ color: "#1b1b1d" }))}>
          <torusGeometry args={[0.2 + k * 0.03, 0.012, 4, 14]} />
        </mesh>
      ))}

      <Motor p={[3.0, 0, 2.5]} yaw={-1.15} />
      <Gerobak p={[-3.7, 0, 1.7]} yaw={0.35} />
      {/* got / selokan beton di depan tembok seberang */}
      <Box p={[0, 0.05, 4.4]} s={[16, 0.1, 0.4]} m={concrete} />
    </group>
  );
};
