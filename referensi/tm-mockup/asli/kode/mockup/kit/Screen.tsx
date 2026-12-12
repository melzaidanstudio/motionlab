/**
 * Bagian dasar layar aplikasi (koordinat logis 360x780):
 * StatusBar (jam + pulau kamera), Icon (ikon garis buatan sendiri), AppBar (logo toko + keranjang berbadge),
 * BottomNav (pil melayang), Page (halaman yang bisa didorong masuk/keluar untuk transisi antarhalaman),
 * Logo (bola benang).
 */
import React from "react";
import { SANS, SERIF, SCREEN_H, SCREEN_W, THEME } from "./tokens";

export const StatusBar: React.FC<{ dark?: boolean; time?: string }> = ({ dark = false, time = "09.41" }) => {
  const col = dark ? THEME.primaryInk : THEME.ink;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN_W, height: 44, zIndex: 50 }}>
      <div style={{ position: "absolute", left: 30, top: 14, fontFamily: SANS, fontWeight: 700, fontSize: 15, color: col }}>{time}</div>
      <div style={{ position: "absolute", left: SCREEN_W / 2 - 52, top: 10, width: 104, height: 30, borderRadius: 15, background: "#050307" }} />
      <svg style={{ position: "absolute", right: 26, top: 16 }} width="62" height="14" viewBox="0 0 62 14">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 5} y={10 - i * 3} width="3.4" height={4 + i * 3} rx="1" fill={col} />
        ))}
        <path d="M27,5 Q33,0 39,5 M29.5,8 Q33,5 36.5,8" stroke={col} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <circle cx="33" cy="11" r="1.6" fill={col} />
        <rect x="44" y="1.5" width="15" height="10" rx="3" stroke={col} strokeWidth="1.4" fill="none" opacity="0.6" />
        <rect x="46" y="3.5" width="10" height="6" rx="1.5" fill={col} />
      </svg>
    </div>
  );
};

type IconName = "bag" | "home" | "heart" | "user" | "search" | "back" | "star" | "check" | "truck" | "bell" | "plus" | "card" | "wallet" | "cash";

export const Icon: React.FC<{ name: IconName; size?: number; color?: string; stroke?: number }> = ({ name, size = 22, color = THEME.ink, stroke = 2 }) => {
  const p = { fill: "none", stroke: color, strokeWidth: stroke, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const d: Record<IconName, React.ReactNode> = {
    bag: (
      <>
        <path d="M5,8 H19 L18,20 H6 Z" {...p} />
        <path d="M9,8 V6.5 A3,3 0 0 1 15,6.5 V8" {...p} />
      </>
    ),
    home: <path d="M4,11 L12,4.5 L20,11 V19.5 H14.5 V14 H9.5 V19.5 H4 Z" {...p} />,
    heart: <path d="M12,19 C4,13.5 4,8.5 7.5,6.8 C9.6,5.8 11.2,7 12,8.4 C12.8,7 14.4,5.8 16.5,6.8 C20,8.5 20,13.5 12,19 Z" {...p} />,
    user: (
      <>
        <circle cx="12" cy="8.5" r="3.5" {...p} />
        <path d="M5,19.5 C6.5,14.5 17.5,14.5 19,19.5" {...p} />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="5.5" {...p} />
        <path d="M15,15 L19.5,19.5" {...p} />
      </>
    ),
    back: <path d="M14.5,5.5 L8,12 L14.5,18.5" {...p} />,
    star: <path d="M12,4 L14.3,9 L19.6,9.5 L15.6,13 L16.8,18.3 L12,15.5 L7.2,18.3 L8.4,13 L4.4,9.5 L9.7,9 Z" fill={color} stroke="none" />,
    check: <path d="M5.5,12.5 L10,17 L18.5,7.5" {...p} />,
    truck: (
      <>
        <path d="M3.5,7 H14 V16.5 H3.5 Z M14,10 H18 L20.5,13 V16.5 H14" {...p} />
        <circle cx="7.5" cy="17.5" r="1.8" {...p} />
        <circle cx="17" cy="17.5" r="1.8" {...p} />
      </>
    ),
    bell: (
      <>
        <path d="M6.5,16 V11 A5.5,5.5 0 0 1 17.5,11 V16 L19,17.5 H5 Z" {...p} />
        <path d="M10,19.5 A2,2 0 0 0 14,19.5" {...p} />
      </>
    ),
    plus: <path d="M12,6 V18 M6,12 H18" {...p} />,
    card: (
      <>
        <rect x="3.5" y="6" width="17" height="12" rx="2.5" {...p} />
        <path d="M3.5,10 H20.5" {...p} />
      </>
    ),
    wallet: (
      <>
        <path d="M4,7.5 H18.5 A1.5,1.5 0 0 1 20,9 V18 A1.5,1.5 0 0 1 18.5,19.5 H5.5 A1.5,1.5 0 0 1 4,18 V7.5 L15,4.5 V7.5" {...p} />
        <circle cx="16" cy="13.5" r="1.3" fill={color} />
      </>
    ),
    cash: (
      <>
        <rect x="3.5" y="7" width="17" height="10" rx="2" {...p} />
        <circle cx="12" cy="12" r="2.4" {...p} />
      </>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block" }}>
      {d[name]}
    </svg>
  );
};

/** Logo bola benang + nama toko. */
export const Logo: React.FC<{ size?: number; color?: string; stripe?: string; name?: string; ink?: string }> = ({ size = 34, color = THEME.primary, stripe = THEME.accent, name, ink = THEME.ink }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.28 }}>
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="17" fill={color} />
      <path d="M7,15 Q20,9 33,16 M5.5,22 Q20,15 34.5,23 M9,29.5 Q21,22 31,30.5" stroke={stripe} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M33,30 Q40,36 36,39" stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
    {name ? <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: size * 0.72, color: ink, letterSpacing: -0.3 }}>{name}</div> : null}
  </div>
);

export const AppBar: React.FC<{ name: string; cartCount: number; bump?: number }> = ({ name, cartCount, bump = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: 44, width: SCREEN_W, height: 62, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px", boxSizing: "border-box" }}>
    <Logo name={name} size={34} />
    <div style={{ display: "flex", gap: 10 }}>
      <div style={{ width: 42, height: 42, borderRadius: 21, background: THEME.card, border: `1.5px solid ${THEME.line}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="search" />
      </div>
      <div style={{ position: "relative", width: 42, height: 42, borderRadius: 21, background: THEME.primary, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + bump * 0.18})` }}>
        <Icon name="bag" color={THEME.primaryInk} />
        {cartCount > 0 ? (
          <div
            style={{
              position: "absolute",
              right: -4,
              top: -4,
              minWidth: 20,
              height: 20,
              borderRadius: 10,
              background: THEME.accent,
              color: THEME.accentInk,
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${1 + bump * 0.5})`,
              border: `2px solid ${THEME.paper}`,
            }}
          >
            {cartCount}
          </div>
        ) : null}
      </div>
    </div>
  </div>
);

export const BottomNav: React.FC<{ active?: number }> = ({ active = 0 }) => {
  const items: IconName[] = ["home", "search", "heart", "user"];
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        bottom: 22,
        width: SCREEN_W - 80,
        height: 60,
        borderRadius: 30,
        background: THEME.ink,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-around",
        boxShadow: "0 10px 24px rgba(43,22,51,0.28)",
      }}
    >
      {items.map((n, i) => (
        <div key={n} style={{ width: 44, height: 44, borderRadius: 22, background: i === active ? THEME.accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name={n} color={i === active ? THEME.accentInk : THEME.primaryInk} />
        </div>
      ))}
    </div>
  );
};

/**
 * Page: satu halaman penuh. `x` = geser horizontal (0 = tampil, 1 = di luar kanan, -0.3 = terdorong ke kiri),
 * `shade` = gelap saat halaman lain menutupi.
 */
export const Page: React.FC<{ x?: number; y?: number; shade?: number; bg?: string; children: React.ReactNode }> = ({ x = 0, y = 0, shade = 0, bg = THEME.paper, children }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN_W, height: SCREEN_H, background: bg, transform: `translate(${x * SCREEN_W}px, ${y * SCREEN_H}px)`, overflow: "hidden", boxShadow: x > 0 ? "-12px 0 30px rgba(0,0,0,0.18)" : undefined }}>
    {children}
    {shade > 0 ? <div style={{ position: "absolute", inset: 0, background: "#1a0d20", opacity: shade }} /> : null}
  </div>
);
