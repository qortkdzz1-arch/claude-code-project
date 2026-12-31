import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Man } from "./FirstLook";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const M: React.FC<{ w: number; h: number; neat: boolean; ring?: boolean; glow?: boolean }> = ({ w, h, neat, ring, glow = true }) => (
  <svg width={w} height={h} viewBox="-280 -300 560 720" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>
    <Man hair={neat ? 1 : 0} shirt={neat ? 1 : 0} smile={neat ? 1 : -0.6} glow={neat && glow ? 1 : 0} />
    {ring && <ellipse cx={0} cy={30} rx={110} ry={70} fill="none" stroke="#ff2a1a" strokeWidth={12} />}
  </svg>
);
const pink = "radial-gradient(circle at 70% 50%, #ffe3ec, #ff9ab8 80%)";
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 30, top: 0 }}><M w={600} h={720} neat ring glow={false} /></div>
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#fff" size={104}>잘생김보다</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={120}>이게 먼저</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={130}>여자가 남자 볼 때</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={160}>얼굴보다 이것</Big>
      </div>
      <div style={{ position: "absolute", left: 90, top: 640 }}><M w={900} h={1160} neat ring glow={false} /></div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ neat: boolean; w: number; h: number }> = ({ neat, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden", background: neat ? "#dff3e4" : "#ececec" }}>
    <M w={w} h={h} neat={neat} />
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.12, color: "#fff", background: neat ? "#2f9e44" : "#5b636d", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{neat ? "관리 후" : "관리 전"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane neat={false} w={636} h={570} /><Pane neat w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>얼굴 그대로인데?</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane neat={false} w={1080} h={725} /><Pane neat w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>같은 얼굴인데</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>이게 다르다</Big>
      </div>
    </AbsoluteFill>
  );
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: pink }}>
      <div style={{ position: "absolute", left: 50, top: 120 }}>
        <Big color="#ff2a1a" size={200}>0.1초</Big>
        <div style={{ height: 24 }} />
        <Big color="#fff" size={92}>첫인상 끝</Big>
      </div>
      <div style={{ position: "absolute", right: 40, top: 40, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}><M w={440} h={620} neat /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: pink }}>
      <div style={{ position: "absolute", top: 160, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>여자가 남자 판단</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={250}>0.1초</Big>
      </div>
      <div style={{ position: "absolute", left: 190, top: 860, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><M w={700} h={900} neat /></div>
    </AbsoluteFill>
  );
export const FirstLookThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Num o={o} />;
