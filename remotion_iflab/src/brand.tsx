import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const C = {
  navy: "#0e1b34",
  grid: "#1c3258",
  cyan: "#5ad2ff",
  orange: "#ff8c28",
  yellow: "#ffd60a",
  red: "#ff4848",
  white: "#f0f6ff",
  stone: "#ece2cc",
  stoneDark: "#beb096",
  glass: "#4696d2",
};

export const TITLE = "BlackHanSans";
export const BODY = "NotoSansKR";

loadFont({ family: TITLE, url: staticFile("BlackHanSans.ttf") });
loadFont({ family: BODY, url: staticFile("NotoSansKR.ttf"), weight: "100 900" });

// 만약연구소 header: watermark + series tag, kept below the top status area
export const Header: React.FC<{ series: string }> = ({ series }) => (
  <div
    style={{
      position: "absolute",
      top: 120,
      left: 60,
      right: 140,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <div
      style={{
        fontFamily: TITLE,
        fontSize: 44,
        color: C.navy,
        background: C.orange,
        padding: "10px 28px",
        borderRadius: 40,
      }}
    >
      {series}
    </div>
    <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 34, color: "rgba(240,246,255,0.75)" }}>
      만약연구소
    </div>
  </div>
);

export const Blueprint: React.FC = () => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <pattern id="g1" width={40} height={40} patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke={C.grid} strokeWidth={1} opacity={0.6} />
      </pattern>
      <pattern id="g2" width={200} height={200} patternUnits="userSpaceOnUse">
        <path d="M200 0H0V200" fill="none" stroke={C.grid} strokeWidth={2} />
      </pattern>
      <radialGradient id="vignette" cx="50%" cy="45%" r="75%">
        <stop offset="60%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill={C.navy} />
    <rect width="100%" height="100%" fill="url(#g1)" />
    <rect width="100%" height="100%" fill="url(#g2)" />
    <rect width="100%" height="100%" fill="url(#vignette)" />
  </svg>
);

// Outlined text: a stroke copy sits behind the fill copy, so the outline never eats into the letters
// (Chromium ignores paint-order on HTML text).
export const Stroked: React.FC<{ children: React.ReactNode; color: string; stroke?: number; style?: React.CSSProperties }> = ({
  children,
  color,
  stroke = 14,
  style,
}) => (
  <span style={{ position: "relative", display: "inline-block", ...style }}>
    <span aria-hidden style={{ position: "absolute", inset: 0, color: "#000", WebkitTextStroke: `${stroke * 2}px #000` }}>
      {children}
    </span>
    <span style={{ position: "relative", color }}>{children}</span>
  </span>
);
