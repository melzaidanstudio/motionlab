import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  AppLogo,
  Backdrop,
  Button,
  C,
  Callout,
  Chip,
  Click,
  Col,
  CursorKey,
  Cursor,
  CamKey,
  Dropdown,
  EASE,
  Field,
  HEAD,
  HeaderStep,
  Icon,
  Initials,
  Inset,
  KeyPress,
  Keystrokes,
  Laptop,
  NavItem,
  RecBar,
  Rect,
  Sidebar,
  Spotlight,
  StepHeader,
  StepProgress,
  Table,
  Toast,
  UI,
  VIEW,
  Wallpaper,
  Window,
  Z,
  ZoomTo,
  camAt,
  clamp01,
  cursorAt,
  keysOf,
  lerp,
  press,
  project,
  projectRect,
  ramp,
  rp,
  typed,
  visible,
} from "../kit";

/*
 * "Cara bikin invoice di KasirKu dalam 4 langkah" — 19 detik, tanpa suara.
 * Hook: invoice jadi melayang keluar layar, "30 detik jadi?".
 * 1) klik Invoice Baru  2) pilih pelanggan  3) tambah barang (qty x harga, total otomatis)  4) klik Kirim.
 * Semua merek, nama, dan harga fiktif. Hitungan: 2 x Rp28.000 = Rp56.000; 3 x Rp24.500 = Rp73.500;
 * total Rp129.500.
 */

export const INVOICE_FRAMES = 570;

/* ---------------- waktu (frame, 30 fps) ---------------- */
const T = {
  hookOut: 40,
  intro: 50,
  s1: 92,
  click1: 140,
  form: 146,
  s2: 186,
  click2: 214,
  type2: 224,
  pick: 258,
  s3: 284,
  add1: 304,
  type3a: 316,
  enter1: 340,
  tab1: 346,
  qty1: 352,
  add2: 376,
  type3b: 388,
  enter2: 410,
  tab2: 415,
  qty2: 421,
  s4: 444,
  send: 472,
  modal: 488,
  done: 514,
};

/* ---------------- tata letak desktop (koordinat jendela 1120x820) ----------------
 * Jendela sengaja sempit (konten 820 px) supaya satu baris tabel muat di layar HP
 * dengan zoom 1,2 dan huruf tetap >= 30 px di video. */
const WIN = { x: 0, y: 0, w: 1120, h: 820 };
const BTN_NEW: Rect = { x: 852, y: 84, w: 234, h: 64 };
const F_CUST: Rect = { x: 266, y: 190, w: 550, h: 70 };
const F_DATE: Rect = { x: 846, y: 190, w: 240, h: 70 };
const TBL = { x: 266, y: 300 };
const HEAD_H = 52;
const ROW_H = 72;
const ROW_Y0 = TBL.y + HEAD_H;
const ITEM_COLS: Col[] = [
  { label: "Barang", w: 330 },
  { label: "Qty", w: 110, align: "center" },
  { label: "Harga", w: 180, align: "right" },
  { label: "Subtotal", w: 200, align: "right" },
];
const TOTAL: Rect = { x: 706, y: 560, w: 380, h: 130 };
const BTN_DRAFT: Rect = { x: 706, y: 724, w: 180, h: 64 };
const BTN_SEND: Rect = { x: 902, y: 724, w: 184, h: 64 };
const PAPER: Rect = { x: 310, y: 104, w: 500, h: 690 };
const addLink = (n: number): Rect => ({ x: 266, y: ROW_Y0 + ROW_H * n + 12, w: 250, h: 52 });
const hargaCell = (i: number): Rect => ({ x: 266 + 330 + 110, y: ROW_Y0 + ROW_H * i, w: 180, h: ROW_H });

const NAV: NavItem[] = [
  { label: "Beranda", icon: "home" },
  { label: "Penjualan", icon: "cart" },
  { label: "Invoice", icon: "doc" },
  { label: "Barang", icon: "box" },
  { label: "Pelanggan", icon: "users" },
  { label: "Laporan", icon: "chart" },
];

const CUSTOMERS = [
  { name: "Toko Makmur Jaya", ini: "TM", hue: 220 },
  { name: "Warung Bu Tini", ini: "BT", hue: 25 },
  { name: "CV Sinar Abadi", ini: "SA", hue: 150 },
  { name: "Makmur Sentosa Mart", ini: "MS", hue: 280 },
  { name: "Toko Berkah", ini: "TB", hue: 0 },
];
const QUERY2 = "mak";

const ITEMS = [
  { name: "Gula Aren 1 kg", q: "gula", qty: 2, price: 28000, add: T.add1, type: T.type3a, enter: T.enter1, tab: T.tab1, qtyAt: T.qty1 },
  { name: "Kopi Bubuk 250 g", q: "kopi", qty: 3, price: 24500, add: T.add2, type: T.type3b, enter: T.enter2, tab: T.tab2, qtyAt: T.qty2 },
];
const TYPE_EVERY = 5;

/* ---------------- kamera & kursor ---------------- */
const CAM: CamKey[] = [
  { at: 0, x: 560, y: 410, s: 0.86 },
  { at: 122, x: 860, y: 230, s: 1.6, dur: 34 },
  { at: 204, x: 540, y: 340, s: 1.55, dur: 36 },
  // langkah 3: rapat di kolom Barang + Qty saat mengetik, lalu mundur supaya subtotal & total terlihat
  { at: 306, x: 560, y: 420, s: 1.6, dur: 28 },
  { at: 366, x: 676, y: 480, s: 1.2, dur: 20 },
  { at: 468, x: 900, y: 650, s: 1.6, dur: 24 },
  { at: 504, x: 560, y: 445, s: 1.08, dur: 26 },
  { at: 570, x: 560, y: 465, s: 1.16, dur: 56 },
];

const CURSOR: CursorKey[] = [
  { at: 0, x: 860, y: 700 },
  { at: 96, x: 660, y: 470, dur: 34, bend: 0.12 },
  { at: 136, x: 945, y: 122, dur: 34, bend: -0.15 },
  { at: 210, x: 420, y: 228, dur: 36, bend: 0.2 },
  { at: 254, x: 400, y: 312, dur: 14, bend: 0.1 },
  { at: 300, x: 340, y: 390, dur: 30 },
  { at: 326, x: 560, y: 600, dur: 16, bend: 0.1 },
  { at: 372, x: 340, y: 462, dur: 22 },
  { at: 396, x: 560, y: 640, dur: 16, bend: 0.1 },
  { at: 466, x: 985, y: 758, dur: 40, bend: -0.15 },
  { at: 524, x: 900, y: 610, dur: 28 },
  { at: 568, x: 870, y: 570, dur: 40 },
];

const CLICKS = [
  { at: T.click1, x: 945, y: 122 },
  { at: T.click2, x: 420, y: 228 },
  { at: T.pick, x: 400, y: 312 },
  { at: T.add1, x: 340, y: 390 },
  { at: T.add2, x: 340, y: 462 },
  { at: T.send, x: 985, y: 758 },
];

const PRESSES: KeyPress[] = [
  ...CLICKS.map((c) => ({ at: c.at, label: "Klik", kind: "click" as const })),
  ...keysOf(QUERY2, T.type2, 6),
  ...ITEMS.flatMap((it) => [
    ...keysOf(it.q, it.type, TYPE_EVERY),
    { at: it.enter, label: "Enter" },
    { at: it.tab, label: "Tab" },
    { at: it.qtyAt, label: String(it.qty) },
  ]),
].sort((a, b) => a.at - b.at);

const STEPS: HeaderStep[] = [
  { from: T.intro, badge: <Icon name="receipt" size={58} stroke={2.6} />, title: "Bikin invoice di KasirKu", sub: "4 langkah · ikuti kursornya" },
  { from: T.s1, badge: 1, title: "Klik Invoice Baru", sub: "Tombol biru di kanan atas" },
  { from: T.s2, badge: 2, title: "Pilih pelanggan", sub: "Ketik 3 huruf, klik namanya" },
  { from: T.s3, badge: 3, title: "Tambah barang", sub: "Qty × harga, total hitung sendiri" },
  { from: T.s4, badge: 4, title: "Klik Kirim", sub: "PDF jadi, langsung terkirim" },
  { from: T.done, badge: "done", title: "Selesai! Invoice terkirim", sub: "4 langkah · kurang dari 30 detik" },
];

/* ---------------- keadaan per frame ---------------- */
const rowState = (i: number, f: number) => {
  const it = ITEMS[i];
  const appear = ramp(f, it.add + 2, it.add + 10, EASE.out);
  const q = typed(it.q, it.type, TYPE_EVERY, f);
  const selected = f >= it.enter;
  const qty = f >= it.qtyAt ? it.qty : 1;
  return {
    appear,
    q,
    selected,
    editingName: appear > 0 && !selected,
    suggest: appear > 0 && !selected && q.length > 0,
    qtyFocus: f >= it.tab && f < it.qtyAt + 12,
    qty,
    price: selected ? it.price : 0,
    sub: selected ? it.price * qty : 0,
  };
};

const TOTAL_EVENTS = [
  { at: T.enter1, v: 28000 },
  { at: T.qty1, v: 56000 },
  { at: T.enter2, v: 80500 },
  { at: T.qty2, v: 129500 },
];
const totalAt = (f: number) => {
  // angka langsung melompat ke nilai baru (tidak menggulung) supaya tiap frame menunjukkan total yang benar;
  // perubahan ditandai kilau biru + denyut skala
  let v = 0;
  let flash = 0;
  let pop = 0;
  for (const e of TOTAL_EVENTS) {
    if (f < e.at) break;
    v = e.v;
    flash = Math.max(flash, visible(f, e.at, e.at + 22, 4));
    pop = Math.max(pop, press(f, e.at, 10));
  }
  return { v, flash, pop };
};

/* ---------------- dokumen invoice (PDF) ---------------- */
const InvoiceDoc: React.FC<{ stamp: number }> = ({ stamp }) => (
  <div style={{ position: "relative", width: PAPER.w, height: PAPER.h, background: "#fff", fontFamily: UI, color: C.ink, overflow: "hidden" }}>
    <div style={{ height: 12, background: C.brand }} />
    <div style={{ padding: "30px 36px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ fontWeight: 900, fontSize: 44, color: C.brand, letterSpacing: 1 }}>INVOICE</div>
        <div style={{ textAlign: "right", fontSize: 18, lineHeight: 1.4 }}>
          <div style={{ fontWeight: 800 }}>#INV-0128</div>
          <div style={{ color: C.ink2 }}>14 Nov 2026</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 30, marginTop: 30 }}>
        {[
          ["Dari", "Warung Sumber Rejeki"],
          ["Kepada", "Toko Makmur Jaya"],
        ].map(([k, v]) => (
          <div key={k} style={{ flex: 1 }}>
            <div style={{ fontSize: 15, color: C.ink3, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>{k}</div>
            <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 34, borderTop: `2px solid ${C.ink}`, paddingTop: 8 }}>
        {ITEMS.map((it) => (
          <div key={it.name} style={{ display: "flex", alignItems: "center", height: 66, borderBottom: `1px solid ${C.line}`, fontSize: 19 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{it.name}</div>
              <div style={{ color: C.ink2, fontSize: 16 }}>
                {it.qty} × {rp(it.price)}
              </div>
            </div>
            <div style={{ fontWeight: 700 }}>{rp(it.qty * it.price)}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 26 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: C.ink2 }}>Total</div>
        <div style={{ fontSize: 42, fontWeight: 900 }}>{rp(129500)}</div>
      </div>
      <div style={{ marginTop: 26, fontSize: 16, color: C.ink2 }}>Jatuh tempo 21 Nov 2026 · Transfer bank</div>
    </div>
    <div style={{ position: "absolute", left: 36, bottom: 30, display: "flex", alignItems: "center", gap: 10, fontSize: 15, color: C.ink3 }}>
      <AppLogo size={24} /> dibuat dengan KasirKu
    </div>
    {stamp > 0 ? (
      <div
        style={{
          position: "absolute",
          right: 34,
          bottom: 96,
          padding: "8px 18px",
          border: `5px solid ${C.ok}`,
          borderRadius: 12,
          color: C.ok,
          fontWeight: 900,
          fontSize: 34,
          letterSpacing: 3,
          transform: `rotate(-12deg) scale(${lerp(1.8, 1, stamp)})`,
          opacity: clamp01(stamp * 1.5) * 0.92,
        }}
      >
        TERKIRIM
      </div>
    ) : null}
  </div>
);

/* ---------------- halaman daftar invoice ---------------- */
const LIST_COLS: Col[] = [
  { label: "No.", w: 160 },
  { label: "Pelanggan", w: 300 },
  { label: "Total", w: 200, align: "right" },
  { label: "Status", w: 160, align: "center" },
];
const LIST_ROWS: [string, string, number, boolean][] = [
  ["INV-0127", "Warung Bu Tini", 245000, true],
  ["INV-0126", "CV Sinar Abadi", 1120000, false],
  ["INV-0125", "Toko Berkah", 88500, true],
  ["INV-0124", "Toko Makmur Jaya", 312000, true],
  ["INV-0123", "Makmur Sentosa Mart", 64000, true],
];

const ListPage: React.FC<{ f: number }> = ({ f }) => {
  const o = 1 - ramp(f, T.form - 2, T.form + 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: WIN.w, height: WIN.h, opacity: o, transform: `translateX(${(1 - o) * -30}px)` }}>
      <div style={{ position: "absolute", left: 266, top: 78, fontSize: 40, fontWeight: 800 }}>Invoice</div>
      <div style={{ position: "absolute", left: 266, top: 130, fontSize: 19, color: C.ink2 }}>5 invoice bulan ini</div>
      <Button {...BTN_NEW} label="Invoice Baru" icon="plus" hover={ramp(f, 126, 136)} press={press(f, T.click1, 10)} />
      <Table
        x={266}
        y={180}
        cols={LIST_COLS}
        rowH={66}
        rows={LIST_ROWS.map(([no, name, total, paid]) => ({
          cells: [
            <span key="n" style={{ color: C.ink2, fontWeight: 600 }}>{no}</span>,
            <span key="c" style={{ fontWeight: 600 }}>{name}</span>,
            <span key="t">{rp(total)}</span>,
            <Chip key="s" label={paid ? "Lunas" : "Belum"} tone={paid ? "ok" : "warn"} />,
          ],
        }))}
      />
    </div>
  );
};

/* ---------------- halaman invoice baru ---------------- */
const Highlight: React.FC<{ text: string; q: string }> = ({ text, q }) => {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (!q || i < 0) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, i)}
      <b style={{ color: C.brand, fontWeight: 800 }}>{text.slice(i, i + q.length)}</b>
      {text.slice(i + q.length)}
    </span>
  );
};

const FormPage: React.FC<{ f: number }> = ({ f }) => {
  const o = ramp(f, T.form, T.form + 18, EASE.out);
  if (o <= 0) return null;
  // langkah 2: pelanggan
  const q2 = typed(QUERY2, T.type2, 6, f);
  const picked = f >= T.pick + 2;
  const ddOpen = ramp(f, T.click2 + 2, T.click2 + 10, EASE.out) * (1 - ramp(f, T.pick + 2, T.pick + 10));
  const opts = q2 ? CUSTOMERS.filter((c) => c.name.toLowerCase().includes(q2)) : CUSTOMERS.filter((_, i) => i !== 3);
  const custFocus = picked ? 1 - ramp(f, T.pick + 6, T.pick + 16) : ramp(f, T.click2, T.click2 + 6);
  // langkah 3: barang
  const rows = ITEMS.map((_, i) => rowState(i, f));
  const nRows = rows.filter((r) => r.appear > 0).length;
  const linkY = lerp(
    addLink(0).y,
    addLink(2).y,
    (ramp(f, ITEMS[0].add + 2, ITEMS[0].add + 10, EASE.out) + ramp(f, ITEMS[1].add + 2, ITEMS[1].add + 10, EASE.out)) / 2,
  );
  const tot = totalAt(f);
  const sendHover = ramp(f, 458, 466);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: WIN.w, height: WIN.h, opacity: o, transform: `translateX(${(1 - o) * 40}px)` }}>
      <div style={{ position: "absolute", left: 266, top: 74, display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 36, fontWeight: 800 }}>Invoice Baru</span>
        <Chip label="#INV-0128" tone="brand" fontSize={18} />
      </div>
      <Field
        {...F_DATE}
        label="Tanggal"
        value={
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            14 Nov 2026
          </span>
        }
      />
      <Table
        x={TBL.x}
        y={TBL.y}
        cols={ITEM_COLS}
        rowH={ROW_H}
        headH={HEAD_H}
        fontSize={24}
        rows={ITEMS.map((it, i) => {
          const r = rows[i];
          return {
            appear: r.appear,
            highlight: r.editingName || r.qtyFocus ? 1 : 0,
            cells: [
              r.editingName ? (
                <div
                  key="n"
                  style={{
                    height: 50,
                    width: 300,
                    border: `2.5px solid ${C.brand}`,
                    borderRadius: 10,
                    background: "#fff",
                    display: "flex",
                    alignItems: "center",
                    padding: "0 12px",
                    boxSizing: "border-box",
                  }}
                >
                  {r.q ? r.q : <span style={{ color: C.ink3 }}>Cari barang…</span>}
                  <span style={{ display: "inline-block", width: 3, height: 28, background: C.brand, marginLeft: 2, opacity: Math.floor(f / 14) % 2 ? 0.15 : 1 }} />
                </div>
              ) : (
                <span key="n" style={{ fontWeight: 700 }}>
                  {it.name}
                </span>
              ),
              <div
                key="q"
                style={{
                  minWidth: 56,
                  height: 46,
                  borderRadius: 10,
                  border: r.qtyFocus ? `2.5px solid ${C.brand}` : `1.5px solid ${r.selected ? C.lineStrong : "transparent"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  background: "#fff",
                  transform: `scale(${1 + press(f, it.qtyAt, 8) * 0.15})`,
                }}
              >
                {r.selected ? r.qty : ""}
              </div>,
              <span key="h" style={{ color: C.ink2, opacity: r.selected ? ramp(f, it.enter, it.enter + 8) : 0 }}>
                {r.selected ? rp(r.price) : ""}
              </span>,
              <span
                key="s"
                style={{
                  fontWeight: 800,
                  color: press(f, it.qtyAt, 14) > 0.2 ? C.brand : C.ink,
                  transform: `scale(${1 + press(f, it.qtyAt, 14) * 0.12})`,
                  display: "inline-block",
                }}
              >
                {r.selected ? rp(r.sub) : "–"}
              </span>,
            ],
          };
        })}
      />
      {nRows === 0 ? (
        <div style={{ position: "absolute", left: TBL.x + 20, top: ROW_Y0 + 70, fontSize: 18, color: C.ink3 }}>&nbsp;</div>
      ) : null}
      <Button
        {...addLink(0)}
        y={linkY}
        variant="link"
        label="Tambah barang"
        icon="plus"
        hover={Math.max(visible(f, 292, 312, 6), visible(f, 366, 384, 6))}
        press={Math.max(press(f, T.add1, 10), press(f, T.add2, 10))}
      />
      {/* saran barang saat mengetik */}
      {rows.map((r, i) =>
        r.suggest ? (
          <Dropdown
            key={i}
            x={TBL.x + 14}
            y={ROW_Y0 + ROW_H * i + 64}
            w={440}
            open={ramp(f, ITEMS[i].type, ITEMS[i].type + 6, EASE.out)}
            active={0}
            options={[
              <div key="o" style={{ display: "flex", width: "100%", alignItems: "center", gap: 12 }}>
                <Icon name="box" size={24} color={C.ink3} />
                <Highlight text={ITEMS[i].name} q={r.q} />
                <span style={{ marginLeft: "auto", color: C.ink2, fontSize: 21 }}>{rp(ITEMS[i].price)}</span>
              </div>,
            ]}
          />
        ) : null,
      )}
      {/* total */}
      <div
        style={{
          position: "absolute",
          left: TOTAL.x,
          top: TOTAL.y,
          width: TOTAL.w,
          height: TOTAL.h,
          boxSizing: "border-box",
          borderRadius: 14,
          background: tot.flash > 0 ? `rgba(231,237,253,${tot.flash})` : C.surface,
          border: `1.5px solid ${tot.flash > 0.3 ? C.brand : C.line}`,
          padding: "18px 24px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, color: C.ink2, fontWeight: 600 }}>
          <span>TOTAL</span>
          <span>{nRows} barang</span>
        </div>
        <div
          style={{
            fontSize: 50,
            fontWeight: 800,
            marginTop: 8,
            color: tot.flash > 0.5 ? C.brand : C.ink,
            letterSpacing: -0.5,
            transformOrigin: "0 50%",
            transform: `scale(${1 + tot.pop * 0.1})`,
          }}
        >
          {rp(tot.v)}
        </div>
      </div>
      <Button {...BTN_DRAFT} variant="ghost" label="Simpan draf" />
      <Button {...BTN_SEND} label="Kirim" icon="send" hover={sendHover} press={press(f, T.send, 10)} />
      {/* pelanggan + dropdown digambar terakhir supaya di atas tabel */}
      <Field
        {...F_CUST}
        label="Pelanggan"
        placeholder="Pilih pelanggan…"
        focus={custFocus}
        f={f}
        caret={!picked && f >= T.click2}
        chevron
        ok={ramp(f, T.pick + 6, T.pick + 14, EASE.back)}
        value={
          picked ? (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 12, fontWeight: 700 }}>
              <Initials text="TM" hue={220} size={38} />
              Toko Makmur Jaya
            </span>
          ) : (
            q2 || undefined
          )
        }
      />
      <Dropdown
        x={F_CUST.x}
        y={F_CUST.y + F_CUST.h + 8}
        w={F_CUST.w}
        open={ddOpen}
        active={f >= 246 ? 0 : -1}
        options={opts.map((c) => (
          <React.Fragment key={c.name}>
            <Initials text={c.ini} hue={c.hue} />
            <Highlight text={c.name} q={q2} />
          </React.Fragment>
        ))}
      />
    </div>
  );
};

/* ---------------- modal pratinjau PDF ---------------- */
const Modal: React.FC<{ f: number }> = ({ f }) => {
  const t = ramp(f, T.modal, T.modal + 18, EASE.out);
  if (t <= 0) return null;
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 56, width: WIN.w, height: WIN.h - 56, background: `rgba(16,20,30,${0.55 * t})` }} />
      <div
        style={{
          position: "absolute",
          left: PAPER.x,
          top: PAPER.y,
          width: PAPER.w,
          height: PAPER.h,
          transform: `translateY(${(1 - t) * 120}px) scale(${0.94 + 0.06 * t})`,
          opacity: Math.min(1, t * 4),
          boxShadow: "0 30px 70px rgba(0,0,0,0.45)",
          borderRadius: 6,
          overflow: "hidden",
        }}
      >
        <InvoiceDoc stamp={ramp(f, T.done + 4, T.done + 14, EASE.out)} />
      </div>
    </>
  );
};

/* ---------------- dunia desktop ---------------- */
const Desktop: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Wallpaper />
    <Window {...WIN} app="KasirKu" page={f >= T.form ? "Invoice Baru" : "Invoice"}>
      <div style={{ position: "absolute", left: 0, top: -56, width: WIN.w, height: WIN.h }}>
        <Sidebar x={0} y={56} w={230} h={WIN.h - 56} items={NAV} active={2} user="Sumber Rejeki" initials="SR" />
        <ListPage f={f} />
        <FormPage f={f} />
        <Modal f={f} />
      </div>
    </Window>
  </>
);

/* ---------------- hook ---------------- */
const Hook: React.FC<{ f: number }> = ({ f }) => {
  if (f > T.intro + 10) return null;
  const fly = ramp(f, -6, 18, EASE.out);
  const back = ramp(f, T.hookOut, T.hookOut + 18, EASE.inOut);
  const scale = lerp(lerp(0.4, 1.22, fly), 0.08, back);
  const rot = lerp(lerp(-18, -4, fly), 0, back) + Math.sin(f * 0.12) * 1.2 * (1 - back);
  const cy = lerp(lerp(1210, 1045, fly), 960, back) + Math.sin(f * 0.1) * 6 * (1 - back);
  const head = Math.min(ramp(f, 0, 8, EASE.out), 1 - ramp(f, T.hookOut + 2, T.hookOut + 12));
  const q = ramp(f, 5, 16, EASE.back);
  return (
    <>
      {/* garis laju di belakang kertas */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: (1 - ramp(f, 10, 24)) * (1 - back) }}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.3;
          const r0 = 260 + fly * 120;
          const r1 = r0 + 140;
          return (
            <line
              key={i}
              x1={540 + Math.cos(a) * r0}
              y1={cy + Math.sin(a) * r0 * 1.2}
              x2={540 + Math.cos(a) * r1}
              y2={cy + Math.sin(a) * r1 * 1.2}
              stroke={C.marker}
              strokeWidth={8}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 540 - PAPER.w / 2,
          top: cy - PAPER.h / 2,
          width: PAPER.w,
          height: PAPER.h,
          transform: `scale(${scale}) rotate(${rot}deg)`,
          opacity: 1 - ramp(f, T.hookOut + 12, T.hookOut + 18),
          boxShadow: "0 40px 90px rgba(0,0,0,0.6)",
          borderRadius: 6,
          overflow: "hidden",
          zIndex: 60,
        }}
      >
        <InvoiceDoc stamp={ramp(f, 18, 27, EASE.out)} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 326, width: 1000, textAlign: "center", opacity: head, zIndex: 61 }}>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 46, color: C.text }}>Invoice rapi begini…</div>
        <div
          style={{
            fontFamily: HEAD,
            fontWeight: 900,
            fontSize: 124,
            lineHeight: 1.05,
            color: C.marker,
            letterSpacing: -2,
            transform: `scale(${0.6 + 0.4 * q})`,
            opacity: clamp01(q * 2),
          }}
        >
          30 detik jadi?
        </div>
      </div>
    </>
  );
};

/* ---------------- film ---------------- */
export const Invoice: React.FC<{ at?: number }> = ({ at }) => {
  const live = useCurrentFrame();
  const f = at ?? live;
  const cam = camAt(CAM, f);
  const cur = cursorAt(CURSOR, f);
  const cp = project(cam, cur);
  const clickDown = Math.max(...CLICKS.map((c) => press(f, c.at - 2, 8)));
  const progress = interpolate(f, [T.s1, T.s2, T.s3, T.s4, T.done], [0, 1, 2, 3, 4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hookDim = 0.78 * (1 - ramp(f, T.hookOut, T.hookOut + 16));

  // sorotan: satu target per langkah
  const spots: { rect: Rect; t: number }[] = [
    { rect: BTN_NEW, t: visible(f, 108, 156, 10) },
    { rect: F_CUST, t: visible(f, 196, 222, 8) },
    { rect: TOTAL, t: visible(f, 426, 448, 8) },
    { rect: BTN_SEND, t: visible(f, 452, 480, 8) },
  ];
  const spot = spots.find((s) => s.t > 0);

  const custPt = project(cam, { x: 420, y: F_CUST.y });
  const btnPt = project(cam, { x: BTN_NEW.x + 40, y: BTN_NEW.y + BTN_NEW.h });
  const hargaPt = project(cam, { x: hargaCell(0).x + 100, y: hargaCell(0).y + ROW_H - 6 });

  const totalPt = project(cam, { x: TOTAL.x, y: TOTAL.y + 40 });

  // peta layar (minimap): seluruh jendela + kotak lime = bagian yang sedang di-zoom
  const MAP = { x: VIEW.x + VIEW.w - 236, y: Z.bottom, w: 236, h: 176 };
  const mapCam = { x: WIN.w / 2, y: WIN.h / 2, s: Math.min((MAP.w - 10) / WIN.w, (MAP.h - 10) / WIN.h) * 0.96 };
  const mapT = visible(f, T.s1 + 14, T.done + 4, 10);
  const toastT = ramp(f, T.done + 6, T.done + 22, EASE.out);

  return (
    <Backdrop>
      <RecBar f={f} label="KasirKu · Tutorial" />
      <StepProgress
        x={VIEW.x}
        y={Z.progress}
        w={VIEW.w}
        labels={["Buat", "Pelanggan", "Barang", "Kirim"]}
        progress={progress}
        t={ramp(f, T.intro, T.intro + 16, EASE.out)}
      />
      <StepHeader steps={STEPS} f={f} x={VIEW.x} y={Z.header} />

      <Laptop>
        <ZoomTo cam={cam} w={VIEW.w} h={VIEW.h}>
          <Desktop f={f} />
        </ZoomTo>
        <div style={{ position: "absolute", inset: 0, background: `rgba(7,9,13,${hookDim})` }} />
      </Laptop>

      {spot ? <Spotlight rect={projectRect(cam, spot.rect)} t={spot.t} f={f} /> : null}

      {/* kursor & klik hanya di dalam layar */}
      <div style={{ position: "absolute", left: VIEW.x, top: VIEW.y, width: VIEW.w, height: VIEW.h, overflow: "hidden", zIndex: 38 }}>
        <div style={{ position: "absolute", left: -VIEW.x, top: -VIEW.y }}>
          {CLICKS.map((c) => {
            const p = project(cam, c);
            return <Click key={c.at} x={p.x} y={p.y} at={c.at} f={f} />;
          })}
          <Cursor x={cp.x} y={cp.y} down={clickDown} moving={cur.moving} opacity={ramp(f, 52, 62)} />
        </div>
      </div>

      {/* callout */}
      <div style={{ opacity: 1 - ramp(f, 150, 158) }}>
        <Callout to={btnPt} dx={-260} dy={190} label="Mulai di sini" t={ramp(f, 112, 132)} />
      </div>
      <div style={{ opacity: 1 - ramp(f, 250, 258) }}>
        <Callout to={custPt} dx={170} dy={-150} label="Cukup ketik “mak”" t={ramp(f, T.type2 - 4, T.type2 + 14)} />
      </div>
      <div style={{ opacity: 1 - ramp(f, 362, 370) }}>
        <Callout to={hargaPt} dx={-240} dy={120} label="Harga terisi sendiri" t={ramp(f, T.enter1 + 2, T.enter1 + 18)} />
      </div>
      <div style={{ opacity: 1 - ramp(f, 448, 456) }}>
        <Callout to={totalPt} dx={-250} dy={-150} label="Total otomatis" t={ramp(f, 424, 440)} />
      </div>

      <Keystrokes presses={PRESSES} f={f} x={VIEW.x} y={Z.bottom + 6} max={6} />
      <Inset rect={MAP} cam={mapCam} frame={{ cam, view: VIEW }} label="Posisi layar" t={mapT}>
        <Desktop f={f} />
      </Inset>
      <Toast x={VIEW.x} y={Z.bottom - 6} w={VIEW.w} title="Terkirim!" sub="PDF invoice ke Toko Makmur Jaya" t={toastT} />

      <Hook f={f} />
    </Backdrop>
  );
};
