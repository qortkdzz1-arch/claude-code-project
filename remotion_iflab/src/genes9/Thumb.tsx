import { AbsoluteFill } from "remotion";
import { Blueprint, C, Stroked, TITLE } from "../brand";

const Person: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-150} r={70} fill={color} />
    <path d="M-110 60 C-110 -60 110 -60 110 60Z" fill={color} />
  </g>
);

const Family: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <svg width={w} height={h} viewBox="0 0 600 420">
    <Person x={130} y={330} s={1.15} color="#5ad2ff" />
    <Person x={470} y={330} s={1.1} color="#ff8fb8" />
    <Person x={300} y={380} s={0.8} color={C.yellow} />
    {Array.from({ length: 12 }).map((_, i) => {
      const x = 190 + i * 20, a = Math.sin(i * 0.8) * 22;
      return (
        <g key={i}>
          <line x1={x} y1={110 + a} x2={x} y2={110 - a} stroke="#fff" strokeWidth={3} opacity={0.7} />
          <circle cx={x} cy={110 + a} r={7} fill={C.cyan} />
          <circle cx={x} cy={110 - a} r={7} fill={C.orange} />
        </g>
      );
    })}
  </svg>
);

export const Genes9Thumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  if (variant === "v") {
    return (
      <AbsoluteFill>
        <Blueprint />
        <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
          <Stroked color={C.white} stroke={12} style={{ fontSize: 110 }}>엄마 아빠한테</Stroked>
          <br />
          <Stroked color={C.white} stroke={12} style={{ fontSize: 110 }}>물려받은</Stroked>
          <br />
          <Stroked color={C.yellow} stroke={18} style={{ fontSize: 330 }}>9가지</Stroked>
        </div>
        <div style={{ position: "absolute", top: 960, left: 90 }}>
          <Family w={900} h={630} />
        </div>
        <div style={{ position: "absolute", top: 1620, width: 1080, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: TITLE, fontSize: 76, color: "#fff", background: C.red, padding: "14px 50px", borderRadius: 60, border: "6px solid #000" }}>
            나는 몇 개 해당?
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Blueprint />
      <div style={{ position: "absolute", top: 70, left: 70, fontFamily: TITLE, lineHeight: 1.05 }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 84 }}>엄마 아빠한테 물려받은</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={16} style={{ fontSize: 300 }}>9가지</Stroked>
      </div>
      <div style={{ position: "absolute", top: 560, left: 70, fontFamily: TITLE, fontSize: 64, color: "#fff", background: C.red, padding: "8px 36px", borderRadius: 50, border: "5px solid #000" }}>
        나는 몇 개 해당?
      </div>
      <div style={{ position: "absolute", top: 300, left: 770 }}>
        <Family w={480} h={336} />
      </div>
    </AbsoluteFill>
  );
};
