import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  Avatar,
  Backdrop,
  BrandBar,
  C,
  CTAButton,
  CardStack,
  ChatBubble,
  DISPLAY,
  EASE_IO,
  EASE_OUT,
  EASE_POP,
  HAND,
  HandNote,
  Mark,
  OUTLINE,
  Person,
  Progress,
  ProofArt,
  ReviewCard,
  RollNumber,
  Stars,
  TypingDots,
  UI,
  Van,
  clamp01,
  pulse,
  span,
} from "../kit";

/**
 * Cerita contoh: laundry kiloan FIKTIF "Wangi Bersih". Semua nama, angka ulasan, dan toko fiktif.
 * 0-84 hook | 92 Bu Ratna (chat + bukti noda hilang) | 190 Mas Dimas (kartu + antar malam)
 * 292 Kak Nadia (chat + lipatan rapi) | 376 Pak Hendra (chat + setrika) | 432 balasan toko
 * 474 rata-rata 4,9 + tumpukan kartu dikocok | 540 ajakan antar-jemput gratis.
 */
export const WANGI_FRAMES = 600;

const RATNA: Person = { style: "hijab", skin: "#C98B5E", skinShade: "#AE7146", hair: "#2A1A12", cloth: "#E8706A", shirt: "#F4C25B", bg: "#FFD6BE", seed: 3 };
const DIMAS: Person = { style: "cap", skin: "#8A5536", skinShade: "#6C3E25", hair: "#1E1410", cloth: "#F08A3C", shirt: "#3E6FD8", bg: "#CFE1FF", seed: 7 };
const NADIA: Person = { style: "long", skin: "#F2C9A8", skinShade: "#DCA983", hair: "#3A2318", glasses: true, shirt: "#9C7BE0", bg: "#FFE6A3", seed: 11 };
const HENDRA: Person = { style: "receding", skin: "#D59D6E", skinShade: "#B98255", hair: "#E9E4DE", mustache: true, shirt: "#BFD8F2", bg: "#D9EDE4", seed: 5 };

/** Waktu tiap blok (frame global). */
const T1 = 92;
const T2 = 190;
const T3 = 292;
const T4 = 376;
const T5 = 432;
const SUM = 474;
const CTA = 540;

/** Posisi blok di utas (y utas). Layar = y utas - scroll. */
const Y = { u1: 1400, p1: 1880, u2: 2400, u3: 3260, p3: 3680, u4: 4140, p4: 4570, u5: 4880 } as const;

const SCROLL: [number, number][] = [
  [0, 0],
  [80, 0],
  [104, 880],
  [184, 880],
  [208, 1840],
  [286, 1840],
  [308, 2740],
  [372, 2740],
  [394, 3650],
];

const scrollAt = (f: number): number => {
  for (let i = 0; i < SCROLL.length - 1; i++) {
    const [a, va] = SCROLL[i];
    const [b, vb] = SCROLL[i + 1];
    if (f <= b) return va + (vb - va) * EASE_IO(clamp01((f - a) / (b - a)));
  }
  return SCROLL[SCROLL.length - 1][1];
};

const Hook: React.FC<{ f: number }> = ({ f }) => {
  const words = ["Kata", "mereka", "soal"];
  const faces = [RATNA, DIMAS, NADIA, HENDRA];
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080 }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 530, fontFamily: DISPLAY, fontSize: 118, lineHeight: 1.12, color: C.ink, textAlign: "center" }}>
        <div style={{ fontSize: 100 }}>
          {words.map((w, i) => {
            const p = EASE_POP(span(f, i * 4, i * 4 + 12));
            return (
              <span key={w} style={{ display: "inline-block", margin: "0 16px", opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 50}px) rotate(${(1 - p) * -6}deg)` }}>
                {w}
              </span>
            );
          })}
        </div>
        <div style={{ color: C.brand, opacity: clamp01(span(f, 12, 20) * 2), transform: `scale(${EASE_POP(span(f, 12, 26))})` }}>
          <Mark t={span(f, 26, 50)} kind="circle">
            Wangi Bersih
          </Mark>
          <span style={{ color: C.ink, opacity: span(f, 30, 40) }}>…</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 860, textAlign: "center" }}>
        <HandNote text="4 pelanggan lagi ngetik" t={span(f, 16, 36)} arrow="down" rotate={-3} size={46} />
      </div>
      {faces.map((p, i) => {
        const x = 150 + i * 260;
        const y = 1070 + (i % 2) * 90;
        const pop = EASE_POP(span(f, i * 3 - 6, i * 3 + 8));
        const done = f > 58 + i * 5;
        return (
          <div key={i} style={{ position: "absolute", left: x - 110, top: y, transform: `scale(${0.4 + 0.6 * pop})`, opacity: clamp01(0.3 + pop) }}>
            <div style={{ filter: "drop-shadow(0 8px 0 rgba(47,31,59,0.14))" }}>
              <Avatar p={p} size={220} frame={f} mood={done ? "grin" : "focus"} nod={done ? span(f, 58 + i * 5, 76 + i * 5) : 0} />
            </div>
            <div
              style={{
                position: "absolute",
                left: 150,
                top: -34,
                background: done ? C.brand : C.card,
                border: OUTLINE,
                borderRadius: 30,
                padding: "4px 18px",
                boxShadow: "0 5px 0 rgba(47,31,59,0.13)",
              }}
            >
              <TypingDots frame={f + i * 5} size={14} color={done ? C.brandInk : C.ink2} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const WangiBersih: React.FC<{ at?: number }> = ({ at }) => {
  const live = useCurrentFrame();
  const f = at ?? live;

  const sumP = span(f, SUM, SUM + 20);
  const scroll = scrollAt(f) + EASE_IO(sumP) * 260;
  const hookFade = 1 - span(f, 84, 104);

  // rating di bar atas: jumlah ulasan bertambah tiap testimoni masuk
  const sends = [T1 + 26, T2 + 10, T3 + 24, T4 + 22];
  const count = 1280 + sends.filter((s) => f >= s).length;
  const bump = Math.max(...sends.map((s) => pulse(f, s, 14)));
  const idx = [T1, T2, T3, T4].filter((s) => f >= s).length;
  const idxStart = [T1, T2, T3, T4][Math.max(0, idx - 1)];

  // ringkasan
  const roll = interpolate(f, [SUM + 2, SUM + 44], [0, 4.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_OUT });
  const sumIn = EASE_OUT(span(f, SUM + 4, SUM + 22));
  const ctaP = span(f, CTA, CTA + 22);
  const shrink = span(f, CTA - 10, CTA + 8);
  const stackT = f - (SUM + 10);
  const stackIn = EASE_POP(span(f, SUM + 10, SUM + 30));

  const stackCards = [
    { p: RATNA, name: "Bu Ratna", s: 5, q: "Seragam anak balik bersih total." },
    { p: DIMAS, name: "Mas Dimas", s: 5, q: "Jam 10 malam pun tetap diantar." },
    { p: NADIA, name: "Kak Nadia", s: 5, q: "Dilipat rapi kayak baju baru." },
    { p: HENDRA, name: "Pak Hendra", s: 4, q: "Kerahnya nggak kusut lagi." },
  ].map((c, i) => (
    <ReviewCard key={i} p={c.p} name={c.name} stars={c.s} fill={c.s} frame={f} width={820} height={360} quoteSize={44} mood={stackT > 20 ? "grin" : "smile"} label="ulasan pelanggan">
      {c.q}
    </ReviewCard>
  ));

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop frame={f} />

      {/* utas testimoni */}
      <AbsoluteFill
        style={{
          opacity: 1 - sumP,
          WebkitMaskImage: "linear-gradient(180deg, transparent 400px, black 490px, black 1580px, transparent 1700px)",
          maskImage: "linear-gradient(180deg, transparent 400px, black 490px, black 1580px, transparent 1700px)",
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, transform: `translateY(${-scroll}px)` }}>
          {hookFade > 0 ? (
            <div style={{ opacity: hookFade }}>
              <Hook f={f} />
            </div>
          ) : null}

          {/* 1. Bu Ratna */}
          <div style={{ position: "absolute", left: 40, top: Y.u1, opacity: 1 - span(f, T2 - 4, T2 + 14) }}>
            <ChatBubble who={RATNA} name="Bu Ratna" meta="ibu dua anak" t={f - T1} typeFor={26} stars={5} frame={f} width={1000}>
              Seragam anak saya kena noda kecap, balik-balik{" "}
              <Mark t={span(f, T1 + 44, T1 + 62)} kind="circle">
                bersih total.
              </Mark>{" "}
              Wanginya awet sampai tiga hari!
            </ChatBubble>
          </div>
          <div style={{ position: "absolute", left: 190, top: Y.p1, opacity: 1 - span(f, T2 - 4, T2 + 14) }}>
            <ProofArt kind="stain" t={f - (T1 + 34)} frame={f} width={560} rotate={-2} caption="noda kecap: hilang" />
          </div>

          {/* 2. Mas Dimas: kartu ulasan */}
          <div
            style={{
              position: "absolute",
              left: 60,
              top: Y.u2,
              opacity: clamp01(span(f, T2, T2 + 10) * 1.5) * (1 - span(f, T3 - 4, T3 + 14)),
              transform: `translateY(${(1 - EASE_POP(span(f, T2, T2 + 16))) * 160}px) rotate(${-1.4 + (1 - EASE_OUT(span(f, T2, T2 + 18))) * 6}deg)`,
            }}
          >
            <ReviewCard
              p={DIMAS}
              name="Mas Dimas"
              meta="pengemudi ojek daring"
              stars={5}
              fill={interpolate(f, [T2 + 14, T2 + 40], [0, 5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
              frame={f}
              mood={f < T2 + 44 ? "talk" : "grin"}
              nod={span(f, T2 + 44, T2 + 64)}
              width={960}
              quoteSize={50}
              media={<ProofArt kind="night" t={f - (T2 + 8)} frame={f} width={862} rotate={0} />}
            >
              Saya pulang jam sepuluh malam, kurirnya tetap{" "}
              <Mark t={span(f, T2 + 50, T2 + 70)} kind="underline">
                antar tepat waktu.
              </Mark>
            </ReviewCard>
          </div>

          {/* 3. Kak Nadia */}
          <div style={{ position: "absolute", left: 40, top: Y.u3, opacity: 1 - span(f, T4 - 4, T4 + 14) }}>
            <ChatBubble who={NADIA} name="Kak Nadia" meta="anak kos" t={f - T3} typeFor={24} stars={5} frame={f} width={1000}>
              Lima kilo cucian kos{" "}
              <Mark t={span(f, T3 + 40, T3 + 58)} kind="swipe">
                dilipat rapi
              </Mark>{" "}
              kayak baju baru beli. Kamar langsung lega!
            </ChatBubble>
          </div>
          <div style={{ position: "absolute", left: 190, top: Y.p3, opacity: 1 - span(f, T4 - 4, T4 + 14) }}>
            <ProofArt kind="fold" t={f - (T3 + 30)} frame={f} width={560} rotate={2} caption="5 kg, rapi sampai pojok" />
          </div>

          {/* 4. Pak Hendra (4 bintang: jujur, ada saran) */}
          <div style={{ position: "absolute", left: 40, top: Y.u4 }}>
            <ChatBubble
              who={HENDRA}
              name="Pak Hendra"
              meta="karyawan kantor"
              t={f - T4}
              typeFor={22}
              stars={4}
              frame={f}
              width={1000}
              moodAfter={(ts) => (ts < 16 ? "smile" : f < T5 + 24 ? "think" : "grin")}
            >
              Kemeja kerja licin,{" "}
              <Mark t={span(f, T4 + 34, T4 + 52)} kind="circle">
                kerah nggak kusut.
              </Mark>{" "}
              Cuma pengin ada pilihan pewangi lain.
            </ChatBubble>
          </div>
          <div style={{ position: "absolute", left: 590, top: Y.p4 }}>
            <ProofArt kind="iron" t={f - (T4 + 26)} frame={f} width={420} rotate={3} />
          </div>
          <div style={{ position: "absolute", left: 90, top: Y.p4 + 70 }}>
            <HandNote text="kritik pun dibalas" t={span(f, T5 - 6, T5 + 14)} arrow="down" rotate={-5} size={44} />
          </div>
          <div style={{ position: "absolute", left: 40, top: Y.u5 }}>
            <ChatBubble who="brand" name="Wangi Bersih" meta="admin" t={f - T5} typeFor={18} frame={f} width={1000}>
              Siap, Pak! Pewangi lavender dan melati datang minggu depan.
            </ChatBubble>
          </div>
        </div>
      </AbsoluteFill>

      {/* penanda kemajuan */}
      {f >= T1 && f < SUM + 10 ? (
        <div style={{ position: "absolute", left: 0, width: 1080, top: 350, display: "flex", justifyContent: "center", opacity: span(f, T1, T1 + 10) * (1 - span(f, SUM, SUM + 10)) }}>
          <Progress index={idx} total={4} t={f - idxStart} />
        </div>
      ) : null}

      {/* ringkasan: rata-rata 4,9 */}
      {f >= SUM ? (
        <div style={{ position: "absolute", left: 0, width: 1080, top: 370, display: "flex", flexDirection: "column", alignItems: "center", opacity: sumIn, transformOrigin: "50% 0%", transform: `translateY(${(1 - sumIn) * 60 - EASE_IO(shrink) * 50}px) scale(${1 - EASE_IO(shrink) * 0.32})` }}>
          <div style={{ fontFamily: HAND, fontSize: 50, color: C.brand, transform: "rotate(-3deg)" }}>rata-rata rating</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginTop: -6 }}>
            <RollNumber value={roll} size={260} font={DISPLAY} color={C.ink} />
            <span style={{ fontFamily: DISPLAY, fontSize: 92, color: C.ink2, marginBottom: 26 }}>/5</span>
          </div>
          <div style={{ marginTop: 6 }}>
            <Stars fill={roll} count={5} size={96} gap={14} />
          </div>
          <div style={{ fontFamily: UI, fontWeight: 900, fontSize: 54, color: C.ink, marginTop: 22 }}>
            dari{" "}
            <Mark t={span(f, SUM + 40, SUM + 58)} kind="swipe">
              1.284 ulasan
            </Mark>
          </div>
          <div style={{ fontFamily: HAND, fontSize: 32, color: C.ink2, marginTop: 4 }}>*angka contoh, toko fiktif</div>
        </div>
      ) : null}

      {/* tumpukan kartu dikocok */}
      {f >= SUM + 8 && ctaP < 1 ? (
        <div
          style={{
            position: "absolute",
            left: 130,
            top: 1170,
            opacity: clamp01(stackIn * 1.5) * (1 - ctaP),
            transform: `translateY(${(1 - stackIn) * 400 + EASE_IO(ctaP) * 500}px) scale(${1 - EASE_IO(ctaP) * 0.2})`,
          }}
        >
          <CardStack items={stackCards} t={stackT} shuffles={[20, 40]} dur={20} width={820} spread={30} />
        </div>
      ) : null}

      {/* ajakan */}
      {f >= CTA ? (
        <div style={{ position: "absolute", left: 0, width: 1080, top: 830, display: "flex", flexDirection: "column", alignItems: "center", opacity: clamp01(ctaP * 1.6) }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 90, color: C.ink, transform: `translateY(${(1 - EASE_POP(ctaP)) * 80}px)` }}>
            <Mark t={span(f, CTA + 10, CTA + 26)} kind="swipe">
              Antar-jemput gratis
            </Mark>
          </div>
          <div style={{ height: 180, width: 1080, position: "relative", marginTop: 10 }}>
            <div style={{ position: "absolute", top: 6, left: interpolate(f, [CTA, CTA + 30], [-300, 400], { extrapolateRight: "clamp", easing: EASE_OUT }) }}>
              <Van frame={f} size={270} />
            </div>
            <div style={{ position: "absolute", left: 140, right: 140, top: 176, height: 6, borderRadius: 4, background: C.ink3, opacity: 0.6 }} />
          </div>
          <div style={{ marginTop: 40, transform: `scale(${EASE_POP(span(f, CTA + 8, CTA + 24))})` }}>
            <CTAButton label="Chat sekarang" t={f - CTA} tapAt={28} frame={f} />
          </div>
          <div style={{ marginTop: 70, width: 860 }}>
            <ChatBubble who="brand" name="Wangi Bersih" t={f - (CTA + 30)} typeFor={12} frame={f} width={860} avatarSize={120} textSize={46}>
              Halo! Mau dijemput jam berapa?
            </ChatBubble>
          </div>
        </div>
      ) : null}

      <BrandBar frame={f} name="Wangi Bersih" kind="laundry kiloan" rating={4.9} count={count} bump={bump} show={EASE_OUT(span(f, 0, 10)) * 0.9 + 0.1} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1730, textAlign: "center", fontFamily: UI, fontWeight: 700, fontSize: 26, color: C.ink3 }}>
        nama dan ulasan dalam video ini fiktif (contoh)
      </div>
    </AbsoluteFill>
  );
};
