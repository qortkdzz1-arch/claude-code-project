import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Crown, Slab } from "./Crown";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const T: React.FC<{ w: number; h: number; xray?: number; ring?: boolean; bg?: string }> = ({ w, h, xray = 0, ring, bg = "#9fd0f5" }) => (
  <svg width={w} height={h} viewBox="-300 -330 600 640" preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: bg }}>
    <Slab floors={8} />
    <Crown xray={xray} h={260} />
    {ring && <ellipse cx={0} cy={-130} rx={260} ry={190} fill="none" stroke="#ff2a1a" strokeWidth={14} />}
  </svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 0 }}><T w={640} h={720} ring /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 44%, rgba(12,20,30,0) 52%)" }} />
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#fff" size={104}>아파트 왕관,</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={118}>안에 뭐가?</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 560 }}><T w={1080} h={1360} ring /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 26%, rgba(12,20,30,0) 35%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={130}>아파트 꼭대기</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={160}>왕관의 정체</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ x: boolean; w: number; h: number }> = ({ x, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
    <T w={w} h={h} xray={x ? 1 : 0} bg={x ? "#0e1a2b" : "#9fd0f5"} />
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.12, color: "#fff", background: x ? "#e8321f" : "#2f9e44", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{x ? "속은 텅 빔" : "겉모습"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane x={false} w={636} h={570} /><Pane x w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>왕관 속을 열어보니</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane x={false} w={1080} h={725} /><Pane x w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>아파트 왕관 속</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>열어보니?</Big>
      </div>
    </AbsoluteFill>
  );
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 130 }}>
        <Big color="#ff2a1a" size={190}>12m</Big>
        <div style={{ height: 24 }} />
        <Big color="#fff" size={96}>높이에 안 들어감</Big>
      </div>
      <div style={{ position: "absolute", right: 50, top: 60, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}><T w={400} h={580} /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 160, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>아파트 왕관</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={260}>12m</Big>
        <div style={{ height: 30 }} />
        <Big color="#fff" size={100}>의 비밀</Big>
      </div>
      <div style={{ position: "absolute", left: 190, top: 1000, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><T w={700} h={800} /></div>
    </AbsoluteFill>
  );
export const CrownThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Num o={o} />;
