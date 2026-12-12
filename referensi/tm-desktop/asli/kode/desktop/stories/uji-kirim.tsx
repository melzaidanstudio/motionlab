/**
 * Cerita uji "Kirim Sebelum Jam 5" (11 dtk, 330 frame, tanpa suara) — dibuat hanya dari kit.
 * Beat:
 *  1 (0-60)    HOOK: jam 16:58 berkedip merah, kursor menyeret laporan_FINAL_fix2.doc ke jendela surel.
 *  2 (60-130)  Klik Kirim -> dialog "Yakin?" -> "Yakin BANGET?" -> "Serius??" menumpuk.
 *  3 (130-205) Bilah kirim 99%... lalu MUNDUR ke 12%. Kursor klik membabi buta.
 *  4 (205-262) Galat "Printer tidak ditemukan" lalu langsung 100% TERKIRIM 16:59.
 *  5 (262-330) TWIST: balasan atasan masuk: "Deadline-nya besok, Dim."
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { Cam, camAt, glitchPulse, jolt, Screen } from "../kit/crt";
import { Cursor, cursorAt } from "../kit/cursor";
import { Bitmap, ICON } from "../kit/bitmap";
import { Btn, DesktopIcon, Taskbar, Wallpaper, Window } from "../kit/os";
import { K, MONO, UI } from "../kit/palette";
import { Dialog, Field, Progress } from "../kit/widgets";
import { Brand, Caption, words } from "../kit/text";

export const UJI_FRAMES = 330;

// wallpaper kantor: hijau tua (palet lain dari props Wallpaper)
const OfficeDesk: React.FC<{ f: number; clock: string; children: React.ReactNode }> = ({ f, clock, children }) => (
  <g>
    <Wallpaper c0="#16352F" c1="#21493F" c2="#2F5E4E" />
    <DesktopIcon x={44} y={22} icon="computer" label="Komputer Ini" />
    <DesktopIcon x={44} y={66} icon="trash" label="Tong Sampah" />
    {/* jam besar di layar (taskbar keluar dari bingkai saat kamera zoom) */}
    <Window x={196} y={380} w={110} h={46} title="Jam" icon="clock" id="jam">
      <text x={52} y={24} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={Math.floor(f / 8) % 2 === 0 && f < 240 ? K.red : K.ink}>
        {clock}
      </text>
    </Window>
    {children}
    <Taskbar clock={clock} tasks={[{ label: "Surel - Kirim", icon: "doc", active: true }]} />
    {/* jam berkedip merah: tutup angka taskbar dengan kotak merah tiap 8 frame */}
    {Math.floor(f / 8) % 2 === 0 && f < 240 && (
      <g>
        <rect x={360 - 44} y={640 - 15} width={40} height={11} fill={K.red} />
        <text x={360 - 24} y={640 - 6} textAnchor="middle" fontFamily={MONO} fontSize={11} fill={K.light}>
          {clock}
        </text>
      </g>
    )}
  </g>
);

const MAIL = { x: 14, y: 168, w: 332, h: 220 };

const Mail: React.FC<{ f: number; attached: boolean; sendPressed: boolean }> = ({ f, attached, sendPressed }) => (
  <Window {...MAIL} title="Surel Baru - Kirim" icon="doc" menu={["Berkas", "Ubah", "Sisip"]}>
    <text x={6} y={14} fontFamily={UI} fontSize={9} fill={K.ink}>
      Kepada:
    </text>
    <Field x={48} y={4} w={270} text="ratna@kantorfiktif.co" f={f} caret={false} />
    <text x={6} y={34} fontFamily={UI} fontSize={9} fill={K.ink}>
      Judul:
    </text>
    <Field x={48} y={24} w={270} text="Laporan bulanan (FINAL)" f={f} caret={false} />
    <rect x={4} y={46} width={316} height={86} fill={K.field} stroke={K.shade} />
    <text x={10} y={62} fontFamily={MONO} fontSize={12} fill={K.ink}>
      Bu, ini laporannya. Tepat waktu ya :)
    </text>
    {attached && (
      <g>
        <Bitmap map={ICON.doc} x={10} y={100} px={1.2} />
        <text x={32} y={114} fontFamily={MONO} fontSize={12} fill={K.link}>
          laporan_FINAL_fix2.doc
        </text>
      </g>
    )}
    <Btn x={232} y={140} w={88} h={20} label="KIRIM" bold pressed={sendPressed} focus />
  </Window>
);

const PATH = [
  { f: 0, x: 60, y: 410 },
  { f: 34, x: 120, y: 280 },
  { f: 44, x: 120, y: 280 },
  { f: 62, x: 290, y: 336 },
  { f: 80, x: 200, y: 330 },
  { f: 96, x: 214, y: 352 },
  { f: 112, x: 230, y: 374 },
  { f: 150, x: 240, y: 380 },
  { f: 205, x: 200, y: 350 },
  { f: 222, x: 186, y: 344 },
];
const CLICKS = [64, 84, 100, 116, 172, 178, 184, 190, 196, 226];

export const UjiKirim: React.FC = () => {
  const f = useCurrentFrame();
  const c = cursorAt(f, PATH, { jitter: f > 160 && f < 200 ? 2 : 0 });
  const attached = f >= 40;
  const clock = f < 120 ? "16:58" : "16:59";
  // tumpukan dialog "yakin?"
  const asks = [
    { at: 70, t: "Yakin mau kirim?" },
    { at: 88, t: "Yakin BANGET?" },
    { at: 104, t: "Serius?? Nggak dicek lagi?" },
  ];
  const sending = f >= 122 && f < 262;
  const p = f < 160 ? ramp(f, 122, 158) * 0.99 : f < 176 ? 0.99 - ramp(f, 160, 176) * 0.87 : f < 228 ? 0.12 : f < 238 ? 0.12 + ramp(f, 228, 236) * 0.88 : 1;
  const done = f >= 238;
  const reply = f >= 262;
  const cam: Cam = camAt(f, [
    { f: 0, cam: { x: 178, y: 320, z: 1.15 } },
    { f: 60, cam: { x: 200, y: 290, z: 1.15 } },
    { f: 125, cam: { x: 180, y: 300, z: 1.05 } },
    { f: 160, cam: { x: 180, y: 300, z: 1.2 } },
    { f: 262, cam: { x: 180, y: 300, z: 1.05 } },
    { f: 300, cam: { x: 180, y: 300, z: 1.2 } },
  ]);
  const drag = f < 40;
  return (
    <Screen
      f={f}
      cam={cam}
      glitch={glitchPulse(f, 160, 8) * 0.5 + glitchPulse(f, 262, 6) * 0.5}
      shakeX={jolt(f, 160, 12, 12) + jolt(f, 262, 10, 10)}
      hud={
        <>
          <Caption f={f} from={0} to={62} y={420} lines={[words("Deadline jam lima.", [0, 8, 14]), words("Tinggal kirim!", [30, 40])]} />
          <Caption f={f} from={62} to={122} y={420} lines={[words("Komputernya", [70]), words("malah ragu-ragu.", [88, 98])]} />
          <Caption f={f} from={122} to={205} y={420} accent={[1]} lines={[words("99%... lalu MUNDUR.", [140, 162, 166])]} />
          <Caption f={f} from={205} to={262} y={420} lines={[words("TERKIRIM! 16.59", [238, 244])]} />
          <Caption f={f} from={262} to={330} y={420} accent={[1]} lines={[words("Deadline-nya...", [270]), words("BESOK.", [290])]} />
          <Brand f={f} />
        </>
      }
    >
      <OfficeDesk f={f} clock={clock}>
        <Mail f={f} attached={attached} sendPressed={f >= 64 && f < 68} />
        {drag && (
          <g opacity={0.7}>
            <Bitmap map={ICON.doc} x={c.x - 6} y={c.y - 4} px={1.5} />
            <text x={c.x + 18} y={c.y + 10} fontFamily={MONO} fontSize={11} fill={K.light}>
              laporan_FINAL_fix2.doc
            </text>
          </g>
        )}
        {!sending &&
          !reply &&
          asks.map((a, i) =>
            f >= a.at && f < 122 ? (
              <Dialog
                key={i}
                id={`ask${i}`}
                x={40 + i * 14}
                y={250 + i * 18}
                w={250}
                title="Konfirmasi"
                icon="warn"
                lines={[a.t]}
                buttons={["Ya", "Tidak"]}
                active={i === asks.filter((q) => f >= q.at).length - 1}
                pressed={CLICKS.some((k) => f >= k && f < k + 3) && i === asks.filter((q) => f >= q.at).length - 1 ? 0 : -1}
                pop={ramp(f, a.at, a.at + 3)}
              />
            ) : null,
          )}
        {sending && (
          <Window x={48} y={270} w={264} h={86} title={done ? "Terkirim" : "Mengirim surel..."} icon="doc" id="send">
            <text x={8} y={16} fontFamily={MONO} fontSize={12} fill={K.ink}>
              laporan_FINAL_fix2.doc
            </text>
            <Progress x={8} y={24} w={244} h={16} p={p} color={done ? K.green : K.title0} />
            <text x={8} y={56} fontFamily={UI} fontWeight={700} fontSize={12} fill={done ? K.green : f >= 160 && f < 228 ? K.red : K.ink}>
              {done ? "100%  TERKIRIM 16:59" : `${Math.round(p * 100)}%`}
            </text>
          </Window>
        )}
        {f >= 205 && f < 236 && (
          <Dialog x={60} y={190} w={240} title="Galat" icon="error" id="printer" lines={["Printer tidak ditemukan.", "(padahal nggak ngeprint)"]} pressed={f >= 226 && f < 229 ? 0 : -1} pop={ramp(f, 205, 208)} />
        )}
        {reply && (
          <Dialog
            x={22}
            y={250}
            w={316}
            title="Surel Masuk - Bu Ratna"
            icon="info"
            id="reply"
            size={11}
            lines={["Makasih Dim. Tapi deadline-nya", "BESOK lho, bukan hari ini."]}
            buttons={["OK", "Pingsan"]}
            pop={ramp(f, 262, 266)}
          />
        )}
        <Cursor x={c.x} y={c.y} f={f} clicks={CLICKS} />
      </OfficeDesk>
    </Screen>
  );
};
