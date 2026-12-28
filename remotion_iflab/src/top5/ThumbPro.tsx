import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Crown, Slab } from "../crown/Crown";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const ITEMS = [["🛗", "5위"], ["🪞", "4위"], ["🚇", "3위"], ["🐦", "2위"], ["👑", "1위"]];
const Card: React.FC<{ e: string; r: string; s: number; hi?: boolean }> = ({ e, r, s, hi }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.18, background: "#fff", border: `${s * 0.05}px solid ${hi ? "#f2b134" : "#1d2b4f"}`, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", fontSize: s * 0.55 }}>
    {e}
    <div style={{ position: "absolute", top: -s * 0.12, left: -s * 0.12, fontFamily: TITLE, fontSize: s * 0.2, color: "#fff", background: hi ? "#f2b134" : "#e8321f", borderRadius: 999, padding: `0 ${s * 0.06}px`, border: "4px solid #000" }}>{r}</div>
  </div>
);
const CrownArt: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <svg width={w} height={h} viewBox="-300 -360 600 680" preserveAspectRatio="xMidYMid slice" style={{ display: "block", background: "#9fd0f5" }}>
    <Slab floors={8} /><Crown h={280} />
    <ellipse cx={0} cy={-140} rx={260} ry={200} fill="none" stroke="#ff2a1a" strokeWidth={14} />
  </svg>
);
const Circle: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", right: 0 }}><CrownArt w={560} h={720} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,20,30,0.96) 0%, rgba(12,20,30,0.85) 50%, rgba(12,20,30,0) 58%)" }} />
      <div style={{ position: "absolute", left: 50, top: 90 }}>
        <Big color="#fff" size={92}>건물 속 비밀</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={150}>TOP 5</Big>
        <div style={{ height: 24 }} />
        <Big color="#ff6b6b" size={80}>1위 충격</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#14202e" }}>
      <div style={{ position: "absolute", top: 160, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={124}>건물 속 비밀</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={190}>TOP 5</Big>
      </div>
      <div style={{ position: "absolute", left: 140, top: 720, borderRadius: 40, overflow: "hidden", border: "10px solid #000" }}><CrownArt w={800} h={1000} /></div>
    </AbsoluteFill>
  );
const Grid: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #fff6e6, #ffd89a)" }}>
      <div style={{ position: "absolute", top: 30, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#1d2b4f" size={96}>알고 보면 이유 있는 것</Big></div>
      <div style={{ position: "absolute", top: 260, width: "100%", display: "flex", justifyContent: "center", gap: 36 }}>
        {ITEMS.map(([e, r], i) => <Card key={i} e={e} r={r} s={200} hi={i === 4} />)}
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 60%, #fff6e6, #ffd89a)" }}>
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center" }}>
        <Big color="#1d2b4f" size={110}>알고 보면</Big>
        <div style={{ height: 14 }} />
        <Big color="#e8321f" size={130}>이유 있는 것</Big>
      </div>
      <div style={{ position: "absolute", top: 640, width: "100%", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 60, padding: "0 80px" }}>
        {ITEMS.map(([e, r], i) => <Card key={i} e={e} r={r} s={i === 4 ? 360 : 260} hi={i === 4} />)}
      </div>
    </AbsoluteFill>
  );
const Num: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 75% 55%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", left: 50, top: 120 }}>
        <Big color="#fff" size={96}>5개 중에</Big>
        <div style={{ height: 24 }} />
        <Big color="#ff2a1a" size={150}>몇 개 알아?</Big>
      </div>
      <div style={{ position: "absolute", right: 70, top: 200, display: "grid", gridTemplateColumns: "repeat(2, 150px)", gap: 24 }}>
        {ITEMS.slice(1).map(([e, r], i) => <Card key={i} e={e} r={r} s={150} hi={i === 3} />)}
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff1b8, #ffcf3a 60%, #e8a400)" }}>
      <div style={{ position: "absolute", top: 200, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Big color="#fff" size={120}>5개 중에</Big>
        <div style={{ height: 40 }} />
        <Big color="#ff2a1a" size={200}>몇 개 알아?</Big>
      </div>
      <div style={{ position: "absolute", top: 1000, width: "100%", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 40, padding: "0 120px" }}>
        {ITEMS.map(([e, r], i) => <Card key={i} e={e} r={r} s={240} hi={i === 4} />)}
      </div>
    </AbsoluteFill>
  );
export const Top5ThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Circle o={o} /> : variant === "compare" ? <Grid o={o} /> : <Num o={o} />;
