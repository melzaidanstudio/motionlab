/**
 * Logo fiktif "Kopi Teduh": cangkir kopi di bawah atap berbentuk daun, dengan tunas daun dan uap.
 * Kotak desain 0..200. Urutan keping = urutan pena di resep garis (atap dulu, tatakan terakhir).
 * Untuk logo pembeli: ganti `parts` dengan path dari file SVG mereka (lihat SKILL.md, langkah 3).
 */
import type { LogoSpec } from "../kit/spec";

export const KOPI_TEDUH: LogoSpec = {
  name: "Kopi Teduh",
  tagline: "Seduh pelan, rehat sejenak",
  social: "@kopiteduh",
  website: "kopiteduh.id",
  colors: {
    dark: "#160d09",
    paper: "#f4e9d6",
    ink: "#3b2116",
    accent: "#e2a25e",
    light: "#f6ead6",
    studio: "#16191b",
  },
  parts: [
    {
      id: "atap",
      d: "M22 100 C40 62 70 34 100 30 C130 34 160 62 178 100 C150 77 126 61 100 59 C74 61 50 77 22 100 Z",
      fill: "#3f7a4d",
      fillDark: "#8cc48f",
      finish: "satin",
    },
    {
      id: "tunas",
      d: "M101 31 C105 14 121 4 145 3 C140 22 124 34 101 31 Z",
      fill: "#6ea85f",
      fillDark: "#c3e3a2",
      finish: "satin",
    },
    {
      id: "uap",
      d: "M100 104 C90 96 92 88 98 80 C102 74 102 70 99 65 C110 71 113 82 107 90 C102 96 104 100 100 104 Z",
      fill: "#c98a4b",
      fillDark: "#e8b070",
      finish: "metal",
    },
    {
      id: "cangkir",
      d: "M58 110 H142 C142 141 133 166 109 169 H91 C67 166 58 141 58 110 Z",
      fill: "#5b3423",
      fillDark: "#f3e6d0",
      finish: "gloss",
    },
    {
      id: "gagang",
      d: "M139 118 C164 113 168 151 131 156 L133 146 C154 143 153 125 140 128 Z",
      fill: "#5b3423",
      fillDark: "#f3e6d0",
      finish: "gloss",
    },
    {
      id: "tatakan",
      d: "M42 176 C60 171 140 171 158 176 C154 186 142 191 128 191 H72 C58 191 46 186 42 176 Z",
      fill: "#c98a4b",
      fillDark: "#e8b070",
      finish: "metal",
    },
  ],
};
