/**
 * CartSheet: lembar keranjang yang naik dari bawah (checkout satu layar).
 * Isi: barang, subtotal, ongkir, total, metode bayar, tombol bayar.
 * `t` 0..1 = naik; `payIndex`/`payT` = metode bayar yang dipilih; `press` = tombol bayar ditekan.
 * CART berisi posisi (koordinat layar saat lembar terbuka penuh) untuk jari dan Callout.
 */
import React from "react";
import { Icon } from "./Screen";
import { KnitBag, type BagShape } from "./KnitBag";
import { SANS, SERIF, SCREEN_H, SCREEN_W, THEME, YARN, rupiah, type YarnKey } from "./tokens";

const SHEET_H = 476;
const TOP = SCREEN_H - SHEET_H;

export const CART = {
  top: TOP,
  total: { x: 14, y: TOP + 210, w: 332, h: 52 },
  pay: { x: 20, y: TOP + 390, w: 320, h: 58 },
  method: (i: number) => ({ x: 20 + i * 108 + 50, y: TOP + 316 }),
};

export type CartItem = { name: string; color: YarnKey; shape: BagShape; price: number; qty: number };

export const TotalRow: React.FC<{ total: number; label?: string }> = ({ total, label = "Total bayar" }) => (
  <div style={{ width: CART.total.w, height: CART.total.h, borderRadius: 18, background: THEME.accent, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", boxSizing: "border-box" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 15, color: THEME.accentInk }}>{label}</div>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: THEME.accentInk }}>{rupiah(total)}</div>
  </div>
);

export const PayButton: React.FC<{ total: number; press?: number }> = ({ total, press = 0 }) => (
  <div style={{ width: CART.pay.w, height: CART.pay.h, borderRadius: 29, background: THEME.primary, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${1 - press * 0.05})`, boxShadow: "0 10px 22px rgba(75,35,87,0.35)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 17, color: THEME.primaryInk }}>Bayar {rupiah(total)}</div>
  </div>
);

type Props = {
  t: number;
  items: CartItem[];
  shipping: number;
  methods?: { label: string; icon: "card" | "wallet" | "cash" }[];
  payIndex?: number;
  payT?: number;
  press?: number;
  hide?: { total?: boolean };
};

export const CartSheet: React.FC<Props> = ({
  t,
  items,
  shipping,
  methods = [
    { label: "Transfer", icon: "card" },
    { label: "Dompet", icon: "wallet" },
    { label: "Di tempat", icon: "cash" },
  ],
  payIndex = 0,
  payT = 1,
  press = 0,
  hide = {},
}) => {
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
  const total = sub + shipping;
  const y = (1 - t) * (SHEET_H + 30);
  const row = (a: string, b: string, top: number) => (
    <div style={{ position: "absolute", left: 22, right: 22, top, display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 600, fontSize: 14.5, color: THEME.inkSoft }}>
      <span>{a}</span>
      <span style={{ color: THEME.ink, fontWeight: 700 }}>{b}</span>
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "#1a0d20", opacity: t * 0.45 }} />
      <div style={{ position: "absolute", left: 0, top: TOP, width: SCREEN_W, height: SHEET_H, transform: `translateY(${y}px)`, background: THEME.paper, borderRadius: "30px 30px 0 0", boxShadow: "0 -10px 30px rgba(0,0,0,0.2)" }}>
        <div style={{ position: "absolute", left: SCREEN_W / 2 - 22, top: 10, width: 44, height: 5, borderRadius: 3, background: THEME.line }} />
        <div style={{ position: "absolute", left: 22, top: 26, fontFamily: SERIF, fontWeight: 600, fontSize: 23, color: THEME.ink }}>Keranjang</div>
        {items.map((it, i) => (
          <div key={i} style={{ position: "absolute", left: 20, right: 20, top: 70 + i * 82, height: 72, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 70, height: 70, borderRadius: 18, background: YARN[it.color].bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <KnitBag shape={it.shape} color={it.color} size={58} id={`cart-${i}`} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 15.5, color: THEME.ink }}>{it.name}</div>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 13, color: THEME.inkSoft, marginTop: 2 }}>Warna {YARN[it.color].name}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 15, color: THEME.primary, marginTop: 3 }}>{rupiah(it.price)}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 10px", borderRadius: 16, border: `1.5px solid ${THEME.line}`, fontFamily: SANS, fontWeight: 800, fontSize: 14, color: THEME.ink }}>
              <span style={{ color: THEME.inkSoft }}>−</span> {it.qty} <span>+</span>
            </div>
          </div>
        ))}
        <div style={{ position: "absolute", left: 22, right: 22, top: 154, height: 1.5, background: THEME.line }} />
        {row("Subtotal", rupiah(sub), 166)}
        {row("Ongkir", rupiah(shipping), 190)}
        <div style={{ position: "absolute", left: CART.total.x, top: 210, opacity: hide.total ? 0 : 1 }}>
          <TotalRow total={total} />
        </div>
        <div style={{ position: "absolute", left: 22, top: 276, fontFamily: SANS, fontWeight: 700, fontSize: 14, color: THEME.inkSoft }}>Bayar dengan</div>
        <div style={{ position: "absolute", left: 20, top: 298, display: "flex", gap: 8 }}>
          {methods.map((m, i) => {
            const on = i === payIndex ? payT : 0;
            return (
              <div key={m.label} style={{ width: 100, height: 40, borderRadius: 14, border: `1.5px solid ${on > 0.5 ? THEME.primary : THEME.line}`, background: on > 0.5 ? "#f1e6f3" : THEME.card, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: SANS, fontWeight: 700, fontSize: 13, color: THEME.ink }}>
                <Icon name={m.icon} size={18} color={on > 0.5 ? THEME.primary : THEME.inkSoft} />
                {m.label}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: CART.pay.x, top: 390 }}>
          <PayButton total={total} press={press} />
        </div>
      </div>
    </>
  );
};

export const cartTotal = (items: CartItem[], shipping: number) => items.reduce((s, i) => s + i.price * i.qty, 0) + shipping;
