import React from "react";
import { clamp01 } from "./motion";

/**
 * Ikon garis 2.5px yang "tergambar" (draw 0..1). viewBox 48x48, ujung bulat.
 * Tambah ikon baru: daftar path di ICONS, satu string per guratan.
 */
export const ICONS: Record<string, string[]> = {
  search: ["M21 8 A13 13 0 1 1 20.99 8", "M30.5 30.5 L41 41", "M15 21 A6 6 0 0 1 21 15"],
  team: ["M17 20 A6 6 0 1 1 16.99 20", "M33 20 A6 6 0 1 1 32.99 20", "M6 40 Q7 30 17 30 Q24 30 26 36", "M22 36 Q24 30 33 30 Q43 30 42 40"],
  check: ["M24 5 L28 9 L34 8 L36 14 L41 18 L39 24 L41 30 L36 34 L34 40 L28 39 L24 43 L20 39 L14 40 L12 34 L7 30 L9 24 L7 18 L12 14 L14 8 L20 9 Z", "M16 24 L22 30 L33 18"],
  spark: ["M24 6 L27 21 L42 24 L27 27 L24 42 L21 27 L6 24 L21 21 Z"],
  wallet: ["M7 15 L36 15 Q41 15 41 20 L41 37 Q41 41 37 41 L11 41 Q7 41 7 37 Z", "M7 15 L30 7 L33 15", "M41 24 L32 24 Q29 24 29 28 Q29 32 32 32 L41 32", "M33.5 28 L34 28"],
  home: ["M6 23 L24 8 L42 23", "M11 19 L11 41 L37 41 L37 19", "M20 41 L20 30 L28 30 L28 41"],
  shield: ["M24 5 L40 11 L40 23 Q40 36 24 43 Q8 36 8 23 L8 11 Z", "M17 24 L22 29 L31 19"],
  laptop: ["M11 11 L37 11 Q39 11 39 13 L39 31 L9 31 L9 13 Q9 11 11 11 Z", "M4 35 L44 35 Q44 39 40 39 L8 39 Q4 39 4 35 Z", "M20 21 L28 21"],
  book: ["M24 12 Q16 7 6 9 L6 38 Q16 36 24 41 Q32 36 42 38 L42 9 Q32 7 24 12 Z", "M24 12 L24 41"],
  mail: ["M6 12 L42 12 L42 36 L6 36 Z", "M6 13 L24 27 L42 13"],
  file: ["M12 5 L30 5 L38 13 L38 43 L12 43 Z", "M30 5 L30 13 L38 13", "M18 23 L32 23", "M18 30 L32 30", "M18 37 L26 37"],
  calendar: ["M8 11 L40 11 L40 41 L8 41 Z", "M8 19 L40 19", "M16 6 L16 14", "M32 6 L32 14", "M15 27 L19 27", "M23 27 L27 27", "M31 27 L33 27", "M15 34 L19 34"],
  pin: ["M24 43 Q11 29 11 19 A13 13 0 0 1 37 19 Q37 29 24 43 Z", "M24 14 A5 5 0 1 1 23.99 14"],
  pen: ["M8 40 L12 28 L32 8 L40 16 L20 36 Z", "M28 12 L36 20", "M8 40 L16 38"],
  seed: ["M24 42 L24 22", "M24 26 Q12 26 10 12 Q22 12 24 24", "M24 22 Q26 10 38 8 Q38 22 24 22"],
  door: ["M10 42 L10 6 L34 6 L34 42", "M6 42 L42 42", "M34 9 L40 12 L40 42", "M28 25 L29 25"],
  people: ["M15 15 A5 5 0 1 1 14.99 15", "M33 15 A5 5 0 1 1 32.99 15", "M24 23 A5 5 0 1 1 23.99 23", "M6 36 Q8 26 15 26", "M42 36 Q40 26 33 26", "M14 44 Q16 33 24 33 Q32 33 34 44"],
};

export const Icon: React.FC<{ name: string; size?: number; color: string; draw?: number; width?: number }> = ({
  name,
  size = 48,
  color,
  draw = 1,
  width = 2.6,
}) => {
  const paths = ICONS[name] ?? ICONS.spark;
  const n = paths.length;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ display: "block", overflow: "visible" }}>
      {paths.map((d, i) => {
        // tiap guratan tergambar bergantian
        const t = clamp01(draw * n - i * 0.7);
        return (
          <path
            key={i}
            d={d}
            pathLength={1}
            fill="none"
            stroke={color}
            strokeWidth={width}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={1}
            strokeDashoffset={1 - t}
            opacity={t > 0 ? 1 : 0}
          />
        );
      })}
    </svg>
  );
};
