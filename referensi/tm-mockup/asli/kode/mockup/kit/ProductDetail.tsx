/**
 * ProductDetail: halaman produk. Foto besar (warna latar ikut varian), judul, rating, harga,
 * pilihan warna (bulatan benang), tombol "Masukkan keranjang".
 * Warna berganti halus dengan `colorFrom` -> `colorTo` dan `colorT` (0..1).
 * DETAIL berisi posisi bagian penting untuk jari dan Callout.
 */
import React from "react";
import { Icon, StatusBar } from "./Screen";
import { KnitBag } from "./KnitBag";
import type { Product } from "./ProductGrid";
import { SANS, SERIF, SCREEN_W, THEME, YARN, rupiah, type YarnKey } from "./tokens";

export const DETAIL = {
  swatches: { x: 16, y: 512, w: 328, h: 118 },
  swatch: (i: number) => ({ x: 72 + i * 84, y: 581 }),
  addBtn: { x: 20, y: 698, w: 320, h: 58 },
  cart: { x: 318, y: 76 },
  price: { x: 20, y: 466, w: 200, h: 40 },
};

const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
};

export const Swatches: React.FC<{ options: YarnKey[]; selected: YarnKey; t?: number; label?: string }> = ({ options, selected, t = 1, label = "Warna" }) => (
  <div style={{ width: DETAIL.swatches.w, height: DETAIL.swatches.h, borderRadius: 24, background: THEME.card, border: `1.5px solid ${THEME.line}`, boxSizing: "border-box", padding: "14px 18px" }}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 14, color: THEME.inkSoft }}>
      {label}: <span style={{ color: THEME.ink }}>{YARN[selected].name}</span>
    </div>
    <div style={{ display: "flex", gap: 32, marginTop: 10, paddingLeft: 12 }}>
      {options.map((k) => {
        const on = k === selected;
        const ring = on ? t : 0;
        return (
          <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 52 }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, padding: 3, boxShadow: `0 0 0 ${2 + ring * 1.5}px ${on ? THEME.primary : THEME.line}`, background: THEME.card, transform: `scale(${1 + ring * 0.08})` }}>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: `repeating-linear-gradient(60deg, ${YARN[k].body} 0 5px, ${YARN[k].dark} 5px 7px)`, position: "relative" }}>
                {on ? (
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity: t }}>
                    <Icon name="check" color="#fff" stroke={3.2} size={24} />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export const AddButton: React.FC<{ label: string; press?: number; done?: number }> = ({ label, press = 0, done = 0 }) => (
  <div
    style={{
      width: DETAIL.addBtn.w,
      height: DETAIL.addBtn.h,
      borderRadius: 29,
      background: THEME.primary,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      transform: `scale(${1 - press * 0.05})`,
      boxShadow: "0 10px 22px rgba(75,35,87,0.35)",
    }}
  >
    <div style={{ width: 30, height: 30, borderRadius: 15, background: THEME.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icon name={done > 0.5 ? "check" : "bag"} size={18} color={THEME.accentInk} stroke={2.4} />
    </div>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 17, color: THEME.primaryInk }}>{done > 0.5 ? "Masuk keranjang" : label}</div>
  </div>
);

type Props = {
  product: Product;
  options: YarnKey[];
  colorFrom: YarnKey;
  colorTo: YarnKey;
  colorT: number;
  cartCount: number;
  cartBump?: number;
  addPress?: number;
  addDone?: number;
  /** sembunyikan bagian yang sedang diangkat Callout supaya tidak dobel */
  hide?: { swatches?: boolean; price?: boolean };
  desc?: string;
};

export const ProductDetail: React.FC<Props> = ({ product, options, colorFrom, colorTo, colorT, cartCount, cartBump = 0, addPress = 0, addDone = 0, hide = {}, desc = "Dirajut tangan · benang katun susu · 24 x 14 cm" }) => {
  const bg = mix(YARN[colorFrom].bg, YARN[colorTo].bg, colorT);
  return (
    <div style={{ position: "absolute", inset: 0, background: THEME.paper }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN_W, height: 400, background: bg }}>
        <div style={{ position: "absolute", left: 50, top: 92, opacity: 1 - colorT }}>
          <KnitBag shape={product.shape} color={colorFrom} size={260} id="hero-a" />
        </div>
        <div style={{ position: "absolute", left: 50, top: 92, opacity: colorT, transform: `scale(${0.96 + 0.04 * colorT})` }}>
          <KnitBag shape={product.shape} color={colorTo} size={260} id="hero-b" />
        </div>
        <div style={{ position: "absolute", left: 158, top: 368, display: "flex", gap: 6 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: i === 0 ? 18 : 7, height: 7, borderRadius: 4, background: i === 0 ? THEME.ink : "rgba(43,22,51,0.25)" }} />
          ))}
        </div>
      </div>
      <StatusBar />
      <div style={{ position: "absolute", left: 20, top: 55, width: 42, height: 42, borderRadius: 21, background: "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="back" />
      </div>
      <div style={{ position: "absolute", left: DETAIL.cart.x - 21, top: DETAIL.cart.y - 21, width: 42, height: 42, borderRadius: 21, background: THEME.primary, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + cartBump * 0.22})` }}>
        <Icon name="bag" color={THEME.primaryInk} />
        {cartCount > 0 ? (
          <div style={{ position: "absolute", right: -5, top: -5, width: 21, height: 21, borderRadius: 11, background: THEME.accent, color: THEME.accentInk, fontFamily: SANS, fontWeight: 800, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${THEME.paper}`, transform: `scale(${1 + cartBump * 0.5})` }}>
            {cartCount}
          </div>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: 0, top: 386, width: SCREEN_W, height: 400, background: THEME.paper, borderRadius: "28px 28px 0 0" }}>
        <div style={{ position: "absolute", left: 20, top: 18, fontFamily: SERIF, fontWeight: 600, fontSize: 29, color: THEME.ink, letterSpacing: -0.3 }}>{product.name}</div>
        <div style={{ position: "absolute", left: 20, top: 60, display: "flex", alignItems: "center", gap: 5, fontFamily: SANS, fontWeight: 600, fontSize: 13.5, color: THEME.inkSoft }}>
          <Icon name="star" size={16} color={THEME.accent} />
          <span style={{ color: THEME.ink, fontWeight: 800 }}>{product.rating ?? "4,9"}</span> · {product.sold ?? "312 terjual"}
        </div>
      </div>
      <div style={{ position: "absolute", left: DETAIL.price.x, top: DETAIL.price.y + 4, fontFamily: SANS, fontWeight: 800, fontSize: 27, color: THEME.primary, opacity: hide.price ? 0 : 1 }}>{rupiah(product.price)}</div>
      <div style={{ position: "absolute", left: DETAIL.swatches.x, top: DETAIL.swatches.y, opacity: hide.swatches ? 0 : 1 }}>
        <Swatches options={options} selected={colorT > 0.5 ? colorTo : colorFrom} t={1} />
      </div>
      <div style={{ position: "absolute", left: 22, top: 646, fontFamily: SANS, fontWeight: 600, fontSize: 13, color: THEME.inkSoft, width: 316 }}>{desc}</div>
      <div style={{ position: "absolute", left: DETAIL.addBtn.x, top: DETAIL.addBtn.y }}>
        <AddButton label="Masukkan keranjang" press={addPress} done={addDone} />
      </div>
    </div>
  );
};
