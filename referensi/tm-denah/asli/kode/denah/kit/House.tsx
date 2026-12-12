/**
 * Rumah 3D yang dibangun dari `Plan`. Satu set mesh dipakai untuk SEMUA tahap:
 *
 * - Denah: dinding setinggi 3,5 cm dilihat tegak dari atas. Sisi atas dinding berwarna tinta (poché),
 *   jadi terlihat seperti garis dinding di kertas. `draw` menggambar dinding satu per satu.
 * - Naik: `rise` 0..1 menaikkan dinding. Sisi samping putih muncul, sisi atas tetap gelap
 *   (potongan maket arsitek). Ambang jendela dan balok atas pintu tumbuh sendiri saat tingginya tercapai.
 * - Potongan (dollhouse): dinding bertanda `cut` ditahan rendah (`cutH`), interior terlihat.
 * - Tur: plafon menghadap ke bawah, hanya terlihat dari dalam (dari atas otomatis tembus).
 * - Tampak depan: `roof` 0..1 menurunkan atap pelana.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { PAL } from "./palette";
import { DEFAULT_T, type Opening, type P2, type Plan, type Room, roomLabelAt, type Wall, wallLen, wallPieces } from "./plan";
import { aoTex, grassTex, paperTex, pavingTex, roofTex, terraceTex, tileTex, woodTex } from "./textures";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export type HouseState = {
  /** 0..1 dinding tergambar (berurutan sesuai daftar). */
  draw: number;
  /** 0..1 tanda khusus denah: busur pintu, simbol jendela, garis ukuran. */
  ink: number;
  /** 0..1 tinggi dinding (0 = denah, 1 = penuh). */
  rise: number;
  /** Tinggi dinding `cut` (meter). Infinity = tidak dipotong. */
  cutH: number;
  /** 0..1 kertas denah menutupi lantai. */
  sheet: number;
  /** 0..1 atap turun. */
  roof: number;
};

// ---------- geometri bantu ----------

/** Pita tipis di bidang XZ melewati titik-titik [x, z] (garis tebal yang tetap terlihat dari jauh). */
export const ribbon = (pts: readonly P2[], width: number): THREE.BufferGeometry => {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[Math.min(pts.length - 1, i + 1)];
    const o = pts[Math.max(0, i - 1)];
    const dx = (i === pts.length - 1 ? p[0] - o[0] : q[0] - p[0]) || 1e-6;
    const dz = i === pts.length - 1 ? p[1] - o[1] : q[1] - p[1];
    const l = Math.hypot(dx, dz);
    const nx = (-dz / l) * (width / 2);
    const nz = (dx / l) * (width / 2);
    pos.push(p[0] + nx, 0, p[1] + nz, p[0] - nx, 0, p[1] - nz);
    if (i < pts.length - 1) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const arcPts = (cx: number, cz: number, r: number, a0: number, a1: number, n = 28): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)] as P2;
  });

/** Bentuk poligon denah -> geometri lantai di bidang XZ (UV = meter). */
const floorGeo = (poly: readonly P2[], up = true): THREE.BufferGeometry => {
  const s = new THREE.Shape(poly.map(([x, y]) => new THREE.Vector2(x, up ? -y : y)));
  const g = new THREE.ShapeGeometry(s);
  g.rotateX(up ? -Math.PI / 2 : Math.PI / 2);
  return g;
};

const FLOOR_TEX: Record<Room["floor"], { tex: () => THREE.Texture; size: number; tint?: string }> = {
  kayu: { tex: woodTex, size: 2 },
  keramik: { tex: tileTex, size: 1.2 },
  paving: { tex: pavingTex, size: 2 },
  rumput: { tex: grassTex, size: 3 },
  teras: { tex: terraceTex, size: 2.4 },
};

/** 0..1 seberapa jauh dinding ke-i sudah tergambar (dinding digambar bergiliran, sedikit tumpang tindih). */
export const wallProgress = (draw: number, i: number, n: number): number => {
  const span = 1 / n;
  return clamp01((draw - i * span * 0.82) / (span * 1.8));
};

/** Titik ujung pena (denah x, y) saat menggambar: ujung dinding terakhir yang sedang tumbuh. */
export const penAt = (plan: Plan, draw: number): P2 | null => {
  const n = plan.walls.length;
  for (let i = n - 1; i >= 0; i--) {
    const p = wallProgress(draw, i, n);
    if (p > 0 && p < 1) {
      const w = plan.walls[i];
      return [w.a[0] + (w.b[0] - w.a[0]) * p, w.a[1] + (w.b[1] - w.a[1]) * p];
    }
  }
  return null;
};

const wallAngle = (w: Wall) => -Math.atan2(w.b[1] - w.a[1], w.b[0] - w.a[0]);

// ---------- materi bersama ----------

const useMats = () =>
  useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: PAL.wall, roughness: 0.92 });
    const cap = new THREE.MeshStandardMaterial({ color: PAL.ink, roughness: 0.8 });
    const frame = new THREE.MeshStandardMaterial({ color: "#3B3F45", roughness: 0.45, metalness: 0.3 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: PAL.glass,
      roughness: 0.04,
      metalness: 0,
      transparent: true,
      opacity: 0.32,
      envMapIntensity: 1.6,
      depthWrite: false,
    });
    const leaf = new THREE.MeshStandardMaterial({ color: "#F7F5F1", roughness: 0.6 });
    const leafMain = new THREE.MeshStandardMaterial({ color: PAL.woodDark, roughness: 0.55 });
    const handle = new THREE.MeshStandardMaterial({ color: "#B8BBBE", roughness: 0.25, metalness: 0.9 });
    return { box: [side, side, cap, side, side, side] as THREE.Material[], frame, glass, leaf, leafMain, handle };
  }, []);

const unitBox = new THREE.BoxGeometry(1, 1, 1);

// ---------- dinding ----------

const WindowUnit: React.FC<{ o: Opening; t: number; vis: number; m: ReturnType<typeof useMats> }> = ({ o, t, vis, m }) => {
  if (vis <= 0) return null;
  const y0 = o.sill ?? 0.9;
  const y1 = o.top ?? 2.1;
  const h = y1 - y0;
  const cx = o.at + o.w / 2;
  const fw = 0.05;
  const s = 0.6 + 0.4 * vis;
  return (
    <group position={[cx, y0 + h / 2, 0]} scale={[1, s, 1]}>
      {/* kusen */}
      <mesh geometry={unitBox} material={m.frame} position={[0, h / 2 - fw / 2, 0]} scale={[o.w, fw, t * 0.55]} castShadow />
      <mesh geometry={unitBox} material={m.frame} position={[0, -h / 2 + fw / 2, 0]} scale={[o.w, fw, t * 0.7]} castShadow />
      <mesh geometry={unitBox} material={m.frame} position={[-o.w / 2 + fw / 2, 0, 0]} scale={[fw, h, t * 0.55]} castShadow />
      <mesh geometry={unitBox} material={m.frame} position={[o.w / 2 - fw / 2, 0, 0]} scale={[fw, h, t * 0.55]} castShadow />
      {o.w > 0.9 ? <mesh geometry={unitBox} material={m.frame} position={[0, 0, 0]} scale={[fw * 0.8, h, t * 0.45]} /> : null}
      <mesh geometry={unitBox} material={m.frame} position={[0, h * 0.18, 0]} scale={[o.w, fw * 0.7, t * 0.45]} />
      <mesh geometry={unitBox} material={m.glass} position={[0, 0, 0]} scale={[o.w - fw, h - fw, 0.012]} />
    </group>
  );
};

const DoorLeaf: React.FC<{ o: Opening; open: number; m: ReturnType<typeof useMats> }> = ({ o, open, m }) => {
  const hingeA = (o.hinge ?? "a") === "a";
  const side = o.side ?? 1;
  const hx = hingeA ? o.at : o.at + o.w;
  const dir = hingeA ? 1 : -1;
  const phi = (hingeA ? -side : side) * (Math.PI / 2) * open;
  const lw = o.w - 0.03;
  return (
    <group position={[hx, 0, 0]} rotation={[0, phi, 0]}>
      <mesh geometry={unitBox} material={o.main ? m.leafMain : m.leaf} position={[(dir * lw) / 2, 1.04, 0]} scale={[lw, 2.06, 0.04]} castShadow receiveShadow />
      <mesh geometry={unitBox} material={m.handle} position={[dir * (lw - 0.08), 1.0, 0.04]} scale={[0.1, 0.02, 0.02]} />
      <mesh geometry={unitBox} material={m.handle} position={[dir * (lw - 0.08), 1.0, -0.04]} scale={[0.1, 0.02, 0.02]} />
    </group>
  );
};

const WallMesh: React.FC<{ w: Wall; i: number; n: number; H: number; st: HouseState; m: ReturnType<typeof useMats> }> = ({ w, i, n, H, st, m }) => {
  const L = wallLen(w);
  const t = w.t ?? DEFAULT_T;
  const pieces = useMemo(() => wallPieces(w, H), [w, H]);
  const p = wallProgress(st.draw, i, n);
  if (p <= 0) return null;
  const sMax = -t / 2 + p * (L + t);
  const hFull = THREE.MathUtils.lerp(0.035, H, st.rise);
  const h = w.cut ? Math.min(hFull, st.cutH) : hFull;
  const aoK = 0.3 * clamp01((st.rise - 0.45) / 0.5);
  return (
    <group position={[w.a[0], 0, w.a[1]]} rotation={[0, wallAngle(w), 0]}>
      {pieces.map((pc, k) => {
        const s1 = Math.min(pc.s1, sMax);
        if (s1 <= pc.s0) return null;
        let y0 = pc.y0;
        let y1 = Math.min(pc.y1, h);
        if (pc.part === "ambang" && h < 0.15) return null;
        if (pc.part === "atas") {
          if (h <= pc.y0 + 0.01) return null;
        }
        if (y1 - y0 < 0.001) return null;
        if (pc.part === "solid") y0 = 0;
        const len = s1 - pc.s0;
        return (
          <mesh key={k} geometry={unitBox} material={m.box} position={[pc.s0 + len / 2, (y0 + y1) / 2, 0]} scale={[len, y1 - y0, t]} castShadow receiveShadow />
        );
      })}
      {/* AO palsu di kaki dinding, dua sisi */}
      {aoK > 0
        ? pieces
            .filter((pc) => pc.part === "solid")
            .map((pc, k) =>
              [1, -1].map((sd) => (
                <mesh
                  key={`ao${k}${sd}`}
                  position={[(pc.s0 + pc.s1) / 2, 0.004, sd * (t / 2 + 0.16)]}
                  rotation={[-Math.PI / 2, 0, sd > 0 ? 0 : Math.PI]}
                  renderOrder={3}
                >
                  <planeGeometry args={[pc.s1 - pc.s0, 0.32]} />
                  <meshBasicMaterial map={aoTex()} transparent opacity={aoK} depthWrite={false} color="#000" />
                </mesh>
              )),
            )
        : null}
      {/* jendela dan pintu 3D */}
      {(w.open ?? []).map((o, k) => {
        if (o.kind === "jendela") {
          const top = o.top ?? 2.1;
          const vis = clamp01((h - top + 0.05) / 0.35);
          return <WindowUnit key={`w${k}`} o={o} t={t} vis={vis} m={m} />;
        }
        if (o.kind === "pintu") {
          const vis = clamp01((h - 2.0) / 0.3);
          if (vis <= 0) return null;
          return (
            <group key={`d${k}`} scale={[1, vis, 1]}>
              <DoorLeaf o={o} open={o.main ? 0 : 1} m={m} />
            </group>
          );
        }
        return null;
      })}
      {/* simbol denah: busur pintu, daun pintu, garis jendela */}
      {st.ink > 0 && p >= 1
        ? (w.open ?? []).map((o, k) => <PlanSymbol key={`s${k}`} o={o} t={t} ink={st.ink} />)
        : null}
    </group>
  );
};

const inkMat = (opacity: number, color: string = PAL.ink) => (
  <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
);

const PlanSymbol: React.FC<{ o: Opening; t: number; ink: number }> = ({ o, t, ink }) => {
  const geos = useMemo(() => {
    if (o.kind === "pintu") {
      const hingeA = (o.hinge ?? "a") === "a";
      const side = o.side ?? 1;
      const hx = hingeA ? o.at : o.at + o.w;
      const a0 = hingeA ? 0 : Math.PI;
      const a1 = hingeA ? (side * Math.PI) / 2 : Math.PI - (side * Math.PI) / 2;
      const arc = ribbon(arcPts(hx, 0, o.w, a0, a1), 0.022);
      const leaf = ribbon(
        [
          [hx, 0],
          [hx, side * o.w],
        ],
        0.045,
      );
      return [arc, leaf];
    }
    if (o.kind === "jendela") {
      const l = (z: number) =>
        ribbon(
          [
            [o.at, z],
            [o.at + o.w, z],
          ],
          0.02,
        );
      const tick = (x: number) =>
        ribbon(
          [
            [x, -t / 2],
            [x, t / 2],
          ],
          0.025,
        );
      return [l(-t / 2 + 0.01), l(0), l(t / 2 - 0.01), tick(o.at), tick(o.at + o.w)];
    }
    return [];
  }, [o, t]);
  return (
    <group position={[0, 0.045, 0]}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} renderOrder={5}>
          {inkMat(ink)}
        </mesh>
      ))}
    </group>
  );
};

// ---------- lantai, kertas, plafon, atap ----------

const Floor: React.FC<{ r: Room }> = ({ r }) => {
  const geo = useMemo(() => floorGeo(r.poly), [r]);
  const spec = FLOOR_TEX[r.floor];
  const tex = spec.tex();
  tex.repeat.set(1 / spec.size, 1 / spec.size);
  return (
    <mesh geometry={geo} position={[0, r.outside ? 0.0005 : 0.001, 0]} receiveShadow>
      <meshStandardMaterial map={tex} roughness={r.floor === "keramik" ? 0.35 : r.floor === "kayu" ? 0.6 : 0.95} />
    </mesh>
  );
};

const Ceiling: React.FC<{ r: Room; H: number }> = ({ r, H }) => {
  const geo = useMemo(() => floorGeo(r.poly, false), [r]);
  return (
    <mesh geometry={geo} position={[0, H - 0.005, 0]}>
      <meshStandardMaterial color="#FBFAF7" roughness={0.95} emissive="#FBF7EF" emissiveIntensity={0.42} />
    </mesh>
  );
};

/** Lampu downlight bulat di tengah plafon tiap ruang (terlihat saat tur). */
const Downlight: React.FC<{ at: P2; H: number }> = ({ at, H }) => (
  <mesh position={[at[0], H - 0.012, at[1]]} rotation={[Math.PI / 2, 0, 0]}>
    <circleGeometry args={[0.09, 24]} />
    <meshBasicMaterial color="#FFF6E2" toneMapped={false} />
  </mesh>
);

const Sheet: React.FC<{ plan: Plan; opacity: number }> = ({ plan, opacity }) => {
  const [x0, y0, x1, y1] = plan.lot;
  const m = 6;
  const w = x1 - x0 + m * 2;
  const d = y1 - y0 + m * 2;
  const tex = paperTex();
  const mapped = useMemo(() => {
    const t = tex.clone();
    t.repeat.set(w, d);
    t.offset.set(0, 0);
    t.needsUpdate = true;
    return t;
  }, [tex, w, d]);
  if (opacity <= 0) return null;
  return (
    <mesh position={[(x0 + x1) / 2, 0.006, (y0 + y1) / 2]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={mapped} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

const Roof: React.FC<{ plan: Plan; k: number }> = ({ plan, k }) => {
  const r = plan.roof;
  const mats = useMemo(() => {
    const tex = roofTex(r?.color ?? PAL.roof).clone();
    tex.needsUpdate = true;
    tex.repeat.set(2, 3);
    return {
      tile: new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, transparent: true }),
      gable: new THREE.MeshStandardMaterial({ color: PAL.wall, roughness: 0.92, transparent: true }),
      fascia: new THREE.MeshStandardMaterial({ color: "#3B3F45", roughness: 0.6, transparent: true }),
    };
  }, [r?.color]);
  const gableGeo = useMemo(() => {
    const [bx0, , bx1] = plan.building;
    const hw = (bx1 - bx0) / 2;
    const rise = hw * Math.tan(r?.pitch ?? 0.5);
    const s = new THREE.Shape([new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0), new THREE.Vector2(0, rise)]);
    return new THREE.ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: false });
  }, [plan.building, r?.pitch]);
  if (!r || k <= 0) return null;
  const [bx0, by0, bx1, by1] = plan.building;
  const H = plan.height;
  const xc = (bx0 + bx1) / 2;
  const zc = (by0 + by1) / 2;
  const hw = (bx1 - bx0) / 2 + r.overhang;
  const slope = hw / Math.cos(r.pitch);
  const rise = hw * Math.tan(r.pitch);
  const depth = by1 - by0 + r.overhang * 2;
  const drop = (1 - k) * 2.2;
  const lift = r.overhang * Math.tan(r.pitch);
  for (const mm of Object.values(mats)) mm.opacity = Math.min(1, k * 1.6);
  return (
    <group position={[0, drop, 0]}>
      {[1, -1].map((sd) => (
        <group key={sd}>
          <mesh
            material={mats.tile}
            position={[xc - (sd * hw) / 2, H - lift + rise / 2 + 0.04, zc]}
            rotation={[0, 0, sd * r.pitch]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[slope + 0.04, 0.07, depth]} />
          </mesh>
          <mesh material={mats.fascia} position={[xc - sd * hw, H - lift - 0.02, zc]}>
            <boxGeometry args={[0.04, 0.16, depth]} />
          </mesh>
        </group>
      ))}
      {[by0, by1 - 0.15].map((z, i) => (
        <mesh key={i} geometry={gableGeo} material={mats.gable} position={[xc, H, z]} castShadow />
      ))}
      {/* kisi-kisi lubang angin di gevel depan: tiga bilah horizontal */}
      {[0, 1, 2].map((i) => (
        <mesh key={`v${i}`} position={[xc, H + rise * 0.3 + i * 0.13, by1 + 0.02]} material={mats.fascia}>
          <boxGeometry args={[0.9 - i * 0.18, 0.06, 0.04]} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- rumah lengkap ----------

export const House: React.FC<{ plan: Plan; st: HouseState; ceilings?: boolean; ink?: boolean }> = ({ plan, st, ceilings = true }) => {
  const m = useMats();
  const H = plan.height;
  return (
    <group>
      {plan.rooms.map((r) => (
        <Floor key={r.id} r={r} />
      ))}
      <Sheet plan={plan} opacity={st.sheet} />
      {plan.walls.map((w, i) => (
        <WallMesh key={i} w={w} i={i} n={plan.walls.length} H={H} st={st} m={m} />
      ))}
      {ceilings
        ? plan.rooms
            .filter((r) => !r.outside)
            .map((r) => (
              <group key={`c${r.id}`}>
                <Ceiling r={r} H={H} />
                <Downlight at={roomLabelAt(r)} H={H} />
              </group>
            ))
        : null}
      <Roof plan={plan} k={st.roof} />
    </group>
  );
};

/** Garis ukuran denah: garis + dua tanda miring di ujung, digeser `off` meter ke kiri arah a→b. */
export const DimLine: React.FC<{ a: P2; b: P2; off: number; k: number; color?: string }> = ({ a, b, off, k, color = PAL.inkSoft }) => {
  const geos = useMemo(() => {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy);
    const nx = -dy / L;
    const ny = dx / L;
    const A: P2 = [a[0] + nx * off, a[1] + ny * off];
    const B: P2 = [b[0] + nx * off, b[1] + ny * off];
    const ext = (p: P2, q: P2) =>
      ribbon(
        [
          [p[0] + nx * 0.1 * Math.sign(off), p[1] + ny * 0.1 * Math.sign(off)],
          [q[0] + nx * 0.15 * Math.sign(off), q[1] + ny * 0.15 * Math.sign(off)],
        ],
        0.018,
      );
    const tick = (p: P2) =>
      ribbon(
        [
          [p[0] - (dx / L + nx) * 0.12, p[1] - (dy / L + ny) * 0.12],
          [p[0] + (dx / L + nx) * 0.12, p[1] + (dy / L + ny) * 0.12],
        ],
        0.035,
      );
    return [ribbon([A, B], 0.018), ext(a, A), ext(b, B), tick(A), tick(B)];
  }, [a, b, off]);
  if (k <= 0) return null;
  return (
    <group position={[0, 0.05, 0]}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} renderOrder={5}>
          {inkMat(k, color)}
        </mesh>
      ))}
    </group>
  );
};

/** Garis putus-putus batas kavling (denah). */
export const LotLine: React.FC<{ plan: Plan; k: number }> = ({ plan, k }) => {
  const geos = useMemo(() => {
    const [x0, y0, x1, y1] = plan.lot;
    const pts: P2[] = [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
      [x0, y0],
    ];
    const out: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const L = Math.hypot(bx - ax, by - ay);
      const n = Math.floor(L / 0.4);
      for (let j = 0; j < n; j += 1) {
        const t0 = j / n;
        const t1 = (j + 0.55) / n;
        out.push(
          ribbon(
            [
              [ax + (bx - ax) * t0, ay + (by - ay) * t0],
              [ax + (bx - ax) * t1, ay + (by - ay) * t1],
            ],
            0.03,
          ),
        );
      }
    }
    return out;
  }, [plan.lot]);
  if (k <= 0) return null;
  return (
    <group position={[0, 0.05, 0]}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} renderOrder={5}>
          {inkMat(k * 0.7, PAL.accent)}
        </mesh>
      ))}
    </group>
  );
};
