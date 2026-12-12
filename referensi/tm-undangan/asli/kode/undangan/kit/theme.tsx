import React, { createContext, useContext } from "react";
import { FONT_SETS, FontSet, FontSetId } from "./fonts";

/**
 * TOKEN TEMA. Ganti satu objek ini untuk acara lain: warna, set ornamen, dan set font.
 * Semua komponen kit membaca tema lewat useTheme(), jadi tidak ada warna yang ditulis langsung.
 */
export type Palette = {
  readonly name: string;
  /** Latar di luar kartu (taplak/linen), gelap. */
  readonly backdrop: string;
  readonly backdropDeep: string;
  /** Kertas kartu katun. */
  readonly paper: string;
  readonly paperShade: string;
  /** Tinta teks. */
  readonly ink: string;
  readonly inkSoft: string;
  /** Garis ornamen (line art) dan cat air daun/bunga. */
  readonly line: string;
  readonly leaf: string;
  readonly leafDeep: string;
  readonly flower: string;
  readonly flowerDeep: string;
  /** Air/sungai di peta, aksen lembut. */
  readonly water: string;
  /** Amplop luar, kertas pelapis dalam amplop, lilin segel. */
  readonly envelope: string;
  readonly envelopeShade: string;
  readonly liner: string;
  readonly wax: string;
  readonly waxDeep: string;
  /** Emas foil: 5 stop dari gelap ke terang ke gelap, plus kilau. */
  readonly gold: readonly [string, string, string, string, string];
  readonly glint: string;
  /** Kelopak yang melayang. */
  readonly petal: readonly string[];
};

export const PALETTES = {
  sageEmas: {
    name: "Sage & Emas",
    backdrop: "#46523F",
    backdropDeep: "#262E24",
    paper: "#F8F4EA",
    paperShade: "#E8E0CE",
    ink: "#34402F",
    inkSoft: "#66725F",
    line: "#4E5E48",
    leaf: "#93AA8B",
    leafDeep: "#5D7A59",
    flower: "#EED6C4",
    flowerDeep: "#D2A48A",
    water: "#A6BDB6",
    envelope: "#C7D1BA",
    envelopeShade: "#A9B69B",
    liner: "#EDE5D2",
    wax: "#7B2F31",
    waxDeep: "#4A1719",
    gold: ["#7E5F24", "#C49F52", "#F4E3A8", "#B08637", "#6E521D"],
    glint: "#FFFBE6",
    petal: ["#F3E7D3", "#EAD3C2", "#DCE5D2"],
  },
  mawarDebu: {
    name: "Dusty Rose",
    backdrop: "#7A5558",
    backdropDeep: "#3E2729",
    paper: "#FCF6F2",
    paperShade: "#EFE0D9",
    ink: "#5B3B3E",
    inkSoft: "#8A6467",
    line: "#7E5558",
    leaf: "#A9B59E",
    leafDeep: "#73846B",
    flower: "#E9BDB5",
    flowerDeep: "#C98C86",
    water: "#C9B7C0",
    envelope: "#E6C8C2",
    envelopeShade: "#CFA9A2",
    liner: "#F6E8E2",
    wax: "#8E3A46",
    waxDeep: "#561D26",
    gold: ["#84543F", "#CF9C84", "#F8DECF", "#B67C66", "#6E4232"],
    glint: "#FFF4EC",
    petal: ["#EFC9C2", "#F6DCD6", "#E2B0A9"],
  },
  navyEmas: {
    name: "Navy & Emas",
    backdrop: "#1B2846",
    backdropDeep: "#0B1224",
    paper: "#F7F3EA",
    paperShade: "#E6DECD",
    ink: "#1E2A47",
    inkSoft: "#4B5875",
    line: "#2C3D60",
    leaf: "#8AA0B5",
    leafDeep: "#41597A",
    flower: "#F4ECDD",
    flowerDeep: "#CDB78C",
    water: "#9FB3C6",
    envelope: "#243461",
    envelopeShade: "#18244A",
    liner: "#EFE7D6",
    wax: "#B08A3E",
    waxDeep: "#6E5220",
    gold: ["#7E5F24", "#C9A455", "#F6E6AE", "#B38A3A", "#6B501C"],
    glint: "#FFFBE6",
    petal: ["#F4ECDD", "#DCE3EC", "#EAD9B8"],
  },
} satisfies Record<string, Palette>;

export type PaletteId = keyof typeof PALETTES;

/** Set ornamen: bentuk daun, jenis bunga, dan kepadatan. */
export type OrnamentSet = {
  readonly leaf: "lance" | "oval";
  readonly flower: "mawar" | "melati" | "kuncup";
  /** 0.6 jarang (minimalis) sampai 1.4 lebat. */
  readonly density: number;
  /** Buah beri kecil di ujung ranting (khas eukaliptus). */
  readonly berries: boolean;
};

export const ORNAMENTS = {
  mawar: { leaf: "lance", flower: "mawar", density: 1, berries: false },
  melati: { leaf: "lance", flower: "melati", density: 1.1, berries: false },
  eukaliptus: { leaf: "oval", flower: "kuncup", density: 1.2, berries: true },
} satisfies Record<string, OrnamentSet>;

export type OrnamentId = keyof typeof ORNAMENTS;

export type Theme = {
  readonly c: Palette;
  readonly o: OrnamentSet;
  readonly f: FontSet;
};

export const makeTheme = (palette: PaletteId, ornament: OrnamentId, fonts: FontSetId): Theme => ({
  c: PALETTES[palette],
  o: ORNAMENTS[ornament],
  f: FONT_SETS[fonts],
});

export const DEFAULT_THEME = makeTheme("sageEmas", "mawar", "klasik");

const Ctx = createContext<Theme>(DEFAULT_THEME);
export const ThemeProvider: React.FC<{ theme: Theme; children: React.ReactNode }> = ({ theme, children }) => (
  <Ctx.Provider value={theme}>{children}</Ctx.Provider>
);
export const useTheme = (): Theme => useContext(Ctx);
