import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { CarTop, Check, FuelIcon, Gauge, XMark } from "./Fuel";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Svg: React.FC<{ w: number; h: number; vb: string; children: React.ReactNode }> = ({ w, h, vb, children }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>{children}</svg>
);
const GaugeArt: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <Svg w={w} h={h} vb="200 520 680 640">
    <rect x={0} y={0} width={1200} height={1400} fill="#141a24" />
    <Gauge f={0} glow={1} />
    <circle cx={432} cy={1000} r={74} fill="none" stroke="#ff2a1a" strokeWidth={14} />
  </Svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#0e1218" }}>
      <div style={{ position: "absolute", right: 0 }}><GaugeArt w={640} h={720} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(8,10,14,0.95) 0%, rgba(8,10,14,0.7) 45%, rgba(8,10,14,0) 58%)" }} />
      <div style={{ position: "absolute", left: 50, top: 160 }}>
        <Big color="#fff" size={110}>이 화살표,</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={116}>장식 아님</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#0e1218" }}>
      <div style={{ position: "absolute", top: 600 }}><GaugeArt w={1080} h={1320} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,10,14,0.95) 0%, rgba(8,10,14,0.7) 27%, rgba(8,10,14,0) 37%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={140}>이 화살표,</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={150}>장식 아님</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ good: boolean; w: number; h: number }> = ({ good, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden", background: good ? "#dff3e4" : "#fbe3df" }}>
    <Svg w={w} h={h} vb="-300 -260 600 520">
      <rect x={-260} y={-200} width={110} height={400} rx={16} fill="#d6dbe1" stroke="#7a838d" strokeWidth={5} />
      <rect x={-240} y={-60} width={70} height={90} rx={10} fill="#e8473a" />
      <CarTop x={40} y={0} s={0.9} color="#4c7bd9" fuelSide={good ? -1 : 1} door={1} />
      <path d={good ? "M-170 -20 Q-110 20 -60 60" : "M-170 -20 Q-60 40 0 60"} fill="none" stroke="#1b1f27" strokeWidth={12} strokeLinecap="round" />
    </Svg>
    <svg width={Math.min(w, h) * 0.26} height={Math.min(w, h) * 0.26} viewBox="-80 -80 160 160" style={{ position: "absolute", top: 24, right: 24 }}>{good ? <Check x={0} y={0} s={1} /> : <XMark x={0} y={0} s={1} />}</svg>
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.13, color: "#fff", background: good ? "#2f9e44" : "#e8473a", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{good ? "화살표 보면" : "감으로 대면"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane good={false} w={636} h={570} /><Pane good w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>주유구 1초 찾기</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane good={false} w={1080} h={725} /><Pane good w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>주유구 위치</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>1초 찾기</Big>
      </div>
    </AbsoluteFill>
  );
const Word: React.FC<{ o: Orient }> = ({ o }) => {
  const art = (w: number, h: number) => <Svg w={w} h={h} vb="-200 -110 400 220"><rect x={-300} y={-300} width={600} height={600} fill="#11151c" /><FuelIcon x={20} y={0} s={1.1} side={-1} glow={1} /></Svg>;
  return o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", right: 40, top: 200, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}>{art(560, 300)}</div>
      <div style={{ position: "absolute", left: 50, top: 130 }}>
        <Big color="#ff2a1a" size={200}>◀ =</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={100}>주유구</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 160, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#ff2a1a" size={260}>◀ =</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={150}>주유구</Big>
      </div>
      <div style={{ position: "absolute", left: 90, top: 980, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}>{art(900, 500)}</div>
    </AbsoluteFill>
  );
};
export const FuelThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Word o={o} />;
