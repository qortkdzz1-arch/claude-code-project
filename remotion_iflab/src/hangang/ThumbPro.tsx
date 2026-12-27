import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Aerial } from "./Hangang";
import { Check, XMark } from "../sanxia/Sanxia";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Map: React.FC<{ w: number; h: number; vb: string; water: number; ring?: boolean }> = ({ w, h, vb, water, ring }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
    <Aerial water={water} f={0} />
    {ring && <ellipse cx={540} cy={880} rx={300} ry={170} fill="none" stroke="#ff2a1a" strokeWidth={16} />}
  </svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 0 }}><Map w={720} h={720} vb="190 530 700 700" water={0} ring /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 40%, rgba(12,20,30,0) 52%)" }} />
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#fff" size={112}>한강이</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={122}>사라지면?</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 560 }}><Map w={1080} h={1360} vb="240 520 600 755" water={0} ring /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 26%, rgba(12,20,30,0) 35%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={150}>한강이</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={170}>사라지면?</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ full: boolean; w: number; h: number }> = ({ full, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
    <Map w={w} h={h} vb="190 640 700 480" water={full ? 1 : 0} />
    <svg width={Math.min(w, h) * 0.26} height={Math.min(w, h) * 0.26} viewBox="-80 -80 160 160" style={{ position: "absolute", top: 24, right: 24 }}>{full ? <Check x={0} y={0} s={1} /> : <XMark x={0} y={0} s={1} />}</svg>
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.12, color: "#fff", background: full ? "#2f9e44" : "#e8321f", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{full ? "지금 서울" : "한강 없는 서울"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane full w={636} h={570} /><Pane full={false} w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>한강이 마르면?</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane full w={1080} h={725} /><Pane full={false} w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={130}>만약 한강이</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>마른다면?</Big>
      </div>
    </AbsoluteFill>
  );
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 120 }}>
        <Big color="#ff2a1a" size={190}>2600만</Big>
        <div style={{ height: 24 }} />
        <Big color="#fff" size={96}>명의 물이 끊긴다</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 200, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>한강 사라지면</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={230}>2600만</Big>
        <div style={{ height: 30 }} />
        <Big color="#fff" size={110}>명 단수</Big>
      </div>
      <div style={{ position: "absolute", left: 140, top: 1060, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><Map w={800} h={700} vb="240 640 600 525" water={0} /></div>
    </AbsoluteFill>
  );
export const HangangThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Num o={o} />;
