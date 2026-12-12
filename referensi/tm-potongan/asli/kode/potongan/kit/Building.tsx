/**
 * Bagian bangunan rumah panggung yang muncul tahap demi tahap:
 * pondasi telapak + umpak beton (terlihat dalam potongan), tanah urug, tiang kayu, skor (bracing),
 * balok & papan lantai, dinding papan dan anyaman bambu, pagar teras, tangga, kuda-kuda, atap seng.
 *
 * Semua dikendalikan `HouseState` (angka 0..1 per bagian), jadi cerita cukup mengatur angka dari frame.
 * Ukuran rumah di `HouseSpec`; tiang baris depan berdiri tepat di muka potongan supaya pondasinya
 * terbelah dan terlihat dalam irisan.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { PAL } from "./palette";
import { backfillTex, bambooTex, brickTex, concreteTex, floorTex, plankTex, postTex, zincTex } from "./textures";

export type HouseSpec = {
  /** x tiap kolom tiang */
  xs: number[];
  /** z baris tiang belakang dan depan (depan = di muka potongan) */
  zBackRow: number;
  z1: number;
  xL: number;
  xR: number;
  /** dinding: z muka dan belakang (teras di antara dinding muka dan z1) */
  wallZFront: number;
  wallZBack: number;
  floorY: number;
  wallH: number;
  roofRise: number;
  umpakTop: number;
  pitDepth: number;
  pitW: number;
  pitDCut: number;
};

export type HouseState = {
  /** telapak beton terisi 0..1, per tiang (0-2 depan, 3-5 belakang) */
  pad: number[];
  /** umpak beton naik 0..1 */
  ped: number[];
  /** beton masih basah (gelap) 0..1 */
  wet: number;
  backfill: number;
  /** tiang berdiri 0..1 (0 = rebah) */
  posts: number[];
  braces: number;
  beams: number;
  planks: number;
  walls: number;
  sideWalls: number;
  rail: number;
  stairs: number;
  rafters: number;
  sheets: number;
};

export const EMPTY_HOUSE: HouseState = {
  pad: [0, 0, 0, 0, 0, 0],
  ped: [0, 0, 0, 0, 0, 0],
  wet: 0,
  backfill: 0,
  posts: [0, 0, 0, 0, 0, 0],
  braces: 0,
  beams: 0,
  planks: 0,
  walls: 0,
  sideWalls: 0,
  rail: 0,
  stairs: 0,
  rafters: 0,
  sheets: 0,
};

export const FULL_HOUSE: HouseState = {
  pad: [1, 1, 1, 1, 1, 1],
  ped: [1, 1, 1, 1, 1, 1],
  wet: 0,
  backfill: 1,
  posts: [1, 1, 1, 1, 1, 1],
  braces: 1,
  beams: 1,
  planks: 1,
  walls: 1,
  sideWalls: 1,
  rail: 1,
  stairs: 1,
  rafters: 1,
  sheets: 1,
};

const POST = 0.16;
const PED = 0.28;
const PAD_H = 0.22;
const BEAM_H = 0.16;
const FLOOR_T = 0.06;

/** Tinggi permukaan lantai (tempat tokoh berdiri). */
export const floorTop = (s: HouseSpec) => s.floorY + BEAM_H + 0.1 + FLOOR_T;
/** posisi z tiang per baris */
export const postZ = (s: HouseSpec, row: 0 | 1) => (row === 0 ? s.z1 - PED / 2 : s.zBackRow);

const wetColor = (wet: number) => `#${new THREE.Color(PAL.concrete).lerp(new THREE.Color("#9a968e"), wet).getHexString()}`;

const Tex: React.FC<{ map: THREE.Texture; color?: string; rough?: number; side?: THREE.Side }> = ({ map, color = "#ffffff", rough = 0.85, side }) => (
  <meshStandardMaterial map={map} color={color} roughness={rough} side={side} />
);

/** Kotak dengan UV dalam meter (tekstur tidak melar). */
const MBox: React.FC<{
  size: [number, number, number];
  position: [number, number, number];
  map: THREE.Texture;
  color?: string;
  rough?: number;
  rotation?: [number, number, number];
}> = ({ size, position, map, color, rough, rotation }) => {
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(...size);
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const nx = Math.abs(nor.getX(i));
      const ny = Math.abs(nor.getY(i));
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (nx > 0.5) uv.setXY(i, z, y);
      else if (ny > 0.5) uv.setXY(i, x, z);
      else uv.setXY(i, x, y);
    }
    uv.needsUpdate = true;
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size[0], size[1], size[2]]);
  return (
    <mesh geometry={geo} position={position} rotation={rotation} castShadow receiveShadow>
      <Tex map={map} color={color} rough={rough} />
    </mesh>
  );
};

/** Pondasi satu tiang: telapak, besi stek, umpak, dan tanah urug (untuk lubang terpotong). */
const Footing: React.FC<{ s: HouseSpec; x: number; row: 0 | 1; pad: number; ped: number; wet: number; backfill: number }> = ({
  s,
  x,
  row,
  pad,
  ped,
  wet,
  backfill,
}) => {
  const conc = concreteTex();
  const col = wetColor(wet);
  const d = row === 0 ? s.pitDCut : s.pitW;
  const zc = row === 0 ? s.z1 - d / 2 : s.zBackRow;
  const zp = postZ(s, row);
  const bottom = -s.pitDepth;
  const padTop = bottom + PAD_H;
  const pedH = (s.umpakTop - padTop) * ped;
  const fillH = (0 - padTop) * backfill;
  return (
    <group>
      {pad > 0.01 ? <MBox size={[s.pitW - 0.004, PAD_H * pad, d - 0.004]} position={[x, bottom + (PAD_H * pad) / 2, zc]} map={conc} color={col} rough={0.6 + 0.3 * (1 - wet)} /> : null}
      {/* besi stek menunggu umpak */}
      {pad > 0.6
        ? [-1, 1].flatMap((i) =>
            [-1, 1].map((j) => (
              <mesh key={`${i}${j}`} position={[x + i * 0.07, padTop + 0.35, zp + j * 0.07]} castShadow>
                <cylinderGeometry args={[0.008, 0.008, 0.75, 6]} />
                <meshStandardMaterial color={PAL.rebar} metalness={0.5} roughness={0.5} />
              </mesh>
            )),
          )
        : null}
      {ped > 0.01 ? <MBox size={[PED, pedH, PED]} position={[x, padTop + pedH / 2, zp]} map={conc} color={col} rough={0.6 + 0.3 * (1 - wet)} /> : null}
      {/* tanah urug di sekeliling umpak (hanya perlu untuk lubang terpotong) */}
      {row === 0 && fillH > 0.01 ? (
        <group>
          {[-1, 1].map((side) => {
            const w = (s.pitW - PED) / 2;
            return (
              <MBox
                key={side}
                size={[w - 0.004, fillH, d - 0.004]}
                position={[x + side * (PED / 2 + w / 2), padTop + fillH / 2, zc]}
                map={backfillTex()}
                rough={1}
              />
            );
          })}
          <MBox size={[PED, fillH, d - PED - 0.004]} position={[x, padTop + fillH / 2, s.z1 - PED - (d - PED) / 2]} map={backfillTex()} rough={1} />
        </group>
      ) : null}
    </group>
  );
};

/** Tiang kayu di atas umpak; `t` 0 = rebah miring, 1 = berdiri tegak. */
const PostWood: React.FC<{ s: HouseSpec; x: number; z: number; t: number; top: number }> = ({ s, x, z, t, top }) => {
  if (t <= 0.001) return null;
  const h = top - s.umpakTop;
  const tilt = (1 - t) * 1.15;
  return (
    <group position={[x, s.umpakTop, z]} rotation={[0, 0, tilt]}>
      <MBox size={[POST, h, POST]} position={[0, h / 2, 0]} map={postTex()} color="#e9cfae" />
    </group>
  );
};

/** Papan miring di antara dua titik (skor/bracing, kaki tangga, usuk). */
const Strut: React.FC<{ a: [number, number, number]; b: [number, number, number]; w?: number; t?: number; color?: string }> = ({ a, b, w = 0.1, t = 0.03, color = "#d9b58a" }) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const len = va.distanceTo(vb);
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  return (
    <mesh position={mid} rotation={e} castShadow receiveShadow>
      <boxGeometry args={[w, len, t]} />
      <meshStandardMaterial map={postTex()} color={color} roughness={0.85} />
    </mesh>
  );
};

/** Dinding papan dengan lubang (pintu/jendela). Naik dari bawah sesuai `t`. */
const Wall: React.FC<{
  w: number;
  h: number;
  holes: { x: number; y: number; w: number; h: number }[];
  position: [number, number, number];
  rotY?: number;
  map: THREE.Texture;
  color?: string;
  t: number;
}> = ({ w, h, holes, position, rotY = 0, map, color, t }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(w, 0);
    s.lineTo(w, h);
    s.lineTo(0, h);
    s.closePath();
    for (const o of holes) {
      const p = new THREE.Path();
      p.moveTo(o.x, o.y);
      p.lineTo(o.x + o.w, o.y);
      p.lineTo(o.x + o.w, o.y + o.h);
      p.lineTo(o.x, o.y + o.h);
      p.closePath();
      s.holes.push(p);
    }
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, JSON.stringify(holes)]);
  if (t <= 0.001) return null;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={geo} scale={[1, t, 1]} castShadow receiveShadow>
        <meshStandardMaterial map={map} color={color} roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** Lembar seng bergelombang (geometri bergelombang + tekstur karat). Panjang ke arah +z lokal. */
const ZincSheet: React.FC<{ w: number; len: number }> = ({ w, len }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, len, Math.round(w * 26), 1);
    g.rotateX(-Math.PI / 2);
    g.translate(w / 2, 0, len / 2);
    const p = g.attributes.position;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      p.setY(i, 0.018 * Math.sin((x / 0.076) * Math.PI));
      uv.setXY(i, x / 1.0, p.getZ(i) / 1.0);
    }
    g.computeVertexNormals();
    return g;
  }, [w, len]);
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial map={zincTex()} color="#e4e8ea" metalness={0.55} roughness={0.38} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const House: React.FC<{ s: HouseSpec; st: HouseState }> = ({ s, st }) => {
  const top = s.floorY; // dasar balok
  const ft = floorTop(s);
  const rows: (0 | 1)[] = [0, 1];
  const width = s.xR - s.xL;
  const zFrontEdge = s.z1 - 0.02;
  const zBackEdge = s.wallZBack - 0.08;
  const depth = zFrontEdge - zBackEdge;
  const ridgeZ = (s.wallZFront + s.wallZBack) / 2 + 0.25;
  const eaveY = ft + s.wallH;
  const ridgeY = eaveY + s.roofRise;
  const plank = plankTex();
  const gedek = bambooTex();
  const floor = floorTex();

  // papan lantai: strip sepanjang z, dipasang dari kiri ke kanan
  const nPlank = Math.ceil(width / 0.3);
  const plankShown = st.planks * nPlank;

  const slope = (front: boolean) => {
    const zE = front ? s.z1 + 0.25 : s.wallZBack - 0.45;
    const run = Math.abs(zE - ridgeZ);
    const L = Math.hypot(run, s.roofRise + 0.05);
    const a = Math.atan2(s.roofRise + 0.05, run);
    return { L, a, zE };
  };

  return (
    <group>
      {/* pondasi */}
      {s.xs.map((x, i) =>
        rows.map((r) => {
          const k = r === 0 ? i : i + 3;
          return <Footing key={`f${k}`} s={s} x={x} row={r} pad={st.pad[k]} ped={st.ped[k]} wet={st.wet} backfill={st.backfill} />;
        }),
      )}
      {/* tiang (sampai bawah balok) */}
      {s.xs.map((x, i) =>
        rows.map((r) => {
          const k = r === 0 ? i : i + 3;
          return <PostWood key={`p${k}`} s={s} x={x} z={postZ(s, r)} t={st.posts[k]} top={top} />;
        }),
      )}
      {/* skor silang di antara tiang depan dan samping kanan */}
      {st.braces > 0.01
        ? s.xs.slice(0, -1).map((x, i) => {
            const z = postZ(s, 0) - 0.1;
            const x2 = s.xs[i + 1];
            const y0 = s.umpakTop + 0.15;
            const y1 = top - 0.1;
            const b = st.braces;
            return (
              <group key={`b${i}`}>
                <Strut a={[x + 0.08, y0, z]} b={[x + 0.08 + (x2 - x - 0.16) * b, y0 + (y1 - y0) * b, z]} />
              </group>
            );
          })
        : null}
      {/* balok lantai */}
      {st.beams > 0.01 ? (
        <group>
          {rows.map((r) => (
            <MBox
              key={`bm${r}`}
              size={[(width + 0.1) * st.beams, BEAM_H, 0.14]}
              position={[s.xL - 0.05 + ((width + 0.1) * st.beams) / 2, top + BEAM_H / 2, postZ(s, r)]}
              map={postTex()}
              color="#d9b58a"
            />
          ))}
          {Array.from({ length: Math.floor(width / 0.6) + 1 }).map((_, j) => {
            const x = s.xL + 0.08 + j * ((width - 0.16) / Math.floor(width / 0.6));
            const show = st.beams * (Math.floor(width / 0.6) + 1) - j;
            if (show <= 0) return null;
            return (
              <MBox
                key={`j${j}`}
                size={[0.08, 0.1, depth]}
                position={[x, top + BEAM_H + 0.05, zBackEdge + depth / 2 + (1 - Math.min(1, show)) * 1.5]}
                map={postTex()}
                color="#cfa77a"
              />
            );
          })}
        </group>
      ) : null}
      {/* papan lantai */}
      {Array.from({ length: nPlank }).map((_, j) => {
        const show = plankShown - j;
        if (show <= 0) return null;
        const slide = (1 - Math.min(1, show)) * 0.9;
        const w = Math.min(0.3, width - j * 0.3);
        return (
          <MBox
            key={`pl${j}`}
            size={[w - 0.008, FLOOR_T, depth]}
            position={[s.xL + j * 0.3 + w / 2, ft - FLOOR_T / 2 + slide * 0.6, zBackEdge + depth / 2]}
            map={floor}
            color="#f0dcc0"
          />
        );
      })}
      {/* dinding muka (papan) dengan jendela dan pintu */}
      <Wall
        w={width}
        h={s.wallH}
        holes={[
          { x: 0.45, y: 0.85, w: 1.05, h: 0.9 },
          { x: width - 1.35, y: 0, w: 0.85, h: 1.95 },
        ]}
        position={[s.xL, ft, s.wallZFront]}
        map={plank}
        t={st.walls}
      />
      {/* kusen jendela dan daun jendela terbuka */}
      {st.walls > 0.95 ? (
        <group>
          <MBox size={[1.15, 0.07, 0.12]} position={[s.xL + 0.975, ft + 0.82, s.wallZFront + 0.05]} map={postTex()} color="#8a5a35" />
          <MBox size={[1.15, 0.07, 0.12]} position={[s.xL + 0.975, ft + 1.78, s.wallZFront + 0.05]} map={postTex()} color="#8a5a35" />
          {[-1, 1].map((side) => (
            <group key={side} position={[s.xL + 0.975 + side * 0.525, ft + 1.3, s.wallZFront + 0.06]} rotation={[0, side * -1.9, 0]}>
              <MBox size={[0.52, 0.9, 0.03]} position={[side * 0.26, 0, 0]} map={plankTex("#5E8C7A", "daun")} />
            </group>
          ))}
          {/* daun pintu terbuka ke dalam */}
          <group position={[s.xR - 1.35 + 0.85, ft, s.wallZFront]} rotation={[0, 1.7, 0]}>
            <MBox size={[0.82, 1.92, 0.04]} position={[-0.41, 0.96, 0]} map={plankTex("#5E8C7A", "daun")} />
          </group>
        </group>
      ) : null}
      {/* dinding belakang */}
      <Wall w={width} h={s.wallH} holes={[]} position={[s.xL, ft, s.wallZBack]} map={plank} t={st.walls} color="#d8c2a5" />
      {/* dinding samping: anyaman bambu */}
      {[s.xL, s.xR].map((x, i) => (
        <Wall
          key={`sw${i}`}
          w={s.wallZFront - s.wallZBack}
          h={s.wallH}
          holes={i === 1 ? [{ x: 0.7, y: 0.95, w: 0.7, h: 0.7 }] : []}
          position={[x - (i === 0 ? 0 : 0.05), ft, s.wallZFront]}
          rotY={Math.PI / 2}
          map={gedek}
          t={st.sideWalls}
        />
      ))}
      {/* tiang sudut dinding */}
      {st.walls > 0.01
        ? [s.xL, s.xR].flatMap((x) =>
            [s.wallZFront, s.wallZBack].map((z) => (
              <MBox key={`${x}${z}`} size={[0.1, s.wallH * st.walls, 0.1]} position={[x, ft + (s.wallH * st.walls) / 2, z + 0.025]} map={postTex()} color="#b88a5c" />
            )),
          )
        : null}
      {/* tiang teras sampai atap */}
      {st.rafters > 0.01
        ? [s.xL + 0.06, s.xR - 0.06].map((x) => (
            <MBox key={`tt${x}`} size={[0.1, s.wallH * Math.min(1, st.rafters * 2), 0.1]} position={[x, ft + (s.wallH * Math.min(1, st.rafters * 2)) / 2, s.z1 - 0.1]} map={postTex()} color="#b88a5c" />
          ))
        : null}
      {/* pagar teras bambu (sisakan celah tangga di kanan) */}
      {st.rail > 0.01 ? (
        <group>
          {[0.45, 0.85].map((y) => (
            <mesh key={y} position={[s.xL + ((width - 0.75) * st.rail) / 2, ft + y, s.z1 - 0.08]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.035, 0.035, (width - 0.75) * st.rail, 10]} />
              <meshStandardMaterial color={PAL.bamboo} roughness={0.55} />
            </mesh>
          ))}
          {Array.from({ length: 6 }).map((_, i) => {
            const x = s.xL + 0.1 + i * ((width - 0.85) / 5);
            if (x > s.xL + (width - 0.75) * st.rail) return null;
            return (
              <mesh key={i} position={[x, ft + 0.45, s.z1 - 0.08]} castShadow>
                <cylinderGeometry args={[0.04, 0.04, 0.9, 10]} />
                <meshStandardMaterial color={PAL.bambooDark} roughness={0.55} />
              </mesh>
            );
          })}
        </group>
      ) : null}
      {/* tangga di sisi kanan: turun ke belakang, kaki di atas alas bata */}
      {st.stairs > 0.01 ? (
        <group>
          <MBox size={[0.75, 0.2, 0.55]} position={[s.xR + 0.42, 0.1, s.z1 - 0.3 - 2.25]} map={brickTex()} />
          {[-1, 1].map((sd) => (
            <Strut
              key={sd}
              a={[s.xR + 0.42 + sd * 0.3, 0.2, s.z1 - 0.3 - 2.25]}
              b={[s.xR + 0.42 + sd * 0.3, 0.2 + (ft - 0.2) * st.stairs, s.z1 - 0.3 - 2.25 + 2.0 * st.stairs]}
              w={0.12}
              t={0.05}
              color="#b88a5c"
            />
          ))}
          {Array.from({ length: 7 }).map((_, i) => {
            const t = (i + 1) / 8;
            if (t > st.stairs) return null;
            return (
              <MBox
                key={i}
                size={[0.6, 0.04, 0.22]}
                position={[s.xR + 0.42, 0.2 + (ft - 0.2) * t, s.z1 - 0.3 - 2.25 + 2.0 * t]}
                map={floor}
                color="#e6cda8"
              />
            );
          })}
          {/* bordes teras kanan */}
          <MBox size={[0.7, FLOOR_T, 0.6]} position={[s.xR + 0.4, ft - FLOOR_T / 2, s.z1 - 0.32]} map={floor} color="#e6cda8" />
        </group>
      ) : null}
      {/* kuda-kuda & usuk */}
      {st.rafters > 0.01 ? (
        <group>
          {[s.xL, s.xR].map((x) => (
            <group key={`kk${x}`}>
              <Strut a={[x, eaveY, s.wallZFront]} b={[x, eaveY + (ridgeY - eaveY) * st.rafters, ridgeZ]} w={0.1} t={0.08} color="#b88a5c" />
              <Strut a={[x, eaveY, s.wallZBack]} b={[x, eaveY + (ridgeY - eaveY) * st.rafters, ridgeZ]} w={0.1} t={0.08} color="#b88a5c" />
            </group>
          ))}
          <MBox size={[width + 0.2, 0.1, 0.1]} position={[(s.xL + s.xR) / 2, ridgeY - 0.06, ridgeZ]} map={postTex()} color="#b88a5c" />
          {[true, false].map((front) => {
            const { L, a } = slope(front);
            const n = Math.floor(width / 0.6) + 1;
            return (
              <group key={`us${front}`} position={[0, ridgeY - 0.04, ridgeZ]} rotation={[0, front ? 0 : Math.PI, 0]}>
                <group rotation={[a, 0, 0]}>
                  {Array.from({ length: n }).map((_, i) => {
                    const x = (front ? s.xL : -s.xR) + i * (width / (n - 1));
                    const show = Math.min(1, Math.max(0, st.rafters * n * 1.2 - i));
                    if (show <= 0) return null;
                    return <MBox key={i} size={[0.05, 0.07, L * show]} position={[x, -0.05, (L * show) / 2]} map={postTex()} color="#c79a6a" />;
                  })}
                </group>
              </group>
            );
          })}
          {/* segitiga gevel (papan) */}
          {st.walls > 0.5
            ? [s.xL, s.xR].map((x, i) => {
                const g = new THREE.Shape();
                g.moveTo(s.wallZBack, 0);
                g.lineTo(s.wallZFront, 0);
                g.lineTo(ridgeZ, (ridgeY - eaveY) * st.rafters);
                g.closePath();
                return (
                  <mesh key={`gv${i}`} position={[x - (i === 0 ? 0.02 : -0.02), eaveY, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow>
                    <shapeGeometry args={[g]} />
                    <meshStandardMaterial map={plank} color="#d0b28c" side={THREE.DoubleSide} roughness={0.9} />
                  </mesh>
                );
              })
            : null}
        </group>
      ) : null}
      {/* atap seng: lembar demi lembar meluncur dari bubungan */}
      {st.sheets > 0.001
        ? [true, false].map((front) => {
            const { L, a } = slope(front);
            const sw = 0.9;
            const n = Math.ceil((width + 0.6) / sw);
            return (
              <group key={`sh${front}`} position={[0, ridgeY + 0.02, ridgeZ]} rotation={[0, front ? 0 : Math.PI, 0]}>
                <group rotation={[a, 0, 0]}>
                  {Array.from({ length: n }).map((_, i) => {
                    const show = st.sheets * n - i;
                    if (show <= 0) return null;
                    const slide = 1 - Math.min(1, show);
                    const x0 = (front ? s.xL - 0.3 : -s.xR - 0.3) + i * sw;
                    const w = Math.min(sw + 0.05, width + 0.6 - i * sw + 0.05);
                    return (
                      <group key={i} position={[x0, slide * 0.7, slide * 0.15]}>
                        <ZincSheet w={w} len={L} />
                      </group>
                    );
                  })}
                </group>
              </group>
            );
          })
        : null}
      {st.sheets > 0.98 ? (
        <mesh position={[(s.xL + s.xR) / 2, ridgeY + 0.05, ridgeZ]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.09, 0.09, width + 0.65, 12, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#b8bec2" metalness={0.5} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
};

export const houseHeights = (s: HouseSpec) => {
  const ft = floorTop(s);
  return { floorTop: ft, eaveY: ft + s.wallH, ridgeY: ft + s.wallH + s.roofRise };
};
