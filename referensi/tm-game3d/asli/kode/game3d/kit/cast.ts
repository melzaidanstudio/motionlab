/**
 * Pemeran siap pakai (tokoh fiktif) + pemuat tekstur. Tambah tokoh baru dengan menyalin salah satu spesifikasi
 * dan mengganti kulit, rambut, baju (Fabric), celana, alas kaki, dan bentuk badan.
 */
import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender } from "remotion";
import { fontsReady } from "./fonts";
import { EXPRS, SKIN } from "./paint";
import { warmChar, type CharSpec } from "./rig";

/** Si kekar: singlet marun bersablon, celana pendek olahraga, sepatu putih, rambut cepak, bisep besar. */
export const BANG_KEKAR: CharSpec = {
  id: "kekar",
  head: { skin: SKIN.sawo, hair: "#1b1410", hairStyle: "cepak", stubble: true, seed: "kekar" },
  shirt: { fabric: { kind: "jersey", base: "#8e1f2b" }, style: "singlet", print: "BESI", printColor: "#f4e8cf" },
  sleeve: 0,
  pants: { kind: "shorts", base: "#1f2124", stripe: "#e9e4d8" },
  shorts: true,
  shoe: "sneaker",
  shoeColor: "#f1efe9",
  chest: 1.28,
  vshape: 0.32,
  arm: 1.32,
  bicep: 1.7,
  belly: 0.95,
  height: 1.06,
};

/** Bapak berkumis: kemeja batik kawung coklat, jeans, sandal jepit, peci hitam. */
export const PAK_KUMIS: CharSpec = {
  id: "kumis",
  head: { skin: SKIN.gelap, hair: "#16110d", hairStyle: "peci", mustache: true, seed: "kumis" },
  shirt: { fabric: { kind: "batik", base: "#7a4a22", ink: "#2c170b", accent: "#e4c58c" }, style: "kemeja" },
  sleeve: 0.5,
  pants: { kind: "denim", base: "#35507a" },
  shoe: "sandal",
  shoeColor: "#2f6fb0",
  chest: 1.05,
  vshape: 0,
  arm: 1,
  bicep: 1,
  belly: 1.12,
  height: 0.98,
  peci: true,
};

/** Anak muda berponi: kemeja flanel kotak merah-hitam, celana chino krem, sandal. */
export const MAS_PONI: CharSpec = {
  id: "poni",
  head: { skin: SKIN.kuning, hair: "#231914", hairStyle: "poni", seed: "poni" },
  shirt: { fabric: { kind: "plaid", base: "#a8262a", stripe: "#1d1a1c", thin: "#e9d9b8" }, style: "kemeja" },
  sleeve: 0.55,
  pants: { kind: "chino", base: "#c2ab82" },
  shoe: "sandal",
  shoeColor: "#2b2b2b",
  chest: 0.98,
  vshape: 0.05,
  arm: 0.95,
  bicep: 0.9,
  belly: 0.97,
  height: 1.0,
};

/**
 * Tunggu font, lalu lukis semua tekstur tokoh (semua ekspresi + kedip) sebelum frame pertama dirender.
 * Panggil sekali di akar adegan 3D; kembalikan true saat siap.
 */
export const useCastReady = (cast: CharSpec[]): boolean => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("tekstur tokoh game3d"));
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    let alive = true;
    fontsReady().then(() => {
      if (!alive) return;
      for (const c of cast) warmChar(c, EXPRS);
      setReady(true);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!ready) return;
    advance(performance.now());
    requestAnimationFrame(() => {
      advance(performance.now());
      continueRender(handle);
    });
  }, [ready, handle, advance]);
  return ready;
};
