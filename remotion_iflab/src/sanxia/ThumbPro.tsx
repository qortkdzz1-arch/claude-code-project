import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { DamFront, DamSection } from "./Sanxia";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Svg: React.FC<{ w: number; h: number; vb: string; children: React.ReactNode }> = ({ w, h, vb, children }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>{children}</svg>
);
const Crack: React.FC<{ w: number; h: number; vb: string }> = ({ w, h, vb }) => (
  <Svg w={w} h={h} vb={vb}>
    <DamFront f={0} crack={1} />
    <circle cx={545} cy={890} r={140} fill="none" stroke="#ff2a1a" strokeWidth={16} />
  </Svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#0e1218" }}>
      <Crack w={1280} h={720} vb="0 480 1080 608" />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,10,14,0.85) 0%, rgba(8,10,14,0.3) 35%, rgba(8,10,14,0) 50%)" }} />
      <div style={{ position: "absolute", top: 30, width: "100%", textAlign: "center" }}>
        <Big color="#ffd400" size={120}>싼샤댐 무너지면?</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#0e1218" }}>
      <div style={{ position: "absolute", top: 540 }}><Crack w={1080} h={1380} vb="140 560 800 1022" /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,10,14,0.95) 0%, rgba(8,10,14,0.7) 26%, rgba(8,10,14,0) 34%)" }} />
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={130}>만약 싼샤댐이</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={160}>무너지면?</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ hold: boolean; w: number; h: number }> = ({ hold, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
    <Svg w={w} h={h} vb="140 600 800 640"><DamFront f={0} crack={hold ? 0 : 1} /></Svg>
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.15, color: "#fff", background: hold ? "#2f6fb0" : "#e8321f", padding: "2px 30px", borderRadius: 16, border: "6px solid #000" }}>{hold ? "버틴다" : "무너진다"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane hold w={636} h={570} /><Pane hold={false} w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>세계 최대 댐의 운명</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane hold w={1080} h={725} /><Pane hold={false} w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>세계 최대 댐</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>버틸까?</Big>
      </div>
    </AbsoluteFill>
  );
const Word: React.FC<{ o: Orient }> = ({ o }) => {
  const art = (w: number, h: number, vb = "-100 480 1100 700") => <Svg w={w} h={h} vb={vb}><DamSection f={0} fill={1} /></Svg>;
  return o === "h" ? (
    <AbsoluteFill>
      {art(1280, 720)}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,20,40,0.6), rgba(10,20,40,0) 70%)" }} />
      <div style={{ position: "absolute", left: 50, top: 170 }}>
        <Big color="#fff" size={180}>390억 톤</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={96}>이 쏟아지면?</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill>
      {art(1080, 1920, "420 300 620 1100")}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,20,40,0.7), rgba(10,20,40,0) 45%)" }} />
      <div style={{ position: "absolute", top: 200, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={210}>390억 톤</Big>
        <div style={{ height: 24 }} />
        <Big color="#ffd400" size={130}>이 쏟아지면?</Big>
      </div>
    </AbsoluteFill>
  );
};
export const SanxiaThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Word o={o} />;
