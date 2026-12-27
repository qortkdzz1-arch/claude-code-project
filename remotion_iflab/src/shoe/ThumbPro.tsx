import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { ShoeSide, TOP } from "./Shoe";
import { Check, XMark } from "../sanxia/Sanxia";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Svg: React.FC<{ w: number; h: number; vb: string; bg?: string; children: React.ReactNode }> = ({ w, h, vb, bg = "#dfe9f2", children }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: bg }}>{children}</svg>
);
const Art: React.FC<{ w: number; h: number; vb: string; loop?: number; ring?: boolean }> = ({ w, h, vb, loop = 0, ring = true }) => (
  <Svg w={w} h={h} vb={vb}>
    <ShoeSide glow={1} loop={loop} />
    {ring && <circle cx={TOP.x} cy={TOP.y} r={70} fill="none" stroke="#ff2a1a" strokeWidth={12} />}
  </Svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 0 }}><Art w={660} h={720} vb="250 520 560 611" /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 44%, rgba(12,20,30,0) 56%)" }} />
      <div style={{ position: "absolute", left: 50, top: 160 }}>
        <Big color="#fff" size={116}>이 구멍,</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={118}>장식 아님</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 560 }}><Art w={1080} h={1360} vb="280 480 520 655" /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 26%, rgba(12,20,30,0) 35%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={140}>운동화 이 구멍,</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={160}>장식 아님</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ lock: boolean; w: number; h: number }> = ({ lock, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
    <Svg w={w} h={h} vb="180 520 760 600" bg={lock ? "#dff3e4" : "#fbe3df"}><ShoeSide glow={lock ? 1 : 0} loop={lock ? 1 : 0} /></Svg>
    <svg width={Math.min(w, h) * 0.26} height={Math.min(w, h) * 0.26} viewBox="-80 -80 160 160" style={{ position: "absolute", top: 24, right: 24 }}>{lock ? <Check x={0} y={0} s={1} /> : <XMark x={0} y={0} s={1} />}</svg>
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.12, color: "#fff", background: lock ? "#2f9e44" : "#e8321f", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{lock ? "꿰면 꽉" : "비우면 헐렁"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane lock={false} w={636} h={570} /><Pane lock w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>맨 위 구멍의 비밀</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane lock={false} w={1080} h={725} /><Pane lock w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>운동화 맨 위 구멍</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>이렇게 쓴다</Big>
      </div>
    </AbsoluteFill>
  );
const Word: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", right: 50, top: 80, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}><Art w={480} h={540} vb="300 520 420 473" loop={1} ring={false} /></div>
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#ff2a1a" size={170}>물집 끝</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={92}>구멍 1개로</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 140, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#ff2a1a" size={240}>물집 끝</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={120}>구멍 1개로</Big>
      </div>
      <div style={{ position: "absolute", left: 140, top: 800, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><Art w={800} h={960} vb="300 480 440 528" loop={1} ring={false} /></div>
    </AbsoluteFill>
  );
export const ShoeThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Word o={o} />;
