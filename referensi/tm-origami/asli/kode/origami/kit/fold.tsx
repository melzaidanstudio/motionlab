/**
 * Engsel lipatan: inti gaya Origami. Sebuah lembar melipat dengan memutar sisinya di sekitar GARIS lipatan
 * (titik `p` + arah `d`) sebesar `angle`. Engsel boleh bersarang: lipatan anak ditulis di koordinat lembar datar
 * induknya, jadi pola lipatan cukup digambar sekali di kertas datar.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { slabGeometry, type P2, type Paper, type UVBox } from "./paper";
import type { V3 } from "./motion";

export const Hinge: React.FC<{ p: V3; d: V3; angle: number; children: React.ReactNode }> = ({ p, d, angle, children }) => {
  const q = useMemo(() => new THREE.Quaternion(), []);
  q.setFromAxisAngle(new THREE.Vector3(...d).normalize(), angle);
  return (
    <group position={p}>
      <group quaternion={q.clone()}>
        <group position={[-p[0], -p[1], -p[2]]}>{children}</group>
      </group>
    </group>
  );
};

/** Satu lembar kertas berpoligon (muka berwarna, punggung putih, tepi tebal kertas). */
export const Slab: React.FC<{
  poly: P2[];
  paper: Paper;
  t?: number;
  uv?: UVBox;
  tile?: number;
  position?: V3;
  rotation?: V3;
  shadow?: boolean;
}> = ({ poly, paper, t = 0.012, uv, tile, position, rotation, shadow = true }) => {
  const geo = slabGeometry(poly, t, uv, tile);
  return <mesh geometry={geo} material={paper.arr} position={position} rotation={rotation} castShadow={shadow} receiveShadow />;
};

/** Kerucut/frustum berlipit dengan sisi dalam putih (punggung kertas). */
export const PleatShell: React.FC<{
  geo: THREE.BufferGeometry;
  outer: THREE.Material;
  inner: THREE.Material;
  position?: V3;
  rotation?: V3;
  scale?: number | V3;
}> = ({ geo, outer, inner, position, rotation, scale }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh geometry={geo} material={outer} castShadow receiveShadow />
    <mesh geometry={geo} material={inner} receiveShadow />
  </group>
);
