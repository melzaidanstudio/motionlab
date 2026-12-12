/**
 * Set dapur flanel: taplak gingham berquilting, talenan, mangkuk, wajan + kompor, piring, daun pisang,
 * alat masak (pisau, pengocok, sutil, gelas, sendok) dan properti latar (toples, botol, tandan pisang).
 * Semua benda dibuat dari geometri bulat-menggembung + bahan `felt()` + jahitan.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { felt, fibreTexture, lumpify } from "./felt";
import { BlanketStitch, Button, Embroider, Fuzz, RunningStitch, ringPath, roundRectPath } from "./Stitch";
import type { V3 } from "./motion";

export const PAL = {
  cream: "#fbf1dc",
  mint: "#8fcdbb",
  mintDeep: "#5fae9a",
  coral: "#ef7f6c",
  coralDeep: "#d45a4a",
  board: "#c98f5a",
  boardDeep: "#a86e3e",
  charcoal: "#454a57",
  steel: "#c9d1d8",
  plate: "#fff6e4",
  navy: "#3f5a8a",
  leaf: "#5fa04a",
  leafDeep: "#3f7f35",
  banana: "#f6cf3a",
  bananaTip: "#7a5a2a",
  flesh: "#f7ecc4",
  batter: "#f4dfa6",
  golden: "#e3a33a",
  goldenDeep: "#c9772a",
  oil: "#d98a14",
  flame: "#ff8a2a",
  flameCore: "#ffd23a",
  thread: "#fff6e6",
  ink: "#3a2420",
  skin: "#eab48c",
  sleeve: "#e05a4f",
  water: "#8fd0f0",
  sugar: "#ffffff",
};

// ---------------- helper geometri ----------------

/** Bubut (lathe) dari profil [radius, tinggi]. */
export const latheGeo = (profile: [number, number][], seg = 64, lump = 0.012, seed = 1) =>
  lumpify(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)), seg), lump, 1.6, seed);

/** Bentuk datar menggembung (seperti flanel isi): extrude dengan bevel bulat besar, berbaring di bidang xz. */
export const puffyGeo = (shape: THREE.Shape, depth: number, bevel: number, lump = 0.01, seed = 1) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.9, bevelSegments: 6, curveSegments: 24 });
  g.rotateX(-Math.PI / 2); // bentuk di xy -> berbaring, tebal ke +y
  g.translate(0, bevel, 0);
  return lumpify(g, lump, 1.5, seed);
};

export const roundRectShape = (w: number, d: number, r: number) => {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r);
  s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d);
  s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

// ---------------- taplak quilting ----------------

const TILE = 2; // satuan dunia per ubin tekstur
const makeGingham = (): THREE.Texture | null => {
  if (typeof document === "undefined") return null;
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = PAL.cream;
  g.fillRect(0, 0, S, S);
  const n = 8; // kotak per ubin
  const q = S / n;
  g.fillStyle = "rgba(95,174,154,0.42)";
  for (let i = 0; i < n; i += 2) {
    g.fillRect(i * q, 0, q, S);
    g.fillRect(0, i * q, S, q);
  }
  // tenunan halus
  for (let i = 0; i < S; i += 3) {
    g.fillStyle = `rgba(60,90,80,${0.03 + random(`w${i}`) * 0.04})`;
    g.fillRect(i, 0, 1, S);
    g.fillStyle = `rgba(255,255,255,${0.04 + random(`h${i}`) * 0.05})`;
    g.fillRect(0, i, S, 1);
  }
  // serat
  const fib = fibreTexture()?.image as HTMLCanvasElement | undefined;
  if (fib) {
    g.globalAlpha = 0.25;
    g.globalCompositeOperation = "multiply";
    g.drawImage(fib, 0, 0, S, S);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  }
  // jahitan quilting diagonal di lembah
  g.strokeStyle = "rgba(255,250,238,0.95)";
  g.lineWidth = 5;
  g.setLineDash([22, 14]);
  g.lineCap = "round";
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  };
  line(0, 0, S, S);
  line(0, S, S, 0);
  line(-S / 2, S / 2, S / 2, -S / 2);
  line(S / 2, S + S / 2, S + S / 2, S / 2);
  line(-S / 2, S / 2, S / 2, S + S / 2);
  line(S / 2, -S / 2, S + S / 2, S / 2);
  // bayang lembah di bawah jahitan
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** Taplak gingham mint-krem berquilting wajik, menggembung di antara jahitan. Pusat di (cx, cz). */
export const TableCloth: React.FC<{ w?: number; d?: number; cx?: number; cz?: number }> = ({ w = 40, d = 18, cx = 0, cz = -2 }) => {
  const { geo, mat } = useMemo(() => {
    const sx = Math.round(w * 9);
    const sz = Math.round(d * 9);
    const geo = new THREE.PlaneGeometry(w, d, sx, sz);
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const rx = w / TILE;
    const rz = d / TILE;
    for (let i = 0; i < pos.count; i++) {
      const tu = uv.getX(i) * rx;
      const tv = uv.getY(i) * rz;
      const a = tu + tv;
      const b = tu - tv;
      const h = 0.07 * Math.pow(Math.abs(Math.sin(Math.PI * a)), 0.55) * Math.pow(Math.abs(Math.sin(Math.PI * b)), 0.55);
      pos.setZ(i, h + (random(`tc${i % 977}`) - 0.5) * 0.004);
    }
    geo.computeVertexNormals();
    const tex = makeGingham();
    if (tex) tex.repeat.set(rx, rz);
    const mat = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      map: tex,
      roughness: 0.95,
      sheen: 0.8,
      sheenColor: new THREE.Color("#ffffff"),
      sheenRoughness: 0.6,
    });
    return { geo, mat };
  }, [w, d]);
  return <mesh geometry={geo} material={mat} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0, cz]} receiveShadow />;
};

// ---------------- talenan ----------------

export const Board: React.FC<{ position?: V3; rotation?: number; w?: number; d?: number }> = ({ position = [0, 0, 0], rotation = 0, w = 3.2, d = 1.9 }) => {
  const geo = useMemo(() => puffyGeo(roundRectShape(w, d, 0.35), 0.1, 0.07, 0.012, 3), [w, d]);
  const top = 0.24;
  const edge = useMemo(() => roundRectPath(w - 0.26, d - 0.26, 0.24, top + 0.003), [w, d]);
  const outline = useMemo(() => roundRectPath(w + 0.04, d + 0.04, 0.37, 0.12), [w, d]);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={geo} material={felt(PAL.board, { repeat: 3 })} castShadow receiveShadow />
      <RunningStitch path={edge} color={PAL.cream} len={0.11} gap={0.07} r={0.016} />
      <Fuzz path={outline} count={90} color="#e8c39a" len={0.07} seed="board" />
      {/* lubang gantungan berupa kancing */}
      <Button position={[w / 2 - 0.32, top, -d / 2 + 0.32]} r={0.11} color="#7a4a2a" />
    </group>
  );
};

// ---------------- mangkuk ----------------

export const BOWL = { r: 1.05, h: 0.62 };
export const Bowl: React.FC<{ position?: V3; color?: string }> = ({ position = [0, 0, 0], color = PAL.coral }) => {
  const geo = useMemo(() => {
    const { r, h } = BOWL;
    const prof: [number, number][] = [];
    // luar: dari dasar ke bibir
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      prof.push([0.55 * r + (r - 0.55 * r) * Math.sin((t * Math.PI) / 2), h * t]);
    }
    // bibir bulat
    for (let i = 1; i <= 8; i++) {
      const a = (i / 8) * Math.PI;
      prof.push([r - 0.07 + Math.cos(a) * 0.07, h + Math.sin(a) * 0.07]);
    }
    // dalam: turun ke tengah
    for (let i = 1; i <= 14; i++) {
      const t = 1 - i / 14;
      prof.push([(0.5 * r + (r - 0.14 - 0.5 * r) * Math.sin((t * Math.PI) / 2)) * (i === 14 ? 0 : 1), 0.08 + (h - 0.08) * t]);
    }
    return latheGeo(prof, 72, 0.014, 5);
  }, []);
  const rim = useMemo(() => ringPath(BOWL.r - 0.07, BOWL.h + 0.07, 80), []);
  const band = useMemo(() => ringPath(BOWL.r * 0.97, BOWL.h * 0.62, 80), []);
  return (
    <group position={position}>
      <mesh geometry={geo} material={felt(color, { repeat: 4 })} castShadow receiveShadow />
      <RunningStitch path={rim} color={PAL.cream} len={0.1} gap={0.06} r={0.017} lift={[0, 0.02, 0]} />
      <RunningStitch path={band} color={PAL.cream} len={0.08} gap={0.08} r={0.015} lift={[0, 0, 0]} />
      <Fuzz path={rim} count={70} color="#ffd0c4" len={0.06} seed="bowl" out={[0, 1, 0]} />
    </group>
  );
};

// ---------------- wajan + kompor ----------------

export const WOK = { r: 1.35, h: 0.5, oilY: 0.36 };
export const Wok: React.FC<{ position?: V3; oilColor?: string; frame: number; flame?: number }> = ({ position = [0, 0, 0], oilColor = PAL.oil, frame, flame = 1 }) => {
  const geo = useMemo(() => {
    const { r, h } = WOK;
    const prof: [number, number][] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      prof.push([r * Math.sin((t * Math.PI) / 2) * 0.98 + 0.02, h * (1 - Math.cos((t * Math.PI) / 2))]);
    }
    for (let i = 1; i <= 6; i++) {
      const a = (i / 6) * Math.PI;
      prof.push([r - 0.05 + Math.cos(a) * 0.05, h + Math.sin(a) * 0.05]);
    }
    for (let i = 1; i <= 16; i++) {
      const t = 1 - i / 16;
      prof.push([(r - 0.1) * Math.sin((t * Math.PI) / 2) * 0.98, 0.06 + (h - 0.06) * (1 - Math.cos((t * Math.PI) / 2))]);
    }
    return latheGeo(prof, 72, 0.01, 7);
  }, []);
  const oilGeo = useMemo(() => {
    // permukaan minyak: piringan pada tinggi oilY mengikuti dinding wajan
    const { r, h, oilY } = WOK;
    const t = Math.acos(1 - (oilY - 0.06) / (h - 0.06)) / (Math.PI / 2);
    const rr = (r - 0.1) * Math.sin((t * Math.PI) / 2) * 0.98;
    return new THREE.CircleGeometry(rr, 64);
  }, []);
  const rim = useMemo(() => ringPath(WOK.r - 0.05, WOK.h + 0.05, 90), []);
  const handle = useMemo(() => {
    const g = new THREE.TorusGeometry(0.2, 0.065, 12, 24, Math.PI);
    return lumpify(g, 0.006, 2, 9);
  }, []);
  const fl = flame;
  return (
    <group position={position}>
      {/* kompor: cincin tungku + lidah api flanel yang mengintip */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[1.25, 1.3, 0.06, 48]} />
        <primitive object={felt("#2f323b", { repeat: 4 })} attach="material" />
      </mesh>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.1;
        const flick = 0.75 + 0.35 * random(`fl${i}-${Math.floor(frame / 2)}`);
        const s = fl * flick;
        return (
          <group key={i} position={[Math.cos(a) * 1.18, 0.05, Math.sin(a) * 1.18]} rotation={[0, -a, 0]}>
            <mesh position={[0.16 * s, 0.03, 0]} scale={[0.28 * s, 0.05, 0.12]}>
              <sphereGeometry args={[1, 16, 10]} />
              <primitive object={felt(PAL.flame, { emissive: PAL.flame, emissiveIntensity: 0.55 })} attach="material" />
            </mesh>
            <mesh position={[0.1 * s, 0.06, 0]} scale={[0.16 * s, 0.04, 0.07]}>
              <sphereGeometry args={[1, 12, 8]} />
              <primitive object={felt(PAL.flameCore, { emissive: PAL.flameCore, emissiveIntensity: 0.6 })} attach="material" />
            </mesh>
          </group>
        );
      })}
      <group position={[0, 0.06, 0]}>
        <mesh geometry={geo} material={felt(PAL.charcoal, { repeat: 4 })} castShadow receiveShadow />
        <mesh geometry={oilGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, WOK.oilY, 0]} receiveShadow>
          <meshPhysicalMaterial color={oilColor} roughness={0.22} sheen={1} sheenColor={new THREE.Color("#ffd27a")} clearcoat={1} clearcoatRoughness={0.12} emissive={new THREE.Color("#b35a00")} emissiveIntensity={0.18} map={fibreTexture() ?? undefined} />
        </mesh>
        <RunningStitch path={rim} color="#f2c96a" len={0.12} gap={0.07} r={0.017} lift={[0, 0.02, 0]} />
        {/* kilau minyak: garis bordir lengkung putih-kuning (pantulan lampu) */}
        {[
          [0.88, 2.15, 2.75],
          [0.72, 2.25, 2.6],
          [0.95, 0.35, 0.85],
        ].map(([rr, a0, a1], i) => (
          <RunningStitch
            key={i}
            path={Array.from({ length: 12 }, (_, k) => {
              const a = a0 + ((a1 - a0) * k) / 11;
              return [Math.cos(a) * rr, WOK.oilY + 0.012, Math.sin(a) * rr] as V3;
            })}
            closed={false}
            color={i === 2 ? "#ffe9a8" : "#fff6dc"}
            len={0.07}
            gap={0.04}
            r={0.016}
            lift={[0, 0, 0]}
          />
        ))}
        {/* gagang telinga kiri-kanan */}
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={handle} material={felt("#2a2c33")} position={[s * (WOK.r + 0.08), WOK.h - 0.02, 0]} rotation={[Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]} castShadow />
        ))}
      </group>
    </group>
  );
};

// ---------------- piring + daun pisang + tisu ----------------

export const PLATE = { r: 1.25, top: 0.12 };
export const Plate: React.FC<{ position?: V3; leaf?: boolean; paper?: boolean }> = ({ position = [0, 0, 0], leaf = false, paper = false }) => {
  const geo = useMemo(() => {
    const prof: [number, number][] = [
      [0.0, 0.02],
      [0.8, 0.0],
      [1.02, 0.05],
      [1.2, 0.14],
      [1.25, 0.18],
      [1.22, 0.21],
      [1.12, 0.17],
      [0.95, 0.12],
      [0.0, 0.11],
    ];
    return latheGeo(prof, 72, 0.008, 11);
  }, []);
  const ring = useMemo(() => ringPath(1.08, 0.16, 80), []);
  const rim = useMemo(() => ringPath(1.22, 0.215, 90), []);
  return (
    <group position={position}>
      <mesh geometry={geo} material={felt(PAL.plate, { repeat: 4 })} castShadow receiveShadow />
      <RunningStitch path={ring} color={PAL.navy} len={0.09} gap={0.06} r={0.016} lift={[0, 0.01, 0]} />
      <Fuzz path={rim} count={70} color="#ffffff" len={0.06} seed="plate" />
      {leaf ? <BananaLeaf position={[0, PLATE.top, 0]} /> : null}
      {paper ? <Napkin position={[0, PLATE.top, 0]} /> : null}
    </group>
  );
};

/** Alas daun pisang (lembar flanel hijau dengan tulang daun bordir). */
export const BananaLeaf: React.FC<{ position?: V3; rotation?: number; scale?: number }> = ({ position = [0, 0, 0], rotation = 0.5, scale = 1 }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.0, 0);
    s.bezierCurveTo(-0.6, 0.62, 0.6, 0.62, 1.0, 0.05);
    s.bezierCurveTo(0.6, -0.58, -0.6, -0.58, -1.0, 0);
    return puffyGeo(s, 0.015, 0.012, 0.004, 13);
  }, []);
  const rib = useMemo<V3[]>(() => Array.from({ length: 20 }, (_, i) => [-0.95 + i * 0.1, 0.05, 0] as V3), []);
  const veins = useMemo(
    () =>
      [-0.6, -0.3, 0, 0.3, 0.6].flatMap((x) => [
        [[x, 0.05, 0], [x + 0.18, 0.05, 0.38]] as V3[],
        [[x, 0.05, 0], [x + 0.18, 0.05, -0.38]] as V3[],
      ]),
    [],
  );
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <mesh geometry={geo} material={felt(PAL.leaf, { repeat: 3 })} receiveShadow castShadow />
      <Embroider path={rib} color="#cfe8a6" r={0.014} len={0.07} />
      {veins.map((v, i) => (
        <Embroider key={i} path={v} color="#a8d27f" r={0.01} len={0.06} />
      ))}
    </group>
  );
};

/** Tisu dapur untuk meniriskan: lembar flanel putih dengan jahitan feston. */
export const Napkin: React.FC<{ position?: V3; rotation?: number }> = ({ position = [0, 0, 0], rotation = 0.3 }) => {
  const geo = useMemo(() => puffyGeo(roundRectShape(1.5, 1.5, 0.08), 0.01, 0.012, 0.004, 17), []);
  const edge = useMemo(() => roundRectPath(1.5, 1.5, 0.08, 0.035, 3), []);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={geo} material={felt("#ffffff", { repeat: 3 })} receiveShadow castShadow />
      <BlanketStitch path={edge} color="#8fcdbb" len={0.1} leg={0.07} over={0.02} r={0.012} />
    </group>
  );
};

// ---------------- alat ----------------

/** Pisau flanel: bilah perak dengan tepi jelujur, gagang cokelat berpaku kancing. Ujung bilah di -x. */
export const Knife: React.FC<{ position?: V3; rotation?: V3 }> = ({ position = [0, 0, 0], rotation = [0, 0, 0] }) => {
  const blade = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(-1.15, 0.0);
    s.quadraticCurveTo(-1.35, 0.02, -1.4, 0.12);
    s.quadraticCurveTo(-0.9, 0.3, 0, 0.3);
    s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3 });
    g.translate(0, -0.15, -0.01);
    return g;
  }, []);
  const edge = useMemo<V3[]>(() => Array.from({ length: 12 }, (_, i) => [-0.1 - i * 0.1, -0.12 + (i > 9 ? (i - 9) * 0.04 : 0), 0.05] as V3), []);
  return (
    <group position={position} rotation={rotation}>
      {/* bilah berdiri (bidang xy), gagang di +x */}
      <mesh geometry={blade} material={felt(PAL.steel, { repeat: 2, sheen: 1 })} castShadow />
      <RunningStitch path={edge} closed={false} color="#8a96a3" len={0.06} gap={0.04} r={0.01} lift={[0, 0, 0]} />
      <mesh position={[0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.1, 0.62, 6, 16]} />
        <primitive object={felt("#8a5530", { repeat: 2 })} attach="material" />
      </mesh>
      <Button position={[0.3, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]} r={0.045} color="#f2d37a" />
      <Button position={[0.58, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]} r={0.045} color="#f2d37a" />
    </group>
  );
};

/** Pengocok (whisk): gagang + 4 lengkung kawat flanel. Kepala di -x. */
export const Whisk: React.FC<{ position?: V3; rotation?: V3 }> = ({ position = [0, 0, 0], rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh position={[0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <capsuleGeometry args={[0.08, 0.7, 6, 14]} />
      <primitive object={felt(PAL.mintDeep)} attach="material" />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[-0.2, 0, 0]} rotation={[(i / 4) * Math.PI, 0, 0]} scale={[1.6, 1, 1]} castShadow>
        <torusGeometry args={[0.22, 0.022, 8, 32]} />
        <primitive object={felt(PAL.steel)} attach="material" />
      </mesh>
    ))}
  </group>
);

/** Sutil berlubang (spatula): bilah datar di -x, gagang di +x. */
export const Spatula: React.FC<{ position?: V3; rotation?: V3 }> = ({ position = [0, 0, 0], rotation = [0, 0, 0] }) => {
  const geo = useMemo(() => puffyGeo(roundRectShape(0.75, 0.6, 0.12), 0.02, 0.025, 0.003, 21), []);
  const edge = useMemo(() => roundRectPath(0.62, 0.48, 0.08, 0.075), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={felt("#3d4250")} position={[-0.38, -0.04, 0]} castShadow receiveShadow />
      <group position={[-0.38, -0.04, 0]}>
        <RunningStitch path={edge} color="#c9d1d8" len={0.07} gap={0.05} r={0.011} />
        {[-0.15, 0, 0.15].map((x) =>
          [-0.1, 0.1].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.074, z]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.1, 0.04]} />
              <meshBasicMaterial color="#1e2027" />
            </mesh>
          )),
        )}
      </group>
      <mesh position={[0.45, 0.1, 0]} rotation={[0, 0, Math.PI / 2 + 0.25]} castShadow>
        <capsuleGeometry args={[0.07, 0.95, 6, 14]} />
        <primitive object={felt("#8a5530")} attach="material" />
      </mesh>
    </group>
  );
};

/** Gelas/cangkir takar flanel. `fill` 0..1 isi air. */
export const Cup: React.FC<{ position?: V3; rotation?: V3; color?: string; fill?: number; fillColor?: string }> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = PAL.mintDeep,
  fill = 0,
  fillColor = PAL.water,
}) => {
  const geo = useMemo(
    () =>
      latheGeo(
        [
          [0.0, 0],
          [0.28, 0],
          [0.33, 0.5],
          [0.36, 0.55],
          [0.3, 0.53],
          [0.26, 0.06],
          [0.0, 0.06],
        ],
        40,
        0.006,
        23,
      ),
    [],
  );
  const band = useMemo(() => ringPath(0.32, 0.32, 40), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={felt(color)} castShadow />
      <RunningStitch path={band} color={PAL.cream} len={0.07} gap={0.05} r={0.012} lift={[0, 0, 0]} />
      {fill > 0 ? (
        <mesh position={[0, 0.06 + fill * 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.27 + fill * 0.04, 32]} />
          <meshPhysicalMaterial color={fillColor} roughness={0.3} clearcoat={0.8} />
        </mesh>
      ) : null}
    </group>
  );
};

/** Sendok: kepala di -x. `heap` = isi gunungan kecil (gula). */
export const Spoon: React.FC<{ position?: V3; rotation?: V3; heap?: string | null }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], heap = null }) => (
  <group position={position} rotation={rotation}>
    <mesh scale={[0.24, 0.07, 0.17]} castShadow>
      <sphereGeometry args={[1, 24, 12]} />
      <primitive object={felt(PAL.steel)} attach="material" />
    </mesh>
    <mesh position={[0.48, 0.06, 0]} rotation={[0, 0, Math.PI / 2 + 0.15]} castShadow>
      <capsuleGeometry args={[0.04, 0.6, 4, 10]} />
      <primitive object={felt(PAL.steel)} attach="material" />
    </mesh>
    {heap ? (
      <mesh position={[0, 0.05, 0]} scale={[0.17, 0.08, 0.12]}>
        <sphereGeometry args={[1, 16, 10]} />
        <primitive object={felt(heap)} attach="material" />
      </mesh>
    ) : null}
  </group>
);

// ---------------- properti latar ----------------

/** Toples flanel bertutup kancing. */
export const Jar: React.FC<{ position?: V3; color?: string; lid?: string; h?: number; r?: number }> = ({ position = [0, 0, 0], color = "#f6efe0", lid = PAL.coral, h = 0.9, r = 0.42 }) => {
  const geo = useMemo(
    () =>
      latheGeo(
        [
          [0, 0],
          [r * 0.9, 0],
          [r, 0.1],
          [r, h - 0.1],
          [r * 0.8, h],
          [0, h],
        ],
        48,
        0.01,
        29,
      ),
    [r, h],
  );
  const band = useMemo(() => ringPath(r + 0.005, h * 0.5, 48), [r, h]);
  return (
    <group position={position}>
      <mesh geometry={geo} material={felt(color, { repeat: 3 })} castShadow receiveShadow />
      <mesh position={[0, h + 0.06, 0]} castShadow>
        <cylinderGeometry args={[r * 0.88, r * 0.88, 0.14, 40]} />
        <primitive object={felt(lid)} attach="material" />
      </mesh>
      <Button position={[0, h + 0.14, 0]} r={0.1} color="#fff2c8" />
      <RunningStitch path={band} color={lid} len={0.08} gap={0.05} r={0.013} lift={[0, 0, 0]} />
    </group>
  );
};

/** Botol minyak flanel tanpa merek. */
export const Bottle: React.FC<{ position?: V3 }> = ({ position = [0, 0, 0] }) => {
  const geo = useMemo(
    () =>
      latheGeo(
        [
          [0, 0],
          [0.32, 0],
          [0.35, 0.1],
          [0.35, 0.95],
          [0.18, 1.25],
          [0.13, 1.45],
          [0, 1.45],
        ],
        48,
        0.008,
        31,
      ),
    [],
  );
  return (
    <group position={position}>
      <mesh geometry={geo} material={felt(PAL.oil, { repeat: 3 })} castShadow receiveShadow />
      <mesh position={[0, 1.52, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.16, 24]} />
        <primitive object={felt(PAL.coralDeep)} attach="material" />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.38, 40, 1, true]} />
        <primitive object={felt(PAL.cream)} attach="material" />
      </mesh>
      <RunningStitch path={ringPath(0.365, 0.72, 48)} color={PAL.coralDeep} len={0.07} gap={0.05} r={0.012} lift={[0, 0, 0]} />
      <RunningStitch path={ringPath(0.365, 0.38, 48)} color={PAL.coralDeep} len={0.07} gap={0.05} r={0.012} lift={[0, 0, 0]} />
    </group>
  );
};

/** Kantong tepung flanel (bentuk karung kecil diikat). */
export const FlourSack: React.FC<{ position?: V3; rotation?: number }> = ({ position = [0, 0, 0], rotation = 0 }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(0.5, 32, 20);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      const k = y > 0.2 ? 1 - (y - 0.2) * 1.6 : 1;
      p.setXYZ(i, p.getX(i) * k * 1.05, y * 1.25 + 0.6, p.getZ(i) * k * 0.85);
    }
    return lumpify(g, 0.025, 2, 37);
  }, []);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={geo} material={felt("#efe6d2", { repeat: 3 })} castShadow receiveShadow />
      <mesh position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.13, 0.04, 8, 24]} />
        <primitive object={felt(PAL.coralDeep)} attach="material" />
      </mesh>
      <mesh position={[0, 1.27, 0]} scale={[0.2, 0.16, 0.15]} castShadow>
        <sphereGeometry args={[1, 16, 10]} />
        <primitive object={felt("#efe6d2")} attach="material" />
      </mesh>
    </group>
  );
};

/** Tandan pisang flanel untuk latar. */
export const BananaBunch: React.FC<{ position?: V3; rotation?: number }> = ({ position = [0, 0, 0], rotation = 0 }) => (
  <group position={position} rotation={[0, rotation, 0]}>
    {[-0.3, 0, 0.3].map((o, i) => (
      <group key={i} position={[o * 0.6, 0.02 + i * 0.03, o]} rotation={[0, o * 0.8, 0]}>
        <mesh scale={[1.1, 0.28, 0.3]} rotation={[0, 0, 0]} castShadow receiveShadow>
          <sphereGeometry args={[1, 24, 12]} />
          <primitive object={felt(PAL.banana, { repeat: 3 })} attach="material" />
        </mesh>
      </group>
    ))}
    <mesh position={[1.15, 0.2, 0]} rotation={[0, 0, -0.6]} castShadow>
      <capsuleGeometry args={[0.07, 0.35, 4, 10]} />
      <primitive object={felt("#6f7d3a")} attach="material" />
    </mesh>
  </group>
);
