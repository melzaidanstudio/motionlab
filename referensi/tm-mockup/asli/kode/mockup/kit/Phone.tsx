/**
 * Phone: HP 3D mengambang.
 * - PhoneBody (three.js): badan aluminium bersudut bulat, kaca depan hitam (bezel), punggung doff,
 *   modul kamera, tombol samping. Dipantulkan ruang softbox (PMREM) supaya tepinya berkilau.
 * - PhoneStage: menyusun latar, bayangan lembut, kanvas 3D, lalu layar DOM (Screen) yang ditempel ke muka HP
 *   dengan matrix3d (lihat pose.ts), plus lapisan "pop" untuk Callout dan TapRipple yang melayang di atas kaca.
 */
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CAM_DIST, CAM_FOV, H, PHONE, W, cameraCss, facesCamera, phoneMatrix, project, screenCss, type Pose } from "./pose";
import { SCREEN_H, SCREEN_W, SCREEN_ZOOM, THEME } from "./tokens";

const roundedRect = (w: number, h: number, r: number): THREE.Shape => {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

const panel = (w: number, h: number, power: number, color = "#ffffff") => {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
  m.toneMapped = false;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
};

/** Ruang softbox untuk pantulan: strip panjang memberi garis kilau di tepi aluminium dan kaca. */
const buildRoom = (tint: string): THREE.Scene => {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: tint, side: THREE.BackSide })));
  const top = panel(10, 6, 2.6);
  top.position.set(0, 12, 2);
  top.rotation.x = Math.PI / 2;
  s.add(top);
  const left = panel(2, 14, 6);
  left.position.set(-11, 2, 4);
  left.rotation.y = Math.PI / 2.4;
  s.add(left);
  const right = panel(1.4, 14, 4, "#ffe7c2");
  right.position.set(11, 1, 3);
  right.rotation.y = -Math.PI / 2.4;
  s.add(right);
  const front = panel(9, 2.2, 1.6, "#e9dcff");
  front.position.set(0, 5, 13);
  front.rotation.y = Math.PI;
  s.add(front);
  return s;
};

const Env: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const rt = pm.fromScene(buildRoom("#1c1024"), 0.02);
    pm.dispose();
    return rt.texture;
  }, [gl]);
  useLayoutEffect(() => {
    scene.environment = env;
    scene.environmentIntensity = 1;
  }, [scene, env]);
  return null;
};

export const PhoneBody: React.FC<{ pose: Pose; theme?: typeof THEME }> = ({ pose, theme = THEME }) => {
  const parts = useMemo(() => {
    const bevel = 0.05;
    const core = 0.14;
    const body = new THREE.ExtrudeGeometry(roundedRect(PHONE.w - bevel * 2, PHONE.h - bevel * 2, PHONE.radius - bevel), {
      depth: core,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 6,
      curveSegments: 24,
    });
    body.translate(0, 0, -core / 2);
    const glass = new THREE.ShapeGeometry(roundedRect(PHONE.w - 0.11, PHONE.h - 0.11, PHONE.radius - 0.055), 24);
    const back = new THREE.ShapeGeometry(roundedRect(PHONE.w - 0.06, PHONE.h - 0.06, PHONE.radius - 0.03), 24);
    const bump = new THREE.ExtrudeGeometry(roundedRect(0.86, 0.86, 0.22), {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 4,
      curveSegments: 16,
    });
    return { body, glass, back, bump };
  }, []);
  const mats = useMemo(
    () => ({
      frame: new THREE.MeshPhysicalMaterial({ color: theme.phoneFrame, metalness: 1, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.1 }),
      back: new THREE.MeshPhysicalMaterial({ color: theme.phoneBack, metalness: 0.2, roughness: 0.55, clearcoat: 0.3 }),
      glass: new THREE.MeshPhysicalMaterial({ color: theme.phoneGlass, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, reflectivity: 0.6 }),
      lens: new THREE.MeshPhysicalMaterial({ color: "#0b0b12", metalness: 0.3, roughness: 0.05, clearcoat: 1 }),
      ring: new THREE.MeshStandardMaterial({ color: theme.phoneFrame, metalness: 1, roughness: 0.2 }),
    }),
    [theme],
  );
  const m = useMemo(() => phoneMatrix(pose), [pose]);
  const z = PHONE.depth / 2;
  const lenses: [number, number][] = [
    [-0.17, 0.17],
    [-0.17, -0.17],
    [0.17, 0],
  ];
  return (
    <group matrixAutoUpdate={false} matrix={m}>
      <mesh geometry={parts.body} material={mats.frame} />
      <mesh geometry={parts.glass} material={mats.glass} position={[0, 0, z + 0.002]} />
      <mesh geometry={parts.back} material={mats.back} position={[0, 0, -z - 0.002]} rotation={[0, Math.PI, 0]} />
      {/* modul kamera di punggung, kiri atas jika dilihat dari belakang */}
      <group position={[0.5, 1.62, -z - 0.002]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={parts.bump} material={mats.back} />
        {lenses.map(([lx, ly], i) => (
          <group key={i} position={[lx, ly, 0.06]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.ring}>
              <cylinderGeometry args={[0.15, 0.15, 0.05, 32]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]} material={mats.lens}>
              <cylinderGeometry args={[0.11, 0.11, 0.05, 32]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* tombol samping */}
      <mesh position={[PHONE.w / 2 + 0.005, 0.9, 0]} material={mats.frame}>
        <boxGeometry args={[0.04, 0.62, 0.09]} />
      </mesh>
      <mesh position={[-PHONE.w / 2 - 0.005, 1.25, 0]} material={mats.frame}>
        <boxGeometry args={[0.04, 0.36, 0.09]} />
      </mesh>
      <mesh position={[-PHONE.w / 2 - 0.005, 0.75, 0]} material={mats.frame}>
        <boxGeometry args={[0.04, 0.36, 0.09]} />
      </mesh>
    </group>
  );
};

/** Kilau kaca: pita terang diagonal yang bergeser saat HP miring. */
const GlassSheen: React.FC<{ pose: Pose }> = ({ pose }) => {
  const shift = 30 + pose.ry * 120 - pose.rx * 60;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: `linear-gradient(118deg, rgba(255,255,255,0) ${shift}%, rgba(255,255,255,0.16) ${shift + 6}%, rgba(255,255,255,0.05) ${shift + 14}%, rgba(255,255,255,0) ${shift + 22}%)`,
        boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.05)",
      }}
    />
  );
};

/** Bayangan lembut di "lantai" khayal di bawah HP. */
const FloorShadow: React.FC<{ pose: Pose; floorY?: number }> = ({ pose, floorY = -3.05 }) => {
  const gap = Math.max(0.2, pose.y - PHONE.h / 2 - floorY);
  const c = project(pose.x, floorY, pose.z);
  const w = (PHONE.w * 1.25 + gap * 0.5) * c.scale;
  const h = w * 0.16;
  const far = pose.z < -5 ? Math.max(0, 1 + (pose.z + 5) / 4) : 1;
  const op = Math.max(0, Math.min(0.85, 1 - gap * 0.3)) * far;
  const pw = w * 1.9;
  const ph = pw * 0.22;
  return (
    <>
      {/* kolam cahaya lembut tempat bayangan jatuh, supaya bayangan terlihat di latar gelap */}
      <div
        style={{
          position: "absolute",
          left: c.x - pw / 2,
          top: c.y - ph / 2,
          width: pw,
          height: ph,
          borderRadius: "50%",
          background: `radial-gradient(closest-side, ${THEME.yarn}55, ${THEME.yarn}22 55%, transparent)`,
          opacity: far,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: c.x - w / 2,
          top: c.y - h / 2,
          width: w,
          height: h,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(6,2,10,0.95), rgba(6,2,10,0.5) 55%, rgba(6,2,10,0))",
          opacity: op,
          filter: "blur(8px)",
        }}
      />
    </>
  );
};

type StageProps = {
  pose: Pose;
  /** UI aplikasi dalam koordinat layar logis 360x780 */
  screen: React.ReactNode;
  /** elemen yang melayang di atas kaca (Callout, TapRipple), koordinat logis yang sama */
  pop?: React.ReactNode;
  backdrop?: React.ReactNode;
  theme?: typeof THEME;
  /** gelapkan layar (0..1), misal saat HP masih jauh */
  dim?: number;
};

export const PhoneStage: React.FC<StageProps> = ({ pose, screen, pop, backdrop, theme = THEME, dim = 0 }) => {
  const sw = SCREEN_W * SCREEN_ZOOM;
  const sh = SCREEN_H * SCREEN_ZOOM;
  const radius = (PHONE.screenR / PHONE.screenW) * sw;
  const show = facesCamera(pose);
  return (
    <AbsoluteFill>
      {backdrop}
      <FloorShadow pose={pose} />
      <ThreeCanvas width={W} height={H} gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }} camera={{ fov: CAM_FOV, near: 0.1, far: 100, position: [0, 0, CAM_DIST] }}>
        <Env />
        <ambientLight intensity={0.35} />
        <directionalLight position={[-4, 6, 8]} intensity={1.6} color="#fff3e6" />
        <directionalLight position={[5, -2, 4]} intensity={0.6} color={theme.yarn} />
        <directionalLight position={[6, 4, -6]} intensity={1.4} color={theme.yarn} />
        <directionalLight position={[-6, -3, -4]} intensity={0.8} color={theme.glowB} />
        <PhoneBody pose={pose} theme={theme} />
      </ThreeCanvas>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformStyle: "preserve-3d", transform: cameraCss() }}>
          <div
            style={{
              position: "absolute",
              width: sw,
              height: sh,
              transform: screenCss(pose),
              transformStyle: "preserve-3d",
              display: show ? "block" : "none",
            }}
          >
            <div style={{ position: "absolute", inset: 0, borderRadius: radius, overflow: "hidden", background: theme.paper }}>
              <div style={{ zoom: SCREEN_ZOOM, width: SCREEN_W, height: SCREEN_H, position: "relative", overflow: "hidden" }}>{screen}</div>
              <GlassSheen pose={pose} />
              {dim > 0 ? <div style={{ position: "absolute", inset: 0, background: "#000", opacity: dim }} /> : null}
            </div>
            <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>{pop}</div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
