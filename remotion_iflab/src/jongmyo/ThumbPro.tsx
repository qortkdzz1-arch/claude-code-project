import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Hall } from "./Jongmyo";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const H: React.FC<{ w: number; h: number; bays: number; vb: string; ring?: boolean }> = ({ w, h, bays, vb, ring }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: "linear-gradient(#bfe0f5, #eef7fd)" }}>
    <rect x={-400} y={1186} width={1880} height={600} fill="#cdbf9e" />
    <Hall bays={bays} bw={46} />
    {ring && <ellipse cx={540} cy={1010} rx={500} ry={170} fill="none" stroke="#ff2a1a" strokeWidth={14} />}
  </svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 0, left: 0, opacity: 0.95 }}><H w={1280} h={720} bays={19} vb="-20 760 1120 630" ring /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,30,0.92) 0%, rgba(12,20,30,0.6) 38%, rgba(12,20,30,0) 50%)" }} />
      <div style={{ position: "absolute", top: 30, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={84}>왕이 죽을 때마다</Big>
        <div style={{ height: 10 }} />
        <Big color="#ffd400" size={110}>길어진 건물</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>왕이 죽을 때마다</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={150}>길어진 건물</Big>
      </div>
      <div style={{ position: "absolute", top: 760 }}><H w={1080} h={1000} bays={19} vb="-20 700 1120 1037" ring /></div>
    </AbsoluteFill>
  );
const Compare: React.FC<{ o: Orient }> = ({ o }) => {
  const lab = (t: string, c: string, fs: number) => <div style={{ fontFamily: TITLE, fontSize: fs, color: "#fff", background: c, padding: "2px 24px", borderRadius: 16, border: "6px solid #000", display: "inline-block" }}>{t}</div>;
  return o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>7칸 → 19칸</Big></div>
      <div style={{ position: "absolute", top: 150, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ position: "relative" }}><H w={1280} h={280} bays={7} vb="-20 860 1120 245" /><div style={{ position: "absolute", left: 30, top: 20 }}>{lab("처음 7칸", "#5b636d", 44)}</div></div>
        <div style={{ position: "relative" }}><H w={1280} h={280} bays={19} vb="-20 860 1120 245" /><div style={{ position: "absolute", left: 30, top: 20 }}>{lab("지금 19칸", "#e8321f", 44)}</div></div>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>종묘 정전</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>7칸 → 19칸</Big>
      </div>
      <div style={{ position: "absolute", top: 520, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ position: "relative" }}><H w={1080} h={640} bays={7} vb="-20 760 1120 664" /><div style={{ position: "absolute", left: 30, top: 30 }}>{lab("처음 7칸", "#5b636d", 60)}</div></div>
        <div style={{ position: "relative" }}><H w={1080} h={640} bays={19} vb="-20 760 1120 664" /><div style={{ position: "absolute", left: 30, top: 30 }}>{lab("지금 19칸", "#e8321f", 60)}</div></div>
      </div>
    </AbsoluteFill>
  );
};
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 60 }}>
        <Big color="#fff" size={90}>한 건물 길이가</Big>
        <div style={{ height: 20 }} />
        <Big color="#ff2a1a" size={200}>101m</Big>
      </div>
      <div style={{ position: "absolute", bottom: 0, left: 0 }}><H w={1280} h={300} bays={19} vb="-20 860 1120 262" /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 220, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>한 건물 길이가</Big>
        <div style={{ height: 40 }} />
        <Big color="#ff2a1a" size={280}>101m</Big>
      </div>
      <div style={{ position: "absolute", top: 1100 }}><H w={1080} h={700} bays={19} vb="-20 760 1120 726" /></div>
    </AbsoluteFill>
  );
export const JongmyoThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Num o={o} />;
