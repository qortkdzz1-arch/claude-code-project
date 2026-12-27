import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Check, March, Rings, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/hangang/timeline.json";

// dissolve-through style (skill 0-7): 10 shots, 9 scene types; ending refills the river as its roles appear
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), I3 = S("item", 3), TW = S("twist"), I4 = S("item", 4), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", WATER = "#4f8fc9", MUD = "#8a7358";
const mix = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, "0")).join("");
};
const Tag: React.FC<{ x: number; y: number; text: string; s: number; color?: string; size?: number; rot?: number }> = ({ x, y, text, s, color = RED, size = 50, rot = 0 }) => {
  if (s <= 0) return null;
  const w = text.length * size * 0.84 + 56;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.6 + 0.4 * s})`} opacity={Math.min(1, s * 1.5)}>
      <rect x={-w / 2} y={-size * 0.86} width={w} height={size * 1.72} rx={18} fill={color} stroke="#fff" strokeWidth={6} />
      <text y={size * 0.34} textAnchor="middle" fontFamily="BlackHanSans" fontSize={size} fill="#fff">{text}</text>
    </g>
  );
};

// aerial Seoul with the river; water 1 = full, 0 = dry mud
const RIV = "M-160 830 C120 740 300 940 540 880 S900 760 1240 850";
const BRIDGES = [120, 320, 540, 760, 960];
export const Aerial: React.FC<{ water: number; f: number; children?: React.ReactNode }> = ({ water, f, children }) => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2920} fill="#d9dcd6" />
    {Array.from({ length: 140 }).map((_, i) => {
      const x = (i % 14) * 90 - 80, y = Math.floor(i / 14) * 150 + 280;
      if (y > 700 && y < 1020) return null;
      return <rect key={i} x={x + rnd(i) * 20} y={y + rnd(i + 3) * 30} width={60 + rnd(i + 5) * 20} height={90 + rnd(i + 7) * 40} rx={6} fill={["#bfc4c9", "#c9cdd1", "#b3b9bf"][i % 3]} />;
    })}
    <path d={RIV} fill="none" stroke="#9ccf86" strokeWidth={300} strokeLinecap="round" />
    <path d={RIV} fill="none" stroke={mix(MUD, WATER, water)} strokeWidth={60 + 140 * water} strokeLinecap="round" />
    {water < 0.6 && <path d={RIV} fill="none" stroke="#6d5a43" strokeWidth={4} strokeDasharray="30 18 8 22" opacity={1 - water / 0.6} />}
    {water > 0.3 && Array.from({ length: 10 }).map((_, i) => <rect key={i} x={((f * 3 + i * 130) % 1300) - 150} y={850 + Math.sin(i) * 40} width={50} height={5} rx={3} fill="#fff" opacity={0.5 * water} />)}
    {BRIDGES.map((x, i) => <rect key={i} x={x - 10} y={700} width={20} height={330} fill="#f1f1f1" stroke="#9aa1a8" strokeWidth={4} transform={`rotate(${8 - i * 4} ${x} 865)`} />)}
    {children}
  </g>
);

// ---------- shots ----------
const pVanish = W(HOOK, "사라진다면", 40);
const Hook: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform={`translate(540 870) scale(${1.2 + 0.25 * ease(g, 0, 100)}) translate(-540 -870)`}>
      <Aerial water={1 - ease(g, pVanish, pVanish + 40)} f={g} />
    </g>
    <Rings x={540} y={880} f={g} a={pVanish} />
    <text x={860} y={1180} textAnchor="middle" fontFamily="BlackHanSans" fontSize={190} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, W(HOOK, "어떻게", 79))} transform="rotate(10 860 1180)">?</text>
  </svg>
);
const pCut = W(I1, "끊깁니다", 29), pNum = W(I1, "2천", 85);
const Faucet: React.FC<{ g: number }> = ({ g }) => {
  const flow = 1 - lin(g, pCut, pCut + 10);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3f7" b="#d7e1ea" />
      <rect x={-300} y={1120} width={1680} height={1300} fill="#c9d3dc" />
      <rect x={200} y={1080} width={680} height={60} rx={20} fill="#e9edf1" stroke="#9aa5b1" strokeWidth={6} />
      <path d="M260 1080 Q260 1240 540 1240 Q820 1240 820 1080Z" fill="#f6f8fa" stroke="#9aa5b1" strokeWidth={6} />
      <g transform="translate(540 560)">
        <rect x={-30} y={0} width={60} height={160} rx={12} fill="#b9c2cb" stroke="#6d7782" strokeWidth={6} />
        <path d="M-30 30 L-30 -10 Q-30 -40 20 -40 L180 -40 Q220 -40 220 0 L220 90 L180 90 L180 10 L-30 10Z" fill="#b9c2cb" stroke="#6d7782" strokeWidth={6} />
        <rect x={-80} y={-90} width={160} height={40} rx={20} fill="#6d7782" />
      </g>
      {flow > 0 && <rect x={724 + 10 * (1 - flow)} y={650} width={32 * flow} height={480} fill={WATER} opacity={0.85} />}
      {flow < 0.5 && [0, 1, 2].map((i) => { const t = ((g - pCut + i * 15) % 45) / 45; return t >= 0 && g < pNum + 20 ? <path key={i} d={`M740 ${660 + t * 400} q-14 24 0 30 q14 -6 0 -30`} fill={WATER} opacity={(1 - t) * (i === 0 ? 1 : 0.6)} /> : null; })}
      <Tag x={330} y={560} text="단수" s={sp(g, pCut + 4)} size={70} rot={-6} />
      <XMark x={300} y={760} s={sp(g, pCut + 10, 8) * 1.3} />
    </svg>
  );
};
const People: React.FC<{ g: number }> = ({ g }) => {
  const n = Math.round(2600 * ease(g, pNum - 6, pNum + 26));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#f2f4f6" b="#dde3e9" />
      {Array.from({ length: 22 * 26 }).map((_, i) => {
        const x = 30 + (i % 22) * 47, y = 380 + Math.floor(i / 22) * 34;
        const on = rnd(i) < ease(g, pNum - 6, pNum + 26);
        return <circle key={i} cx={x} cy={y} r={11} fill={on ? (g >= W(I1, "마시거든요", 134) ? WATER : "#5b636d") : "#c9ced3"} />;
      })}
      <rect x={110} y={700} width={860} height={300} rx={40} fill="#ffffffee" stroke={NAVY} strokeWidth={8} />
      <text x={540} y={860} textAnchor="middle" fontFamily="BlackHanSans" fontSize={150} fill={RED}>{n >= 1000 ? `${Math.floor(n / 1000)}천${String(Math.floor((n % 1000) / 100))}백만` : `${n}만`}</text>
      <text x={540} y={960} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill={NAVY}>명의 식수</text>
    </svg>
  );
};
const pMud = W(I2, "강바닥", 46), pSmell = W(I2, "냄새와", 78), pDust = W(I2, "먼지가", 92);
const Mud: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#d8ccb6" b="#b49f80" />
    <rect x={-300} y={700} width={1680} height={1800} fill={MUD} />
    {Array.from({ length: 36 }).map((_, i) => {
      const x = (i % 6) * 190 - 20, y = 720 + Math.floor(i / 6) * 160;
      return <path key={i} d={`M${x} ${y} l${80 + rnd(i) * 60} ${10 + rnd(i + 1) * 30} l${20 + rnd(i + 2) * 40} ${90 + rnd(i + 3) * 40} l-${90 + rnd(i + 4) * 40} ${20} z`} fill="none" stroke="#5e4c36" strokeWidth={5} opacity={lin(g, pMud - 10, pMud + 10)} />;
    })}
    {/* fish skeleton */}
    <g transform="translate(560 960)" opacity={sp(g, I2.from + 4)}>
      <line x1={-120} y1={0} x2={100} y2={0} stroke="#eee" strokeWidth={10} />
      {[-80, -40, 0, 40].map((x) => <path key={x} d={`M${x} -40 L${x + 10} 0 L${x} 40`} fill="none" stroke="#eee" strokeWidth={8} />)}
      <path d="M100 -40 L160 0 L100 40Z" fill="none" stroke="#eee" strokeWidth={8} />
      <path d="M-120 0 L-170 -40 M-120 0 L-170 40" stroke="#eee" strokeWidth={8} />
    </g>
    {/* bird flying away */}
    <g transform={`translate(${300 + (g - I2.from) * 6} ${560 - (g - I2.from) * 3})`} opacity={1 - lin(g, I2.from + 30, I2.from + 60)}>
      <path d="M-50 0 Q-25 -30 0 0 Q25 -30 50 0" fill="none" stroke="#333" strokeWidth={8} />
    </g>
    {g >= pSmell && [0, 1, 2].map((i) => <path key={i} d={`M${300 + i * 200} ${900 - ((g - pSmell) * 2 + i * 20) % 200} q20 -20 0 -40 q-20 -20 0 -40`} fill="none" stroke="#6f8a3a" strokeWidth={8} opacity={0.8} />)}
    {g >= pDust && Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={(rnd(i) * 1080 + (g - pDust) * 6) % 1180 - 50} cy={700 + rnd(i + 3) * 400 - (g - pDust) * rnd(i + 5) * 2} r={4 + rnd(i + 7) * 10} fill="#cbb89a" opacity={0.7} />)}
    <Tag x={760} y={560} text="냄새·먼지" s={sp(g, pSmell + 4)} color="#6b5a44" size={54} rot={-4} />
  </svg>
);
const pHot = W(I3, "더워집니다", 22), pWind = W(I3, "바람이", 86);
const Heat: React.FC<{ g: number }> = ({ g }) => {
  const t = ease(g, I3.from, pHot + 20);
  const windOff = lin(g, pWind, pWind + 20);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a={mix("#bfe0f5", "#ffc27a", t)} b={mix("#e6f2fa", "#ffe3b8", t)} />
      <circle cx={820} cy={480} r={90 + 10 * Math.sin(g / 5)} fill="#ffcc33" />
      {Array.from({ length: 9 }).map((_, b) => <rect key={b} x={40 + b * 112} y={1180 - (260 + rnd(b) * 340)} width={96} height={260 + rnd(b) * 340} fill="#9aa3ad" />)}
      <rect x={-300} y={1180} width={1680} height={1300} fill={MUD} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${100 + i * 160} 1160 q20 -30 0 -60 q-20 -30 0 -60`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.5 * t} transform={`translate(0 ${-((g * 2 + i * 30) % 60)})`} />)}
      {/* thermometer */}
      <g transform="translate(220 560)">
        <rect x={-30} y={-180} width={60} height={320} rx={30} fill="#fff" stroke={NAVY} strokeWidth={6} />
        <circle cy={160} r={50} fill={RED} stroke={NAVY} strokeWidth={6} />
        <rect x={-16} y={140 - 290 * (0.3 + 0.6 * t)} width={32} height={290 * (0.3 + 0.6 * t) + 10} fill={RED} />
      </g>
      {/* river wind arrows fade */}
      <March x1={60} y1={1080} x2={1020} y2={1080} f={g} n={6} o={1 - windOff} s={1.3} />
      <g opacity={windOff}><XMark x={540} y={1060} s={0.8} /></g>
      <Tag x={540} y={1240} text="강바람 OFF" s={sp(g, pWind + 6)} size={52} />
    </svg>
  );
};
const pRev = W(TW, "반대입니다", 46), pDanger = W(TW, "위험해져요", 173);
const Clouds: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#3a4352" b="#6b7686" />
    {[[260, 520, 1], [620, 470, 1.3], [880, 560, 0.9]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x + Math.sin(g / 20 + i) * 20} ${y}) scale(${s})`} fill="#2a313c">
        <circle cx={-60} cy={20} r={70} /><circle cx={20} cy={-10} r={90} /><circle cx={100} cy={20} r={70} /><rect x={-130} y={20} width={300} height={70} rx={35} />
      </g>
    ))}
    {Array.from({ length: 60 }).map((_, i) => { const y = (rnd(i) * 900 + g * 26) % 900 + 600; return <line key={i} x1={rnd(i + 1) * 1080} y1={y} x2={rnd(i + 1) * 1080 - 10} y2={y + 40} stroke="#cfe3f5" strokeWidth={4} opacity={0.8} />; })}
    <text x={540} y={1000} textAnchor="middle" fontFamily="BlackHanSans" fontSize={110} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke" opacity={sp(g, W(TW, "홍수는", 6))}>홍수 끝?</text>
    <text x={860} y={820} textAnchor="middle" fontFamily="BlackHanSans" fontSize={200} fill="#ffd400" stroke="#000" strokeWidth={12} paintOrder="stroke" opacity={sp(g, W(TW, "없어질까요", 19))}>?</text>
  </svg>
);
const Flood: React.FC<{ g: number }> = ({ g }) => {
  const spread = ease(g, W(TW, "사라져서", 127), pDanger + 10);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <defs>
        <pattern id="hfd" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={6.5} fill="#2f6fb0" /></pattern>
        <mask id="hfm"><rect x={-500} y={-500} width={2080} height={2920} fill="#000" /><path d={RIV} fill="none" stroke="#fff" strokeWidth={80 + 700 * spread} strokeLinecap="round" /></mask>
      </defs>
      <Aerial water={0} f={g} />
      <rect x={-500} y={-500} width={2080} height={2920} fill="url(#hfd)" mask="url(#hfm)" opacity={0.75} />
      {Array.from({ length: 40 }).map((_, i) => { const y = (rnd(i) * 900 + g * 26) % 1000 + 300; return <line key={i} x1={rnd(i + 1) * 1080} y1={y} x2={rnd(i + 1) * 1080 - 8} y2={y + 34} stroke="#2f6fb0" strokeWidth={4} opacity={0.6} />; })}
      {[[200, 500], [540, 480], [880, 520], [300, 1220], [800, 1240]].map(([x, y], i) => <March key={i} x1={x} y1={y} x2={x + (540 - x) * 0.1} y2={y < 870 ? 760 : 980} f={g + i * 8} n={3} o={lin(g, W(TW, "빗물이", 82), W(TW, "빗물이", 82) + 8)} />)}
      <Tag x={540} y={420} text="빗물 갈 곳 X" s={sp(g, W(TW, "빠져나갈", 90))} size={54} />
      <Tag x={540} y={1250} text="더 위험!" s={sp(g, pDanger)} size={70} rot={-4} />
    </svg>
  );
};
const pTap = W(I4, "수도꼭지이자", 71), pAC = W(I4, "에어컨이자", 103), pDrain = W(I4, "배수로였던", 138);
const Icon: React.FC<{ x: number; y: number; s: number; kind: number; label: string }> = ({ x, y, s, kind, label }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-140} y={-150} width={280} height={300} rx={40} fill="#fff" stroke={NAVY} strokeWidth={8} />
      {kind === 0 && <g transform="translate(0 -30)"><path d="M-50 -20 L-50 -50 L40 -50 Q70 -50 70 -20 L70 20 L40 20 L40 -20Z" fill="#9aa5b1" /><path d="M55 30 q-14 24 0 30 q14 -6 0 -30" fill={WATER} /><rect x={-70} y={-70} width={60} height={20} rx={8} fill="#6d7782" /></g>}
      {kind === 1 && <g transform="translate(0 -30)" stroke={WATER} strokeWidth={12} strokeLinecap="round">{[0, 60, 120].map((a) => <line key={a} x1={0} y1={-60} x2={0} y2={60} transform={`rotate(${a})`} />)}</g>}
      {kind === 2 && <g transform="translate(0 -30)"><rect x={-80} y={-50} width={160} height={100} rx={14} fill="#6d7782" />{[-50, -17, 17, 50].map((x) => <rect key={x} x={x - 8} y={-40} width={16} height={80} fill="#2b3440" />)}<path d="M-60 -80 v20 M0 -90 v26 M60 -80 v20" stroke={WATER} strokeWidth={8} strokeLinecap="round" /></g>}
      <text y={110} textAnchor="middle" fontFamily="BlackHanSans" fontSize={50} fill={NAVY}>{label}</text>
    </g>
  );
const Roles: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform="translate(540 870) scale(1.15) translate(-540 -870)"><Aerial water={ease(g, I4.from, pTap + 10)} f={g} /></g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#ffffff" opacity={0.25} />
    <Icon x={200} y={600} s={sp(g, pTap)} kind={0} label="수도꼭지" />
    <Icon x={540} y={600} s={sp(g, pAC)} kind={1} label="에어컨" />
    <Icon x={880} y={600} s={sp(g, pDrain)} kind={2} label="배수로" />
    <Tag x={540} y={1180} text="한강 = 서울의 생명줄" s={sp(g, W(I4, "겁니다", 157))} color={GREEN} size={52} />
  </svg>
);
const Sunset: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#ff9a5a" b="#ffd9a8" />
    <circle cx={540} cy={820} r={150} fill="#fff1c9" opacity={0.9} />
    {Array.from({ length: 10 }).map((_, b) => <rect key={b} x={b * 112 - 20} y={860 - (120 + rnd(b + 2) * 220)} width={100} height={120 + rnd(b + 2) * 220} fill="#7a5a6e" opacity={0.8} />)}
    <rect x={-300} y={860} width={1680} height={1600} fill="#e58a6a" />
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={((g * 2 + i * 140) % 1300) - 150} y={900 + i * 30} width={90} height={6} rx={3} fill="#ffe3c9" opacity={0.6} />)}
    <path d="M-100 940 L1180 940" stroke="#5b3f4e" strokeWidth={22} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={i * 100} y1={940} x2={i * 100} y2={1010} stroke="#5b3f4e" strokeWidth={14} />)}
    <rect x={-300} y={1180} width={1680} height={1300} fill="#7cb35e" />
    {Array.from({ length: 5 }).map((_, i) => { const t = ((g - CTA.from + i * 12) % 60) / 60; return g >= W(CTA, "고마워해", 51) ? <text key={i} x={240 + i * 150} y={1150 - t * 400} fontSize={70} opacity={1 - t}>{["💙", "🙏", "💙", "🌉", "💙"][i]}</text> : null; })}
    <g transform="translate(540 480)" opacity={sp(g, W(CTA, "여러분의", 86))}>
      <rect x={-260} y={-60} width={520} height={120} rx={30} fill="#fff" stroke={NAVY} strokeWidth={6} />
      <text y={16} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill={NAVY}>💬 나의 한강 추억은?</text>
    </g>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: pNum - 10, el: (g) => <Faucet g={g} /> },
  { from: pNum - 10, to: I2.from, el: (g) => <People g={g} /> },
  { from: I2.from, to: I3.from, el: (g) => <Mud g={g} /> },
  { from: I3.from, to: TW.from, el: (g) => <Heat g={g} /> },
  { from: TW.from, to: pRev, el: (g) => <Clouds g={g} /> },
  { from: pRev, to: I4.from, el: (g) => <Flood g={g} /> },
  { from: I4.from, to: CTA.from, el: (g) => <Roles g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Sunset g={g} /> },
];
const OV = 10;
const ShotView: React.FC<{ shot: Shot; first: boolean }> = ({ shot, first }) => {
  const f = useCurrentFrame();
  const local = f - (first ? 0 : OV);
  const g = shot.from + local;
  const k = first ? 1 : interpolate(f, [0, OV], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const drift = 1 + 0.05 * lin(local, 0, shot.to - shot.from);
  return (
    <AbsoluteFill style={{ opacity: k, scale: (1.12 - 0.12 * k) * drift, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined }}>
      {shot.el(g)}
    </AbsoluteFill>
  );
};
const TopTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f < HOOK.dur || f >= OUT.from) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08, opacity: lin(f, HOOK.dur, HOOK.dur + 6) }}>
      <Stroked color={C.white} stroke={9} style={{ fontSize: 60 }}>만약 한강 물이</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 66 }}>사라진다면?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 6], [1.15, 1], cl) }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 100 }}>만약 한강 물이</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 120 }}>사라진다면?</Stroked>
    </div>
  );
};
const Flash: React.FC<{ at: number[] }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = Math.max(0, ...at.map((a) => (f >= a && f < a + 8 ? 1 - (f - a) / 8 : 0)));
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o * 0.8 }} /> : null;
};
const CaptionLayer: React.FC = () => {
  const f = useCurrentFrame();
  const s = SC.find((x) => f >= x.from && f < x.from + x.dur);
  if (!s || s.kind === "outro") return null;
  return (
    <Sequence from={s.from} durationInFrames={s.dur} layout="none">
      <Captions words={s.words} y={1300} />
    </Sequence>
  );
};

export const Hangang: React.FC = () => (
  <AbsoluteFill style={{ background: "#d9dcd6" }}>
    {shots.map((s, i) => (
      <Sequence key={i} from={i === 0 ? 0 : s.from - OV} durationInFrames={s.to - s.from + (i === 0 ? 0 : OV) + OV} layout="none">
        <ShotView shot={s} first={i === 0} />
      </Sequence>
    ))}
    <Sequence from={OUT.from} durationInFrames={OUT.dur} layout="none">
      <AbsoluteFill>
        <LightBg />
        <Outro words={OUT.words} />
      </AbsoluteFill>
    </Sequence>
    <Flash at={[pVanish + 10, pRev]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="만약에" light />
    <Audio src={staticFile("hangang/mix.wav")} />
  </AbsoluteFill>
);
