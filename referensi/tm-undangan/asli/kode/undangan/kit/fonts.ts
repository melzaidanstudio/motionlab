import { loadFont as loadPinyon } from "@remotion/google-fonts/PinyonScript";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadGreatVibes } from "@remotion/google-fonts/GreatVibes";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadJost } from "@remotion/google-fonts/Jost";
import { loadFont as loadParisienne } from "@remotion/google-fonts/Parisienne";
import { loadFont as loadMarcellus } from "@remotion/google-fonts/Marcellus";

/** Semua font Google (OFL). Tiap set punya tiga peran: script (nama), serif (kalimat), caps (label kecil). */
const sub = { subsets: ["latin"] as ("latin")[] };
const PINYON = loadPinyon("normal", { weights: ["400"], ...sub }).fontFamily;
const CORM = loadCormorant("normal", { weights: ["400", "500", "600"], ...sub }).fontFamily;
loadCormorant("italic", { weights: ["400", "500"], ...sub });
const CINZEL = loadCinzel("normal", { weights: ["400", "500", "600"], ...sub }).fontFamily;
const VIBES = loadGreatVibes("normal", { weights: ["400"], ...sub }).fontFamily;
const PLAYFAIR = loadPlayfair("normal", { weights: ["400", "500"], ...sub }).fontFamily;
loadPlayfair("italic", { weights: ["400"], ...sub });
const JOST = loadJost("normal", { weights: ["400", "500"], ...sub }).fontFamily;
const PARIS = loadParisienne("normal", { weights: ["400"], ...sub }).fontFamily;
const MARCEL = loadMarcellus("normal", { weights: ["400"], ...sub }).fontFamily;

export type FontSet = {
  readonly script: string;
  readonly serif: string;
  readonly caps: string;
  /** Pengali ukuran script: tiap font script punya tinggi-x berbeda. */
  readonly scriptScale: number;
};

export const FONT_SETS = {
  /** Klasik: Pinyon Script + Cormorant Garamond + Cinzel. Pernikahan formal. */
  klasik: { script: PINYON, serif: CORM, caps: CINZEL, scriptScale: 1 },
  /** Modern: Great Vibes + Playfair Display + Jost. Ulang tahun, acara kantor. */
  modern: { script: VIBES, serif: PLAYFAIR, caps: JOST, scriptScale: 1.05 },
  /** Lembut: Parisienne + Cormorant Garamond + Marcellus. Aqiqah, khitanan, tasyakuran. */
  lembut: { script: PARIS, serif: CORM, caps: MARCEL, scriptScale: 0.92 },
} satisfies Record<string, FontSet>;

export type FontSetId = keyof typeof FONT_SETS;
