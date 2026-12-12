/**
 * Lingkungan maket di sekitar kavling: jalan perumahan, trotoar, pagar rendah, dan rumah tetangga
 * berupa massa putih polos (gaya maket: tidak mencuri perhatian dari rumah yang dijual).
 */
import React from "react";
import * as THREE from "three";
import { PAL } from "./palette";
import type { Plan } from "./plan";

export const Street: React.FC<{ plan: Plan; k?: number }> = ({ plan, k = 1 }) => {
  const [x0, , x1, y1] = plan.lot;
  if (k <= 0) return null;
  const cx = (x0 + x1) / 2;
  const dashes = Array.from({ length: 16 }, (_, i) => -22 + i * 3.2);
  return (
    <group>
      {/* trotoar */}
      <mesh position={[cx, 0.04, y1 + 0.6]} receiveShadow>
        <boxGeometry args={[60, 0.08, 1.2]} />
        <meshStandardMaterial color="#DAD5CC" roughness={0.95} />
      </mesh>
      {/* jalan */}
      <mesh position={[cx, 0.001, y1 + 4.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 6.4]} />
        <meshStandardMaterial color="#A7A9AC" roughness={1} />
      </mesh>
      {dashes.map((x) => (
        <mesh key={x} position={[cx + x, 0.004, y1 + 4.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.4, 0.12]} />
          <meshStandardMaterial color="#F4F2EC" roughness={1} />
        </mesh>
      ))}
    </group>
  );
};

/** Rumah tetangga: massa putih sederhana dengan atap pelana, kiri dan kanan kavling. */
export const Neighbors: React.FC<{ plan: Plan; k?: number }> = ({ plan, k = 1 }) => {
  const [bx0, by0, bx1, by1] = plan.building;
  const w = bx1 - bx0;
  const d = by1 - by0;
  const H = plan.height;
  if (k <= 0) return null;
  const pitch = plan.roof?.pitch ?? 0.5;
  const rise = (w / 2 + 0.4) * Math.tan(pitch);
  return (
    <group>
      {[-1, 1].map((sd) => {
        const cx = (bx0 + bx1) / 2 + sd * (w + 0.6);
        return (
          <group key={sd} position={[cx, 0, (by0 + by1) / 2]} scale={[1, Math.min(1, k), 1]}>
            <mesh position={[0, H / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[w - 0.2, H, d]} />
              <meshStandardMaterial color="#ECE9E3" roughness={0.95} />
            </mesh>
            {[1, -1].map((s2) => (
              <mesh key={s2} position={[(-s2 * (w / 2 + 0.4)) / 2, H + rise / 2 - 0.15, 0]} rotation={[0, 0, s2 * pitch]} castShadow>
                <boxGeometry args={[(w / 2 + 0.4) / Math.cos(pitch), 0.07, d + 0.6]} />
                <meshStandardMaterial color="#C9C6C0" roughness={0.9} />
              </mesh>
            ))}
            <mesh position={[0, H, d / 2 - 0.07]}>
              <shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-w / 2 + 0.1, 0), new THREE.Vector2(w / 2 - 0.1, 0), new THREE.Vector2(0, rise - 0.1)])]} />
              <meshStandardMaterial color="#ECE9E3" roughness={0.95} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Pagar rendah putih di depan kavling dengan celah untuk mobil. */
export const LowFence: React.FC<{ plan: Plan; gap: [number, number] }> = ({ plan, gap }) => {
  const [x0, , x1, y1] = plan.lot;
  const segs: [number, number][] = [
    [x0, gap[0]],
    [gap[1], x1],
  ].filter(([a, b]) => b - a > 0.05) as [number, number][];
  return (
    <group>
      {segs.map(([a, b], i) => (
        <mesh key={i} position={[(a + b) / 2, 0.35, y1 - 0.08]} castShadow receiveShadow>
          <boxGeometry args={[b - a, 0.7, 0.14]} />
          <meshStandardMaterial color={PAL.wall} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};
