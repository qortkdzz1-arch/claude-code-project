import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Man } from "../firstlook/FirstLook";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const M: React.FC<{ w: number; h: number; ruler?: boolean; shoulder?: boolean }> = ({ w, h, ruler, shoulder }) => (
  <svg width={w} height={h} viewBox="-300 -320 600 760" preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: "linear-gradient(#ffe3ec, #ffc2d4)" }}>
    <Man smile={0.8} />
    {shoulder && <path d="M-235 300 Q-225 150 -110 128 M235 300 Q225 150 110 128" fill="none" stroke="#ff2a1a" strokeWidth={26} strokeLinecap="round" />}
    {ruler && <g><rect x={200} y={-290} width={40} height={700} rx={8} fill="#fff" stroke="#1d2b4f" strokeWidth={5} />{Array.from({ length: 14 }).map((_, i) => <line key={i} x1={200} y1={400 - i * 48} x2={i % 2 ? 214 : 224} y2={400 - i * 48} stroke="#1d2b4f" strokeWidth={4} />)}</g>}
  </svg>
);
const Q: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 0 }}><M w={600} h={720} ruler /></div>
      <div style={{ position: "absolute", left: 50, top: 120 }}>
        <Big color="#fff" size={96}>여자가 남자 볼 때</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={130}>1순위는?</Big>
      </div>
      <div style={{ position: "absolute", left: 60, bottom: 70, display: "flex", gap: 16, fontSize: 80 }}>😎 📏 💪 🏃</div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>여자가 남자 볼 때</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={170}>1순위는?</Big>
      </div>
      <div style={{ position: "absolute", top: 640 }}><M w={1080} h={1280} ruler /></div>
    </AbsoluteFill>
  );
const V: React.FC<{ o: Orient }> = ({ o }) => {
  const lab = (t: string, c: string, fs: number) => <div style={{ fontFamily: TITLE, fontSize: fs, color: "#fff", background: c, padding: "2px 22px", borderRadius: 14, border: "5px solid #000", display: "inline-block" }}>{t}</div>;
  return o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", display: "flex", gap: 8 }}><M w={636} h={720} ruler /><M w={636} h={720} shoulder /></div>
      <div style={{ position: "absolute", top: 24, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={100}>키 vs 어깨</Big></div>
      <div style={{ position: "absolute", bottom: 40, left: 40 }}>{lab("📏 키", "#ff5c8a", 60)}</div>
      <div style={{ position: "absolute", bottom: 40, right: 40 }}>{lab("💪 어깨", "#e8a21f", 60)}</div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 440, display: "flex", flexDirection: "column", gap: 10 }}><M w={1080} h={730} ruler /><M w={1080} h={730} shoulder /></div>
      <div style={{ position: "absolute", top: 110, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>여자들의 선택</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>키 vs 어깨</Big>
      </div>
    </AbsoluteFill>
  );
};
const N: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 120 }}>
        <Big color="#fff" size={96}>여자 1순위</Big>
        <div style={{ height: 20 }} />
        <Big color="#ff2a1a" size={170}>키 33%</Big>
      </div>
      <div style={{ position: "absolute", right: 50, top: 60, borderRadius: 30, overflow: "hidden", border: "8px solid #000" }}><M w={420} h={600} ruler /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 200, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={120}>여자 1순위</Big>
        <div style={{ height: 30 }} />
        <Big color="#ff2a1a" size={220}>키 33%</Big>
      </div>
      <div style={{ position: "absolute", left: 140, top: 900, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><M w={800} h={940} ruler /></div>
    </AbsoluteFill>
  );
export const WomenPickThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Q o={o} /> : variant === "compare" ? <V o={o} /> : <N o={o} />;
