import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { VSection, Palazzo } from "./Venice";
import { Section, Tower } from "../songdo/Songdo";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const V: React.FC<{ w: number; h: number; vb?: string; ring?: boolean }> = ({ w, h, vb = "100 420 900 880", ring }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: "#bfe0f5" }}>
    <VSection f={0} fric={1} />
    {ring && <ellipse cx={560} cy={1000} rx={440} ry={180} fill="none" stroke="#ff2a1a" strokeWidth={14} />}
  </svg>
);
const Sd: React.FC<{ w: number; h: number; vb?: string }> = ({ w, h, vb = "100 420 900 880" }) => (
  <svg width={w} height={h} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: "#bfe0f5" }}>
    <Section f={0} drains={1} squeeze={1} wet={0.3} />
    {[300, 360, 420, 480, 540].map((x) => <rect key={x} x={x - 13} y={760} width={26} height={490} fill="#c3cad2" stroke="#5b636d" strokeWidth={4} />)}
    <rect x={-300} y={1190} width={1680} height={8} fill="#ffd23f" />
    <Tower x={420} base={760} h={300} w={300} />
  </svg>
);
const Lab: React.FC<{ t: string; c: string; fs: number }> = ({ t, c, fs }) => <div style={{ fontFamily: TITLE, fontSize: fs, color: "#fff", background: c, padding: "2px 24px", borderRadius: 16, border: "6px solid #000", display: "inline-block" }}>{t}</div>;
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 0 }}><V w={680} h={720} ring /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 42%, rgba(12,20,30,0) 52%)" }} />
      <div style={{ position: "absolute", left: 50, top: 150 }}>
        <Big color="#fff" size={100}>베네치아 땅속</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={116}>나무 말뚝?</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 560 }}><V w={1080} h={1360} vb="100 300 900 1130" ring /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.7) 26%, rgba(12,20,30,0) 35%)" }} />
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>베네치아 땅속엔</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={150}>나무 말뚝?</Big>
      </div>
    </AbsoluteFill>
  );
const Compare: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={110}>베네치아 vs 송도</Big></div>
      <div style={{ position: "absolute", top: 150, display: "flex", gap: 8 }}>
        <div style={{ position: "relative" }}><V w={636} h={570} /><div style={{ position: "absolute", bottom: 20, width: "100%", textAlign: "center" }}><Lab t="나무 마찰말뚝" c="#9a6a3a" fs={52} /></div></div>
        <div style={{ position: "relative" }}><Sd w={636} h={570} /><div style={{ position: "absolute", bottom: 20, width: "100%", textAlign: "center" }}><Lab t="콘크리트 지지말뚝" c="#2f9e44" fs={52} /></div></div>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>진흙 위 도시</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={140}>베네치아 vs 송도</Big>
      </div>
      <div style={{ position: "absolute", top: 460, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ position: "relative" }}><V w={1080} h={725} /><div style={{ position: "absolute", bottom: 20, width: "100%", textAlign: "center" }}><Lab t="나무 마찰말뚝" c="#9a6a3a" fs={64} /></div></div>
        <div style={{ position: "relative" }}><Sd w={1080} h={725} /><div style={{ position: "absolute", bottom: 20, width: "100%", textAlign: "center" }}><Lab t="콘크리트 지지말뚝" c="#2f9e44" fs={64} /></div></div>
      </div>
    </AbsoluteFill>
  );
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 120 }}>
        <Big color="#fff" size={96}>물속 나무가</Big>
        <div style={{ height: 24 }} />
        <Big color="#ff2a1a" size={170}>수백 년</Big>
      </div>
      <svg width={420} height={600} viewBox="-210 -440 420 600" style={{ position: "absolute", right: 60, top: 60 }}><Palazzo c="#e8a87c" w={260} h={300} /><rect x={-180} y={0} width={360} height={160} fill="#7d6d5c" />{[-140, -80, -20, 40, 100].map((x) => <rect key={x} x={x} y={0} width={22} height={150} fill="#9a6a3a" />)}</svg>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 180, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={110}>물속 나무 말뚝</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={220}>수백 년</Big>
        <div style={{ height: 20 }} />
        <Big color="#fff" size={100}>안 썩는 이유</Big>
      </div>
      <svg width={760} height={900} viewBox="-210 -440 420 600" style={{ position: "absolute", left: 160, top: 900 }}><Palazzo c="#e8a87c" w={260} h={300} /><rect x={-180} y={0} width={360} height={160} fill="#7d6d5c" />{[-140, -80, -20, 40, 100].map((x) => <rect key={x} x={x} y={0} width={22} height={150} fill="#9a6a3a" />)}</svg>
    </AbsoluteFill>
  );
export const VeniceThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Compare o={o} /> : <Num o={o} />;
