import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Escalator, GAP, Section, Shield, XMark } from "./Art";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";

const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Svg: React.FC<{ w: number; h: number; vb: string; children: React.ReactNode }> = ({ w, h, vb, children }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block", fontFamily: "NotoSansKR" }}>{children}</svg>
);

// 1) curiosity gap + gaze guidance: red circle on the brush
const CircleArt: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <Svg w={w} h={h} vb="20 100 300 420">
    <rect x={-100} y={-100} width={800} height={800} fill="#dcecf8" />
    <Escalator f={12} brushHL={1} />
    <ellipse cx={110} cy={400} rx={56} ry={110} fill="none" stroke="#ff2a1a" strokeWidth={10} transform="rotate(14 110 400)" />
  </Svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#dcecf8" }}>
      <div style={{ position: "absolute", right: 0 }}><CircleArt w={620} h={720} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,20,40,0.9) 0%, rgba(10,20,40,0.65) 45%, rgba(10,20,40,0) 60%)" }} />
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#fff" size={124}>이 솔,</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={124}>닦는 거 아님</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#dcecf8" }}>
      <div style={{ position: "absolute", top: 560 }}><CircleArt w={1080} h={1360} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,20,40,0.92) 0%, rgba(10,20,40,0.7) 26%, rgba(10,20,40,0) 38%)" }} />
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={150}>이 솔,</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={150}>닦는 거 아님</Big>
      </div>
    </AbsoluteFill>
  );

// 2) contrast: without brush (shoe pulled in) vs with brush (stopped)
const Pane: React.FC<{ brush: boolean; w: number; h: number }> = ({ brush, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
    <Svg w={w} h={h} vb="165 235 360 240">
      <Section f={0} brush={brush ? 1 : 0} brushHL={brush ? 1 : 0} shoeX={brush ? 292 : 372} pull={brush ? 0 : 0.7} />
      {brush ? <Shield x={262} y={268} s={0.6} /> : <XMark x={262} y={268} s={0.6} />}
    </Svg>
    <div style={{ position: "absolute", bottom: 20, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.14, color: "#fff", background: brush ? "#2f9e44" : "#e8473a", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{brush ? "솔 있으면" : "솔 없으면"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}>
        <Pane brush={false} w={636} h={570} />
        <Pane brush w={636} h={570} />
      </div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}>
        <Big color="#ffd400" size={112}>이 솔의 진짜 정체</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}>
        <Pane brush={false} w={1080} h={725} />
        <Pane brush w={1080} h={725} />
      </div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>이 솔의</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={160}>진짜 정체</Big>
      </div>
    </AbsoluteFill>
  );

// 3) concreteness: a single big number
const NumArt: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <Svg w={w} h={h} vb={`${GAP.x0 - 120} ${GAP.top - 120} 260 260`}>
    <Section f={0} brush={0} shoe={0} />
    <circle cx={GAP.x0 + 6} cy={GAP.top + 20} r={34} fill="none" stroke="#ff2a1a" strokeWidth={7} />
  </Svg>
);
const NumberV: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", right: 30, top: 60, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}><NumArt w={560} h={600} /></div>
      <div style={{ position: "absolute", left: 50, top: 90 }}>
        <Big color="#ff2a1a" size={230}>4mm</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={90}>이 틈이</Big>
        <div style={{ height: 10 }} />
        <Big color="#fff" size={90}>위험한 이유</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 120, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#ff2a1a" size={300}>4mm</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={110}>이 틈이 위험한 이유</Big>
      </div>
      <div style={{ position: "absolute", left: 90, top: 860, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><NumArt w={900} h={900} /></div>
    </AbsoluteFill>
  );

export const EscalatorThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <NumberV o={o} />;
