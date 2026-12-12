import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import {
  Backdrop,
  C,
  CTAButton,
  Confetti,
  Countdown,
  Dress,
  FONT,
  HandCursor,
  MarkerNote,
  PriceTag,
  ProductCard,
  Shirt,
  Shutter,
  SlamText,
  Sneakers,
  Sticker,
  StoreLogo,
  Ticker,
  VoucherCode,
  clamp01,
  glide,
  pendulum,
  pop,
  ramp,
  rp,
  shake,
} from "../kit";

/**
 * Cerita contoh: FLASH SALE "Toko Lemari Kita" (fiktif). 19,8 detik, tanpa suara.
 * 0.0  hook  "DISKON 50%?!" menghantam layar, konfeti
 * 2.8  produk 1-3 (foto di public/promo, sumber di SUMBER.txt): kartu masuk, label harga meledak, harga lama dicoret, stiker -50%, stok menipis
 * 12.8 rolling door turun: "cuma sampai jam 12 malam", hitung mundur flip
 * 15.6 pintu naik: kode voucher dicap, disalin
 * 17.6 tombol "Checkout sekarang" diketuk, konfeti + pita
 */

/**
 * Data produk. `photo` = foto produk sendiri di folder public/ (mis. "promo/kemeja.jpg"), opsional.
 * Tanpa foto, kartu memakai ilustrasi gambar kode sesuai `kind`.
 */
type Produk = {
  name: string;
  sub: string;
  old: number;
  stock: number;
  kind: "shirt" | "dress" | "sneakers";
  tint: string;
  photo?: string;
  photoPosition?: string;
  photoFit?: "cover" | "contain";
  photoBg?: string;
  photoZoom?: number;
};
export const PRODUCTS: Produk[] = [
  { name: "Kaos Polos Katun", sub: "putih, ukuran S-XXL", old: 99000, stock: 12, kind: "shirt", tint: C.paper, photoPosition: "50% 50%", photoZoom: 1.3 },
  {
    name: "Maxi Dress Ruffle",
    sub: "hijau botol, rayon jatuh",
    old: 279000,
    stock: 7,
    kind: "dress",
    tint: "#FFE7D6",
    photoFit: "contain",
    photoBg: "#F1EEE9",
    photoPosition: "50% 30%",
    photoZoom: 1.18,
  },
  { name: "Topi Fedora Jerami", sub: "anyaman, adem dipakai", old: 149000, stock: 4, kind: "sneakers", tint: C.popSoft, photoZoom: 1.12 },
];
const DISKON = 0.5;

/** Jadwal (frame, 30 fps). Ubah di sini untuk memperpanjang atau mempersingkat beat. */
export const T = {
  hookOut: 74,
  prod: [84, 180, 276],
  prodLen: 96,
  shutterDown: 372,
  shutterUp: 466,
  voucher: 472,
  copy: 520,
  cta: 534,
  tap: 562,
  end: 594,
};
export const FLASHSALE_FRAMES = T.end;

const CARD = { x: 60, y: 380, w: 560, h: 660 };
const OFF_R = 1180;
const OFF_L = -760;

const cardX = (i: number, f: number) => {
  const s = T.prod[i];
  const inn = glide(f - s, 16, 110);
  const out = ramp(f, s + T.prodLen - 8, s + T.prodLen + 16, Easing.in(Easing.cubic));
  if (i === 0 && f < s) return OFF_R;
  return OFF_R + (CARD.x - OFF_R) * inn + (OFF_L - CARD.x) * out;
};

const Product: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const p = PRODUCTS[i];
  const s = T.prod[i];
  const t = frame - s;
  if (t < -2 || t > T.prodLen + 18) return null;
  const xAt = (f: number) => cardX(i, f);
  const x = xAt(frame);
  const vel = xAt(frame) - xAt(frame - 1);
  const sway = pendulum(xAt, frame, { from: s - 2, period: 40, gain: 1 / 220 });
  const tagStart = s + 16;
  const tagX = (f: number) => xAt(f) + 470;
  const tagSwing = frame < tagStart ? 0 : pendulum(tagX, frame, { from: tagStart, kick: 16, period: 30, damping: 0.1, gain: 1 / 300, limit: 18 });
  const hop = p.kind === "sneakers" ? Math.abs(Math.sin(Math.max(0, t - 14) * 0.3)) * 40 * Math.exp(-Math.max(0, t - 14) * 0.05) : 0;
  const ill =
    p.kind === "shirt" ? (
      <Shirt size={400} sway={sway} />
    ) : p.kind === "dress" ? (
      <Dress size={400} sway={sway} skirtSwing={-sway / 14} />
    ) : (
      <Sneakers size={540} hop={hop} />
    );
  const newPrice = p.old * (1 - DISKON);
  const dx = x - CARD.x;
  const hemat = p.old - newPrice;
  return (
    <>
      <ProductCard x={x} y={CARD.y} w={CARD.w} h={CARD.h} rotate={-3 - vel * 0.04} tint={p.tint} name={p.name} sub={p.sub} index={`${i + 1}/3`} rod={p.kind !== "sneakers"}
        photo={p.photo}
        photoPosition={p.photoPosition}
        photoFit={p.photoFit}
        photoBg={p.photoBg}
        photoZoom={p.photoZoom}
        photoTilt={2 - sway * 0.35}
        photoFloat={6 + Math.sin(frame * 0.12) * 5 + hop * 0.3}
      >
        <div style={{ marginTop: p.kind === "sneakers" ? -190 : 0 }}>{ill}</div>
      </ProductCard>
      {/* tali label: dari lubang kartu ke lubang label */}
      {frame >= tagStart && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
          <path
            d={`M${x + CARD.w - 40} ${CARD.y + CARD.h - 52} Q${x + CARD.w - 120} ${CARD.y + CARD.h + 60} ${x + 470} ${1200}`}
            fill="none"
            stroke="#C79A63"
            strokeWidth={6}
            strokeDasharray={600}
            strokeDashoffset={600 * (1 - clamp01((frame - tagStart) / 6))}
          />
        </svg>
      )}
      <div style={{ position: "absolute", left: 476 + dx, top: 1200 }}>
        <PriceTag t={frame - tagStart} oldPrice={p.old} newPrice={newPrice} w={560} h={350} swing={tagSwing} />
      </div>
      <div style={{ position: "absolute", left: dx, top: 0, width: 1080, height: 1920 }}>
        <Sticker
          t={t - 44}
          x={850}
          y={540}
          size={330}
          shape="burst"
          rotate={-12 + i * 9}
          spin={0.15}
          lines={[{ text: "-50%", big: true, size: 92 }, { text: "HARI INI", size: 30 }]}
        />
        <Sticker
          t={t - 60}
          x={850}
          y={800}
          size={380}
          shape="label"
          rotate={6 - i * 4}
          fill={i === 2 ? C.ink : C.paper}
          ink={i === 2 ? C.acid : C.ink}
          lines={[{ text: `STOK TINGGAL ${p.stock}`, size: 33 }]}
        />
        <div style={{ position: "absolute", left: 70, top: 1220 }}>
          <MarkerNote t={t - 40} text="hemat" size={76} dur={8} color={C.paper} rotate={-8} />
        </div>
        <div style={{ position: "absolute", left: 60, top: 1300 }}>
          <MarkerNote t={t - 46} text={`${rp(hemat)}!`} size={70} dur={12} color={C.acid} rotate={-8} underline />
        </div>
      </div>
    </>
  );
};

const Header: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame - 26;
  if (t < 0) return null;
  const chip = pop(frame - 34, 10, 200);
  return (
    <div style={{ position: "absolute", left: 60, top: 268, right: 60, height: 90, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <StoreLogo size={0.95} t={t} />
      <div
        style={{
          transform: `scale(${chip}) rotate(3deg)`,
          background: C.ink,
          color: C.acid,
          fontFamily: FONT.label,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 2,
          padding: "10px 18px",
          borderRadius: 8,
          whiteSpace: "nowrap",
        }}
      >
        S.D. 23.59 WIB
      </div>
    </div>
  );
};

const Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const out = ramp(frame, T.hookOut, T.hookOut + 16, Easing.in(Easing.cubic));
  if (out >= 1) return null;
  const sh = shake(frame - 9, 18, 12);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate(${sh.x}px, ${sh.y - out * 900}px) scale(${1 + out * 0.3})`,
        opacity: 1 - out * 0.6,
      }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center" }}>
        <SlamText t={frame - 1} text="DISKON" size={168} color={C.paper} rotate={-5} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 690, display: "flex", justifyContent: "flex-start" }}>
        <SlamText t={frame - 5} text="50%" size={300} color={C.acid} rotate={-4} from={2.2} />
      </div>
      <div style={{ position: "absolute", left: 852, top: 650 }}>
        <MarkerNote t={frame - 11} text="?!" size={220} color={C.paper} rotate={12} dur={6} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center" }}>
        <MarkerNote t={frame - 30} text="semua koleksi pilihan" size={62} color={C.paper} rotate={-3} dur={16} underline />
      </div>
      <Sticker t={frame - 22} x={210} y={1340} size={280} shape="scallop" rotate={-14} fill={C.ink} ink={C.acid} lines={[{ text: "FLASH", big: true, size: 58 }, { text: "SALE", big: true, size: 58 }]} />
      <Sticker t={frame - 40} x={850} y={1330} size={300} shape="circle" rotate={10} fill={C.paper} lines={[{ text: "CUMA", size: 34 }, { text: "HARI INI", big: true, size: 46 }]} />
    </div>
  );
};

const CountdownBoard: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame - T.shutterDown - 14;
  return (
    <AbsoluteFill>
      {/* papan tanda tergantung */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center" }}>
        <MarkerNote t={t} text="cuma sampai" size={96} color={C.paper} rotate={-4} dur={12} shadow={C.ink} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 610, display: "flex", justifyContent: "center" }}>
        <SlamText t={t - 10} text="JAM 12 MALAM" size={90} color={C.acid} shadow="#000" rotate={-2} from={2} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", transform: `scale(${pop(t - 18, 11, 180)})` }}>
        <Countdown t={t - 18} startSeconds={3 * 3600 + 1} firstTickAt={10} digitW={98} digitH={168} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1080,
          display: "flex",
          justifyContent: "center",
          gap: 48,
          fontFamily: FONT.label,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 4,
          color: C.paper,
          opacity: clamp01((t - 26) / 8),
        }}
      >
        {["JAM", "MENIT", "DETIK"].map((s) => (
          <span key={s} style={{ width: 232, textAlign: "center" }}>
            {s}
          </span>
        ))}
      </div>
      <Sticker t={t - 40} x={540} y={1300} size={700} shape="label" rotate={-3} fill={C.field} ink={C.ink} lines={[{ text: "lewat jam 12,", size: 44 }, { text: "HARGA NORMAL LAGI", big: true, size: 42 }]} />
    </AbsoluteFill>
  );
};

export const FlashSale: React.FC<{ at?: number }> = ({ at }) => {
  const cur = useCurrentFrame();
  const frame = at ?? cur;

  const down = interpolate(frame, [T.shutterDown, T.shutterDown + 14, T.shutterDown + 19, T.shutterDown + 23], [0, 1, 0.965, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });
  const up = ramp(frame, T.shutterUp, T.shutterUp + 18, Easing.inOut(Easing.cubic));
  const shutterP = frame < T.shutterUp ? down : 1 - up;
  const slamShake = shake(frame - T.shutterDown - 14, 12, 10);

  // voucher: muncul, lalu naik dan mengecil saat tombol datang
  const vt = frame - T.voucher;
  const vIn = pop(vt, 11, 170);
  const vUp = ramp(frame, T.cta - 6, T.cta + 14, Easing.inOut(Easing.cubic));
  const vY = interpolate(vUp, [0, 1], [860, 640]);
  const vS = interpolate(vUp, [0, 1], [1, 0.86]);

  // tangan: masuk dari bawah kanan, ketuk SALIN, pindah ke tombol, ketuk
  const handIn = ramp(frame, T.copy - 18, T.copy - 2, Easing.out(Easing.cubic));
  const handMove = ramp(frame, T.tap - 20, T.tap - 3, Easing.inOut(Easing.cubic));
  const sc = vIn * vS;
  const copyBtn = { x: 540 + 330 * sc, y: vY + 150 * sc };
  const ctaPt = { x: 905, y: 1085 };
  const handX = interpolate(handMove, [0, 1], [copyBtn.x, ctaPt.x]) + (1 - handIn) * 400;
  const handY = interpolate(handMove, [0, 1], [copyBtn.y, ctaPt.y]) + (1 - handIn) * 600;
  const tap = Math.max(clamp01(1 - Math.abs(frame - T.copy) / 4), clamp01(1 - Math.abs(frame - T.tap) / 4));

  const bgPulse = clamp01(1 - Math.abs(frame - 10) / 14) + clamp01(1 - Math.abs(frame - T.tap - 2) / 16);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: C.field }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${slamShake.x}px, ${slamShake.y}px)` }}>
        <Backdrop frame={frame} pulse={bgPulse} />
        <Ticker frame={frame} y={150} angle={-4} dir={-1} />
        <Ticker frame={frame} y={1700} angle={-6} />
        <Header frame={frame} />
        <Confetti frame={frame} bursts={[{ x: 140, y: 1620, at: 8, n: 45, power: 1.25, streamers: 4, life: 80 }, { x: 940, y: 1620, at: 9, n: 45, power: 1.25, streamers: 4, seed: 12, life: 80 }]} />
        <Hook frame={frame} />
        {PRODUCTS.map((_, i) => (
          <Product key={i} i={i} frame={frame} />
        ))}

        {/* konfeti penutup di BELAKANG tombol dan logo supaya teks tetap terbaca */}
        <Confetti
          frame={frame}
          bursts={[
            { x: 160, y: 1920, at: T.tap + 1, n: 50, power: 1.35, streamers: 4 },
            { x: 920, y: 1920, at: T.tap + 3, n: 50, power: 1.35, streamers: 4, seed: 31 },
          ]}
        />

        {/* voucher + CTA */}
        {vt >= 0 && (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: vY - 380, display: "flex", justifyContent: "center", opacity: clamp01(1 - vUp * 3) }}>
              <SlamText t={vt - 4} text="PAKAI KODE INI" size={84} color={C.paper} rotate={-3} from={2} />
            </div>
            <div style={{ position: "absolute", left: 90, top: vY - 200, transform: `scale(${sc})`, transformOrigin: "450px 200px" }}>
              <VoucherCode t={vt} code="KILAT12" value="Rp20rb" valueSub="EKSTRA" note="Min. belanja Rp150.000" stampAt={10} copyAt={T.copy - T.voucher} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 1275, display: "flex", justifyContent: "center", opacity: clamp01(1 - vUp * 3) }}>
              <MarkerNote t={vt - 26} text="+ ekstra hemat Rp20.000!" size={64} color={C.acid} rotate={-4} dur={14} underline />
            </div>
            <CTAButton t={frame - T.cta} x={540} y={1080} label="Checkout sekarang" w={900} h={168} pressAt={T.tap - T.cta} />
            {/* kartu toko: menutupi konfeti di belakangnya supaya logo dan ajakan bersih */}
            <div
              style={{
                position: "absolute",
                left: 130,
                top: 1250,
                width: 820,
                height: 230,
                background: C.paper,
                border: `6px solid ${C.ink}`,
                borderRadius: 14,
                boxShadow: `14px 14px 0 ${C.shadow}`,
                transform: `rotate(-2deg) scale(${pop(frame - T.cta - 8, 10, 190)})`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 18,
              }}
            >
              <StoreLogo size={1.05} t={99} />
              <MarkerNote t={frame - T.cta - 14} text="link di bio, stok terbatas!" size={50} color={C.field} shadow="transparent" rotate={0} dur={14} />
            </div>
          </>
        )}

        <Shutter p={shutterP}>
          <CountdownBoard frame={frame} />
        </Shutter>

        {frame >= T.copy - 18 && <HandCursor x={handX} y={handY} tap={tap} scale={1.1} />}

        <Confetti
          frame={frame}
          bursts={[
            { x: 540, y: 1000, at: T.tap + 1, n: 28, power: 0.75, streamers: 0, seed: 77 },
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};
