import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Cap, Check, XMark } from "./PenCap";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Svg: React.FC<{ w: number; h: number; vb: string; children: React.ReactNode }> = ({ w, h, vb, children }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block" }}>{children}</svg>
);
const CapArt: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <Svg w={w} h={h} vb="-260 -330 520 600">
    <rect x={-400} y={-400} width={800} height={800} fill="#dce8fb" />
    <Cap x={0} y={40} s={1.5} rot={-10} glow={1} />
    <circle cx={-42} cy={-185} r={62} fill="none" stroke="#ff2a1a" strokeWidth={14} />
  </Svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#0f1a33" }}>
      <div style={{ position: "absolute", right: 0 }}><CapArt w={620} h={720} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,20,40,0.95) 0%, rgba(10,20,40,0.7) 45%, rgba(10,20,40,0) 60%)" }} />
      <div style={{ position: "absolute", left: 50, top: 160 }}>
        <Big color="#fff" size={120}>이 구멍,</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={120}>잉크용 아님</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#0f1a33" }}>
      <div style={{ position: "absolute", top: 580 }}><CapArt w={1080} h={1340} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,20,40,0.95) 0%, rgba(10,20,40,0.7) 26%, rgba(10,20,40,0) 36%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={150}>이 구멍,</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={150}>잉크용 아님</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ good: boolean; w: number; h: number }> = ({ good, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden", background: good ? "#dff3e4" : "#fbe3df" }}>
    <Svg w={w} h={h} vb="-200 -200 400 400">
      <rect x={-60} y={-260} width={120} height={520} rx={30} fill="#ffe4e1" stroke="#c25b74" strokeWidth={6} />
      <Cap x={0} y={0} s={0.7} rot={180} channel={good ? 1 : 0} />
      {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={(i % 2 ? 12 : -12)} cy={good ? -180 + i * 70 : -180 + (i % 3) * 22} r={9} fill="#1f7ad6" />)}
    </Svg>
    <svg width={Math.min(w, h) * 0.26} height={Math.min(w, h) * 0.26} viewBox="-80 -80 160 160" style={{ position: "absolute", top: 24, right: 24 }}>{good ? <Check x={0} y={0} s={1} /> : <XMark x={0} y={0} s={1} />}</svg>
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.13, color: "#fff", background: good ? "#2f9e44" : "#e8473a", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{good ? "구멍 있으면" : "구멍 없으면"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane good={false} w={636} h={570} /><Pane good w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>이 구멍의 정체</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane good={false} w={1080} h={725} /><Pane good w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>볼펜 뚜껑 구멍</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={160}>진짜 정체</Big>
      </div>
    </AbsoluteFill>
  );
const Word: React.FC<{ o: Orient }> = ({ o }) => {
  const art = (w: number, h: number) => <Svg w={w} h={h} vb="-200 -260 400 460"><rect x={-300} y={-300} width={600} height={600} fill="#dce8fb" /><Cap x={0} y={0} s={1.1} glow={1} channel={1} /></Svg>;
  return o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", right: 50, top: 60, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}>{art(460, 600)}</div>
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#ff2a1a" size={190}>숨구멍</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={92}>이었다</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 130, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#ff2a1a" size={250}>숨구멍</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={120}>이었다</Big>
      </div>
      <div style={{ position: "absolute", left: 190, top: 800, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}>{art(700, 960)}</div>
    </AbsoluteFill>
  );
};
export const PenCapThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Word o={o} />;
