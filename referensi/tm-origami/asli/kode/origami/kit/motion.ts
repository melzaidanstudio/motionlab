/**
 * Gerak gaya Origami: semua dari nomor frame. Kertas bergerak ringan: melayang, melipat, bergoyang.
 */
import { Easing, interpolate } from "remotion";
import { ramp } from "../../../core/ease";

export type V3 = [number, number, number];

export { ramp };
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const DEG = Math.PI / 180;

export const easeIO = Easing.inOut(Easing.cubic);
export const easeOut = Easing.out(Easing.cubic);
export const easeIn = Easing.in(Easing.quad);
export const easeBack = Easing.out(Easing.back(1.6));

/** Nilai berkunci: frames naik, values sama panjang; tiap segmen ber-easing S. */
export const keys = (f: number, frames: number[], values: number[], easing = easeIO) =>
  interpolate(f, frames, values, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });

/** Sama untuk vektor 3. */
export const keysV = (f: number, frames: number[], values: V3[], easing = easeIO): V3 => [
  keys(f, frames, values.map((v) => v[0]), easing),
  keys(f, frames, values.map((v) => v[1]), easing),
  keys(f, frames, values.map((v) => v[2]), easing),
];

/** Kertas melayang: goyang halus tak pernah berhenti. */
export const sway = (f: number, speed = 0.06, amp = 1, phase = 0) => Math.sin(f * speed + phase) * amp;
