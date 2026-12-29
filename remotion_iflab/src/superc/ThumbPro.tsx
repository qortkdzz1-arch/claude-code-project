import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Levitate } from "./Superc";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Lev: React.FC<{ w: number; h: number; crown?: boolean }> = ({ w, h, crown }) => (
  <svg width={w} height={h} viewBox="-360 -420 720 600" preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: "radial-gradient(circle, #1c3a7a, #0b1530)" }}>
    <rect x={-400} y={-500} width={800} height={800} fill="#0b1530" />
    <Levitate f={0} lift={1} />
    {crown && <path d="M-110 -300 L-110 -360 L-55 -330 L0 -390 L55 -330 L110 -360 L110 -300Z" fill="#f2b134" stroke="#a37620" strokeWidth={6} />}
  </svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#0b1530" }}>
      <div style={{ position: "absolute", right: 0 }}><Lev w={640} h={720} crown /></div>
      <div style={{ position: "absolute", left: 50, top: 140 }}>
        <Big color="#fff" size={96}>상온 초전도체</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={120}>세계 패권?</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#0b1530" }}>
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>한국이 상온 초전도체</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={160}>세계 패권?</Big>
      </div>
      <div style={{ position: "absolute", top: 640 }}><Lev w={1080} h={1280} crown /></div>
    </AbsoluteFill>
  );
const Card: React.FC<{ e: string; t: string; s: number }> = ({ e, t, s }) => (
  <div style={{ width: s, height: s, background: "#fff", borderRadius: s * 0.15, border: `${s * 0.04}px solid #1d2b4f`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontSize: s * 0.45 }}>{e}</div>
    <div style={{ fontFamily: TITLE, fontSize: s * 0.13, color: "#1d2b4f" }}>{t}</div>
  </div>
);
const Grid: React.FC<{ o: Orient }> = ({ o }) => {
  const cards = [["⚡", "전력 손실 0"], ["🚄", "자기부상"], ["🏥", "MRI"], ["☀️", "핵융합"]];
  return o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #fff6e6, #ffd89a)" }}>
      <div style={{ position: "absolute", top: 30, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#1d2b4f" size={96}>상온 초전도체가 바꿀 것</Big></div>
      <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", justifyContent: "center", gap: 36 }}>{cards.map(([e, t], i) => <Card key={i} e={e} t={t} s={260} />)}</div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #fff6e6, #ffd89a)" }}>
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center" }}>
        <Big color="#1d2b4f" size={110}>상온 초전도체가</Big>
        <div style={{ height: 14 }} />
        <Big color="#e8321f" size={140}>바꿀 세상</Big>
      </div>
      <div style={{ position: "absolute", top: 640, width: "100%", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 50, padding: "0 90px" }}>{cards.map(([e, t], i) => <Card key={i} e={e} t={t} s={400} />)}</div>
    </AbsoluteFill>
  );
};
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 120 }}>
        <Big color="#fff" size={96}>전기 저항</Big>
        <div style={{ height: 24 }} />
        <Big color="#ff2a1a" size={240}>0</Big>
      </div>
      <div style={{ position: "absolute", right: 50, top: 60, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}><Lev w={560} h={600} /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 180, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={120}>전기 저항이</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={300}>0</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={110}>이 된다면?</Big>
      </div>
      <div style={{ position: "absolute", left: 140, top: 1080, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><Lev w={800} h={700} /></div>
    </AbsoluteFill>
  );
export const SupercThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Grid o={o} /> : <Num o={o} />;
