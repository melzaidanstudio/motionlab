import React from "react";
import { Img, staticFile } from "remotion";
import { C, FONT, STROKE, printShadow } from "./tokens";

/** Foto produk nyata: path relatif ke folder public/ (mis. "promo/kemeja.jpg") atau URL http(s). */
const photoSrc = (p: string) => (/^https?:\/\//.test(p) ? p : staticFile(p));

/**
 * Foto produk "terpotong": cetakan foto bertepi kertas, sedikit miring, melayang dengan bayangan lembut,
 * ditahan dua potong selotip. `float` (px) dan `tilt` (derajat) digerakkan dari cerita supaya foto tidak diam.
 */
export const ProductPhoto: React.FC<{ src: string; w: number; h: number; tilt?: number; float?: number; position?: string; fit?: "cover" | "contain"; bg?: string; zoom?: number }> = ({
  src,
  w,
  h,
  tilt = 0,
  float = 0,
  position = "50% 50%",
  fit = "cover",
  bg = "#FFFFFF",
  zoom = 1,
}) => (
  <div style={{ position: "relative", width: w, height: h, transform: `translateY(${-float}px) rotate(${tilt}deg)` }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#FFFFFF",
        padding: 14,
        borderRadius: 6,
        boxShadow: `0 ${18 + float}px ${30 + float * 1.5}px rgba(60,0,25,0.28), 0 3px 0 rgba(26,18,32,0.25)`,
      }}
    >
      <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: 2, background: bg }}>
        <Img
          src={photoSrc(src)}
          style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: position, display: "block", transform: `scale(${zoom})`, transformOrigin: position }}
        />
      </div>
    </div>
    <div style={{ position: "absolute", left: -18, top: 10, width: 110, height: 34, background: "rgba(210,255,60,0.8)", transform: "rotate(-32deg)" }} />
    <div style={{ position: "absolute", right: -18, top: 10, width: 110, height: 34, background: "rgba(210,255,60,0.8)", transform: "rotate(32deg)" }} />
  </div>
);

/**
 * ProductCard: kartu lookbook kertas dengan garis tinta dan bayangan cetak.
 * Di atas ada batang gantungan; ilustrasi produk (children) digantung di tengahnya.
 * Dengan `photo`: foto produk nyata ditampilkan sebagai cetakan foto berselotip (tanpa batang gantungan).
 * Bagian bawah: nama produk dan keterangan. Lubang di pojok kanan bawah untuk tali label harga:
 * pusatnya (w - 46, h - 46) relatif ke kartu (sebelum rotasi). Jaga nama produk <= ~20 huruf.
 */
export const ProductCard: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  rotate?: number;
  tint?: string;
  name: string;
  sub?: string;
  index?: string;
  /** batang gantungan (matikan untuk produk yang tidak digantung, mis. sepatu, tas) */
  rod?: boolean;
  /** Foto produk (path di public/ atau URL). Kalau diisi, foto dipakai dan children diabaikan. */
  photo?: string;
  /** gerak foto dari cerita: miring (derajat) dan melayang (px) */
  photoTilt?: number;
  photoFloat?: number;
  /** bagian foto yang dipertahankan saat dipotong, mis. "50% 40%" */
  photoPosition?: string;
  /** "cover" (isi penuh, dipotong) atau "contain" (utuh; sisi kosong diisi photoBg = warna latar foto) untuk foto yang sangat tinggi/lebar */
  photoFit?: "cover" | "contain";
  photoBg?: string;
  /** perbesar foto di dalam bingkai (1 = pas) supaya produk kecil memenuhi kartu */
  photoZoom?: number;
  /** ilustrasi gambar kode (dipakai bila tidak ada foto) */
  children?: React.ReactNode;
}> = ({ x, y, w = 560, h = 720, rotate = -3, tint = C.paper, name, sub, index, rod = true, photo, photoTilt = 0, photoFloat = 0, photoPosition, photoFit, photoBg, photoZoom, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      transform: `rotate(${rotate}deg)`,
      transformOrigin: "50% 0%",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: tint,
        border: `${STROKE}px solid ${C.ink}`,
        borderRadius: 14,
        boxShadow: printShadow(16),
        overflow: "hidden",
      }}
    >
      {/* garis kisi halus seperti kertas pola jahit */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${C.ink}10 2px, transparent 2px), linear-gradient(90deg, ${C.ink}10 2px, transparent 2px)`,
          backgroundSize: "40px 40px",
        }}
      />
      {/* batang gantungan */}
      {rod && !photo && <div style={{ position: "absolute", left: 40, right: 40, top: 42, height: 14, borderRadius: 7, background: "#C9C3CF", border: `4px solid ${C.ink}` }} />}
      {/* area ilustrasi */}
      {photo ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 34, height: h - 156 - 60, display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
          <ProductPhoto src={photo} w={w - 110} h={h - 156 - 70} tilt={photoTilt} float={photoFloat} position={photoPosition} fit={photoFit} bg={photoBg} zoom={photoZoom} />
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 36, height: h - 200, display: "flex", justifyContent: "center" }}>{children}</div>
      )}
      {/* pita nama */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 156, borderTop: `${STROKE}px solid ${C.ink}`, background: C.paper, padding: "22px 30px" }}>
        <div style={{ fontFamily: FONT.label, fontWeight: 700, fontSize: 42, color: C.ink, lineHeight: 1.05, whiteSpace: "nowrap" }}>{name}</div>
        {sub && <div style={{ fontFamily: FONT.label, fontWeight: 500, fontSize: 30, color: C.inkSoft, marginTop: 10, whiteSpace: "nowrap" }}>{sub}</div>}
        {index && (
          <div style={{ position: "absolute", right: 26, top: 26, fontFamily: FONT.display, fontSize: 30, color: C.field }}>{index}</div>
        )}
      </div>
    </div>
    {/* lubang tali */}
    <div style={{ position: "absolute", left: w - 62, top: h - 62, width: 32, height: 32, borderRadius: 16, background: C.paperDeep, border: `4px solid ${C.ink}` }} />
  </div>
);
