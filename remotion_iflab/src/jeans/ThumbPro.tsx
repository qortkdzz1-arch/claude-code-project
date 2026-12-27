import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { JeansFront, Watch } from "./Jeans";
import { Check, XMark } from "../sanxia/Sanxia";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Svg: React.FC<{ w: number; h: number; vb: string; children: React.ReactNode }> = ({ w, h, vb, children }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>{children}</svg>
);
const PocketArt: React.FC<{ w: number; h: number; vb: string; watch?: boolean; id: string }> = ({ w, h, vb, watch, id }) => (
  <Svg w={w} h={h} vb={vb}>
    <JeansFront id={id} glow={1}>
      {watch && <Watch x={650} y={560} s={0.85} />}
    </JeansFront>
    {!watch && <circle cx={650} cy={910} r={190} fill="none" stroke="#ff2a1a" strokeWidth={16} />}
  </Svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#1c2b44" }}>
      <div style={{ position: "absolute", right: 0 }}><PocketArt id="ch" w={640} h={720} vb="380 640 540 607" /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,20,34,0.96) 0%, rgba(12,20,34,0.7) 45%, rgba(12,20,34,0) 58%)" }} />
      <div style={{ position: "absolute", left: 50, top: 160 }}>
        <Big color="#fff" size={112}>이 주머니,</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={118}>동전용 아님</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#1c2b44" }}>
      <div style={{ position: "absolute", top: 560 }}><PocketArt id="cv" w={1080} h={1360} vb="420 640 460 579" /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,34,0.96) 0%, rgba(12,20,34,0.7) 26%, rgba(12,20,34,0) 35%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={140}>이 주머니,</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={150}>동전용 아님</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ watch: boolean; w: number; h: number; id: string }> = ({ watch, w, h, id }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
    <Svg w={w} h={h} vb="440 640 420 420">
      <JeansFront id={id}>
        {watch ? <Watch x={650} y={600} s={0.85} /> : <g><circle cx={650} cy={600} r={44} fill="#d9d9d9" stroke="#8a8a8a" strokeWidth={6} /></g>}
      </JeansFront>
    </Svg>
    <svg width={Math.min(w, h) * 0.26} height={Math.min(w, h) * 0.26} viewBox="-80 -80 160 160" style={{ position: "absolute", top: 24, right: 24 }}>{watch ? <Check x={0} y={0} s={1} /> : <XMark x={0} y={0} s={1} />}</svg>
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.13, color: "#fff", background: watch ? "#2f9e44" : "#e8321f", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{watch ? "시계" : "동전"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane id="a" watch={false} w={636} h={570} /><Pane id="b" watch w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>작은 주머니의 정체</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane id="c" watch={false} w={1080} h={725} /><Pane id="d" watch w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>청바지 작은 주머니</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>진짜 정체</Big>
      </div>
    </AbsoluteFill>
  );
const Word: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", right: 60, top: 70, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}><PocketArt id="wh" watch w={440} h={560} vb="460 600 380 484" /></div>
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#ff2a1a" size={170}>시계용</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={92}>이었다</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 140, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#ff2a1a" size={250}>시계용</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={120}>이었다</Big>
      </div>
      <div style={{ position: "absolute", left: 170, top: 800, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><PocketArt id="wv" watch w={740} h={960} vb="460 600 380 493" /></div>
    </AbsoluteFill>
  );
export const JeansThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Word o={o} />;
