import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Face } from "./AgeTaste";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const F: React.FC<{ w: number; h: number; m: number; tofu?: number }> = ({ w, h, m, tofu = 0 }) => (
  <svg width={w} height={h} viewBox="-260 -300 520 680" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}><Face m={m} tofu={tofu} /></svg>
);
const Card: React.FC<{ m: number; age: string; w: number; h: number; c: string; tofu?: number }> = ({ m, age, w, h, c, tofu }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden", background: "#fff", borderRadius: 24, border: `8px solid ${c}` }}>
    <F w={w - 16} h={h - 16} m={m} tofu={tofu} />
    <div style={{ position: "absolute", bottom: 14, width: "100%", textAlign: "center" }}>
      <span style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.16, color: "#fff", background: c, padding: "0 20px", borderRadius: 14, border: "5px solid #000" }}>{age}</span>
    </div>
  </div>
);
const bg = "radial-gradient(circle at 70% 50%, #ffe3ec, #ff9ab8 80%)";
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", left: 50, top: 70 }}>
        <Big color="#fff" size={96}>나이별로 다른</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={110}>남자 얼굴 취향</Big>
      </div>
      <div style={{ position: "absolute", left: 50, top: 340, display: "flex", gap: 24 }}>
        <Card m={0} age="10대" w={370} h={350} c="#5aa3e0" /><Card m={1} age="20·30대" w={370} h={350} c="#ff5c8a" /><Card m={0.1} age="50대+" w={370} h={350} c="#8e7cc3" />
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>나이별로 다른</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={140}>남자 얼굴 취향</Big>
      </div>
      <div style={{ position: "absolute", top: 560, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <Card m={0} age="10대" w={560} h={400} c="#5aa3e0" /><Card m={1} age="20·30대" w={560} h={400} c="#ff5c8a" /><Card m={0.1} age="50대+" w={560} h={400} c="#8e7cc3" />
      </div>
    </AbsoluteFill>
  );
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={104}>결혼 상대는 이쪽</Big></div>
      <div style={{ position: "absolute", top: 150, left: 40, display: "flex", gap: 40 }}>
        <Card m={1} age="조각미남" w={580} h={540} c="#5b636d" /><Card m={0} tofu={1} age="두부상 ✓" w={580} h={540} c="#ff5c8a" />
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>요즘 결혼 상대</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>조각 vs 두부</Big>
      </div>
      <div style={{ position: "absolute", top: 470, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <Card m={1} age="조각미남" w={760} h={680} c="#5b636d" /><Card m={0} tofu={1} age="두부상 ✓" w={760} h={680} c="#ff5c8a" />
      </div>
    </AbsoluteFill>
  );
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: bg }}>
      <div style={{ position: "absolute", left: 50, top: 120 }}>
        <Big color="#fff" size={96}>여자가 꼽은 1위</Big>
        <div style={{ height: 24 }} />
        <Big color="#ff2a1a" size={200}>어깨 48%</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: bg }}>
      <div style={{ position: "absolute", top: 300, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>여자가 꼽은</Big>
        <div style={{ height: 24 }} />
        <Big color="#fff" size={110}>남자 몸 1위</Big>
        <div style={{ height: 60 }} />
        <Big color="#ff2a1a" size={260}>어깨</Big>
        <div style={{ height: 40 }} />
        <Big color="#ffd400" size={180}>48.4%</Big>
      </div>
    </AbsoluteFill>
  );
export const AgeTasteThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Num o={o} />;
