/**
 * ProductGrid: halaman katalog. Spanduk koleksi, chip kategori, grid 2 kolom kartu produk.
 * Isi di-scroll lewat `scrollY` (px logis); AppBar dan BottomNav tetap.
 * `cardRect(i, scrollY)` memberi posisi kartu di layar, untuk jari (TapRipple) dan Callout.
 */
import React from "react";
import { AppBar, BottomNav, Icon, StatusBar } from "./Screen";
import { KnitBag, type BagShape } from "./KnitBag";
import { SANS, SERIF, SCREEN_W, THEME, YARN, rupiah, type YarnKey } from "./tokens";

export type Product = { id: string; name: string; price: number; shape: BagShape; color: YarnKey; sold?: string; rating?: string };

export const GRID = { top: 300, cardW: 152, cardH: 222, gap: 16, side: 20, imgH: 150 };

export const cardRect = (i: number, scrollY: number) => {
  const col = i % 2;
  const row = Math.floor(i / 2);
  return {
    x: GRID.side + col * (GRID.cardW + GRID.gap),
    y: GRID.top + row * (GRID.cardH + GRID.gap) - scrollY,
    w: GRID.cardW,
    h: GRID.cardH,
  };
};

export const ProductCard: React.FC<{ p: Product; press?: number }> = ({ p, press = 0 }) => (
  <div style={{ width: GRID.cardW, height: GRID.cardH, transform: `scale(${1 - press * 0.05})` }}>
    <div style={{ position: "relative", width: GRID.cardW, height: GRID.imgH, borderRadius: 22, background: YARN[p.color].bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <KnitBag shape={p.shape} color={p.color} size={118} id={`card-${p.id}`} />
      <div style={{ position: "absolute", right: 10, top: 10, width: 30, height: 30, borderRadius: 15, background: "rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="heart" size={17} />
      </div>
    </div>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 15.5, color: THEME.ink, marginTop: 10, whiteSpace: "nowrap" }}>{p.name}</div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 17, color: THEME.primary }}>{rupiah(p.price)}</div>
      <div style={{ width: 28, height: 28, borderRadius: 14, background: THEME.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="plus" size={16} color={THEME.accentInk} stroke={2.6} />
      </div>
    </div>
  </div>
);

type Props = {
  shop: string;
  products: Product[];
  scrollY: number;
  cartCount: number;
  pressed?: { index: number; t: number };
  banner?: { title: string; chip: string; product: Product };
  chips?: string[];
};

export const ProductGrid: React.FC<Props> = ({ shop, products, scrollY, cartCount, pressed, banner, chips = ["Semua", "Tote", "Selempang", "Dompet"] }) => (
  <div style={{ position: "absolute", inset: 0, background: THEME.paper }}>
    <div style={{ position: "absolute", left: 0, top: -scrollY, width: SCREEN_W }}>
      {banner ? (
        <div style={{ position: "absolute", left: 20, top: 118, width: SCREEN_W - 40, height: 118, borderRadius: 26, background: THEME.primary, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 20, top: 18, fontFamily: SERIF, fontWeight: 600, fontSize: 23, lineHeight: 1.1, color: THEME.primaryInk, width: 180 }}>{banner.title}</div>
          <div style={{ position: "absolute", left: 20, bottom: 16, padding: "5px 12px", borderRadius: 14, background: THEME.accent, color: THEME.accentInk, fontFamily: SANS, fontWeight: 800, fontSize: 12.5 }}>{banner.chip}</div>
          <div style={{ position: "absolute", right: -6, top: 4 }}>
            <KnitBag shape={banner.product.shape} color={banner.product.color} size={128} id="banner" tilt={-8} />
          </div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 20, top: 252, display: "flex", gap: 8 }}>
        {chips.map((c, i) => (
          <div key={c} style={{ padding: "8px 15px", borderRadius: 18, background: i === 0 ? THEME.ink : THEME.card, color: i === 0 ? THEME.primaryInk : THEME.ink, border: `1.5px solid ${i === 0 ? THEME.ink : THEME.line}`, fontFamily: SANS, fontWeight: 700, fontSize: 13.5 }}>
            {c}
          </div>
        ))}
      </div>
      {products.map((p, i) => {
        const r = cardRect(i, 0);
        return (
          <div key={p.id} style={{ position: "absolute", left: r.x, top: r.y }}>
            <ProductCard p={p} press={pressed && pressed.index === i ? pressed.t : 0} />
          </div>
        );
      })}
    </div>
    <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN_W, height: 108, background: THEME.paper, boxShadow: scrollY > 4 ? "0 6px 16px rgba(43,22,51,0.08)" : undefined }} />
    <StatusBar />
    <AppBar name={shop} cartCount={cartCount} />
    <BottomNav />
  </div>
);
