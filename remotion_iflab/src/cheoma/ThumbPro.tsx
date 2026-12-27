import { AbsoluteFill } from "remotion";
import { TITLE } from "../brand";
import { Hanok, Protractor, Sun, TIP } from "./Art";

// Three thumbnail ideas, each built on one attention trigger:
//  compare: contrast effect (same house, opposite result side by side)
//  circle:  curiosity gap + gaze guidance (red circle and arrow on the one thing to look at)
//  number:  concreteness (two big numbers that beg a question)
type Variant = "compare" | "circle" | "number";
type Orient = "h" | "v";

const Big: React.FC<{ children: React.ReactNode; color: string; size: number; stroke?: number; rot?: number }> = ({ children, color, size, stroke = 0.16, rot = 0 }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * stroke}px #000`, paintOrder: "stroke fill", rotate: `${rot}deg`, filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);

const Art: React.FC<{ w: number; h?: number; children: React.ReactNode; vb?: string }> = ({ w, h, children, vb = "0 0 600 600" }) => (
  <svg width={w} height={h ?? w} viewBox={vb} preserveAspectRatio="xMidYMid slice" style={{ overflow: "hidden", fontFamily: "NotoSansKR", display: "block" }}>{children}</svg>
);

const Panel: React.FC<{ winter?: boolean; w: number; h?: number }> = ({ winter, w, h = w }) => (
  <div style={{ width: w, height: h, background: winter ? "linear-gradient(#ffe7a8,#fff6dc)" : "linear-gradient(#8fc9f5,#d9eefc)", position: "relative", overflow: "hidden" }}>
    <Art w={w} h={h} vb="-30 100 580 540">
      <g transform="translate(-40 0)">
        <Hanok />
        <Sun a={winter ? 29 : 76} f={6} label={winter ? "겨울" : "여름"} showArc={false} />
      </g>
    </Art>
    <div style={{ position: "absolute", bottom: 26, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: Math.min(w, h) * 0.13, color: "#fff", background: winter ? "#e8473a" : "#1d2b4f", padding: "2px 28px", borderRadius: 18, border: "6px solid #000" }}>{winter ? "볕 쏙" : "그늘"}</div>
    </div>
  </div>
);

const Compare: React.FC<{ o: Orient }> = ({ o }) => {
  if (o === "h")
    return (
      <AbsoluteFill style={{ background: "#111" }}>
        <div style={{ position: "absolute", top: 80, left: 0, display: "flex", gap: 8 }}>
          <Panel w={636} />
          <Panel w={636} winter />
        </div>
        <div style={{ position: "absolute", top: 18, width: "100%", display: "flex", justifyContent: "center" }}>
          <Big color="#ffd400" size={112}>같은 처마, 정반대</Big>
        </div>
        <div style={{ position: "absolute", top: 560, left: 590, width: 100, height: 100, borderRadius: 50, background: "#ffd400", border: "7px solid #000", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITLE, fontSize: 48 }}>VS</div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 450, left: 0, display: "flex", flexDirection: "column", gap: 10 }}>
        <Panel w={1080} h={730} />
        <Panel w={1080} h={730} winter />
      </div>
      <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>같은 처마</Big>
        <Big color="#ffd400" size={170}>정반대!</Big>
      </div>
      <div style={{ position: "absolute", top: 1110, left: 880, width: 140, height: 140, borderRadius: 70, background: "#ffd400", border: "9px solid #000", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITLE, fontSize: 64 }}>VS</div>
    </AbsoluteFill>
  );
};

// zoom on the eave tip with a red circle and arrow
const CircleArt: React.FC<{ w: number }> = ({ w }) => (
  <Art w={w} vb={`${TIP.x - 150} ${TIP.y - 170} 420 420`}>
    <rect x={-200} y={-200} width={1000} height={1000} fill="#cfe7fb" />
    <Hanok />
    <Protractor s={1} />
    <circle cx={TIP.x + 4} cy={TIP.y - 2} r={58} fill="none" stroke="#ff2a1a" strokeWidth={12} />
    <text x={TIP.x + 95} y={TIP.y + 105} fontFamily="BlackHanSans" fontSize={64} fill="#ff2a1a" stroke="#fff" strokeWidth={12} paintOrder="stroke">30°</text>
  </Art>
);

const Arrow: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={10} height={10}>
    <g transform={`rotate(${rot}) scale(${s})`}>
      <path d="M0 -26 H120 V-62 L200 0 L120 62 V26 H0Z" fill="#ff2a1a" stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
    </g>
  </svg>
);

const Circle: React.FC<{ o: Orient }> = ({ o }) => {
  if (o === "h")
    return (
      <AbsoluteFill style={{ background: "#cfe7fb" }}>
        <div style={{ position: "absolute", right: 0, top: 0 }}><CircleArt w={720} /></div>
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(10,20,40,0.88) 0%, rgba(10,20,40,0.6) 38%, rgba(10,20,40,0) 55%)" }} />
        <div style={{ position: "absolute", left: 50, top: 150 }}>
          <Big color="#fff" size={118}>이 길이,</Big>
          <div style={{ height: 14 }} />
          <Big color="#ffd400" size={136}>계산이었다</Big>
        </div>
        <Arrow x={600} y={250} rot={8} s={0.9} />
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ background: "#cfe7fb" }}>
      <div style={{ position: "absolute", left: -210, top: 420 }}><CircleArt w={1500} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,20,40,0.9) 0%, rgba(10,20,40,0.65) 28%, rgba(10,20,40,0) 40%)" }} />
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={140}>이 길이,</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={170}>계산이었다</Big>
      </div>
      <Arrow x={130} y={700} rot={58} s={1.2} />
    </AbsoluteFill>
  );
};

const NumberV: React.FC<{ o: Orient }> = ({ o }) => {
  const nums = (size: number, gap: number) => (
    <div style={{ display: "flex", alignItems: "center", gap }}>
      <Big color="#ff3b2f" size={size}>76°</Big>
      <Big color="#fff" size={size * 0.42}>vs</Big>
      <Big color="#3aa0ff" size={size}>29°</Big>
    </div>
  );
  const art = (w: number) => (
    <Art w={w} vb="60 120 520 520">
      <g transform="translate(-40 0)">
        <Hanok />
        <Sun a={76} f={6} rays={0.9} label="여름" showArc={false} />
        <Sun a={29} f={6} label="겨울" showArc={false} />
      </g>
    </Art>
  );
  if (o === "h")
    return (
      <AbsoluteFill style={{ background: "radial-gradient(circle at 70% 60%, #ffe9a8, #f6c453 60%, #e09a1f)" }}>
        <div style={{ position: "absolute", right: -30, top: 100 }}>{art(600)}</div>
        <div style={{ position: "absolute", left: 40, top: 70 }}>
          {nums(170, 18)}
          <div style={{ height: 40 }} />
          <Big color="#fff" size={96}>한옥 처마의</Big>
          <div style={{ height: 10 }} />
          <Big color="#ffd400" size={118}>진짜 비밀</Big>
        </div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #ffe9a8, #f6c453 60%, #e09a1f)" }}>
      <div style={{ position: "absolute", top: 120, width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        {nums(230, 24)}
        <div style={{ height: 30 }} />
        <Big color="#fff" size={116}>한옥 처마의</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>진짜 비밀</Big>
      </div>
      <div style={{ position: "absolute", left: 0, top: 860 }}>{art(1080)}</div>
    </AbsoluteFill>
  );
};

export const CheomaThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "compare" ? <Compare o={o} /> : variant === "circle" ? <Circle o={o} /> : <NumberV o={o} />;
