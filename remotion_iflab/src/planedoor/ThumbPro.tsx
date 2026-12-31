import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Apron, Belt, FuelTruck, Jetway, LD, PlaneTop } from "./PlaneDoor";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Art: React.FC<{ w: number; h: number; vb: string; ring?: boolean; work?: boolean }> = ({ w, h, vb, ring = true, work = true }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
    <Apron />
    <Jetway />
    <PlaneTop doorGlow={1} />
    {work && <><FuelTruck /><Belt f={20} /></>}
    {ring && <circle cx={LD.x} cy={LD.y} r={80} fill="none" stroke="#ff2a1a" strokeWidth={14} />}
  </svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 0 }}><Art w={660} h={720} vb="160 360 720 785" /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 44%, rgba(12,20,30,0) 56%)" }} />
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#fff" size={108}>비행기는 왜</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={124}>왼쪽만?</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 560 }}><Art w={1080} h={1360} vb="140 340 800 1007" /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 26%, rgba(12,20,30,0) 35%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={140}>비행기는 왜</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={170}>왼쪽만?</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ left: boolean; w: number; h: number }> = ({ left, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden", background: left ? "#dbe9f8" : "#fbe7d3" }}>
    <svg width={w} height={h} viewBox={left ? "-60 380 760 600" : "380 500 760 600"} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
      <Apron /><Jetway /><PlaneTop doorGlow={left ? 1 : 0} rightGlow={left ? 0 : 1} /><FuelTruck /><Belt f={20} />
    </svg>
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.13, color: "#fff", background: left ? "#2f7fd8" : "#f08a24", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{left ? "왼쪽 = 승객" : "오른쪽 = 작업"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane left w={636} h={570} /><Pane left={false} w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>비행기 문의 비밀</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane left w={1080} h={725} /><Pane left={false} w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>비행기 탈 때</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>왜 왼쪽만?</Big>
      </div>
    </AbsoluteFill>
  );
const Word: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 130 }}>
        <Big color="#ff2a1a" size={150}>시작은 배</Big>
        <div style={{ height: 24 }} />
        <Big color="#fff" size={96}>비행기 왼쪽 문</Big>
      </div>
      <div style={{ position: "absolute", right: 60, top: 170, fontSize: 300 }}>⛵</div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 200, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>비행기 왼쪽 문</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={200}>시작은 배</Big>
      </div>
      <div style={{ position: "absolute", top: 900, width: "100%", textAlign: "center", fontSize: 520 }}>⛵</div>
    </AbsoluteFill>
  );
export const PlaneDoorThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Word o={o} />;
