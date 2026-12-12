/**
 * Cerita contoh "Bilik 7" (29,7 dtk, 892 frame) — misteri warnet di layar komputer jadul KENARI 2000.
 * Beat (frame, 30 fps):
 *  1    0-88   HOOK: kursor berlari sendiri, folder BILIK_7 berkedip muncul, klik ganda. Teks terbaca sejak frame 0.  VO l2t
 *  2   88-188  Folder terbuka langsung di tampilan gambar kecil, gulir cepat (ratusan foto bilik 7).               VO l3t
 *  3  188-252  Dorong ke SATU foto: ada sosok samar berdiri di belakang kursi (teaser).                           VO l4t
 *  4  252-322  Jendela billing muncul: BILIK 07 TUTUP, jam 02:13.                                               VO l1
 *  5  322-482  DING: Pesan Kilat bergetar, "siapa itu di bilik 7??", "warnet ini kosong dari 2009",
 *              kolom mengetik sendiri "aku masih main kok".                                                    VO l5, l6t
 *  6  482-518  Unduh cctv_03.jpg ~1 dtk, selesai dengan DING + getar.                                          VO l7
 *  7  518-642  Foto CCTV termuat baris demi baris: kursi bilik 7 KOSONG. Dorong ke kursi.                      VO l8
 *  8  642-765  TWIST: "Info Pengguna: login sejak 14-03-2009"; Keluar tidak bisa diklik; KLIMAKS: tembok galat
 *              "Bilik 07 masih aktif" + glitch; tabung mati.                                                   VO l9t
 *  9  782-892  Penutup: dialog TypeMotion (CTA) 3,7 dtk.
 * Suara dibuat terpisah (out/desktop/cerita/suara); waktu kata di bawah diambil dari transkrip VO.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { lerp, ramp } from "../../../core/ease";
import { Cam, camAt, FULL, glitchPulse, jolt, Screen } from "../kit/crt";
import { Cursor, cursorAt } from "../kit/cursor";
import { DesktopIcon, Task, Taskbar, Wallpaper, Window } from "../kit/os";
import { K, MONO } from "../kit/palette";
import { boothScene, PixelPhoto, Scene } from "../kit/photo";
import { ChatWin, Dialog, Explorer, FileItem, Msg, Progress } from "../kit/widgets";
import { Brand, Caption, CtaCard, words } from "../kit/text";

export const CERITA_FRAMES = 892;
export const PILOT_FRAMES = 110;

// ------------------------------------------------------------------ waktu VO (frame mulai tiap baris)
const VO = { l2: 0, l3: 88, l4: 188, l1: 252, l5: 324, l6: 380, l7: 482, l8: 542, l9: 642 };
const at = (line: keyof typeof VO, secs: number[]) => secs.map((s) => VO[line] + Math.round(s * 30));
const OFF = 765; // tabung mati
const CTA = 782;

// ------------------------------------------------------------------ adegan foto (di tingkat modul supaya ter-cache)
const BOOTH: Scene = boothScene({ glow: 1 });
const BOOTH_GHOST: Scene = boothScene({ glow: 0.9, ghost: 0.62 });
const BOOTH_THUMB: Scene = (x, y) => BOOTH(x * 2, y * 2);
const BOOTH_B = boothScene({ glow: 0.85, tilt: 2 });
const BOOTH_THUMB_B: Scene = (x, y) => BOOTH_B(x * 2, y * 2);

// ------------------------------------------------------------------ desktop dasar
const ICONS = [
  { x: 44, y: 22, icon: "computer" as const, label: "Komputer Ini" },
  { x: 44, y: 66, icon: "trash" as const, label: "Tong Sampah" },
  { x: 44, y: 110, icon: "chat" as const, label: "Pesan Kilat" },
  { x: 318, y: 22, icon: "clock" as const, label: "Billing" },
];
const FOLDER = { x: 200, y: 214 };

const Desk: React.FC<{ f: number; tasks?: Task[]; children?: React.ReactNode; sel?: string; folder?: number }> = ({ f, tasks = [], children, sel, folder = 0 }) => (
  <g>
    <Wallpaper />
    {ICONS.map((i) => (
      <DesktopIcon key={i.label} {...i} selected={sel === i.label} />
    ))}
    {folder > 0 && <DesktopIcon x={FOLDER.x} y={FOLDER.y} icon="folder" label="BILIK_7" opacity={folder} selected={sel === "BILIK_7"} dx={folder < 1 ? (Math.floor(f / 2) % 2 ? 3 : -3) : 0} />}
    {children}
    <Taskbar clock="02:13" tasks={tasks} />
  </g>
);

const MONO_PRE: React.CSSProperties = { whiteSpace: "pre" };

// ------------------------------------------------------------------ berkas foto di folder
const date = (i: number) => {
  const d = new Date(Date.UTC(2009, 2, 14 + i * 3));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getUTCDate())}-${p(d.getUTCMonth() + 1)}-${String(d.getUTCFullYear()).slice(2)}`;
};
const GHOST_I = 22;
const THUMBS: FileItem[] = Array.from({ length: 36 }).map((_, i) => ({
  name: date(i),
  thumb:
    i === GHOST_I ? (
      <PixelPhoto x={0} y={0} w={100} scene={BOOTH_GHOST} name="ghost" res={{ w: 96, h: 72 }} />
    ) : (
      <PixelPhoto x={0} y={0} w={100} scene={i % 3 === 1 ? BOOTH_THUMB_B : BOOTH_THUMB} name={i % 3 === 1 ? "thumbB" : "thumbA"} res={{ w: 48, h: 36 }} />
    ),
}));
const EX = { x: 12, y: 176, w: 336, h: 290 };
const SCROLL = 580;
// pusat gambar kecil GHOST_I (kolom 1, baris 7) dalam satuan logis, sesudah gulir selesai
const CW = (EX.w - 14) / 3;
const GHOST_C = { x: EX.x + 3 + 4 + CW + 4 + (CW - 8) / 2, y: EX.y + 27 + 21 - SCROLL + 7 * (CW * 0.75 + 16) + ((CW - 8) * 0.75) / 2 };

// ------------------------------------------------------------------ chat
const MSGS: Msg[] = [
  { at: 330, from: "Penjaga_Malam", text: "siapa itu di bilik 7??" },
  { at: 414, from: "Penjaga_Malam", text: "warnet ini kosong dari 2009" },
  { at: 462, from: "Bilik07", text: "aku masih main kok", self: true },
  { at: 478, from: "Penjaga_Malam", text: "liat ini" },
];
const CH = { x: 55, y: 215, w: 250, h: 232 };

// ================================================================== 1. HOOK (0-88)
const H_PATH = [
  { f: 0, x: 120, y: 330 },
  { f: 12, x: 140, y: 170 },
  { f: 26, x: 262, y: 200 },
  { f: 42, x: 150, y: 300 },
  { f: 58, x: 210, y: 236 },
  { f: 70, x: FOLDER.x + 2, y: FOLDER.y + 12 },
];
const H_CLICKS = [74, 79];
const ShotHook: React.FC<{ f: number }> = ({ f }) => {
  const c = cursorAt(f, H_PATH, { jitter: f < 66 ? 1.8 : 0.4 });
  const folder = f < 2 ? 0.3 : f < 20 ? (Math.floor(f / 3) % 2 ? 1 : 0.2) : 1;
  return (
    <Desk f={f} tasks={[{ label: "Billing", icon: "clock" }]} sel={f >= 74 ? "BILIK_7" : undefined} folder={folder}>
      <Cursor x={c.x} y={c.y} f={f} clicks={H_CLICKS} scale={1.3} />
    </Desk>
  );
};

// ================================================================== 2-3. folder + foto teaser (88-252), juga latar 4
const ShotFolder: React.FC<{ f: number; dim?: boolean }> = ({ f, dim }) => {
  const scroll = Math.round(ramp(f, 96, 176) * SCROLL);
  const c = cursorAt(f, [{ f: 88, x: FOLDER.x + 2, y: FOLDER.y + 12 }, { f: 120, x: 300, y: 430 }], { jitter: 0.8 });
  return (
    <Desk f={f} tasks={[{ label: "Billing", icon: "clock" }, { label: "BILIK_7", icon: "folder", active: !dim }]} folder={1}>
      <Explorer
        {...EX}
        path={"C:\\BILIK_7"}
        items={THUMBS}
        view="thumbs"
        cols={3}
        scroll={scroll}
        selected={f >= 182 ? GHOST_I : -1}
        status="312 objek    34,1 MB"
        pop={ramp(f, 86, 94)}
        active={!dim}
      />
      {!dim && <Cursor x={c.x} y={c.y} f={f} kind={f < 110 ? "busy" : "arrow"} />}
    </Desk>
  );
};

// ================================================================== 4. billing (252-322)
const ShotBilling: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <ShotFolder f={250} dim />
    <Window x={55} y={232} w={250} h={108} title="Billing Warnet Merpati" icon="clock" pop={ramp(f, 250, 256)} id="billing">
      <g fontFamily={MONO} fontSize={16} fill={K.ink} style={MONO_PRE}>
        <text x={8} y={20}>
          BILIK 07   : <tspan fill={K.red}>TUTUP</tspan>
        </text>
        <text x={8} y={40}>Jam        : 02:13</text>
        <text x={8} y={60}>Operator   : -</text>
        <text x={8} y={80} fill={Math.floor(f / 8) % 2 ? K.red : K.ink}>
          Sesi aktif : 1 (??)
        </text>
      </g>
    </Window>
  </g>
);

// ================================================================== 5-6. chat + unduhan kilat (322-518)
const ShotChat: React.FC<{ f: number }> = ({ f }) => {
  const p = ramp(f, 488, 508, (t) => Math.floor(t * 8) / 8);
  const done = f >= 510;
  const nx = done && f < 520 ? (f % 2 ? 4 : -4) : 0;
  return (
    <g>
      <ShotFolder f={250} dim />
      <ChatWin
        f={f}
        {...CH}
        title="Pesan Kilat - Penjaga_Malam"
        msgs={MSGS}
        typing={f < 414 ? { from: "Penjaga", start: 390, end: 414 } : { from: "Penjaga", start: 466, end: 478 }}
        nudge={322}
        pop={ramp(f, 320, 326)}
        size={19}
        typeLead={28}
      />
      {f >= 482 && (
        <g transform={`translate(${nx} 0)`}>
          <Window x={60} y={262} w={240} h={96} title={done ? "Berkas diterima" : "Menerima Berkas"} icon="image" pop={ramp(f, 482, 486)} id="recv">
            <text x={8} y={18} fontFamily={MONO} fontSize={16} fill={K.ink}>
              cctv_03.jpg
            </text>
            <Progress x={8} y={26} w={218} h={16} p={done ? 1 : p} color={done ? K.green : K.title0} />
            <text x={8} y={62} fontFamily={MONO} fontSize={16} fill={done ? K.green : K.ink} style={MONO_PRE}>
              {done ? "48 KB   SELESAI" : `${Math.round(p * 48)} KB / 48 KB`}
            </text>
          </Window>
        </g>
      )}
      <Cursor x={250} y={470} f={f} />
    </g>
  );
};

// ================================================================== 7-8. foto CCTV + twist + tembok galat (518-765)
const PH = { x: 8, y: 150, w: 344, h: 300 };
const PHOTO_W = PH.w - 6 - 8;
const PS = PHOTO_W / 96;
const CHAIR = { x: PH.x + 7 + 50 * PS, y: PH.y + 20 + 57 * PS };
const KOSONG = at("l8", [2.74])[0];
const INFO = ["Pengguna    : Bilik07", "Login sejak : 14-03-2009 02:13", "Status      : MASIH LOGIN"];
const KELUAR = [690, 697, 704];
const WALL = at("l9", [2.82])[0];

const ShotPhoto: React.FC<{ f: number }> = ({ f }) => {
  const rows = ramp(f, 522, 548, (t) => Math.floor(t * 12) / 12);
  const box = f >= KOSONG;
  const login = f >= 648;
  const wall = f >= WALL ? Math.min(22, Math.floor((f - WALL) / 2) + 1) : 0;
  return (
    <Desk f={f} tasks={[{ label: "BILIK_7", icon: "folder" }, { label: "Pesan Kilat", icon: "chat" }, { label: "cctv_03.jpg", icon: "image", active: true }]} folder={1}>
      <Window x={PH.x} y={PH.y} w={PH.w} h={PH.h} title="cctv_03.jpg - Lihat Gambar" icon="image" active={!login} status={rows < 1 ? "Memuat gambar..." : "96 x 72   256 warna"} pop={ramp(f, 516, 522)} id="viewer">
        <rect x={0} y={0} width={PH.w - 6} height={PH.h - 30} fill={K.dark} />
        <PixelPhoto x={4} y={4} w={PHOTO_W} scene={BOOTH} name="booth" rows={rows} f={f} grain={rows >= 1 ? 25 : 0} stamp={["CAM-03  BILIK 07", "02:13:41"]} />
        <text x={4 + 9 * PS} y={4 + 12 * PS} fontFamily={MONO} fontSize={18} fill="#CFE8CB" opacity={rows >= 0.3 ? 0.75 : 0}>
          07
        </text>
      </Window>
      {box && Math.floor((f - KOSONG) / 6) % 2 === 0 && (
        <rect x={CHAIR.x - 25 * PS} y={CHAIR.y - 15 * PS} width={50 * PS} height={30 * PS} fill="none" stroke={K.red} strokeWidth={2} shapeRendering="crispEdges" />
      )}
      {login && (
        <Dialog
          x={20}
          y={225}
          w={320}
          title="Info Pengguna"
          icon="info"
          id="login0"
          size={14}
          lines={INFO}
          buttons={["OK", "Keluar"]}
          pop={ramp(f, 648, 654)}
          pressed={KELUAR.some((k) => f >= k && f < k + 3) ? 1 : -1}
        />
      )}
      {/* KLIMAKS: tembok galat "Bilik 07 masih aktif" menyeret diri menutupi layar */}
      {Array.from({ length: wall }).map((_, i) => (
        <Dialog
          key={i}
          id={`ga${i}`}
          x={14 + i * 6}
          y={180 + i * 9}
          w={250}
          title="Galat Sistem"
          icon="error"
          size={12}
          lines={["Bilik 07 masih aktif.", "Sesi tidak bisa ditutup."]}
          active={i === wall - 1}
        />
      ))}
      {login && (
        <Cursor
          {...(wall > 0
            ? { x: 14 + (wall - 1) * 6 + 120, y: 180 + (wall - 1) * 9 + 8 }
            : cursorAt(f, [{ f: 656, x: 250, y: 420 }, { f: 684, x: 205, y: 325 }, { f: 720, x: 207, y: 326 }], { jitter: 1 }))}
          f={f}
          clicks={KELUAR}
          scale={1.3}
        />
      )}
    </Desk>
  );
};

// ================================================================== komposisi utama
type Plan = { cam: Cam; glitch: number; shot: React.ReactNode; sx: number };

const plan = (f: number): Plan => {
  if (f < 88) {
    const c = cursorAt(f, H_PATH);
    return {
      cam: { x: lerp(200, c.x, 0.35), y: lerp(250, c.y, 0.3), z: 1.75 + ramp(f, 50, 84) * 0.3 },
      glitch: glitchPulse(f, 6, 4) * 0.45 + glitchPulse(f, 14, 4) * 0.35,
      shot: <ShotHook f={f} />,
      sx: jolt(f, 0, 12, 14),
    };
  }
  if (f < 252) {
    const cam = camAt(f, [
      { f: 88, cam: { x: 180, y: 318, z: 1.06 } },
      { f: 180, cam: { x: 180, y: 318, z: 1.1 } },
      { f: 198, cam: { x: GHOST_C.x, y: GHOST_C.y, z: 2.6 } },
      { f: 250, cam: { x: GHOST_C.x, y: GHOST_C.y, z: 2.75 } },
    ]);
    return { cam, glitch: glitchPulse(f, 88, 5) * 0.4 + glitchPulse(f, 206, 4) * 0.35, shot: <ShotFolder f={f} />, sx: 0 };
  }
  if (f < 322) {
    const cam = camAt(f, [
      { f: 252, cam: { x: 180, y: 300, z: 1.3 } },
      { f: 320, cam: { x: 180, y: 300, z: 1.38 } },
    ]);
    return { cam, glitch: glitchPulse(f, 252, 4) * 0.3, shot: <ShotBilling f={f} />, sx: jolt(f, 252, 8, 8) };
  }
  if (f < 518) {
    const cam = camAt(f, [
      { f: 322, cam: { x: 180, y: 325, z: 1.36 } },
      { f: 480, cam: { x: 180, y: 325, z: 1.42 } },
      { f: 488, cam: { x: 180, y: 315, z: 1.45 } },
    ]);
    return { cam, glitch: glitchPulse(f, 322, 6) * 0.5, shot: <ShotChat f={f} />, sx: jolt(f, 322, 12, 12) + jolt(f, 510, 10, 10) };
  }
  if (f < OFF + 16) {
    const cam = camAt(f, [
      { f: 518, cam: { x: 180, y: 300, z: 1.05 } },
      { f: 604, cam: { x: 180, y: 300, z: 1.1 } },
      { f: 622, cam: { x: CHAIR.x, y: CHAIR.y - 6, z: 1.8 } },
      { f: 644, cam: { x: CHAIR.x, y: CHAIR.y - 6, z: 1.85 } },
      { f: 660, cam: { x: 180, y: 290, z: 1.08 } },
      { f: WALL, cam: { x: 180, y: 290, z: 1.08 } },
      { f: OFF, cam: { x: 182, y: 300, z: 1.25 } },
    ]);
    const g = glitchPulse(f, KOSONG, 6) * 0.5 + glitchPulse(f, 648, 5) * 0.4 + ramp(f, WALL + 6, OFF - 2) * 0.9;
    return { cam, glitch: g, shot: <ShotPhoto f={f} />, sx: jolt(f, KOSONG, 10, 8) + jolt(f, WALL, 14, 12) };
  }
  return { cam: FULL, glitch: 0, shot: <Wallpaper />, sx: 0 };
};

export const Bilik7: React.FC = () => {
  const f = useCurrentFrame();
  const { cam, glitch, shot, sx } = plan(f);
  return (
    <Screen
      f={f}
      cam={cam}
      glitch={glitch}
      shakeX={sx}
      off={f < CTA - 2 ? ramp(f, OFF, OFF + 14) : 0}
      on={f < CTA - 2 ? 1 : ramp(f, CTA - 2, CTA + 8)}
      hud={
        <>
          <Caption f={f} from={0} to={88} y={430} preview accent={[5]} lines={[words("Kursor di bilik tujuh...", at("l2", [0.08, 0.5, 0.6, 0.86])), words("bergerak sendiri.", at("l2", [1.96, 2.34]))]} />
          <Caption f={f} from={88} to={188} y={410} accent={[4, 5, 6]} lines={[words("Dia membuka folder...", at("l3", [0.1, 0.38, 0.82])), words("yang tidak pernah ada.", at("l3", [1.72, 2.08, 2.46, 2.9]))]} />
          <Caption f={f} from={188} to={252} y={410} lines={[words("Isinya ratusan foto.", at("l4", [0.06, 0.82, 1.44]))]} />
          <Caption f={f} from={252} to={324} y={410} lines={[words("Jam dua pagi.", at("l1", [0, 0.24, 0.48])), words("Warnet sudah tutup.", at("l1", [1.36, 1.7, 1.94]))]} />
          <Caption f={f} from={324} to={380} y={410} lines={[words("Lalu, ada pesan masuk.", at("l5", [0, 0.64, 0.8, 1.02]))]} />
          <Caption f={f} from={380} to={439} y={410} lines={[words("Warnet ini", at("l6", [0, 0.46])), words("sudah kosong...", at("l6", [0.78, 1.1]))]} />
          <Caption f={f} from={439} to={482} y={410} accent={[1]} lines={[words("sejak 2009.", at("l6", [1.98, 2.46]))]} />
          <Caption f={f} from={482} to={542} y={410} lines={[words("Dia mengirim foto", at("l7", [0.06, 0.28, 0.64])), words("dari CCTV.", at("l7", [0.98, 1.22]))]} />
          <Caption f={f} from={542} to={KOSONG} y={410} lines={[words("Di foto itu,", at("l8", [0, 0.14, 0.42])), words("kursi bilik tujuh...", at("l8", [1.24, 1.56, 1.82]))]} />
          <Caption f={f} from={KOSONG} to={642} y={410} size={110} accent={[0]} lines={[words("KOSONG.", [KOSONG])]} />
          <Caption f={f} from={642} to={WALL} y={410} accent={[1]} lines={[words("Padahal kamu", at("l9", [0, 1.0])), words("masih login di sini...", at("l9", [1.26, 1.56, 1.92, 2.08]))]} />
          <Caption f={f} from={WALL} to={OFF} y={410} size={100} accent={[1]} lines={[words("sejak 2009.", at("l9", [2.82, 3.26]))]} />
          {f >= CTA - 2 && <CtaCard f={f} from={CTA} />}
          {f < OFF && <Brand f={f} />}
        </>
      }
    >
      {shot}
    </Screen>
  );
};

export const Bilik7Pilot = Bilik7;

/** Sampul 1080x1350: foto CCTV + dialog login + judul besar. */
export const Bilik7Sampul: React.FC = () => (
  <Screen
    f={700}
    height={1350}
    cam={{ x: 180, y: 345, z: 1.0 }}
    bloom={0.6}
    hud={
      <>
        <Caption f={5} from={0} to={99} y={150} size={120} accent={[1]} lines={[words("BILIK 7", [0, 0])]} />
        <Caption f={5} from={0} to={99} y={1150} size={58} tone="dark" lines={[words("gaya Desktop Jadul", [0, 0, 0])]} />
        <Brand f={0} y={1262} />
      </>
    }
  >
    <ShotPhoto f={700} />
  </Screen>
);
