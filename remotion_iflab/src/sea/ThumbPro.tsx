import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Globe } from "./Sea";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const G: React.FC<{ size: number; water: number; ring?: boolean; heat?: number }> = ({ size, water, ring, heat = 0 }) => (
  <svg width={size} height={size} viewBox="-400 -400 800 800" style={{ display: "block" }}>
    <Globe water={water} f={0} heat={heat} />
    {ring && <circle r={372} fill="none" stroke="#ff2a1a" strokeWidth={18} />}
  </svg>
);
const space = "radial-gradient(circle at 70% 50%, #1e2d55, #0b1328 70%)";
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: space }}>
      <div style={{ position: "absolute", right: 40, top: 30 }}><G size={660} water={0} ring /></div>
      <div style={{ position: "absolute", left: 50, top: 160 }}>
        <Big color="#fff" size={116}>바다가</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={122}>사라지면?</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: space }}>
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={150}>바다가</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={170}>사라지면?</Big>
      </div>
      <div style={{ position: "absolute", left: 90, top: 760 }}><G size={900} water={0} ring /></div>
    </AbsoluteFill>
  );
const Compare: React.FC<{ o: Orient }> = ({ o }) => {
  const lab = (t: string, c: string, fs: number) => <div style={{ fontFamily: TITLE, fontSize: fs, color: "#fff", background: c, padding: "2px 26px", borderRadius: 16, border: "6px solid #000", display: "inline-block" }}>{t}</div>;
  return o === "h" ? (
    <AbsoluteFill style={{ background: space }}>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>바다 없는 지구</Big></div>
      <div style={{ position: "absolute", top: 160, left: 40, textAlign: "center" }}><G size={480} water={1} /><div style={{ marginTop: -30 }}>{lab("지금 지구", "#2f9e44", 52)}</div></div>
      <div style={{ position: "absolute", top: 160, right: 40, textAlign: "center" }}><G size={480} water={0} heat={0.6} /><div style={{ marginTop: -30 }}>{lab("바다 없는 지구", "#e8321f", 52)}</div></div>
      <div style={{ position: "absolute", top: 340, width: "100%", textAlign: "center" }}><Big color="#fff" size={90}>→</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: space }}>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>만약 바다가</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>없어진다면?</Big>
      </div>
      <div style={{ position: "absolute", top: 520, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <G size={600} water={1} />{lab("지금 지구", "#2f9e44", 60)}
        <G size={600} water={0} heat={0.6} />{lab("바다 없는 지구", "#e8321f", 60)}
      </div>
    </AbsoluteFill>
  );
};
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 130 }}>
        <Big color="#fff" size={96}>숨 쉬는 산소의</Big>
        <div style={{ height: 24 }} />
        <Big color="#ff2a1a" size={190}>50%</Big>
      </div>
      <div style={{ position: "absolute", right: 40, top: 110 }}><G size={500} water={1} /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 180, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>산소의 절반은</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={220}>바다</Big>
      </div>
      <div style={{ position: "absolute", left: 140, top: 860 }}><G size={800} water={1} /></div>
    </AbsoluteFill>
  );
export const SeaThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Num o={o} />;
