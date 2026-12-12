/**
 * Cerita contoh: demo aplikasi toko online fiktif "Rajut Nina" (tas rajut), 18 detik, tanpa suara.
 *
 * Beat (frame @30fps):
 *   0- 92 HOOK     HP berputar masuk, notifikasi "Pesanan baru!" turun lalu terangkat keluar layar.
 *  92-192 LANGKAH 1 katalog di-scroll halus, jari tap "Tas Bulan Sabit", halaman detail mendorong masuk.
 * 192-290 LANGKAH 2 baris warna terangkat (Callout), jari tap "Langit", foto produk berganti warna.
 * 290-352 LANGKAH 3 tap "Masukkan keranjang", tas kecil terbang 3D ke ikon keranjang, badge 1, lembar keranjang naik.
 * 352-414 LANGKAH 4 total terangkat (Rp204.000 = 189.000 + ongkir 15.000), tap "Bayar".
 * 414-476 SELESAI  layar sukses membuka dari titik tap, centang tergambar, "Pesanan dikirim", notifikasi kurir.
 * 476-540 AJAKAN   HP mundur ke atas, tombol "Belanja di Rajut Nina" muncul dan ditekan.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { PhoneStage } from "../kit/Phone";
import { P, addPose, float, poseAt, type Pose, type PoseKey } from "../kit/pose";
import { ProductGrid, cardRect, type Product } from "../kit/ProductGrid";
import { DETAIL, ProductDetail, Swatches } from "../kit/ProductDetail";
import { CART, CartSheet, TotalRow, cartTotal, type CartItem } from "../kit/CartSheet";
import { SuccessScreen, TOAST, Toast, ToastCard } from "../kit/Toast";
import { Burst, Callout, TapRipple } from "../kit/Callout";
import { KnitBag } from "../kit/KnitBag";
import { Logo, Page } from "../kit/Screen";
import { Backdrop, Caption, CtaButton } from "../kit/Overlay";
import { SANS, SCREEN_ZOOM, SERIF, THEME, YARN, type YarnKey } from "../kit/tokens";

export const DURATION = 540;
const SHOP = "Rajut Nina";

const PRODUCTS: Product[] = [
  { id: "tote", name: "Tote Pagi", price: 159000, shape: "tote", color: "mentega" },
  { id: "ember", name: "Ember Mini", price: 139000, shape: "ember", color: "mawar" },
  { id: "sabit", name: "Tas Bulan Sabit", price: 189000, shape: "sabit", color: "plum", rating: "4,9", sold: "312 terjual" },
  { id: "dompet", name: "Dompet Kancing", price: 79000, shape: "dompet", color: "langit" },
  { id: "bulat", name: "Selempang Bulat", price: 149000, shape: "bulat", color: "bata" },
  { id: "senja", name: "Tote Senja", price: 169000, shape: "tote", color: "krem" },
];
const PICK = 2;
const OPTIONS: YarnKey[] = ["plum", "mentega", "langit"];
const CHOSEN: YarnKey = "langit";
const SHIPPING = 15000;
const ITEMS: CartItem[] = [{ name: PRODUCTS[PICK].name, color: CHOSEN, shape: PRODUCTS[PICK].shape, price: PRODUCTS[PICK].price, qty: 1 }];
const TOTAL = cartTotal(ITEMS, SHIPPING);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const r = (f: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
/** naik a->b, tahan, turun c->d */
const hold = (f: number, a: number, b: number, c: number, d: number) => Math.min(r(f, a, b, Easing.out(Easing.back(1.4))), 1 - r(f, c, d));

// ---------------- pose HP ----------------
const POSE: PoseKey[] = [
  [0, P(1.4, -2.6, -9, -0.5, -3.4, -0.3)],
  [48, P(0, -0.52, 0.35, 0.04, 0.2, -0.02), Easing.out(Easing.cubic)],
  [92, P(0, -0.5, 0.2, 0.02, -0.1, 0)],
  [150, P(0, -0.5, 0.3, 0.05, 0.14, 0)],
  [196, P(0, -0.5, 0.3, 0, -0.06, 0)],
  [222, P(-0.1, -0.62, 0.9, 0.14, -0.36, 0.02)],
  [280, P(-0.1, -0.62, 0.9, 0.1, -0.22, 0.02)],
  [300, P(0, -0.5, 0.4, 0.02, 0.1, 0)],
  [352, P(0, -0.5, 0.4, 0.03, 0.06, 0)],
  [366, P(0.08, -0.6, 0.9, 0.16, 0.32, -0.02)],
  [398, P(0.05, -0.55, 0.7, 0.08, 0.16, 0)],
  [430, P(0, -0.5, 0.5, 0, -0.14, 0.02)],
  [478, P(0, -0.5, 0.4, 0.02, 0.12, 0)],
  [506, P(0, 0.48, -2.6, 0.1, -0.2, 0)],
  [540, P(0, 0.5, -2.7, 0.06, 0.12, 0)],
];

const BASE = P(0, 0.22, -1.7);
export const poseFor = (f: number): Pose => addPose(addPose(poseAt(f, POSE), BASE), float(f, r(f, 30, 60)));

// ---------------- isi layar ----------------
const AppScreen: React.FC<{ f: number }> = ({ f }) => {
  const scroll = interpolate(f, [104, 150, 162], [0, 252, 236], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const push = r(f, 172, 194, Easing.inOut(Easing.quad));
  const colorT = r(f, 241, 256);
  const addPress = interpolate(f, [300, 304, 311], [0, 1, 0], clamp);
  const fly = r(f, 306, 326);
  const bump = interpolate(f, [325, 330, 340], [0, 1, 0], clamp);
  const sheet = r(f, 334, 352, Easing.out(Easing.cubic));
  const payPress = interpolate(f, [404, 408, 415], [0, 1, 0], clamp);
  const reveal = r(f, 410, 434, Easing.in(Easing.quad));
  const toastIn = r(f, 20, 32, Easing.out(Easing.back(1.3))) * (1 - r(f, 100, 112));
  const toast2 = r(f, 452, 464, Easing.out(Easing.back(1.3)));
  const swLift = hold(f, 204, 222, 268, 284);
  const totalLift = hold(f, 356, 372, 392, 404);
  const toastLift = hold(f, 36, 52, 80, 94);
  return (
    <>
      {push < 1 ? (
        <Page x={-0.28 * push} shade={push * 0.35}>
          <ProductGrid
            shop={SHOP}
            products={PRODUCTS}
            scrollY={scroll}
            cartCount={0}
            pressed={{ index: PICK, t: interpolate(f, [160, 166, 174], [0, 1, 0], clamp) }}
            banner={{ title: "Koleksi Musim Hujan", chip: "Baru · 12 motif", product: { ...PRODUCTS[3], shape: "bulat", color: "langit" } }}
          />
        </Page>
      ) : null}
      {push > 0 ? (
        <Page x={1 - push}>
          <ProductDetail
            product={PRODUCTS[PICK]}
            options={OPTIONS}
            colorFrom="plum"
            colorTo={CHOSEN}
            colorT={colorT}
            cartCount={f >= 326 ? 1 : 0}
            cartBump={bump}
            addPress={addPress}
            addDone={fly > 0 && sheet < 0.5 ? 1 : 0}
            hide={{ swatches: swLift > 0.001 }}
          />
          {sheet > 0 ? <CartSheet t={sheet} items={ITEMS} shipping={SHIPPING} press={payPress} hide={{ total: totalLift > 0.001 }} /> : null}
          <SuccessScreen
            reveal={reveal}
            check={r(f, 428, 446, Easing.out(Easing.cubic))}
            from={{ x: CART.pay.x + CART.pay.w / 2, y: CART.pay.y + CART.pay.h / 2 }}
            title="Pesanan dikirim"
            order="No. pesanan RN-1411-0482"
            eta="Tiba dalam 2-3 hari"
            stepT={interpolate(f, [440, 466], [0.5, 1], clamp)}
          />
        </Page>
      ) : null}
      <Toast t={toastIn} hidden={toastLift > 0.001} app={SHOP} title="Pesanan baru!" body="Tas Bulan Sabit · Rp189.000 · Medan" />
      <Toast t={toast2} app={SHOP} icon="truck" title="Paket dijemput kurir" body="Tas Bulan Sabit sedang menuju alamatmu" />
    </>
  );
};

// ---------------- lapisan pop: callout, jari, tas terbang ----------------
const Pop: React.FC<{ f: number }> = ({ f }) => {
  const Z = SCREEN_ZOOM;
  const card = cardRect(PICK, 236);
  const sw = DETAIL.swatches;
  const swC = { x: sw.x + sw.w / 2, y: sw.y + sw.h / 2 };
  const target = DETAIL.swatch(2);
  const S = 1.22;
  const tapOnLifted = { x: swC.x + (target.x - swC.x) * S, y: swC.y + (target.y - swC.y) * S };
  const fly = r(f, 306, 326);
  const btn = { x: DETAIL.addBtn.x + DETAIL.addBtn.w / 2, y: DETAIL.addBtn.y + DETAIL.addBtn.h / 2 };
  const payC = { x: CART.pay.x + CART.pay.w / 2, y: CART.pay.y + CART.pay.h / 2 };
  return (
    <>
      <Callout rect={TOAST} lift={hold(f, 36, 52, 80, 94)} height={90} scale={1.12}>
        <ToastCard app={SHOP} title="Pesanan baru!" body="Tas Bulan Sabit · Rp189.000 · Medan" />
      </Callout>
      <Callout rect={sw} lift={hold(f, 204, 222, 268, 284)} height={70} scale={S} tag="3 warna rajutan" tagAt="top">
        <Swatches options={OPTIONS} selected={r(f, 241, 256) > 0.5 ? CHOSEN : "plum"} t={1} />
      </Callout>
      <Callout rect={{ ...CART.total, x: CART.total.x, y: CART.total.y }} lift={hold(f, 356, 372, 392, 404)} height={80} scale={1.2} tag="Sudah termasuk ongkir">
        <TotalRow total={TOTAL} />
      </Callout>
      <TapRipple frame={f} path={[[142, 250, 640], [162, card.x + card.w / 2, card.y + 90], [176, 200, 560]]} taps={[166]} />
      <TapRipple frame={f} path={[[222, 300, 700], [236, tapOnLifted.x, tapOnLifted.y], [252, 290, 680]]} taps={[240]} baseZ={70} />
      <TapRipple frame={f} path={[[286, 260, 640], [300, btn.x, btn.y], [314, 260, 650]]} taps={[304]} />
      <TapRipple frame={f} path={[[390, 280, 620], [404, payC.x, payC.y], [418, 260, 640]]} taps={[408]} />
      {fly > 0 && fly < 1
        ? [0.16, 0.08, 0].map((lag, i) => {
            // dua bayangan jejak di belakang tas yang terbang
            const k = Math.max(0, fly - lag);
            const x = btn.x + (DETAIL.cart.x - btn.x) * k;
            const y = btn.y + (DETAIL.cart.y - btn.y) * k;
            const z = Math.sin(k * Math.PI) * 160;
            return (
              <div key={i} style={{ position: "absolute", left: (x - 45) * Z, top: (y - 45) * Z, width: 90 * Z, height: 90 * Z, opacity: i === 2 ? 1 : 0.25 + i * 0.15, transform: `translateZ(${z * Z}px) scale(${1.25 - k * 0.85}) rotate(${k * 25}deg)` }}>
                <div style={{ zoom: Z }}>
                  <KnitBag shape="sabit" color={CHOSEN} size={90} id={`fly-${i}`} />
                </div>
              </div>
            );
          })
        : null}
      <Burst frame={f} at={430} x={180} y={220} colors={[THEME.accent, YARN.langit.body, YARN.mawar.body, "#fbf3e4", YARN.plum.light]} />
    </>
  );
};

export const RajutNina: React.FC = () => {
  const f = useCurrentFrame();
  const pose = poseFor(f);
  return (
    <AbsoluteFill>
      <PhoneStage pose={pose} backdrop={<Backdrop frame={f} glowShift={pose.ry} />} screen={<AppScreen f={f} />} pop={<Pop f={f} />} dim={interpolate(f, [0, 30], [0.6, 0], clamp)} />
      <Caption frame={f} from={4} to={90} text="Ting! Pesanan baru masuk." size={66} />
      <Caption frame={f} from={96} to={190} step="1" text="Pilih tasnya" />
      <Caption frame={f} from={196} to={288} step="2" text="Pilih warnanya" />
      <Caption frame={f} from={292} to={350} step="3" text="Masuk keranjang" />
      <Caption frame={f} from={354} to={414} step="4" text="Bayar, beres" />
      <Caption frame={f} from={418} to={478} text="Pesanan langsung dikirim!" size={64} />
      <CtaButton frame={f} from={496} text="Belanja di Rajut Nina" sub="Tas rajut tangan, kirim ke seluruh Indonesia" tapAt={522} y={1430} />
    </AbsoluteFill>
  );
};

/** Sampul 1080x1350: HP miring di kanan, baris warna terangkat, judul di kiri atas. */
export const RajutNinaCover: React.FC = () => {
  const f = 262;
  const pose = P(1.05, -0.2, -3.0, 0.1, -0.42, 0.04);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: -285, width: 1080, height: 1920 }}>
        <PhoneStage pose={pose} backdrop={<Backdrop frame={120} />} screen={<AppScreen f={f} />} pop={<Pop f={f} />} />
      </div>
      <div style={{ position: "absolute", left: 70, top: 120, width: 520 }}>
        <CoverTitle />
      </div>
    </AbsoluteFill>
  );
};

const CoverTitle: React.FC = () => (
  <div>
    <Logo size={74} color={THEME.accent} stripe={THEME.primary} />
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 104, lineHeight: 0.95, color: THEME.caption, marginTop: 26, letterSpacing: -2 }}>
      Demo
      <br />
      Aplikasi
    </div>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: THEME.captionSoft, marginTop: 24, lineHeight: 1.25 }}>
      HP 3D, layar hidup,
      <br />
      tap, scroll, checkout.
    </div>
  </div>
);
