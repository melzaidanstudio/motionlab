/**
 * Cerita contoh: "Kopi Teduh" (merek fiktif), tiga resep intro logo berurutan lalu kartu penutup.
 * 18 detik, 30 fps, tanpa suara.
 *
 * | frame    | detik     | beat                                                                        |
 * |----------|-----------|-----------------------------------------------------------------------------|
 * | 0-160    | 0.0-5.3   | Gaya 1 Garis Bercahaya: pena menggambar (aksi sejak frame 0), kopi mengisi |
 * | 150-310  | 5.0-10.3  | Gaya 2 Kepingan Menyatu: keping terbang, klik, kilau, nama naik            |
 * | 300-460  | 10.0-15.3 | Gaya 3 Timbul 3D: logo berputar menghadap kamera, lampu studio, pantulan    |
 * | 450-540  | 15.0-18.0 | Kartu penutup: logo mendarat, uap, akun sosial, situs                      |
 *
 * Pergantian = bukaan lingkaran (iris) dari pusat logo dengan cincin cahaya, logo selalu di tempat yang sama.
 */
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Assemble } from "../kit/Assemble";
import { Emboss3D } from "../kit/Emboss3D";
import { EndCard } from "../kit/EndCard";
import { SANS } from "../kit/fonts";
import { LineDraw } from "../kit/LineDraw";
import { Iris, StyleTag } from "../kit/Reel";
import { layout, ramp } from "../kit/spec";
import { KOPI_TEDUH } from "./kopiTeduhLogo";

export const DURATION = 540;

const BEATS = [
  { from: 0, len: 160, tag: "Garis Bercahaya", n: 1, dark: true },
  { from: 150, len: 160, tag: "Kepingan Menyatu", n: 2, dark: false },
  { from: 300, len: 160, tag: "Timbul 3D", n: 3, dark: true },
  { from: 450, len: 90, tag: "Kartu Penutup", n: 0, dark: false },
];

export const KopiTeduh: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const lay = layout(width, height);
  const IRIS = 16;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {BEATS.map((b, i) => (
        <Sequence key={i} from={b.from} durationInFrames={b.len} premountFor={30}>
          <Iris cx={lay.cx} cy={lay.cy} dur={i === 0 ? 0 : IRIS} color={KOPI_TEDUH.colors.accent}>
            {i === 0 ? <LineDraw spec={KOPI_TEDUH} /> : null}
            {i === 1 ? <Assemble spec={KOPI_TEDUH} /> : null}
            {i === 2 ? <Emboss3D spec={KOPI_TEDUH} /> : null}
            {i === 3 ? <EndCard spec={KOPI_TEDUH} /> : null}
          </Iris>
        </Sequence>
      ))}
      {BEATS.map((b, i) => {
        const end = i < BEATS.length - 1 ? BEATS[i + 1].from + 8 : DURATION + 10;
        const on = ramp(frame, b.from + (i ? 6 : 0), b.from + (i ? 16 : 1)) * (1 - ramp(frame, end - 8, end));
        if (on <= 0) return null;
        return <StyleTag key={i} n={b.n} of={3} text={b.tag} dark={b.dark} t={on} accent={KOPI_TEDUH.colors.accent} />;
      })}
    </AbsoluteFill>
  );
};

/** Sampul 1080x1350: logo setengah tergambar dengan pena bercahaya + judul. */
export const KopiTeduhCover: React.FC = () => {
  const { width } = useVideoConfig();
  const u = width / 1080;
  return (
    <AbsoluteFill style={{ background: "#0b0605", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateY(${100 * u}px) scale(1.2)` }}>
        <LineDraw spec={KOPI_TEDUH} at={86} />
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 70 * u, left: 0, right: 0, textAlign: "center", fontFamily: SANS, color: "#f6ead6" }}>
        <div style={{ fontSize: 40 * u, fontWeight: 700, letterSpacing: 10 * u, color: KOPI_TEDUH.colors.accent }}>LOGO REVEAL</div>
        <div style={{ fontSize: 88 * u, fontWeight: 800, lineHeight: 1.1, marginTop: 10 * u }}>Intro logo premium</div>
      </div>
      <div style={{ position: "absolute", bottom: 90 * u, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 * u }}>
        {["Garis bercahaya", "Kepingan", "Timbul 3D"].map((s) => (
          <div key={s} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38 * u, color: "#1a0f0a", background: "#f2d6ae", borderRadius: 60 * u, padding: `${12 * u}px ${28 * u}px` }}>
            {s}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
