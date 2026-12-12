import React from "react";
import { useCurrentFrame } from "remotion";
import {
  ApplySteps,
  BRAND,
  BenefitTile,
  C,
  Checklist,
  ContactCard,
  G,
  Icon,
  JobCard,
  MorphBlock,
  Office,
  PenCurve,
  PeopleGrid,
  Progress,
  RADIUS,
  Rect,
  SANS,
  SERIF,
  SHADOW,
  SectionTitle,
  Stage,
  StatCounter,
  TEAM,
  TeamPortrait,
  Timeline,
  ValueCard,
  Expr,
  colX,
  prog,
  slide,
} from "../kit";

/**
 * Cerita contoh: video rekrutmen perusahaan FIKTIF "PT Nusa Kreatif Digital".
 * Semua nama, angka, kota studio, email (.example), dan tanggal fiktif.
 *
 * 0 hook "Kami sedang mencari kamu." | 90 01 siapa kami | 195 02 perjalanan | 290 03 budaya
 * 375 04 posisi + syarat | 460 05 benefit | 515 06 cara melamar + batas akhir | 600 selesai.
 * Bidang hijau merek (MorphBlock) berubah bentuk di tiap pergantian bagian.
 */
export const NUSA_FRAMES = 600;

const B = { s1: 90, s2: 195, s3: 290, s4: 375, s5: 460, s6: 515 } as const;

// ---- posisi tetap (grid 6 kolom) ----
const TILE = { w: 456, h: 400, y1: 664, y2: 1084 } as const;
const TL_Y = 600; // garis waktu
const VC_Y = [612, 882, 1152];
const JOB_Y = 612;
const PANEL_Y = 612;
const CONTACT_Y = 1070;

const R = (x: number, y: number, w: number, h: number, r = RADIUS): Rect => ({ x, y, w, h, r });
const tile4 = R(colX(3), TILE.y2, TILE.w, TILE.h);
const MORPH = [
  { f: 0, r: R(colX(3) + 228, TILE.y2 + 200, 0, 0) },
  { f: 30, r: R(colX(3) + 228, TILE.y2 + 200, 0, 0) },
  { f: 46, r: tile4 },
  { f: 84, r: tile4 },
  { f: 104, r: R(G.m, 1124, G.inner, 290) },
  { f: 192, r: R(G.m, 1124, G.inner, 290) },
  { f: 212, r: R(G.m + 40, TL_Y + 275, G.inner - 80, 10, 5) },
  { f: 286, r: R(G.m + 40, TL_Y + 275, G.inner - 80, 10, 5) },
  { f: 304, r: R(G.m, VC_Y[0], 12, 250, 4) },
  { f: 318, r: R(G.m, VC_Y[0], 12, 250, 4) },
  { f: 330, r: R(G.m, VC_Y[1], 12, 250, 4) },
  { f: 342, r: R(G.m, VC_Y[1], 12, 250, 4) },
  { f: 354, r: R(G.m, VC_Y[2], 12, 250, 4) },
  { f: 366, r: R(G.m, VC_Y[2], 12, 250, 4) },
  { f: 384, r: R(G.m, JOB_Y, G.inner, 330) },
  { f: 456, r: R(G.m, JOB_Y, G.inner, 330) },
  { f: 476, r: R(G.m, PANEL_Y, G.inner, 612, 20) },
  { f: 512, r: R(G.m, PANEL_Y, G.inner, 612, 20) },
  { f: 532, r: R(G.m, CONTACT_Y, G.inner, 350) },
  { f: 600, r: R(G.m, CONTACT_Y, G.inner, 350) },
];

/** Ubin potret di hook. */
const Tile: React.FC<{ x: number; y: number; style: React.CSSProperties; children: React.ReactNode; label: string; role: string }> = ({ x, y, style, children, label, role }) => (
  <div style={{ position: "absolute", left: x, top: y, width: TILE.w, height: TILE.h, borderRadius: RADIUS, background: BRAND.soft, overflow: "hidden", ...style }}>
    <div style={{ position: "absolute", left: 68, top: 46 }}>{children}</div>
    <div style={{ position: "absolute", left: 22, bottom: 22, background: C.card, borderRadius: 10, padding: "10px 18px", boxShadow: SHADOW }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.ink, lineHeight: 1.1 }}>{label}</div>
      <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 24, color: C.ink2 }}>{role}</div>
    </div>
  </div>
);

const Hook: React.FC<{ f: number }> = ({ f }) => {
  const filled = prog(f, 34, 48);
  const out = (i: number) => slide(f, -10 + i * 3, 80 + i * 3, { dy: 60, dur: 16, outDy: -80 });
  return (
    <>
      <SectionTitle f={f} at={-12} num="00" label="Lowongan baru" title={["Kami", "sedang", { em: "mencari" }]} size={112} out={80} />
      <Tile x={colX(0)} y={TILE.y1} style={out(0)} label="Rani" role="Kepala Studio">
        <TeamPortrait p={TEAM.rani} f={f} size={320} expr="grin" arms="wave" armIn={prog(f, 0, 14)} />
      </Tile>
      <Tile x={colX(3)} y={TILE.y1} style={out(1)} label="Bima" role="Ilustrator">
        <TeamPortrait p={TEAM.bima} f={f} size={320} expr={f < 40 ? "talk" : "grin"} look={0.4} tilt={4} nod={f > 40 ? 1 : 0} />
      </Tile>
      <Tile x={colX(0)} y={TILE.y2} style={out(2)} label="Sekar" role="UI Designer">
        <TeamPortrait p={TEAM.sekar} f={f} size={320} expr={f < 36 ? "smile" : f < 52 ? "wow" : "grin"} look={1} tilt={-5} />
      </Tile>
      {/* kursi kosong: garis putus-putus menunggu kamu */}
      <div
        style={{
          position: "absolute",
          left: colX(3),
          top: TILE.y2,
          width: TILE.w,
          height: TILE.h,
          borderRadius: RADIUS,
          border: `4px dashed ${C.ink3}`,
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: prog(f, 4, 14) * (1 - filled),
        }}
      >
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 200, color: C.ink3, transform: `scale(${1 + Math.sin(f * 0.3) * 0.05})` }}>?</div>
      </div>
    </>
  );
};

/** Teks di atas bidang merek saat menjadi ubin keempat. */
const HookOnBrand: React.FC<{ f: number }> = ({ f }) => {
  const t = prog(f, 42, 58);
  const o = 1 - prog(f, 82, 92);
  return (
    <div style={{ position: "absolute", left: colX(3), top: TILE.y2, width: TILE.w, height: TILE.h, opacity: o, padding: 36, boxSizing: "border-box", color: C.onBrand }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 150, lineHeight: 0.9, letterSpacing: -4, transform: `translateY(${(1 - t) * 60}px)`, opacity: t }}>kamu.</div>
      <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 34, color: C.onBrand2, marginTop: 22, opacity: prog(f, 50, 62) }}>1 posisi · Yogyakarta</div>
      <div style={{ position: "absolute", left: 36, bottom: 34, display: "flex", alignItems: "center", gap: 14, opacity: prog(f, 54, 66) }}>
        <Icon name="pen" size={44} color="#FFFFFF" draw={prog(f, 54, 72)} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36 }}>Desainer Grafis</div>
      </div>
    </div>
  );
};

const Siapa: React.FC<{ f: number }> = ({ f }) => {
  const ts = B.s1;
  const s = B.s1 - 8;
  const out = B.s2 - 6;
  return (
    <>
      <SectionTitle f={f} at={ts} num="01" label="Siapa kami" title={["Kami", "studio", { em: "desain" }]} size={92} out={out} />
      <div style={{ position: "absolute", left: G.m, top: 520, ...slide(f, s + 6, out, { dy: 70 }) }}>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 36, color: C.ink2, marginBottom: 26 }}>
          {BRAND.legal} · Jakarta, Bandung, Yogyakarta
        </div>
        <div style={{ boxShadow: SHADOW, borderRadius: 14 }}>
          <Office f={f} at={s + 6} typist={TEAM.dodi} presenter={TEAM.ayu} width={G.inner} />
        </div>
      </div>
    </>
  );
};

const SiapaOnBrand: React.FC<{ f: number }> = ({ f }) => {
  const s = B.s1 - 8;
  const o = 1 - prog(f, B.s2 - 8, B.s2 + 2);
  return (
    <div style={{ position: "absolute", left: G.m + 44, top: 1164, display: "flex", gap: 40, opacity: o }}>
      <StatCounter f={f} at={s + 20} from={2009} to={2019} plain label="tahun berdiri" light size={104} width={270} />
      <StatCounter f={f} at={s + 30} to={40} label="orang di tim" light size={104} width={260} />
      <StatCounter f={f} at={s + 40} to={3} label="kota studio" light size={104} width={240} />
    </div>
  );
};

const Jalan: React.FC<{ f: number }> = ({ f }) => {
  const ts = B.s2;
  const s = B.s2 - 8;
  const out = B.s3 - 6;
  const at = s + 16;
  const step = 16;
  // 4 -> 12 -> 25 -> 40 orang mengikuti titik garis waktu
  const lit =
    4 * prog(f, at, at + 8) + 8 * prog(f, at + step, at + step + 10) + 13 * prog(f, at + step * 2, at + step * 2 + 10) + 15 * prog(f, at + step * 3, at + step * 3 + 12);
  const o = slide(f, s + 4, out, { dy: 0 });
  return (
    <>
      <SectionTitle f={f} at={ts} num="02" label="Perjalanan" title={["Dari", "4", "orang", "jadi", { em: "40" }]} size={92} out={out} />
      <div style={{ position: "absolute", left: G.m, top: TL_Y, ...o }}>
        <Timeline
          f={f}
          at={at}
          step={step}
          width={G.inner}
          trackColor={BRAND.deep}
          items={[
            { year: "2019", title: "Mulai 4 orang di Jakarta", icon: "seed" },
            { year: "2021", title: "Buka studio Bandung", icon: "door" },
            { year: "2023", title: "Buka studio Yogyakarta", icon: "pin" },
            { year: "2026", title: "Tim jadi 40 orang", icon: "people" },
          ]}
        />
      </div>
      <div style={{ position: "absolute", left: G.m, top: 1150, width: G.inner, ...slide(f, s + 14, out, { dy: 50 }) }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 8 }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 3, textTransform: "uppercase", color: C.ink2 }}>Ukuran tim</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: BRAND.color, fontVariantNumeric: "tabular-nums" }}>
            {Math.round(lit)} <span style={{ fontSize: 32, color: C.ink2, fontWeight: 500 }}>orang</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center" }}><PeopleGrid lit={lit} cols={10} cell={66} /></div>
      </div>
    </>
  );
};

const Budaya: React.FC<{ f: number }> = ({ f }) => {
  const ts = B.s3;
  const s = B.s3 - 8;
  const out = B.s4 - 6;
  const act = (i: number) => {
    const a = [304, 330, 354][i];
    const e = [326, 350, 9999][i];
    return prog(f, a - 6, a + 4) * (1 - prog(f, e - 6, e + 4));
  };
  const cards = [
    { icon: "search", title: "Penasaran dulu", body: "Tanya “kenapa” sebelum mulai mendesain.", p: TEAM.dodi, expr: (a: number): Expr => (a > 0.5 ? "wow" : "focus") },
    { icon: "team", title: "Kerja bareng", body: "Yang dikritik karyanya, bukan orangnya.", p: TEAM.ayu, expr: (a: number): Expr => (a > 0.5 ? "grin" : "smile") },
    { icon: "check", title: "Tuntas & rapi", body: "Detail kecil tetap kami urus.", p: TEAM.yoga, expr: (a: number): Expr => (a > 0.5 ? "talk" : "smile") },
  ];
  return (
    <>
      <SectionTitle f={f} at={ts} num="03" label="Budaya kerja" title={["Tiga", "hal", "kami", { em: "pegang" }]} size={92} out={out} />
      {cards.map((c, i) => {
        const a = act(i);
        return (
          <div key={i} style={{ position: "absolute", left: G.m, top: VC_Y[i], ...slide(f, s + 8 + i * 6, out + i * 2, { dx: 120, dy: 0 }) }}>
            <ValueCard f={f} icon={c.icon} title={c.title} body={c.body} active={a} draw={prog(f, s + 12 + i * 8, s + 36 + i * 8)} person={c.p} expr={c.expr(a)} nod={a} showBar={false} />
          </div>
        );
      })}
    </>
  );
};

const Posisi: React.FC<{ f: number }> = ({ f }) => {
  const ts = B.s4;
  const s = B.s4 - 8;
  const out = B.s5 - 6;
  return (
    <>
      <SectionTitle f={f} at={ts} num="04" label="Posisi terbuka" title={["Satu", "kursi", { em: "kosong" }]} size={92} out={out} />
      <div style={{ position: "absolute", left: G.m, top: JOB_Y, opacity: 1 - prog(f, out, out + 10) }}>
        <JobCard
          f={f}
          at={s + 14}
          kicker="Lowongan · 1 posisi"
          title="Desainer Grafis"
          tags={["Penuh waktu", "Hybrid", "Yogyakarta"]}
          headerH={330}
          bareHeader
          hideHeader
          art={<PenCurve f={f} at={s + 20} w={200} h={110} />}
        >
          <div style={{ position: "relative", ...slide(f, s + 18, 99999, { dy: 30 }) }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: 3, textTransform: "uppercase", color: C.ink2, marginBottom: 26 }}>Yang kami cari</div>
            <Checklist f={f} at={s + 24} step={10} size={40} items={["Min. 2 tahun di desain", "Mahir Figma & Illustrator", "Punya portofolio branding", "Suka kerja dalam tim"]} />
            <div style={{ position: "absolute", right: -44, bottom: -70 }}>
              <TeamPortrait p={TEAM.rani} f={f} size={230} expr={f % 70 < 44 ? "talk" : "smile"} look={-0.7} tilt={3} />
            </div>
          </div>
        </JobCard>
      </div>
    </>
  );
};

const Benefit: React.FC<{ f: number }> = ({ f }) => {
  const ts = B.s5;
  const s = B.s5 - 8;
  const out = B.s6 - 6;
  const tiles = [
    { icon: "wallet", title: "Gaji kompetitif", sub: "sesuai pengalaman" },
    { icon: "home", title: "Hybrid", sub: "2 hari dari rumah" },
    { icon: "shield", title: "BPJS + asuransi", sub: "untukmu & keluarga" },
    { icon: "book", title: "Dana belajar", sub: "kursus dan buku" },
  ];
  return (
    <>
      <SectionTitle f={f} at={ts} num="05" label="Benefit" title={["Yang", "kamu", { em: "dapat" }]} size={92} out={out} />
      <div style={{ position: "absolute", left: G.m + 24, top: PANEL_Y + 24, width: G.inner - 48, display: "flex", flexWrap: "wrap", gap: 24, opacity: 1 - prog(f, out, out + 8) }}>
        {tiles.map((t, i) => (
          <BenefitTile key={i} f={f} at={s + 14 + i * 5} icon={t.icon} title={t.title} sub={t.sub} width={432} height={270} />
        ))}
      </div>
      <div style={{ position: "absolute", left: G.m, top: PANEL_Y + 650, display: "flex", alignItems: "center", gap: 18, ...slide(f, s + 30, out, { dy: 30 }) }}>
        <Icon name="calendar" size={50} color={BRAND.color} draw={prog(f, s + 30, s + 46)} />
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 38, color: C.ink2 }}>
          Mulai kerja <span style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 46, color: C.ink }}>Januari 2027</span>
        </div>
      </div>
    </>
  );
};

const Lamar: React.FC<{ f: number }> = ({ f }) => {
  const ts = B.s6;
  const s = B.s6 - 8;
  return (
    <>
      <SectionTitle f={f} at={ts} num="06" label="Cara melamar" title={["Tiga", "langkah,", { em: "selesai" }]} size={92} />
      <div style={{ position: "absolute", left: G.m, top: 610 }}>
        <ApplySteps
          f={f}
          at={s + 10}
          step={12}
          steps={[
            { title: "Siapkan", sub: "CV + portofolio (PDF)", icon: "file" },
            { title: "Kirim email", sub: "ke alamat di bawah", icon: "mail" },
            { title: "Subjek", sub: "Desainer – Nama", icon: "pen" },
          ]}
        />
      </div>
      <div style={{ position: "absolute", left: G.m, top: CONTACT_Y + 370, width: G.inner, display: "flex", alignItems: "center", justifyContent: "space-between", ...slide(f, s + 54, 99999, { dy: 20 }) }}>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 48, color: C.ink }}>Kami tunggu karyamu.</div>
      </div>
    </>
  );
};

const LamarOnBrand: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", left: G.m, top: CONTACT_Y + 6 }}>
    <ContactCard f={f} at={B.s6 + 10} label="Kirim lamaran ke" email="karier@nusakreatif.example" deadlineLabel="Batas akhir" deadline="15 Desember 2026" />
  </div>
);

export const NusaKreatif: React.FC<{ at?: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const f = at ?? frame;
  const show = (a: number, b: number) => f >= a && f < b;
  return (
    <Stage f={f} tag="Karier 2026">
      {show(0, 100) && <Hook f={f} />}
      {show(B.s1 - 4, B.s2 + 8) && <Siapa f={f} />}
      {show(B.s2 - 4, B.s3 + 8) && <Jalan f={f} />}
      {show(B.s3 - 4, B.s4 + 8) && <Budaya f={f} />}
      {show(B.s4 - 4, B.s5 + 8) && <Posisi f={f} />}

      <MorphBlock f={f} keys={MORPH} />

      {show(30, 96) && <HookOnBrand f={f} />}
      {show(B.s1, B.s2 + 4) && <SiapaOnBrand f={f} />}
      {show(B.s4, B.s5) && (
        <div style={{ position: "absolute", left: G.m, top: JOB_Y, opacity: 1 - prog(f, B.s5 - 6, B.s5 + 2), pointerEvents: "none" }}>
          <JobCard f={f} at={B.s4 + 4} kicker="Lowongan · 1 posisi" title="Desainer Grafis" tags={["Penuh waktu", "Hybrid", "Yogyakarta"]} headerH={330} bareHeader art={<PenCurve f={f} at={B.s4 + 10} w={200} h={110} />} />
        </div>
      )}
      {show(B.s5 - 4, B.s6 + 8) && <Benefit f={f} />}
      {show(B.s6 - 4, 9999) && <Lamar f={f} />}
      {show(B.s6, 9999) && <LamarOnBrand f={f} />}

      <div style={{ opacity: prog(f, B.s1, B.s1 + 12) }}>
        <Progress f={f} marks={[B.s1, B.s2, B.s3, B.s4, B.s5, B.s6]} end={NUSA_FRAMES} />
      </div>
    </Stage>
  );
};
