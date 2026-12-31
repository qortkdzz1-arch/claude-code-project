import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { GY, LX, M, Villa } from "./Sunright";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Art: React.FC<{ w: number; h: number; vb: string; ring?: boolean; sun?: boolean; line?: boolean }> = ({ w, h, vb, ring, sun, line }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: "linear-gradient(#bfe0f5, #eef7fd)" }}>
    <rect x={-300} y={GY} width={1680} height={600} fill="#b9ab8f" />
    {sun && <circle cx={1000} cy={430} r={80} fill="#ffc93c" />}
    <Villa floors={7} south={930} />
    {line && <line x1={LX} y1={GY + 40} x2={LX} y2={400} stroke="#e8321f" strokeWidth={6} strokeDasharray="18 12" />}
    {ring && <ellipse cx={650} cy={GY - 17 * M} rx={230} ry={180} fill="none" stroke="#ff2a1a" strokeWidth={14} />}
  </svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 0 }}><Art w={640} h={720} vb="260 380 760 855" ring sun /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 44%, rgba(12,20,30,0) 52%)" }} />
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#fff" size={100}>빌라 꼭대기</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={116}>왜 깎였지?</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 560 }}><Art w={1080} h={1360} vb="200 330 860 1083" ring sun /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 26%, rgba(12,20,30,0) 35%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={130}>동네 빌라 꼭대기</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={160}>왜 깎였지?</Big>
      </div>
    </AbsoluteFill>
  );
const Dir: React.FC<{ o: Orient }> = ({ o }) => {
  const lab = (t: string, c: string, fs: number) => <div style={{ fontFamily: TITLE, fontSize: fs, color: "#fff", background: c, padding: "2px 22px", borderRadius: 14, border: "5px solid #000", display: "inline-block" }}>{t}</div>;
  return o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <Art w={1280} h={720} vb="120 420 1000 562" line sun />
      <div style={{ position: "absolute", top: 24, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={96}>깎인 쪽이 북쪽?</Big></div>
      <div style={{ position: "absolute", bottom: 40, left: 40 }}>{lab("🧭 북쪽", "#e8321f", 56)}</div>
      <div style={{ position: "absolute", bottom: 40, right: 40 }}>{lab("남쪽 ☀", "#2f9e44", 56)}</div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460 }}><Art w={1080} h={1460} vb="120 330 900 1217" line sun /></div>
      <div style={{ position: "absolute", top: 110, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>빌라 깎인 쪽이</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>북쪽이다?</Big>
      </div>
      <div style={{ position: "absolute", top: 1780, left: 40 }}>{lab("🧭 북쪽", "#e8321f", 64)}</div>
      <div style={{ position: "absolute", top: 1780, right: 40 }}>{lab("남쪽 ☀", "#2f9e44", 64)}</div>
    </AbsoluteFill>
  );
};
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 120 }}>
        <Big color="#fff" size={90}>높이 10m 넘으면</Big>
        <div style={{ height: 20 }} />
        <Big color="#ff2a1a" size={170}>절반 띄워</Big>
      </div>
      <div style={{ position: "absolute", right: 50, top: 70, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}><Art w={400} h={560} vb="280 380 700 980" line /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 180, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>빌라가 깎인 이유</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={220}>일조권</Big>
      </div>
      <div style={{ position: "absolute", left: 140, top: 900, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><Art w={800} h={900} vb="240 360 760 855" line sun /></div>
    </AbsoluteFill>
  );
export const SunrightThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Dir o={o} /> : <Num o={o} />;
