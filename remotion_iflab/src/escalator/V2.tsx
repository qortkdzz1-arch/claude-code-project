import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Escalator, Section, Shield, XMark } from "./Art";
import timeline from "../../public/escalator/timeline.json";

// Version 2: many different shots (station side view, top-down, machinery cutaway,
// close-up section, spotlight, perspective, phone) with whip transitions between them.

type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), TW = S("twist"), I3 = S("item", 3), I4 = S("item", 4), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const RED = "#e8473a", GREEN = "#2f9e44";

// ---------- shared bits ----------
const Pill: React.FC<{ text: string; color?: string; s: number; top?: number; rot?: number; size?: number }> = ({ text, color = RED, s, top = 1150, rot = -3, size = 64 }) =>
  s <= 0 ? null : (
    <div style={{ position: "absolute", top, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: size, color: "#fff", background: color, padding: "6px 36px", borderRadius: 40, border: "6px solid #000", rotate: `${rot}deg`, scale: 0.6 + 0.4 * s, opacity: Math.min(1, s * 1.5) }}>{text}</div>
    </div>
  );
const Tag: React.FC<{ x: number; y: number; text: string; s: number; color?: string; size?: number }> = ({ x, y, text, s, color = RED, size = 46 }) => {
  if (s <= 0) return null;
  const w = text.length * size * 0.82 + 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * s})`} opacity={Math.min(1, s * 1.5)}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.7} rx={16} fill={color} stroke="#fff" strokeWidth={6} />
      <text y={size * 0.33} textAnchor="middle" fontFamily="BlackHanSans" fontSize={size} fill="#fff">{text}</text>
    </g>
  );
};

// ---------- 1. station, side view of the escalator with people ----------
const P = (u: number): [number, number] => [220 + 680 * u, 1480 - 760 * u];
const Person: React.FC<{ x: number; y: number; body: string; hair?: string; s?: number; kid?: boolean; rub?: number; f: number }> = ({ x, y, body, hair = "#2b2b2b", s = 1, kid, rub = 0, f }) => {
  const k = kid ? 0.62 : 1;
  const legX = rub > 0 ? Math.sin(f / 2.5) * 26 * rub : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      <ellipse cx={0} cy={4} rx={46} ry={10} fill="rgba(0,0,0,0.15)" />
      <rect x={-26} y={-120} width={20} height={120} rx={9} fill="#3a4250" />
      <g transform={`translate(${legX} ${rub > 0 ? -18 : 0})`}>
        <rect x={6} y={-120} width={20} height={120} rx={9} fill="#3a4250" />
        <ellipse cx={22} cy={-2} rx={24} ry={12} fill={kid ? "#ff7eb6" : "#222"} />
      </g>
      <ellipse cx={-14} cy={-2} rx={24} ry={12} fill={kid ? "#ff7eb6" : "#222"} />
      <rect x={-38} y={-250} width={76} height={140} rx={30} fill={body} />
      <circle cx={0} cy={-290} r={38} fill="#f2c9a0" />
      <path d="M-38 -296 Q-36 -338 0 -336 Q38 -338 38 -296 Q20 -316 -38 -296Z" fill={hair} />
    </g>
  );
};
const Station: React.FC<{ f: number; rubber?: number; glowBrush?: number; brushColor?: string }> = ({ f, rubber = 0, glowBrush = 0, brushColor }) => {
  const steps: string[] = [];
  const ph = (f * 0.0025) % 0.05;
  let d = "";
  for (let u = -0.05 + ph; u <= 1.0; u += 0.05) {
    const [x, y] = P(Math.max(0, u)), [x2, y2] = P(Math.min(1, u + 0.05));
    d += `${d ? "L" : "M"}${x} ${y} L${x2} ${y} L${x2} ${y2} `;
  }
  steps.push(d);
  const brushPts = Array.from({ length: 41 }).map((_, i) => { const [x, y] = P(i / 40); return [x, y - 22] as [number, number]; });
  return (
    <g>
      <rect width={1080} height={1920} fill="url(#wall)" />
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dfe8f2" />
          <stop offset="100%" stopColor="#c9d4e0" />
        </linearGradient>
      </defs>
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={340 + i * 100} x2={1080} y2={340 + i * 100} stroke="#d2dce7" strokeWidth={3} />)}
      {[160, 520, 880].map((x) => <rect key={x} x={x - 120} y={300} width={240} height={18} rx={9} fill="#fffbe0" />)}
      <g transform="translate(820 470)">
        <rect x={-110} y={-44} width={220} height={88} rx={14} fill="#1d5fb8" />
        <text y={16} textAnchor="middle" fontFamily="BlackHanSans" fontSize={46} fill="#fff">출구 ↑</text>
      </g>
      <rect x={0} y={1480} width={1080} height={440} fill="#b9c3cd" />
      {/* truss */}
      <path d={`M60 1480 L220 1480 L900 720 L1080 720 L1080 860 L940 860 L260 1620 L60 1620Z`} fill="#d6dce3" stroke="#9aa5b1" strokeWidth={4} />
      {/* steps */}
      <path d={steps[0]} fill="none" stroke="#4b525a" strokeWidth={10} strokeLinejoin="miter" />
      <path d={`M60 1480 L220 1480 L900 720 L1080 720`} fill="none" stroke="#ffcc00" strokeWidth={5} opacity={0.8} />
      {/* brush strip */}
      {glowBrush > 0 && <polyline points={brushPts.map((p) => p.join(",")).join(" ")} fill="none" stroke={brushColor ?? RED} strokeWidth={34} opacity={0.35 * glowBrush} strokeLinecap="round" />}
      <polyline points={brushPts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#1b1b1b" strokeWidth={12} strokeDasharray="3 4" />
      {/* people */}
      <Person x={P(0.18)[0]} y={P(0.18)[1] - 4} body="#4c7bd9" f={f} />
      <Person x={P(0.42)[0]} y={P(0.42)[1] - 4} body="#f0a63a" hair="#6e4826" f={f} rub={rubber} />
      <Person x={P(0.68)[0]} y={P(0.68)[1] - 4} body="#59b36a" f={f} />
      {/* glass balustrade + handrail */}
      <path d={`M60 1300 L220 1300 L900 540 L1080 540 L1080 720 L900 720 L220 1480 L60 1480Z`} fill="#bfe3f7" opacity={0.35} />
      <path d={`M60 1300 L220 1300 L900 540 L1080 540`} fill="none" stroke="#1b1b1b" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M60 1300 L220 1300 L900 540 L1080 540`} fill="none" stroke="#444" strokeWidth={6} strokeDasharray="30 40" strokeDashoffset={-f * 4} />
    </g>
  );
};

// ---------- 2. top-down view of one step edge ----------
const GX = 700; // gap x
const TopDown: React.FC<{ f: number; brush?: number; shoe?: { x: number; y: number; r: number; o?: number }; gapHL?: number; moving?: boolean; lines?: boolean }> = ({ f, brush = 0, shoe, gapHL = 0, moving = true }) => {
  const off = moving ? (f * 4) % 300 : 0;
  return (
    <g>
      <rect x={-600} width={2400} height={1920} fill="#5b636d" />
      {Array.from({ length: 80 }).map((_, i) => <rect key={i} x={-600 + i * 18} y={0} width={9} height={1920} fill="#6c7581" />)}
      {Array.from({ length: 9 }).map((_, i) => {
        const y = i * 300 - off;
        return (
          <g key={i}>
            <rect x={-600} y={y} width={GX + 600} height={14} fill="#2f343a" />
            <rect x={-600} y={y + 14} width={GX + 600} height={26} fill="#ffcc00" />
          </g>
        );
      })}
      <rect x={GX - 50} y={0} width={36} height={1920} fill="#ffcc00" opacity={0.95} />
      <rect x={GX} y={0} width={18} height={1920} fill="#0c0c0c" />
      <rect x={GX + 18} y={0} width={900} height={1920} fill="url(#steel)" />
      <defs>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#aeb7c1" />
          <stop offset="30%" stopColor="#e6ebf0" />
          <stop offset="60%" stopColor="#c3cbd4" />
          <stop offset="100%" stopColor="#dde3e9" />
        </linearGradient>
      </defs>
      {gapHL > 0 && <rect x={GX - 14} y={0} width={46} height={1920} fill="none" stroke={RED} strokeWidth={8} opacity={gapHL} strokeDasharray="30 18" />}
      {brush > 0 && (
        <g opacity={brush}>
          {Array.from({ length: 220 }).map((_, i) => {
            const y = (i * 9) % 1920, j = (i * 37) % 23;
            return <line key={i} x1={GX + 40} y1={y} x2={GX - 150 + j} y2={y + (j % 5) - 2} stroke={i % 2 ? "#1b1b1b" : "#333"} strokeWidth={5} strokeLinecap="round" />;
          })}
          <rect x={GX + 26} y={0} width={34} height={1920} fill="#2a2a2a" />
        </g>
      )}
      {shoe && (
        <g transform={`translate(${shoe.x} ${shoe.y}) rotate(${shoe.r})`} opacity={shoe.o ?? 1}>
          <ellipse cx={8} cy={14} rx={112} ry={196} fill="rgba(0,0,0,0.25)" />
          <path d="M0 -200 Q105 -196 104 -40 L98 150 Q90 196 0 198 Q-90 196 -98 150 L-104 -40 Q-105 -196 0 -200Z" fill="#ff7eb6" stroke="#c2477f" strokeWidth={6} />
          {[[-46, -120], [0, -132], [46, -120], [-50, -64], [0, -72], [50, -64]].map(([hx, hy], i) => <circle key={i} cx={hx} cy={hy} r={13} fill="#e05596" />)}
          <path d="M-96 40 Q0 0 96 40" fill="none" stroke="#e05596" strokeWidth={16} />
        </g>
      )}
    </g>
  );
};

// ---------- 3. machinery cutaway: steps loop round, the side wall stays put ----------
const Machine: React.FC<{ f: number; wall: number }> = ({ f, wall }) => {
  const L = 760, R = 90, per = 2 * L + 2 * Math.PI * R;
  const pt = (s: number): [number, number, number] => {
    s = ((s % per) + per) % per;
    if (s < L) return [-L / 2 + s, -R, 0];
    s -= L;
    if (s < Math.PI * R) { const a = -Math.PI / 2 + s / R; return [L / 2 + R * Math.cos(a), R * Math.sin(a), (a * 180) / Math.PI + 90]; }
    s -= Math.PI * R;
    if (s < L) return [L / 2 - s, R, 180];
    s -= L;
    const a = Math.PI / 2 + s / R;
    return [-L / 2 + R * Math.cos(a), R * Math.sin(a), (a * 180) / Math.PI + 90];
  };
  return (
    <g>
      <rect width={1080} height={1920} fill="#1d2633" />
      {Array.from({ length: 30 }).map((_, i) => <line key={i} x1={i * 40} y1={0} x2={i * 40} y2={1920} stroke="#243042" strokeWidth={2} />)}
      {Array.from({ length: 50 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 40} x2={1080} y2={i * 40} stroke="#243042" strokeWidth={2} />)}
      <g transform="translate(540 840) rotate(-30)">
        <rect x={-L / 2 - R - 30} y={-R - 50} width={L + 2 * R + 60} height={2 * R + 100} rx={R + 40} fill="none" stroke="#3b4a5e" strokeWidth={6} strokeDasharray="20 14" />
        {[-L / 2, L / 2].map((cx) => (
          <g key={cx} transform={`translate(${cx} 0) rotate(${f * 4})`}>
            <circle r={R - 16} fill="#3b4a5e" stroke="#8aa0b8" strokeWidth={6} />
            {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={-8} y={-R + 4} width={16} height={22} fill="#8aa0b8" transform={`rotate(${i * 36})`} />)}
            <circle r={16} fill="#8aa0b8" />
          </g>
        ))}
        {Array.from({ length: 26 }).map((_, i) => {
          const [x, y, r] = pt(i * (per / 26) + f * 6);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <rect x={-26} y={-16} width={52} height={20} rx={3} fill="#ffcc00" />
              <rect x={-26} y={-16} width={52} height={6} fill="#ffe680" />
            </g>
          );
        })}
        {/* the fixed side wall over the top run */}
        <g opacity={wall}>
          <rect x={-L / 2 - 20} y={-R - 80} width={L + 40} height={60} rx={10} fill="#c9d0d8" opacity={0.9} />
          <text x={0} y={-R - 38} textAnchor="middle" fontFamily="BlackHanSans" fontSize={40} fill="#1d2b4f">옆벽 (고정)</text>
        </g>
        {Array.from({ length: 4 }).map((_, i) => {
          const x = -L / 2 + ((f * 6 + i * 190) % L);
          return <path key={i} d={`M${x - 20} ${-R + 40} l26 0 l-10 -12 M${x + 6} ${-R + 40} l-10 12`} stroke="#5aaef0" strokeWidth={8} fill="none" strokeLinecap="round" />;
        })}
        <text x={0} y={-R + 100} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill="#5aaef0">계단 (움직임)</text>
      </g>
    </g>
  );
};

// ---------- 4. close-up section reused full-bleed ----------
const SectionFull: React.FC<{ f: number; brush?: number; brushHL?: number; shoeX?: number; pull?: number; rub?: number; shoe?: number; children?: React.ReactNode }> = ({ children, ...p }) => (
  <svg width={1080} height={1920} viewBox="236 70 400 711" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
    <rect x={0} y={-200} width={900} height={1200} fill="#eef2f6" />
    <Section {...p} />
    {children}
  </svg>
);

// ---------- 7. phone share ----------
const Phone: React.FC<{ f: number }> = ({ f }) => {
  const msgs = [
    { t: 8, me: true, text: null as string | null },
    { t: 30, me: false, text: "헐 몰랐어" },
    { t: 52, me: false, text: "애 신발 크록스인데!!" },
    { t: 76, me: true, text: "솔에 닦지 마 ㅋㅋ" },
  ];
  return (
    <g>
      <rect width={1080} height={1920} fill="url(#ctaBg)" />
      <defs>
        <radialGradient id="ctaBg" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor="#fff4cf" />
          <stop offset="100%" stopColor="#ffc94a" />
        </radialGradient>
      </defs>
      <g transform={`translate(540 760) rotate(${-4 + 2 * Math.sin(f / 20)})`}>
        <rect x={-270} y={-470} width={540} height={940} rx={60} fill="#111" />
        <rect x={-246} y={-440} width={492} height={880} rx={40} fill="#e9eef5" />
        <rect x={-246} y={-440} width={492} height={90} rx={40} fill="#fff" />
        <text x={0} y={-380} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill="#1d2b4f">가족 단톡방</text>
        {msgs.map((m, i) => {
          const s = sp(f, m.t, 11);
          if (s <= 0) return null;
          const y = -300 + i * 170;
          if (m.text === null)
            return (
              <g key={i} transform={`translate(${70} ${y}) scale(${s})`}>
                <rect x={-150} y={-10} width={320} height={150} rx={20} fill="#ffe14d" />
                <rect x={-138} y={2} width={130} height={126} rx={12} fill="#5b636d" />
                <line x1={-120} y1={110} x2={-30} y2={20} stroke="#1b1b1b" strokeWidth={10} strokeDasharray="3 3" />
                <circle cx={-72} cy={64} r={30} fill="none" stroke={RED} strokeWidth={6} />
                <text x={78} y={58} textAnchor="middle" fontFamily="BlackHanSans" fontSize={26} fill="#1d2b4f">에스컬레이터</text>
                <text x={78} y={96} textAnchor="middle" fontFamily="BlackHanSans" fontSize={26} fill={RED}>솔의 정체</text>
              </g>
            );
          return (
            <g key={i} transform={`translate(${m.me ? 90 : -80} ${y + 40}) scale(${s})`}>
              <rect x={-150} y={-36} width={300} height={72} rx={30} fill={m.me ? "#ffe14d" : "#fff"} stroke="#cdd5df" strokeWidth={2} />
              <text y={11} textAnchor="middle" fontFamily="NotoSansKR" fontWeight={900} fontSize={30} fill="#1d2b4f">{m.text}</text>
            </g>
          );
        })}
      </g>
      {Array.from({ length: 6 }).map((_, i) => {
        const t = ((f + i * 14) % 80) / 80;
        return <text key={i} x={200 + i * 130} y={1150 - t * 600} fontSize={70} opacity={1 - t}>{["💛", "👍", "😮"][i % 3]}</text>;
      })}
    </g>
  );
};

// ---------- shots ----------
type Shot = { from: number; to: number; el: (f: number, g: number) => React.ReactNode; whip?: boolean };

const sx = (g: number, a: number, b: number) => ease(g, a, b);

const shots: Shot[] = [
  // HOOK: wide station → push into someone wiping their shoe on the brush
  {
    from: 0, to: HOOK.from + 52,
    el: (f) => {
      const k = ease(f, 6, 50);
      const z = 1 + 1.1 * k;
      const [px, py] = P(0.42);
      const cx = 540 + (px - 540) * k, cy = 1100 + (py - 160 - 1100) * k;
      return (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(540 980) scale(${z}) translate(${-cx} ${-cy})`}>
            <Station f={f} rubber={lin(f, 8, 16)} glowBrush={lin(f, 26, 40)} />
          </g>
        </svg>
      );
    },
  },
  {
    from: HOOK.from + 52, to: I1.from,
    el: (f, g) => {
      const no = W(HOOK, "아닙니다", 100);
      return (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <TopDown f={g} brush={1} moving shoe={{ x: 560 + Math.sin(g / 3) * 40, y: 900 + Math.cos(g / 3) * 120, r: -8 }} />
            <text x={300} y={700} fontFamily="BlackHanSans" fontSize={90} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke" opacity={g < no ? 1 : 0} transform={`rotate(-10 300 700)`}>쓱쓱</text>
            <g transform={`translate(540 760)`}><XMark x={0} y={0} s={g >= no ? sp(g, no, 8) * 3 : 0} /></g>
          </svg>
        </>
      );
    },
    whip: true,
  },
  // ITEM 1: top-down, brush removed, the gap measured
  {
    from: I1.from, to: I2.from,
    el: (f, g) => {
      const z = 1 + 1.4 * ease(g, I1.from + 36, I1.from + 64);
      return (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(540 960) scale(${z}) translate(${-(GX + 9)} -960)`}>
            <TopDown f={g} gapHL={lin(g, I1.from + 10, I1.from + 20)} moving />
          </g>
          <g opacity={sp(g, I1.from + 50)}>
            <line x1={540 - 60} y1={960} x2={540 + 60} y2={960} stroke={RED} strokeWidth={8} />
            <path d="M500 940 L470 960 L500 980 M580 940 L610 960 L580 980" stroke={RED} strokeWidth={8} fill="none" />
          </g>
          <Tag x={540} y={820} text="약 4mm" s={sp(g, I1.from + 52)} size={70} />
          <Tag x={300} y={1080} text="계단" s={sp(g, I1.from + 14)} color="#1d2b4f" />
          <Tag x={820} y={1080} text="옆벽" s={sp(g, I1.from + 20)} color="#1d2b4f" />
        </svg>
      );
    },
    whip: true,
  },
  // ITEM 2a: soft shoe slides to the edge (top-down)
  {
    from: I2.from, to: W(I2, "계단이", 65),
    el: (f, g) => {
      const x = 380 + 170 * ease(g, I2.from + 8, I2.from + 45);
      return (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <TopDown f={g} moving shoe={{ x, y: 960, r: -4 }} />
          <Tag x={360} y={560} text="말랑한 고무 신발" s={sp(g, I2.from + 6)} color="#c2477f" />
          {x > 540 && <circle cx={GX + 9} cy={960} r={120 + 10 * Math.sin(g / 3)} fill="none" stroke={RED} strokeWidth={10} />}
        </svg>
      );
    },
    whip: true,
  },
  // ITEM 2b: machinery – steps move, the wall doesn't
  {
    from: W(I2, "계단이", 65), to: W(I2, "틈으로", 107),
    el: (f, g) => (
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Machine f={g} wall={lin(g, W(I2, "계단이", 65) + 14, W(I2, "계단이", 65) + 24)} />
      </svg>
    ),
    whip: true,
  },
  // ITEM 2c: close-up section – shoe dragged into the gap, red alarm
  {
    from: W(I2, "틈으로", 107), to: TW.from,
    el: (f, g) => {
      const a = W(I2, "틈으로", 107);
      const pull = lin(g, a + 6, TW.from - 6);
      return (
        <>
          <SectionFull f={g} brush={0} shoeX={372} pull={pull} />
          <AbsoluteFill style={{ boxShadow: `inset 0 0 ${160 + 60 * Math.sin(g / 2)}px rgba(232,40,30,${0.55 * pull})` }} />
          <Pill text="끌려 들어감!" s={sp(g, a + 14)} top={1120} />
        </>
      );
    },
    whip: true,
  },
  // TWIST a: spotlight on the brush, in the dark
  {
    from: TW.from, to: W(TW, "발이", 36),
    el: (f, g) => (
      <>
        <SectionFull f={g} brush={1} shoe={0} brushHL={0.5} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at 58% 44%, rgba(0,0,0,0) ${90 + 40 * lin(g, TW.from, TW.from + 20)}px, rgba(5,8,15,0.94) ${230 + 40 * lin(g, TW.from, TW.from + 20)}px)` }} />
        <div style={{ position: "absolute", top: 520, width: 1080, textAlign: "center", fontFamily: TITLE, fontSize: 200, color: "#fff", opacity: sp(g, TW.from + 8) }}>?</div>
      </>
    ),
    whip: true,
  },
  // TWIST b: flash → brush stops the shoe
  {
    from: W(TW, "발이", 36), to: W(TW, "안전장치입니다", 103),
    el: (f, g) => {
      const a = W(TW, "발이", 36);
      const x = 200 + 94 * ease(g, a + 4, a + 26) - 14 * Math.sin(lin(g, a + 26, a + 38) * Math.PI);
      return (
        <>
          <SectionFull f={g} brush={1} brushHL={0.6 + 0.4 * Math.sin(g / 4)} shoeX={x}>
            <Shield x={520} y={560} s={sp(g, a + 34, 9) * 0.9} />
          </SectionFull>
          <Pill text="여기서 멈춤!" color={GREEN} s={sp(g, a + 34)} top={1120} />
        </>
      );
    },
  },
  // TWIST c: back to the station – every brush lights up green
  {
    from: W(TW, "안전장치입니다", 103), to: I3.from,
    el: (f, g) => (
      <>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <Station f={g} glowBrush={0.7 + 0.3 * Math.sin(g / 3)} brushColor={GREEN} />
        </svg>
        <Pill text="안전장치!" color={GREEN} s={sp(g, W(TW, "안전장치입니다", 103) + 2)} top={1120} size={80} />
      </>
    ),
    whip: true,
  },
  // ITEM 3: top-down – rubbing the shoe on the brush pushes the foot to the gap
  {
    from: I3.from, to: I4.from,
    el: (f, g) => (
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <TopDown f={g} brush={1} moving shoe={{ x: 600 + Math.sin(g / 3) * 30, y: 960 + Math.cos(g / 3) * 130, r: -6 }} />
        <circle cx={GX + 9} cy={960} r={150} fill="none" stroke={RED} strokeWidth={10} opacity={sp(g, I3.from + 60)} strokeDasharray="24 16" />
        <Tag x={GX - 60} y={700} text="틈 바로 옆!" s={sp(g, W(I3, "오히려", 63))} />
        <g transform="translate(250 500)"><XMark x={0} y={0} s={sp(g, I3.from + 30, 9) * 2.2} /></g>
      </svg>
    ),
    whip: true,
  },
  // ITEM 4: perspective – feet inside the yellow lines
  {
    from: I4.from, to: CTA.from,
    el: (f, g) => (
      <svg width={1080} height={1920} viewBox="-60 -230 720 1280" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute" }}>
        <rect x={-200} y={-400} width={1000} height={1600} fill="#dfe8f2" />
        <Escalator f={g} lines={sp(g, I4.from + 4)} feet={sp(g, I4.from + 14)} />
        <g transform="translate(300 300)"><circle r={50 * sp(g, W(I4, "안쪽에", 54), 9)} fill={GREEN} stroke="#fff" strokeWidth={6} /><path d="M-20 0 L-6 14 L22 -14" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={sp(g, W(I4, "안쪽에", 54) + 4)} /></g>
      </svg>
    ),
    whip: true,
  },
  // CTA: family group chat
  {
    from: CTA.from, to: OUT.from,
    el: (f, g) => (
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <Phone f={g - CTA.from} />
      </svg>
    ),
    whip: true,
  },
];

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const f = useCurrentFrame();
  const g = shot.from + f;
  const e = shot.whip ? interpolate(f, [0, 7], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 1;
  return (
    <AbsoluteFill style={{ translate: `${(1 - e) * 160}px 0px`, scale: 1.06 - 0.06 * e, filter: e < 1 ? `blur(${(1 - e) * 10}px)` : undefined }}>
      {shot.el(f, g)}
    </AbsoluteFill>
  );
};

const TopTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f < HOOK.dur || f >= OUT.from) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08, opacity: lin(f, HOOK.dur, HOOK.dur + 6) }}>
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>에스컬레이터 옆 솔,</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>신발 닦는 거 아니다</Stroked>
    </div>
  );
};

const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 220, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 6], [1.15, 1], cl) }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>에스컬레이터 옆 솔</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 112 }}>신발 닦는 거 아니다</Stroked>
    </div>
  );
};

const Flash: React.FC<{ at: number[] }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = Math.max(0, ...at.map((a) => (f >= a && f < a + 8 ? 1 - (f - a) / 8 : 0)));
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o * 0.85 }} /> : null;
};

const CaptionLayer: React.FC = () => {
  const f = useCurrentFrame();
  const s = SC.find((x) => f >= x.from && f < x.from + x.dur);
  if (!s || s.kind === "outro") return null;
  return (
    <Sequence from={s.from} durationInFrames={s.dur} layout="none">
      <Captions words={s.words} y={s.kind === "hook" ? 1300 : 1290} />
    </Sequence>
  );
};

export const EscalatorV2: React.FC = () => (
  <AbsoluteFill style={{ background: "#eef8ff" }}>
    {shots.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} layout="none">
        <ShotView shot={s} />
      </Sequence>
    ))}
    <Sequence from={OUT.from} durationInFrames={OUT.dur} layout="none">
      <AbsoluteFill>
        <LightBg />
        <Outro words={OUT.words} />
      </AbsoluteFill>
    </Sequence>
    <Flash at={[W(TW, "발이", 36), W(HOOK, "아닙니다", 100)]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="생활 속 비밀" light />
    <Audio src={staticFile("escalator/mix.wav")} />
  </AbsoluteFill>
);
