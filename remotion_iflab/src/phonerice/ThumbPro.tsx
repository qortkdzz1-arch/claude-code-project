import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Check, PhoneG, RiceBin, XMark } from "./PhoneRice";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Svg: React.FC<{ w: number; h: number; vb: string; children: React.ReactNode }> = ({ w, h, vb, children }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>{children}</svg>
);
const Bin: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <Svg w={w} h={h} vb="80 360 920 920">
    <RiceBin f={40} t0={0} cover={0.35} />
    <circle cx={540} cy={820} r={330} fill="none" stroke="#ff2a1a" strokeWidth={26} />
    <line x1={310} y1={590} x2={770} y2={1050} stroke="#ff2a1a" strokeWidth={26} />
  </Svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#2a1a10" }}>
      <div style={{ position: "absolute", right: 0 }}><Bin w={640} h={720} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(20,10,5,0.95) 0%, rgba(20,10,5,0.7) 45%, rgba(20,10,5,0) 58%)" }} />
      <div style={{ position: "absolute", left: 50, top: 160 }}>
        <Big color="#fff" size={120}>쌀통에</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={120}>넣지 마세요</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#2a1a10" }}>
      <div style={{ position: "absolute", top: 620 }}><Bin w={1080} h={1300} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,10,5,0.95) 0%, rgba(20,10,5,0.7) 28%, rgba(20,10,5,0) 40%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={150}>쌀통에</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={150}>넣지 마세요</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ good: boolean; w: number; h: number }> = ({ good, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden", background: good ? "#dff3e4" : "#fbe3df" }}>
    <Svg w={w} h={h} vb="140 330 800 800">
      {good ? (
        <g>
          <path d="M260 1100 Q260 960 400 940 L700 940 Q820 950 820 1060 L820 1140 L260 1140Z" fill="#f2c9a0" stroke="#d9a77c" strokeWidth={6} />
          <PhoneG x={540} y={660} rot={180} s={0.8} />
          {[0, 1, 2].map((i) => <path key={i} d={`M${520 + i * 20} ${880 + i * 30} q10 20 0 30 q-10 -10 0 -30Z`} fill="#3f9be8" transform="scale(1)" />)}
        </g>
      ) : (
        <g>
          <path d="M300 760 Q540 700 780 760 L740 1000 Q540 1060 340 1000Z" fill="#e9dfc6" stroke="#b7a983" strokeWidth={6} />
          <PhoneG x={540} y={720} rot={-10} s={0.7} />
        </g>
      )}
    </Svg>
    <svg width={Math.min(w, h) * 0.26} height={Math.min(w, h) * 0.26} viewBox="-80 -80 160 160" style={{ position: "absolute", top: 24, left: 24 }}>{good ? <Check x={0} y={0} s={1} /> : <XMark x={0} y={0} s={1} />}</svg>
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.13, color: "#fff", background: good ? "#2f9e44" : "#e8473a", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{good ? "톡톡 털기" : "쌀통"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane good={false} w={636} h={570} /><Pane good w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>물에 빠진 폰 정답</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane good={false} w={1080} h={725} /><Pane good w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>물에 빠진 폰</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={160}>정답은?</Big>
      </div>
    </AbsoluteFill>
  );
const NumberV: React.FC<{ o: Orient }> = ({ o }) => {
  const phone = (w: number, h: number) => (
    <Svg w={w} h={h} vb="290 330 500 560"><rect x={0} y={0} width={1080} height={1200} fill="#cfe8f8" /><PhoneG x={540} y={610} s={1} rot={8} /><XMark x={690} y={420} s={0.9} /></Svg>
  );
  return o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", right: 40, top: 70, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}>{phone(480, 580)}</div>
      <div style={{ position: "absolute", left: 50, top: 100 }}>
        <Big color="#ff2a1a" size={230}>30분</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={92}>충전 금지</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 120, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#ff2a1a" size={300}>30분</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={120}>충전 금지</Big>
      </div>
      <div style={{ position: "absolute", left: 140, top: 820, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}>{phone(800, 900)}</div>
    </AbsoluteFill>
  );
};
export const PhoneRiceThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <NumberV o={o} />;
