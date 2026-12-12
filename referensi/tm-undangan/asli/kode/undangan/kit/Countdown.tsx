import React from "react";
import { easeBack, easeOut, prog } from "./motion";
import { useFoilText } from "./Gold";
import { useTheme } from "./theme";

const split = (total: number): [number, number, number, number] => {
  const t = Math.max(0, total);
  return [Math.floor(t / 86400), Math.floor((t % 86400) / 3600), Math.floor((t % 3600) / 60), t % 60];
};
const pad = (n: number): string => String(n).padStart(2, "0");

/**
 * Hitung mundur 4 kotak (Hari, Jam, Menit, Detik). Detik berkurang tiap 30 frame;
 * angka lama naik keluar, angka baru naik masuk (seperti kartu digeser), kotak yang berubah berdenyut.
 * `seconds` = sisa waktu pada frame `tickFrom`.
 */
export const Countdown: React.FC<{
  frame: number;
  at: number;
  tickFrom: number;
  seconds: number;
  glint: number;
  labels?: [string, string, string, string];
  box?: number;
}> = ({ frame, at, tickFrom, seconds, glint, labels = ["Hari", "Jam", "Menit", "Detik"], box = 190 }) => {
  const { c, f } = useTheme();
  const foil = useFoilText(glint, 90);
  const k = Math.max(0, Math.floor((frame - tickFrom) / 30));
  const local = frame - tickFrom - k * 30;
  const now = split(seconds - k);
  const prev = split(seconds - k + 1);
  const flip = k === 0 ? 1 : prog(local, 0, 12, easeOut);

  return (
    <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
      {now.map((v, i) => {
        const appear = prog(frame, at + i * 6, at + i * 6 + 20, easeBack);
        const changed = prev[i] !== v && k > 0;
        const pulse = changed ? 1 + Math.sin(prog(local, 0, 14) * Math.PI) * 0.06 : 1;
        const val = (n: number) => (i === 0 ? String(n) : pad(n));
        return (
          <div
            key={i}
            style={{
              width: box,
              height: box * 1.18,
              position: "relative",
              opacity: appear,
              transform: `translateY(${(1 - appear) * 40}px) scale(${pulse})`,
            }}
          >
            {/* bingkai foil ganda dengan sudut terpotong */}
            <div style={{ position: "absolute", inset: 0, padding: 3, backgroundImage: foil.backgroundImage, clipPath: "polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px), 0 14px)" }}>
              <div style={{ width: "100%", height: "100%", background: c.paper, clipPath: "polygon(13px 0, calc(100% - 13px) 0, 100% 13px, 100% calc(100% - 13px), calc(100% - 13px) 100%, 13px 100%, 0 calc(100% - 13px), 0 13px)" }} />
            </div>
            <div style={{ position: "absolute", inset: 10, border: `1px solid ${c.gold[1]}`, opacity: 0.5 }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: box * 0.12, height: box * 0.66, overflow: "hidden", textAlign: "center" }}>
              {changed ? (
                <div style={{ position: "absolute", width: "100%", fontFamily: f.serif, fontWeight: 500, fontVariantNumeric: "lining-nums", fontSize: box * 0.5, color: c.ink, top: -flip * box * 0.5, opacity: 1 - flip }}>
                  {val(prev[i])}
                </div>
              ) : null}
              <div style={{ position: "absolute", width: "100%", fontFamily: f.serif, fontWeight: 500, fontVariantNumeric: "lining-nums", fontSize: box * 0.5, color: c.ink, top: changed ? (1 - flip) * box * 0.5 : 0, opacity: changed ? flip : 1 }}>
                {val(v)}
              </div>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: box * 0.14, textAlign: "center", fontFamily: f.caps, fontSize: 28, letterSpacing: "0.16em", color: c.inkSoft, textTransform: "uppercase" }}>
              {labels[i]}
            </div>
          </div>
        );
      })}
    </div>
  );
};
