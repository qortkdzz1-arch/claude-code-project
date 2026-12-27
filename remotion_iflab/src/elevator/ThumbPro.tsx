import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { ChairSide, Check, Interior, Person, XMark } from "./Elevator";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Svg: React.FC<{ w: number; h: number; vb: string; children: React.ReactNode }> = ({ w, h, vb, children }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>{children}</svg>
);
const Mirror: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <Svg w={w} h={h} vb="140 380 800 900">
    <Interior f={10} reflect={<Person x={450} y={1120} s={0.85} body="#59b36a" />}>
      <Person x={330} y={1440} s={1.25} body="#59b36a" back />
    </Interior>
    <ellipse cx={540} cy={760} rx={300} ry={330} fill="none" stroke="#ff2a1a" strokeWidth={22} />
  </Svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#1a2233" }}>
      <div style={{ position: "absolute", right: 0 }}><Mirror w={640} h={720} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,20,40,0.95) 0%, rgba(10,20,40,0.7) 45%, rgba(10,20,40,0) 58%)" }} />
      <div style={{ position: "absolute", left: 50, top: 160 }}>
        <Big color="#fff" size={116}>이 거울,</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={116}>얼굴용 아님</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#1a2233" }}>
      <div style={{ position: "absolute", top: 600 }}><Mirror w={1080} h={1320} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,20,40,0.95) 0%, rgba(10,20,40,0.7) 27%, rgba(10,20,40,0) 38%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={150}>이 거울,</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={150}>얼굴용 아님</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ good: boolean; w: number; h: number }> = ({ good, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden", background: good ? "#dff3e4" : "#fbe3df" }}>
    <Svg w={w} h={h} vb="140 520 800 700">
      <rect x={120} y={420} width={840} height={760} fill="#f4f6f8" stroke="#5b636d" strokeWidth={14} />
      <rect x={106} y={520} width={28} height={660} fill="#9aa5b1" />
      {good && <rect x={930} y={560} width={24} height={420} fill="#9fd3f5" stroke="#5aa0cc" strokeWidth={4} />}
      <ChairSide x={560} y={1180} s={1.05} dir={1} />
      {good ? <line x1={490} y1={815} x2={930} y2={760} stroke="#ffb400" strokeWidth={12} strokeDasharray="26 14" /> : <rect x={134} y={434} width={330} height={746} fill="#0b1020" opacity={0.7} />}
      {good && <line x1={930} y1={760} x2={140} y2={900} stroke="#ffb400" strokeWidth={12} strokeDasharray="26 14" />}
    </Svg>
    <svg width={Math.min(w, h) * 0.26} height={Math.min(w, h) * 0.26} viewBox="-80 -80 160 160" style={{ position: "absolute", top: 24, right: 24 }}>{good ? <Check x={0} y={0} s={1} /> : <XMark x={0} y={0} s={1} />}</svg>
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.13, color: "#fff", background: good ? "#2f9e44" : "#e8473a", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{good ? "거울 있으면" : "거울 없으면"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane good={false} w={636} h={570} /><Pane good w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>거울의 진짜 이유</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane good={false} w={1080} h={725} /><Pane good w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>엘리베이터 거울</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>진짜 이유</Big>
      </div>
    </AbsoluteFill>
  );
const Eye: React.FC<{ o: Orient }> = ({ o }) => {
  const art = (w: number, h: number) => (
    <Svg w={w} h={h} vb="140 520 800 700">
      <rect x={0} y={0} width={1200} height={1400} fill="#eef4fa" />
      <rect x={120} y={420} width={840} height={760} fill="#f4f6f8" stroke="#5b636d" strokeWidth={14} />
      <rect x={930} y={560} width={24} height={420} fill="#9fd3f5" stroke="#5aa0cc" strokeWidth={4} />
      <ChairSide x={560} y={1180} s={1.05} dir={1} />
      <line x1={490} y1={815} x2={930} y2={760} stroke="#ffb400" strokeWidth={14} strokeDasharray="26 14" />
      <line x1={930} y1={760} x2={140} y2={900} stroke="#ffb400" strokeWidth={14} strokeDasharray="26 14" />
    </Svg>
  );
  return o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", right: 30, top: 80, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}>{art(600, 520)}</div>
      <div style={{ position: "absolute", left: 50, top: 130 }}>
        <Big color="#fff" size={110}>뒤를 보는</Big>
        <div style={{ height: 20 }} />
        <Big color="#ff2a1a" size={170}>눈 👀</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 140, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={140}>뒤를 보는</Big>
        <div style={{ height: 20 }} />
        <Big color="#ff2a1a" size={220}>눈 👀</Big>
      </div>
      <div style={{ position: "absolute", left: 60, top: 860, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}>{art(960, 840)}</div>
    </AbsoluteFill>
  );
};
export const ElevatorThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Eye o={o} />;
