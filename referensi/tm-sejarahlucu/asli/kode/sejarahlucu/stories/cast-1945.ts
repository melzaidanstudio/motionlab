/**
 * Pemeran cerita Proklamasi. Ini BUKAN potret wajah: tokoh nyata dikenali dari topi/kacamata/baju + papan nama.
 * Pola untuk tokoh baru: salin satu Look, ganti topi, warna baju, kacamata/kumis.
 */
import { C } from "../kit/palette";
import { Look } from "../kit/person";

export const SOEKARNO: Look = { skin: C.skinWarm, shirt: C.cream, pants: C.cream, jacket: "#E4D9BC", hat: "peci", shoe: C.dark };
export const HATTA: Look = { skin: C.skinWarm, shirt: C.white, pants: "#6E7A8C", jacket: "#7D8BA0", hat: "peci", glasses: true, tie: C.dark };
export const SOEBARDJO: Look = { skin: C.skinWarm, shirt: C.white, pants: C.brown, jacket: C.brown, hair: C.dark, glasses: true, tie: C.red };
export const SAYUTI: Look = { skin: C.skinTan, shirt: C.white, pants: C.dark, hair: C.dark };
export const DIAH: Look = { skin: C.skinWarm, shirt: C.white, pants: "#4A5A78", jacket: C.blue, hat: "fedora", badge: "PERS" };
export const PEMUDA: Look = { skin: C.skinTan, shirt: C.khaki, pants: C.dark, hat: "band" };
export const PERWIRA_JERMAN: Look = { skin: C.skinLight, shirt: "#33415E", pants: "#33415E", hat: "navy", tie: C.dark };
