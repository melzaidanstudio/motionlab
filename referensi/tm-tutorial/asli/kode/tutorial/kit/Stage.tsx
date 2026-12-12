import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam } from "./motion";
import { C, H, HEAD, MONO, Rect, VIEW, W, Z } from "./tokens";

/** Meja grafit bertitik: latar lapisan tutorial. */
export const Backdrop: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: C.desk, overflow: "hidden" }}>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="tt-dots" width={36} height={36} patternUnits="userSpaceOnUse">
          <circle cx={18} cy={18} r={2} fill={C.deskDot} />
        </pattern>
        <radialGradient id="tt-vig" cx="50%" cy="48%" r="70%">
          <stop offset="55%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#tt-dots)" />
      <rect width={W} height={H} fill="url(#tt-vig)" />
    </svg>
    {children}
  </AbsoluteFill>
);

/** Baris "REC" + timecode: rasa rekaman layar. Dekoratif, di atas zona aman. */
export const RecBar: React.FC<{ f: number; label: string; fps?: number }> = ({ f, label, fps = 30 }) => {
  const s = Math.floor(f / fps);
  const tc = `00:${String(s).padStart(2, "0")}:${String(f % fps).padStart(2, "0")}`;
  return (
    <div
      style={{
        position: "absolute",
        left: VIEW.x,
        top: Z.rec - 20,
        width: VIEW.w,
        display: "flex",
        alignItems: "center",
        gap: 14,
        fontFamily: MONO,
        fontWeight: 600,
        fontSize: 26,
        color: C.textSoft,
      }}
    >
      <div style={{ width: 18, height: 18, borderRadius: 9, background: C.rec, opacity: Math.floor(f / 15) % 2 ? 0.35 : 1 }} />
      <span style={{ color: C.text }}>REC</span>
      <span>{tc}</span>
      <span style={{ marginLeft: "auto", fontFamily: HEAD, fontWeight: 700, letterSpacing: 1.5 }}>{label}</span>
    </div>
  );
};

/** Laptop: bezel hitam di sekeliling VIEW + engsel/alas aluminium di bawah. Isi = layar. */
export const Laptop: React.FC<{ view?: Rect; children: React.ReactNode }> = ({ view = VIEW, children }) => {
  const b = 16;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: view.x - b,
          top: view.y - b - 6,
          width: view.w + b * 2,
          height: view.h + b * 2 + 6,
          borderRadius: 30,
          background: C.bezel,
          boxShadow: `0 0 0 2px ${C.bezelEdge}, 0 40px 80px rgba(0,0,0,0.6)`,
        }}
      >
        <div style={{ position: "absolute", left: "50%", top: 6, width: 8, height: 8, marginLeft: -4, borderRadius: 4, background: "#23272E" }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: view.x - 34,
          top: view.y + view.h + b,
          width: view.w + 68,
          height: 22,
          borderRadius: "4px 4px 18px 18px",
          background: `linear-gradient(${C.alu}, ${C.aluDark})`,
        }}
      >
        <div style={{ position: "absolute", left: "50%", top: 0, width: 160, height: 8, marginLeft: -80, borderRadius: "0 0 8px 8px", background: C.aluDark }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: view.x,
          top: view.y,
          width: view.w,
          height: view.h,
          overflow: "hidden",
          borderRadius: 8,
          background: C.wall,
        }}
      >
        {children}
      </div>
    </>
  );
};

/**
 * ZoomTo: menampilkan `children` (dunia desktop, koordinat desktop) melalui kamera `cam`
 * ke dalam kotak berukuran `w` x `h`. Pakai di dalam Laptop atau Inset.
 */
export const ZoomTo: React.FC<{ cam: Cam; w: number; h: number; children: React.ReactNode }> = ({ cam, w, h, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transformOrigin: "0 0",
        transform: `translate(${w / 2}px, ${h / 2}px) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)`,
      }}
    >
      {children}
    </div>
  </div>
);

/**
 * Inset: panel kaca pembesar kedua (tumpuk di bawah layar) yang memperlihatkan bagian lain
 * desktop yang sama, dengan label. `t` 0..1 memunculkan panel.
 */
export const Inset: React.FC<{
  rect: Rect;
  cam: Cam;
  label: string;
  t: number;
  /** Jika diisi, Inset menjadi peta layar: kotak lime = bagian yang terlihat oleh kamera utama. */
  frame?: { cam: Cam; view: Rect };
  children: React.ReactNode;
}> = ({ rect, cam, label, t, frame, children }) => {
  if (t <= 0) return null;
  const fr = frame
    ? {
        x: frame.cam.x - frame.view.w / 2 / frame.cam.s,
        y: frame.cam.y - frame.view.h / 2 / frame.cam.s,
        w: frame.view.w / frame.cam.s,
        h: frame.view.h / frame.cam.s,
      }
    : null;
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        opacity: Math.min(1, t * 1.5),
        transform: `translateY(${(1 - t) * 40}px) scale(${0.92 + 0.08 * t})`,
        transformOrigin: "50% 0%",
        zIndex: 25,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 22,
          overflow: "hidden",
          border: `5px solid ${C.marker}`,
          boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
          background: C.wall,
        }}
      >
        <ZoomTo cam={cam} w={rect.w - 10} h={rect.h - 10}>
          {children}
          {fr ? (
            <>
              <div style={{ position: "absolute", left: -4000, top: -4000, width: 9000, height: 9000, background: "rgba(7,9,13,0.35)", clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${fr.x + 4000}px ${fr.y + 4000}px, ${fr.x + 4000}px ${fr.y + fr.h + 4000}px, ${fr.x + fr.w + 4000}px ${fr.y + fr.h + 4000}px, ${fr.x + fr.w + 4000}px ${fr.y + 4000}px, ${fr.x + 4000}px ${fr.y + 4000}px)` }} />
              <div
                style={{
                  position: "absolute",
                  left: fr.x,
                  top: fr.y,
                  width: fr.w,
                  height: fr.h,
                  border: `${4 / cam.s}px solid ${C.marker}`,
                  borderRadius: 8 / cam.s,
                  boxSizing: "border-box",
                }}
              />
            </>
          ) : null}
        </ZoomTo>
      </div>
      <div
        style={{
          position: "absolute",
          left: 22,
          top: -24,
          padding: "6px 16px",
          borderRadius: 10,
          background: C.marker,
          color: C.markerInk,
          fontFamily: HEAD,
          fontWeight: 800,
          fontSize: 28,
        }}
      >
        {label}
      </div>
    </div>
  );
};
