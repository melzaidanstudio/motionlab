/**
 * Makanan flanel: pisang (kulit 3 kelopak yang bisa dibuka + daging 3 potong), potongan pisang
 * dengan lapisan adonan yang berubah keemasan, wajah bordir (ekspresi), tepung, adonan, gelembung minyak,
 * uap, tetesan.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { felt, fibreTexture, lumpify } from "./felt";
import { Embroider, Fuzz, RunningStitch } from "./Stitch";
import { BOWL, PAL } from "./Kitchen";
import { lerp, type V3 } from "./motion";

// ---------------- bentuk pisang ----------------

export const BANANA = { L: 2.4, R: 0.28 };
const radiusAt = (u: number) => BANANA.R * Math.max(0.12, Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.42));
/** Titik tengah pisang (rebah di bidang xz, melengkung ke -z). */
const centerAt = (u: number): THREE.Vector3 => new THREE.Vector3((u - 0.5) * BANANA.L, radiusAt(u) * 0.95, -0.22 * Math.sin(Math.PI * u));
const tangentAt = (u: number) => centerAt(Math.min(1, u + 0.002)).sub(centerAt(Math.max(0, u - 0.002))).normalize();

/**
 * Geometri tabung pisang dari u0 ke u1, jari-jari dikali `scale`, sudut silang thetaA..thetaB (rad, 0 = atas).
 * `cap` menutup ujung potongan. `origin` digeser supaya pusat potongan di (0,0,0) bidang xz.
 */
const bananaGeo = (u0: number, u1: number, scale = 1, thetaA = 0, thetaB = Math.PI * 2, cap = false, origin?: THREE.Vector3, segU = 40, segT = 28, taper = 0) => {
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];
  const o = origin ?? new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= segU; i++) {
    const u = lerp(u0, u1, i / segU);
    const c = centerAt(u);
    const t = tangentAt(u);
    const side = new THREE.Vector3().crossVectors(t, up).normalize();
    const nUp = new THREE.Vector3().crossVectors(side, t).normalize();
    // taper: ujung membulat (lapisan adonan membungkus ujung potongan jadi lonjong)
    const tp = taper > 0 ? Math.pow(Math.max(0.05, Math.sin((Math.PI * i) / segU)), taper) : 1;
    const r = radiusAt(u) * scale * tp;
    for (let j = 0; j <= segT; j++) {
      const th = lerp(thetaA, thetaB, j / segT);
      const rr = r * (1 + 0.05 * Math.cos(5 * th));
      const p = c.clone().add(nUp.clone().multiplyScalar(Math.cos(th) * rr)).add(side.clone().multiplyScalar(Math.sin(th) * rr));
      pos.push(p.x - o.x, p.y, p.z - o.z);
      uvs.push(u * 3, j / segT);
    }
  }
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segT; j++) {
      const a = i * (segT + 1) + j;
      const b = a + segT + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  if (cap) {
    for (const [ui, flip] of [
      [0, true],
      [segU, false],
    ] as const) {
      const u = lerp(u0, u1, ui / segU);
      const c = centerAt(u);
      const ci = pos.length / 3;
      pos.push(c.x - o.x, c.y, c.z - o.z);
      uvs.push(0.5, 0.5);
      for (let j = 0; j < segT; j++) {
        const a = ui * (segT + 1) + j;
        if (flip) idx.push(ci, a, a + 1);
        else idx.push(ci, a + 1, a);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

export const PIECE_CUTS: [number, number][] = [
  [0.07, 0.37],
  [0.37, 0.65],
  [0.65, 0.94],
];
/** Pusat potongan i di ruang lokal pisang (untuk menyambung posisi talenan -> potongan). */
export const pieceCenter = (i: number): V3 => {
  const [a, b] = PIECE_CUTS[i];
  const c = centerAt((a + b) / 2);
  return [c.x, 0, c.z];
};

// ---------------- wajah bordir ----------------

export type Expr = "happy" | "worried" | "bliss" | "hot" | "wink" | "surprised" | "calm";

const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n = 9): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const a = lerp(a0, a1, i / (n - 1));
    return [cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r] as V3;
  });

/** Wajah bordir datar di bidang xz (menghadap +y), dagu ke +z. Skala ~ lebar 0.3. */
export const Face: React.FC<{ expr: Expr; position?: V3; rotation?: V3; scale?: number }> = ({ expr, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const knot = (x: number, z: number, s = 1) => (
    <mesh position={[x, 0.008, z]} scale={[0.034 * s, 0.022, 0.04 * s]}>
      <sphereGeometry args={[1, 14, 8]} />
      <meshPhysicalMaterial color="#2a1a18" roughness={0.45} sheen={0.5} sheenColor={new THREE.Color("#ffffff")} />
    </mesh>
  );
  const ink = PAL.ink;
  const ex = 0.085;
  const ez = -0.02;
  let eyes: React.ReactNode;
  if (expr === "bliss") {
    eyes = (
      <>
        <Embroider path={arc(-ex, ez + 0.02, 0.035, Math.PI, Math.PI * 2)} color={ink} r={0.011} len={0.022} />
        <Embroider path={arc(ex, ez + 0.02, 0.035, Math.PI, Math.PI * 2)} color={ink} r={0.011} len={0.022} />
      </>
    );
  } else if (expr === "hot") {
    eyes = (
      <>
        <Embroider path={[[-ex - 0.035, 0, ez - 0.03], [-ex + 0.025, 0, ez], [-ex - 0.035, 0, ez + 0.03]]} color={ink} r={0.011} len={0.022} />
        <Embroider path={[[ex + 0.035, 0, ez - 0.03], [ex - 0.025, 0, ez], [ex + 0.035, 0, ez + 0.03]]} color={ink} r={0.011} len={0.022} />
      </>
    );
  } else if (expr === "wink") {
    eyes = (
      <>
        {knot(-ex, ez, 1.1)}
        <Embroider path={arc(ex, ez + 0.02, 0.035, Math.PI, Math.PI * 2)} color={ink} r={0.011} len={0.022} />
      </>
    );
  } else {
    const s = expr === "surprised" ? 1.35 : 1.1;
    eyes = (
      <>
        {knot(-ex, ez, s)}
        {knot(ex, ez, s)}
        {/* kilau mata */}
        <mesh position={[-ex - 0.01, 0.03, ez - 0.012]} scale={0.009}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[ex - 0.01, 0.03, ez - 0.012]} scale={0.009}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </>
    );
  }
  let mouth: React.ReactNode;
  if (expr === "worried") {
    mouth = <Embroider path={[[-0.05, 0, 0.08], [-0.025, 0, 0.065], [0, 0, 0.08], [0.025, 0, 0.065], [0.05, 0, 0.08]]} color={ink} r={0.011} len={0.018} />;
  } else if (expr === "hot" || expr === "surprised") {
    mouth = <Embroider path={arc(0, 0.08, 0.03, 0, Math.PI * 2, 12)} color={ink} r={0.011} len={0.018} />;
  } else if (expr === "calm") {
    mouth = <Embroider path={arc(0, 0.04, 0.04, Math.PI * 0.25, Math.PI * 0.75)} color={ink} r={0.011} len={0.02} />;
  } else {
    mouth = <Embroider path={arc(0, 0.035, 0.06, Math.PI * 0.15, Math.PI * 0.85, 11)} color={ink} r={0.012} len={0.022} />;
  }
  const brows =
    expr === "worried" ? (
      <>
        <Embroider path={[[-ex - 0.04, 0, ez - 0.05], [-ex + 0.03, 0, ez - 0.075]]} color={ink} r={0.009} len={0.02} />
        <Embroider path={[[ex + 0.04, 0, ez - 0.05], [ex - 0.03, 0, ez - 0.075]]} color={ink} r={0.009} len={0.02} />
      </>
    ) : null;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {eyes}
      {mouth}
      {brows}
      {/* pipi merah jambu (flanel tempel) */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.14, 0.003, 0.045]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.032, 20]} />
          <primitive object={felt("#ff9aa8", { repeat: 1 })} attach="material" />
        </mesh>
      ))}
      {expr === "hot" ? (
        <mesh position={[0.2, 0.03, -0.07]} scale={[0.03, 0.02, 0.045]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshPhysicalMaterial color="#9ad8f5" roughness={0.2} clearcoat={1} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---------------- pisang utuh dengan kulit ----------------

/** Ujung kelopak kulit atas (ruang lokal pisang) saat kulit dibuka `peel` 0..1 — untuk menaruh tangan. */
export const peelTipLocal = (peel: number): V3 => {
  const h = centerAt(0.06);
  const tip = centerAt(0.97);
  const px = tip.x - h.x;
  const py = tip.y + radiusAt(0.97) * 1.07 - h.y;
  const a = peel * 2.95;
  return [h.x + px * Math.cos(a) - py * Math.sin(a), h.y + px * Math.sin(a) + py * Math.cos(a), tip.z];
};

/** Ubah titik lokal pisang ke dunia (pisang di `pos` diputar `rot` di sumbu y). */
export const bananaToWorld = (pos: V3, rot: number, p: V3): V3 => {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return [pos[0] + p[0] * c + p[2] * s, pos[1] + p[1], pos[2] - p[0] * s + p[2] * c];
};

/**
 * Pisang di talenan. `peel` 0..1 membuka kulit (kelopak atas dibalik ke belakang, kelopak samping membuka).
 * `cut` 0..1 memisah 3 potongan daging. Potongan tengah punya wajah `expr`.
 */
export const Banana: React.FC<{ position?: V3; rotation?: number; peel: number; cut: number; expr: Expr; hidePieces?: boolean; hidePeel?: boolean }> = ({
  position = [0, 0, 0],
  rotation = 0,
  peel,
  cut,
  expr,
  hidePieces = false,
  hidePeel = false,
}) => {
  const flaps = useMemo(() => {
    const T = Math.PI * 2;
    return [
      lumpify(bananaGeo(0.03, 1, 1.07, -T / 6, T / 6), 0.008, 3, 41),
      lumpify(bananaGeo(0.03, 1, 1.07, T / 6, T / 2), 0.008, 3, 42),
      lumpify(bananaGeo(0.03, 1, 1.07, T / 2, (T * 5) / 6), 0.008, 3, 43),
    ];
  }, []);
  const hinge = useMemo(() => centerAt(0.06), []);
  const seam = useMemo(() => {
    const pts: V3[] = [];
    for (let i = 0; i <= 30; i++) {
      const u = 0.06 + (i / 30) * 0.88;
      const c = centerAt(u);
      pts.push([c.x, c.y + radiusAt(u) * 1.09, c.z]);
    }
    return pts;
  }, []);
  const stemEnd = centerAt(0.0);
  // kelopak atas berputar di sekitar sumbu z melalui engsel (mengangkat & membalik ke -x)
  const topAng = peel * 2.95;
  const sideAng = Math.min(1, peel * 1.4) * 0.32;
  const flapMat = felt(PAL.banana, { repeat: 2 });
  const inMat = felt("#fbf3d4", { repeat: 2, side: THREE.BackSide });
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* tangkai */}
      <mesh position={[stemEnd.x - 0.12, stemEnd.y + 0.02, stemEnd.z]} rotation={[0, 0, Math.PI / 2 - 0.2]} castShadow>
        <capsuleGeometry args={[0.065, 0.18, 4, 10]} />
        <primitive object={felt("#6f7d3a")} attach="material" />
      </mesh>
      {!hidePeel ? (
        <>
          <group position={[hinge.x, hinge.y, hinge.z]} rotation={[0, 0, topAng]}>
            <group position={[-hinge.x, -hinge.y, -hinge.z]}>
              <mesh geometry={flaps[0]} material={flapMat} castShadow />
              <mesh geometry={flaps[0]} material={inMat} />
              {peel < 0.05 ? <RunningStitch path={seam} closed={false} color="#8a6a2a" len={0.08} gap={0.05} r={0.012} lift={[0, 0, 0]} /> : null}
            </group>
          </group>
          {[1, 2].map((k) => (
            <group key={k} position={[hinge.x, 0, hinge.z]} rotation={[0, k === 1 ? sideAng : -sideAng, 0]}>
              <group position={[-hinge.x, 0, -hinge.z]}>
                <mesh geometry={flaps[k]} material={flapMat} castShadow receiveShadow />
                <mesh geometry={flaps[k]} material={inMat} />
              </group>
            </group>
          ))}
          {/* ujung pisang cokelat */}
          <mesh position={[centerAt(0.995).x, centerAt(0.995).y, centerAt(0.995).z]} scale={0.05}>
            <sphereGeometry args={[1, 10, 8]} />
            <primitive object={felt(PAL.bananaTip)} attach="material" />
          </mesh>
        </>
      ) : null}
      {!hidePieces
        ? [0, 1, 2].map((i) => {
            const pc = pieceCenter(i);
            const spread = (i - 1) * cut * 0.22;
            return (
              <group key={i} position={[pc[0] + spread, 0, pc[2]]}>
                <Piece index={i} coat={0} fry={0} expr={i === 1 ? expr : null} faceYaw={-rotation} />
              </group>
            );
          })
        : null}
    </group>
  );
};

// ---------------- potongan pisang ----------------

const PIECE_GEOS = new Map<number, { flesh: THREE.BufferGeometry; coat: THREE.BufferGeometry; top: number; crumbs: V3[] }>();
const pieceGeo = (i: number) => {
  const hit = PIECE_GEOS.get(i);
  if (hit) return hit;
  const [a, b] = PIECE_CUTS[i];
  const o = centerAt((a + b) / 2);
  const flesh = lumpify(bananaGeo(a, b, 0.95, 0, Math.PI * 2, true, o, 24, 28), 0.01, 3, 50 + i);
  const coat = lumpify(bananaGeo(a - 0.07, b + 0.07, 1.2, 0, Math.PI * 2, true, o, 30, 32, 0.45), 0.024, 5.5, 60 + i);
  const top = radiusAt((a + b) / 2) * 0.95 + radiusAt((a + b) / 2) * 1.16;
  // remah renyah: titik acak di bagian atas lapisan
  const p = coat.attributes.position as THREE.BufferAttribute;
  const crumbs: V3[] = [];
  for (let k = 0; crumbs.length < 16 && k < 400; k++) {
    const vi = Math.floor(random(`cr${i}-${k}`) * p.count);
    if (p.getY(vi) > top * 0.55) crumbs.push([p.getX(vi), p.getY(vi), p.getZ(vi)]);
  }
  const out = { flesh, coat, top, crumbs };
  PIECE_GEOS.set(i, out);
  return out;
};

const coatColor = (fry: number) => {
  const c = new THREE.Color(PAL.batter);
  if (fry <= 0.6) return c.lerp(new THREE.Color(PAL.golden), fry / 0.6);
  return new THREE.Color(PAL.golden).lerp(new THREE.Color(PAL.goldenDeep), (fry - 0.6) / 0.4);
};

/**
 * Satu potongan pisang. Pusatnya di (0,0,0), alas menyentuh y=0, panjang di sumbu x.
 * `coat` 0..1 lapisan adonan, `fry` 0..1 dari pucat ke kuning keemasan.
 */
export const Piece: React.FC<{ index: number; coat: number; fry: number; expr: Expr | null; drip?: number; faceYaw?: number }> = ({ index, coat, fry, expr, drip = 0, faceYaw = 0 }) => {
  const g = pieceGeo(index);
  const coatMat = useMemo(() => felt(PAL.batter, { repeat: 1.2, bump: 1.6 }).clone(), []);
  coatMat.color.copy(coatColor(fry));
  coatMat.sheenColor.copy(coatColor(fry).lerp(new THREE.Color("#fff4cf"), 0.6));
  const [a, b] = PIECE_CUTS[index];
  const r = radiusAt((a + b) / 2);
  // tinggi puncak: pusat (r*0.95) + jari-jari daging (r*0.95) atau lapisan (r*1.16)
  const topFlesh = r * 0.95 + r * 0.95;
  const topCoat = r * 0.95 + r * 1.2 + 0.02;
  const fy = coat > 0.5 ? topCoat : topFlesh + 0.008;
  const crumbCol = coatColor(Math.min(1, fry + 0.25));
  return (
    <group>
      {coat < 0.5 ? <mesh geometry={g.flesh} material={felt(PAL.flesh, { repeat: 1.5 })} castShadow receiveShadow /> : null}
      {coat > 0 ? (
        <mesh geometry={g.coat} material={coatMat} scale={[1, lerp(0.85, 1, coat), 1]} castShadow receiveShadow />
      ) : null}
      {coat > 0.5 && fry > 0.35
        ? g.crumbs.map((c, k) => (
            <mesh key={k} position={c} scale={(0.016 + random(`cs${index}${k}`) * 0.016) * Math.min(1, (fry - 0.35) * 3)} castShadow>
              <icosahedronGeometry args={[1, 1]} />
              <primitive object={felt(`#${crumbCol.getHexString()}`, { repeat: 1 })} attach="material" />
            </mesh>
          ))
        : null}
      {/* potongan melintang terlihat: bordir bintang biji di ujung */}
      {coat < 0.5
        ? [a, b].map((u, k) => {
            const c = centerAt(u);
            const o = centerAt((a + b) / 2);
            const t = tangentAt(u);
            const ang = Math.atan2(-t.z, t.x);
            return (
              <group key={k} position={[c.x - o.x + (k === 0 ? -0.004 : 0.004), c.y, c.z - o.z]} rotation={[0, ang + (k === 0 ? Math.PI : 0), 0]}>
                {[0, 1, 2].map((s) => (
                  <mesh key={s} rotation={[(s / 3) * Math.PI, 0, 0]} position={[0.004, 0, 0]} scale={[0.004, 0.012, 0.075]}>
                    <sphereGeometry args={[1, 6, 6]} />
                    <meshBasicMaterial color="#b89a5a" />
                  </mesh>
                ))}
              </group>
            );
          })
        : null}
      {expr ? (
        <group position={[0, fy, 0]} rotation={[0, faceYaw, 0]}>
          <Face expr={expr} position={[0, 0, 0.03]} rotation={[0.25, 0, 0]} scale={r / 0.3} />
        </group>
      ) : null}
      {drip > 0 ? (
        <mesh position={[0.05, -0.05 - drip * 0.18, 0.02]} scale={[0.06, 0.08 + drip * 0.14, 0.06]}>
          <sphereGeometry args={[1, 14, 10]} />
          <primitive object={felt(PAL.batter, { repeat: 1 })} attach="material" />
        </mesh>
      ) : null}
    </group>
  );
};

// ---------------- isi mangkuk ----------------

const bowlInnerR = (y: number) => {
  const { r, h } = BOWL;
  const t = Math.min(1, Math.max(0, (y - 0.08) / (h - 0.08)));
  return 0.5 * r + (r - 0.14 - 0.5 * r) * Math.sin((t * Math.PI) / 2);
};

/** Gunungan tepung di mangkuk, `amount` 0..1, `melt` 0..1 (hilang saat diaduk). */
export const FlourMound: React.FC<{ amount: number; melt?: number }> = ({ amount, melt = 0 }) => {
  const geo = useMemo(() => lumpify(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), 0.05, 2.2, 71), []);
  if (amount <= 0) return null;
  const s = amount * (1 - melt);
  if (s <= 0.01) return null;
  return (
    <mesh geometry={geo} material={felt("#efe9dc", { repeat: 2 })} position={[0.05, 0.1, 0]} scale={[0.5 * Math.sqrt(s), 0.3 * s, 0.44 * Math.sqrt(s)]} castShadow receiveShadow />
  );
};

/** Permukaan adonan di mangkuk. `level` 0..1, `stir` sudut putar spiral (rad), `smooth` 0..1. */
export const Batter: React.FC<{ level: number; stir: number; color?: string }> = ({ level, stir, color = PAL.batter }) => {
  const y = lerp(0.12, 0.44, level);
  const r = bowlInnerR(y) - 0.02;
  const geo = useMemo(() => lumpify(new THREE.SphereGeometry(1, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0.03, 2, 73), []);
  const spiral = useMemo<V3[]>(() => Array.from({ length: 60 }, (_, i) => {
    const a = i * 0.32;
    const rr = 0.04 + i * 0.011;
    return [Math.cos(a) * rr, 0, Math.sin(a) * rr] as V3;
  }), []);
  if (level <= 0) return null;
  return (
    <group position={[0, y - 0.06, 0]}>
      <mesh geometry={geo} material={felt(color, { repeat: 2 })} scale={[r, 0.08, r]} receiveShadow />
      <group position={[0, 0.085, 0]} rotation={[0, stir, 0]} scale={Math.min(1, r / 0.75)}>
        <RunningStitch path={spiral} closed={false} color="#e2c27a" len={0.06} gap={0.035} r={0.012} lift={[0, 0, 0]} />
      </group>
    </group>
  );
};

/** Butiran yang jatuh (tepung/gula/garam/minyak): satu rantai bola kecil dari `from` ke `to`, `t` 0..1. */
export const Falling: React.FC<{ from: V3; to: V3; t: number; count?: number; color: string; size?: number; seed: string; shape?: "puff" | "cube" | "drop" }> = ({
  from,
  to,
  t,
  count = 8,
  color,
  size = 0.06,
  seed,
  shape = "puff",
}) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const k = (t * 1.6 - i / count) % 1;
        if (k < 0 || k > 1) return null;
        const g = k * k;
        const p: V3 = [lerp(from[0], to[0], k) + (random(`${seed}x${i}`) - 0.5) * 0.12, lerp(from[1], to[1], g), lerp(from[2], to[2], k) + (random(`${seed}z${i}`) - 0.5) * 0.12];
        const s = size * (0.6 + random(`${seed}s${i}`) * 0.7);
        return (
          <mesh key={i} position={p} scale={shape === "drop" ? [s * 0.8, s * 1.3, s * 0.8] : s} rotation={[random(`${seed}r${i}`) * 3, random(`${seed}q${i}`) * 3, 0]}>
            {shape === "cube" ? <boxGeometry args={[1.4, 1.4, 1.4]} /> : <sphereGeometry args={[1, 10, 8]} />}
            <primitive object={felt(color, { repeat: 1 })} attach="material" />
          </mesh>
        );
      })}
    </group>
  );
};

/** Pita air dari gelas ke mangkuk. */
export const Stream: React.FC<{ from: V3; to: V3; on: number; color?: string }> = ({ from, to, on, color = PAL.water }) => {
  if (on <= 0) return null;
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const end = a.clone().lerp(b, Math.min(1, on));
  const mid = a.clone().add(end).multiplyScalar(0.5);
  const len = a.distanceTo(end);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(a).normalize());
  return (
    <mesh position={mid} quaternion={q} castShadow>
      <cylinderGeometry args={[0.05, 0.075, len, 16]} />
      <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={1} transparent opacity={0.85} map={fibreTexture() ?? undefined} />
    </mesh>
  );
};

/** Gelembung minyak flanel di sekitar titik-titik (pecah-muncul on twos). */
export const Bubbles: React.FC<{ around: V3[]; frame: number; intensity: number; seed?: string }> = ({ around, frame, intensity, seed = "bb" }) => {
  if (intensity <= 0) return null;
  const step = Math.floor(frame / 2);
  return (
    <group>
      {around.flatMap((c, ci) =>
        Array.from({ length: 9 }, (_, i) => {
          const life = (step + i * 3 + ci * 5) % 8;
          const a = random(`${seed}${ci}a${i}-${Math.floor((step + i * 3 + ci * 5) / 8)}`) * Math.PI * 2;
          const rr = 0.42 + random(`${seed}${ci}r${i}-${Math.floor((step + i * 3) / 8)}`) * 0.25;
          const s = (life < 5 ? life / 5 : 1 - (life - 5) / 3) * 0.06 * intensity * (0.7 + random(`${seed}s${i}`) * 0.6);
          if (s <= 0.004) return null;
          return (
            <mesh key={`${ci}-${i}`} position={[c[0] + Math.cos(a) * rr * 1.3, c[1], c[2] + Math.sin(a) * rr * 0.8]} scale={[s, s * 0.6, s]}>
              <sphereGeometry args={[1, 12, 8]} />
              <primitive object={felt("#fff2c0", { repeat: 1 })} attach="material" />
            </mesh>
          );
        }),
      )}
    </group>
  );
};

/** Uap flanel: awan kecil putih naik, mengecil, berganti tiap 2 frame. */
export const Steam: React.FC<{ at: V3; frame: number; amount?: number; seed?: string }> = ({ at, frame, amount = 1, seed = "st" }) => {
  if (amount <= 0) return null;
  const f = Math.floor(frame / 2) * 2;
  return (
    <group position={at}>
      {[0, 1, 2].map((i) => {
        const period = 44;
        const k = ((f + i * (period / 3)) % period) / period;
        const y = 0.2 + k * 1.3;
        const s = (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8) * 0.17 * amount;
        const x = Math.sin(k * 6 + i * 2) * 0.12 + (i - 1) * 0.32;
        const zb = -0.35 - k * 1.1; // dari atas uap "naik" = menjauh ke atas layar, tidak menutupi makanan
        if (s <= 0.01) return null;
        return (
          <group key={i} position={[x, y, zb]} scale={s}>
            {[
              [0, 0, 0, 1],
              [0.8, -0.15, 0, 0.75],
              [-0.75, -0.2, 0.1, 0.7],
              [0.1, 0.55, -0.1, 0.65],
            ].map(([dx, dy, dz, r], j) => (
              <mesh key={j} position={[dx, dy, dz]} scale={r}>
                <sphereGeometry args={[1, 16, 10]} />
                <primitive object={felt("#ffffff", { repeat: 1, sheen: 1 })} attach="material" />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** Lingkaran serat liar untuk siluet bulat kecil (dipakai ulang). */
export const RoundFuzz: React.FC<{ r: number; y: number; seed: string; color?: string }> = ({ r, y, seed, color = "#ffffff" }) => {
  const path = useMemo<V3[]>(() => Array.from({ length: 40 }, (_, i) => [Math.cos((i / 40) * 6.283) * r, y, Math.sin((i / 40) * 6.283) * r]), [r, y]);
  return <Fuzz path={path} count={40} color={color} len={0.05} seed={seed} />;
};
