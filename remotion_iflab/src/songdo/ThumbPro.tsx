import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Section, Tower } from "./Songdo";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const Sec: React.FC<{ w: number; h: number; vb: string; mode: "drain" | "sink" | "pile"; ring?: boolean }> = ({ w, h, vb, mode, ring }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: "#bfe0f5" }}>
    {mode === "drain" && <Section f={20} drains={1} mound={0.8} flow={1} squeeze={0.5} wet={0.6} />}
    {mode === "sink" && <><Section f={0} /><Tower x={540} base={840} h={360} tilt={9} w={200} /></>}
    {mode === "pile" && <><Section f={0} wet={0.25} squeeze={1} />{[400, 470, 540, 610, 680].map((x) => <rect key={x} x={x - 12} y={760} width={24} height={500} fill="#b9c2cb" stroke="#5b636d" strokeWidth={4} />)}<Tower x={540} base={760} h={400} w={340} /></>}
    {ring && <ellipse cx={540} cy={960} rx={470} ry={230} fill="none" stroke="#ff2a1a" strokeWidth={14} />}
  </svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 0 }}><Sec w={700} h={720} vb="40 520 1000 1030" mode="drain" ring /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 40%, rgba(12,20,30,0) 50%)" }} />
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#fff" size={104}>갯벌 위 송도</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={116}>땅의 비밀</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 560 }}><Sec w={1080} h={1360} vb="40 400 1000 1260" mode="drain" ring /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 26%, rgba(12,20,30,0) 35%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={130}>갯벌 위 도시</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={160}>송도의 비밀</Big>
      </div>
    </AbsoluteFill>
  );
const Pane: React.FC<{ ok: boolean; w: number; h: number }> = ({ ok, w, h }) => (
  <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
    <Sec w={w} h={h} vb="140 400 800 880" mode={ok ? "pile" : "sink"} />
    <div style={{ position: "absolute", bottom: 24, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.12, color: "#fff", background: ok ? "#2f9e44" : "#e8321f", padding: "2px 26px", borderRadius: 16, border: "6px solid #000" }}>{ok ? "말뚝 + 물 빼기" : "그냥 지으면"}</div>
    </div>
  </div>
);
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}><Pane ok={false} w={636} h={570} /><Pane ok w={636} h={570} /></div>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>진흙 위에 빌딩?</Big></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}><Pane ok={false} w={1080} h={725} /><Pane ok w={1080} h={725} /></div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>갯벌 위 빌딩</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>안 무너질까?</Big>
      </div>
    </AbsoluteFill>
  );
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 130 }}>
        <Big color="#ff2a1a" size={150}>PBD 공법</Big>
        <div style={{ height: 24 }} />
        <Big color="#fff" size={90}>송도를 지탱한 기술</Big>
      </div>
      <div style={{ position: "absolute", right: 50, top: 70, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}><Sec w={420} h={560} vb="200 560 680 900" mode="drain" /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 180, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>송도를 지탱한</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={200}>PBD 공법</Big>
      </div>
      <div style={{ position: "absolute", left: 140, top: 900, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><Sec w={800} h={900} vb="140 520 800 900" mode="drain" /></div>
    </AbsoluteFill>
  );
export const SongdoThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Num o={o} />;
