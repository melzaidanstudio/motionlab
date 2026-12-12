import React from "react";

/** Ikon garis sederhana (24x24), digambar sendiri. Tidak meniru set ikon merek mana pun. */
export type IconName =
  | "home"
  | "cart"
  | "doc"
  | "box"
  | "users"
  | "chart"
  | "plus"
  | "send"
  | "chev"
  | "check"
  | "search"
  | "x"
  | "min"
  | "max"
  | "mouse"
  | "receipt"
  | "download";

const P: Record<IconName, React.ReactNode> = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  cart: (
    <>
      <path d="M3 4h3l2.4 11h10l2-8H7" />
      <circle cx={10} cy={19.5} r={1.4} />
      <circle cx={17} cy={19.5} r={1.4} />
    </>
  ),
  doc: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4M9 12h6M9 16h6" />
    </>
  ),
  box: (
    <>
      <path d="M3 8l9-5 9 5v8l-9 5-9-5z" />
      <path d="M3 8l9 5 9-5M12 13v8" />
    </>
  ),
  users: (
    <>
      <circle cx={9} cy={8} r={3.5} />
      <path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5" />
      <path d="M16 4.6a3.4 3.4 0 0 1 0 6.6M18 14.8c2 .7 3.2 2.4 3.5 5.2" />
    </>
  ),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  plus: <path d="M12 5v14M5 12h14" />,
  send: <path d="M3 11.5L21 3l-6.5 18-3.2-7.3zM11.3 13.7L21 3" />,
  chev: <path d="M6 9l6 6 6-6" />,
  check: <path d="M4.5 12.5l5 5L19.5 7" />,
  search: (
    <>
      <circle cx={11} cy={11} r={6.5} />
      <path d="M16 16l5 5" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6L6 18" />,
  min: <path d="M5 12h14" />,
  max: <rect x={5} y={5} width={14} height={14} rx={1.5} />,
  mouse: (
    <>
      <rect x={6} y={2.5} width={12} height={19} rx={6} />
      <path d="M12 2.5v7M6 9.5h12" />
    </>
  ),
  receipt: (
    <>
      <path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </>
  ),
  download: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
};

export const Icon: React.FC<{ name: IconName; size?: number; color?: string; stroke?: number; style?: React.CSSProperties }> = ({
  name,
  size = 24,
  color = "currentColor",
  stroke = 2,
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ display: "block", flexShrink: 0, ...style }}
  >
    {P[name]}
  </svg>
);
