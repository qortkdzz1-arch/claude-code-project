import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Check, Dim, Rings, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/jeans/timeline.json";

// dissolve-through style (see skill 0-7): 11 shots, 8 scene types
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), TW = S("twist"), I2 = S("item", 2), I3 = S("item", 3), I4 = S("item", 4), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const RED = "#e8321f", GREEN = "#2f9e44", DENIM = "#3d5f8f", DENIM2 = "#2f4c76", STITCH = "#e0a64a", BRASS = "#c89b3c";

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
const DenimTex: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <pattern id={`dn${id}`} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <rect width={12} height={12} fill={DENIM} />
      <line x1={0} y1={0} x2={0} y2={12} stroke={DENIM2} strokeWidth={4} />
    </pattern>
  </defs>
);
export const Rivet: React.FC<{ x: number; y: number; r?: number; glow?: number }> = ({ x, y, r = 14, glow = 0 }) => (
  <g>
    {glow > 0 && <circle cx={x} cy={y} r={r * 2.4} fill="#ffe27a" opacity={0.5 * glow} />}
    <circle cx={x} cy={y} r={r} fill={BRASS} stroke="#7a5a1c" strokeWidth={3} />
    <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#f3d58a" />
  </g>
);
// front-right of a pair of jeans, close up. small pocket around (640, 640)
export const JY = 300; // vertical offset so the pocket sits mid-frame
export const JeansFront: React.FC<{ id: string; glow?: number; rivetGlow?: number; children?: React.ReactNode }> = ({ id, glow = 0, rivetGlow = 0, children }) => (
  <g>
    <DenimTex id={id} />
    <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#dn${id})`} />
    <g transform={`translate(0 ${JY})`}>
    {/* waistband */}
    <rect x={-500} y={300} width={2080} height={120} fill={DENIM2} />
    <line x1={-500} y1={310} x2={1580} y2={310} stroke={STITCH} strokeWidth={5} strokeDasharray="14 10" />
    <line x1={-500} y1={410} x2={1580} y2={410} stroke={STITCH} strokeWidth={5} strokeDasharray="14 10" />
    <rect x={180} y={280} width={60} height={160} rx={10} fill={DENIM2} stroke={STITCH} strokeWidth={4} strokeDasharray="10 8" />
    <circle cx={60} cy={360} r={34} fill={BRASS} stroke="#7a5a1c" strokeWidth={4} />
    {/* big front pocket opening */}
    <path d="M380 420 Q420 860 1100 920" fill="none" stroke={DENIM2} strokeWidth={22} />
    <path d="M380 420 Q420 860 1100 920" fill="none" stroke={STITCH} strokeWidth={5} strokeDasharray="14 10" transform="translate(-18 14)" />
    {/* small pocket */}
    {glow > 0 && <rect x={520} y={480} width={250} height={250} rx={30} fill="#ffe27a" opacity={0.4 * glow} />}
    <path d="M540 500 L760 500 L750 720 L560 720Z" fill={DENIM} stroke={DENIM2} strokeWidth={8} />
    <path d="M552 514 L748 514" stroke={STITCH} strokeWidth={5} strokeDasharray="12 8" />
    <path d="M552 532 L748 532" stroke={STITCH} strokeWidth={5} strokeDasharray="12 8" />
    <path d="M562 540 L572 708 L740 708 L748 540" fill="none" stroke={STITCH} strokeWidth={5} strokeDasharray="12 8" />
    {children}
    <Rivet x={556} y={512} glow={rivetGlow} />
    <Rivet x={744} y={512} glow={rivetGlow} />
    <Rivet x={392} y={440} glow={rivetGlow} />
    </g>
  </g>
);
export const Watch: React.FC<{ x: number; y: number; s?: number; rot?: number; crack?: number }> = ({ x, y, s = 1, rot = 0, crack = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-14} y={-108} width={28} height={30} rx={8} fill={BRASS} stroke="#7a5a1c" strokeWidth={4} />
    <circle cx={0} cy={-118} r={16} fill="none" stroke={BRASS} strokeWidth={7} />
    <circle r={84} fill={BRASS} stroke="#7a5a1c" strokeWidth={6} />
    <circle r={68} fill="#fbf6e9" stroke="#7a5a1c" strokeWidth={3} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-58} x2={0} y2={-50} stroke="#333" strokeWidth={4} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-42} stroke="#222" strokeWidth={6} strokeLinecap="round" />
    <line x1={0} y1={0} x2={30} y2={10} stroke="#222" strokeWidth={6} strokeLinecap="round" />
    {crack > 0 && <path d="M-50 -30 L-10 0 L-30 30 M-10 0 L40 -10 L60 30" stroke="#333" strokeWidth={4} fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - crack)} />}
  </g>
);
const Chain: React.FC<{ x1: number; y1: number; x2: number; y2: number; sag?: number }> = ({ x1, y1, x2, y2, sag = 80 }) => (
  <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + sag} ${x2} ${y2}`} fill="none" stroke={BRASS} strokeWidth={8} strokeDasharray="10 6" strokeLinecap="round" />
);

// ---------- shots ----------
const pCoin = W(HOOK, "동전", 57), pNo = W(HOOK, "아닙니다", 89);
const Hook: React.FC<{ g: number }> = ({ g }) => {
  const cy = interpolate(g, [pCoin, pCoin + 20], [560, 860], { ...cl, easing: Easing.in(Easing.quad) });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform={`translate(650 920) scale(${1.5 + 0.3 * ease(g, 0, 60)}) translate(-650 -920)`}>
        <JeansFront id="h" glow={g >= W(HOOK, "작은", 28) ? 0.6 + 0.4 * Math.sin(g / 3) : 0} />
      </g>
      {g >= W(HOOK, "작은", 28) && <circle cx={650} cy={900} r={250 + 6 * Math.sin(g / 3)} fill="none" stroke={RED} strokeWidth={12} opacity={sp(g, W(HOOK, "작은", 28))} />}
      {g >= pCoin && g < pNo + 10 && (
        <g transform={`translate(880 ${cy}) rotate(${g * 8})`}>
          <ellipse rx={56} ry={56} fill="#d9d9d9" stroke="#8a8a8a" strokeWidth={6} />
          <text y={18} textAnchor="middle" fontFamily="BlackHanSans" fontSize={48} fill="#8a8a8a">₩</text>
        </g>
      )}
      <XMark x={880} y={860} s={g >= pNo ? sp(g, pNo, 8) * 1.3 : 0} />
    </svg>
  );
};
const pYear = W(I1, "1800년대", 32), pWork = W(I1, "광부와", 83);
const Era: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#cdb48a" b="#a88f66" />
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 5) * 1920} r={2 + rnd(i + 2) * 3} fill="#5b4a30" opacity={0.25} />)}
    <path d="M-200 1100 L200 760 L420 920 L700 700 L1280 1100Z" fill="#8f7550" />
    <text x={540} y={830} textAnchor="middle" fontFamily="BlackHanSans" fontSize={230} fill="#fff" stroke="#3b2f1e" strokeWidth={14} paintOrder="stroke" transform={`translate(540 800) scale(${1.15 - 0.15 * ease(g, pYear - 6, pYear + 10)}) translate(-540 -800)`}>1800s</text>
    <text x={540} y={960} textAnchor="middle" fontFamily="BlackHanSans" fontSize={70} fill="#fff" stroke="#3b2f1e" strokeWidth={10} paintOrder="stroke" opacity={sp(g, W(I1, "후반", 51))}>후반</text>
  </svg>
);
const Person: React.FC<{ x: number; y: number; tool: "pick" | "hammer"; f: number }> = ({ x, y, tool, f }) => {
  const sw = Math.sin(f / 6) * 25;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy={-300} r={60} fill="#e8c39a" />
      <path d="M-70 -330 Q0 -400 70 -330 L80 -310 L-80 -310Z" fill="#6b4b2a" />
      <rect x={-70} y={-240} width={140} height={190} rx={30} fill="#d9d4c7" />
      <rect x={-60} y={-60} width={54} height={250} rx={18} fill={DENIM} />
      <rect x={6} y={-60} width={54} height={250} rx={18} fill={DENIM} />
      <rect x={-66} y={-70} width={132} height={60} fill={DENIM2} />
      <rect x={18} y={-54} width={30} height={30} fill={DENIM} stroke={STITCH} strokeWidth={3} strokeDasharray="6 4" />
      <g transform={`translate(70 -200) rotate(${-40 + sw})`}>
        <rect x={-8} y={0} width={16} height={170} fill="#7a5a33" />
        {tool === "pick" ? <path d="M-70 170 Q0 130 70 170 L60 180 Q0 150 -60 180Z" fill="#666" /> : <rect x={-36} y={150} width={72} height={40} rx={6} fill="#666" />}
      </g>
    </g>
  );
};
const Workers: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#d8c39c" b="#b39a70" />
    <rect x={-300} y={1150} width={1680} height={1300} fill="#8f7550" />
    <g opacity={sp(g, pWork)}><Person x={330} y={1100} tool="pick" f={g} /></g>
    <g opacity={sp(g, W(I1, "목수", 97))}><Person x={760} y={1100} tool="hammer" f={g + 20} /></g>
    <Tag x={330} y={560} text="광부" s={sp(g, pWork)} color="#5b4a30" />
    <Tag x={760} y={560} text="목수" s={sp(g, W(I1, "목수", 97))} color="#5b4a30" />
    <Tag x={540} y={440} text="작업복!" s={sp(g, W(I1, "작업복이었는데요", 130))} color={DENIM2} size={60} rot={-4} />
  </svg>
);
const pReveal = W(TW, "주머니", 35);
const Spot: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform="translate(650 920) scale(1.6) translate(-650 -920)"><JeansFront id="s" glow={0.8} /></g>
    <defs>
      <radialGradient id="jsp" cx="54%" cy="48%" r="22%">
        <stop offset="0%" stopColor="rgba(0,0,0,0)" />
        <stop offset={`${40 + 20 * lin(g, TW.from, TW.from + 16)}%`} stopColor="rgba(0,0,0,0)" />
        <stop offset="100%" stopColor="rgba(5,8,15,0.94)" />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#jsp)" />
    <text x={860} y={980} textAnchor="middle" fontFamily="BlackHanSans" fontSize={200} fill="#fff" opacity={sp(g, TW.from + 4)}>?</text>
  </svg>
);
const Reveal: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pReveal + 4, pReveal + 30);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform="translate(650 920) scale(1.35) translate(-650 -920)">
        <JeansFront id="r">
          <Watch x={650} y={interpolate(k, [0, 1], [200, 600])} s={0.85} rot={interpolate(k, [0, 1], [-30, 0])} />
          <rect x={540} y={520} width={220} height={210} fill={DENIM} opacity={k > 0.85 ? 1 : 0} />
          <path d="M562 540 L572 708 L740 708 L748 540" fill="none" stroke={STITCH} strokeWidth={5} strokeDasharray="12 8" opacity={k > 0.85 ? 1 : 0} />
          <Chain x1={392} y1={440} x2={650} y2={k > 0.85 ? 520 : interpolate(k, [0, 1], [90, 500])} sag={60} />
        </JeansFront>
      </g>
      <Tag x={540} y={1180} text="시계 주머니!" s={sp(g, W(TW, "시계", 81))} color={GREEN} size={66} />
    </svg>
  );
};
const pBump = W(I2, "부딪혀", 75), pLose = W(I2, "잃어버리기", 105);
const BigPocket: React.FC<{ g: number }> = ({ g }) => {
  const shake = g >= pBump && g < pBump + 20 ? Math.sin(g * 2) * 14 : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <DenimTex id="b" />
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#dnb)" />
      {/* cutaway big pocket */}
      <path d="M180 420 L900 420 L900 1100 Q540 1220 180 1100Z" fill="#f1efe8" stroke={STITCH} strokeWidth={6} strokeDasharray="14 10" />
      <text x={540} y={500} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill="#8a8a8a">큰 주머니 속</text>
      <g transform={`translate(${shake} 0)`}>
        <Watch x={540 + Math.sin(g / 7) * 160} y={850 + Math.cos(g / 9) * 120} s={1} rot={g * 6} crack={ease(g, pBump + 8, pBump + 20)} />
      </g>
      {[0, 1, 2].map((i) => <path key={i} d={`M${880 + i * 20} ${700 + i * 60} l60 -20`} stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={g >= pBump ? sp(g, pBump + i * 2) : 0} />)}
      <Tag x={760} y={1180} text="쿵! 깨짐" s={sp(g, pBump + 6)} size={54} rot={-5} />
      <XMark x={300} y={1180} s={sp(g, pLose, 8) * 0.8} />
    </svg>
  );
};
const pSnug = W(I3, "쏙", 46);
const Snug: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, I3.from + 6, pSnug + 6);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform="translate(650 920) scale(1.6) translate(-650 -920)">
        <JeansFront id="n">
          <Watch x={650} y={interpolate(k, [0, 1], [260, 640])} s={0.85} />
          <path d="M540 500 L760 500 L750 720 L560 720Z" fill={DENIM} opacity={k > 0.7 ? 0.92 : 0} />
          <path d="M562 540 L572 708 L740 708 L748 540" fill="none" stroke={STITCH} strokeWidth={5} strokeDasharray="12 8" opacity={k > 0.7 ? 1 : 0} />
          <Chain x1={392} y1={440} x2={650} y2={k > 0.7 ? 520 : 300} sag={50} />
        </JeansFront>
      </g>
      <Dim x1={250} y1={1100} x2={830} y2={1100} label="딱 시계 크기" f={g} a={W(I3, "꼭", 10)} size={46} />
      <Tag x={540} y={1180} text="쏙!" s={sp(g, pSnug)} color={GREEN} size={64} />
      <Check x={880} y={420} s={sp(g, W(I3, "지킨", 79), 9)} />
    </svg>
  );
};
const pRivet = W(I4, "금속", 64), pTool = W(I4, "무거운", 97), pTear = W(I4, "찢어지지", 138);
const RivetZoom: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform={`translate(540 860) scale(${2.4 + 0.3 * lin(g, I4.from, pTool)}) translate(-556 -812)`}>
      <JeansFront id="z" rivetGlow={g >= pRivet ? 0.6 + 0.4 * Math.sin(g / 3) : 0} />
    </g>
    <Rings x={540} y={860} f={g} a={pRivet} />
    <Tag x={540} y={420} text="하나 더!" s={sp(g, I4.from)} color={DENIM2} size={58} rot={-5} />
    <Tag x={540} y={1180} text="금속 리벳" s={sp(g, pRivet + 4)} size={56} />
  </svg>
);
const Pull: React.FC<{ g: number }> = ({ g }) => {
  const pull = ease(g, pTool, pTear) * 40;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <DenimTex id="p" />
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#dnp)" />
      <path d={`M200 520 L880 520 L880 ${1000 + pull} Q540 ${1120 + pull * 1.4} 200 ${1000 + pull}Z`} fill="#f1efe8" stroke={STITCH} strokeWidth={6} strokeDasharray="14 10" />
      {/* heavy wrench inside */}
      <g transform={`translate(540 ${880 + pull}) rotate(20)`}>
        <rect x={-30} y={-180} width={60} height={300} rx={20} fill="#7d8790" stroke="#3b434d" strokeWidth={5} />
        <path d="M-70 -200 a70 70 0 1 1 140 0 l-40 0 l0 40 l-60 0 l0 -40z" fill="#7d8790" stroke="#3b434d" strokeWidth={5} />
      </g>
      {/* stress lines at corners */}
      {[200, 880].map((x, i) => (
        <g key={i} opacity={lin(g, pTool + 6, pTool + 14)}>
          {[0, 1, 2].map((j) => <line key={j} x1={x + (i ? -1 : 1) * (20 + j * 18)} y1={540 + j * 16} x2={x + (i ? -1 : 1) * (60 + j * 18)} y2={500 + j * 16} stroke={RED} strokeWidth={6} strokeLinecap="round" />)}
        </g>
      ))}
      <Rivet x={200} y={520} r={30} glow={g >= pTear ? 1 : 0} />
      <Rivet x={880} y={520} r={30} glow={g >= pTear ? 1 : 0} />
      <Tag x={540} y={420} text="무거운 공구" s={sp(g, pTool)} color="#3b434d" size={54} />
      <Tag x={540} y={1260} text="안 찢어짐!" s={sp(g, pTear + 4)} color={GREEN} size={60} />
    </svg>
  );
};
const Now: React.FC<{ g: number }> = ({ g }) => {
  const bulb = sp(g, W(CTA, "생각나실걸요", 40));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef4fa" b="#d8e3ee" />
      <g transform="translate(540 820)">
        <circle cy={-260} r={90} fill="#f2c9a0" />
        <path d="M-90 -280 Q0 -380 90 -280 Q60 -330 -90 -280Z" fill="#2b2b2b" />
        <circle cx={-30} cy={-250} r={9} fill="#222" />
        <circle cx={30} cy={-250} r={9} fill="#222" />
        <path d="M-24 -210 Q0 -190 24 -210" stroke="#222" strokeWidth={6} fill="none" />
        <rect x={-110} y={-160} width={220} height={240} rx={40} fill="#ff8a3d" />
        <rect x={-100} y={70} width={92} height={330} rx={24} fill={DENIM} />
        <rect x={8} y={70} width={92} height={330} rx={24} fill={DENIM} />
        <rect x={30} y={96} width={44} height={44} fill={DENIM} stroke={STITCH} strokeWidth={4} strokeDasharray="8 5" />
        <circle cx={52} cy={118} r={40 + 4 * Math.sin(g / 3)} fill="none" stroke={RED} strokeWidth={8} opacity={sp(g, CTA.from + 10)} />
        <g transform={`translate(160 -380) scale(${bulb})`}>
          <circle r={56} fill="#ffd400" stroke="#000" strokeWidth={5} />
          <rect x={-22} y={50} width={44} height={30} rx={6} fill="#8a8a8a" />
        </g>
      </g>
      <g transform="translate(780 1180)" opacity={sp(g, W(CTA, "친구한테도", 78))}>
        <rect x={-170} y={-60} width={340} height={120} rx={30} fill="#fff" stroke={DENIM2} strokeWidth={6} />
        <text y={16} textAnchor="middle" fontFamily="BlackHanSans" fontSize={42} fill={DENIM2}>📤 친구에게</text>
      </g>
    </svg>
  );
};

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: pWork - 6, el: (g) => <Era g={g} /> },
  { from: pWork - 6, to: TW.from, el: (g) => <Workers g={g} /> },
  { from: TW.from, to: pReveal, el: (g) => <Spot g={g} /> },
  { from: pReveal, to: I2.from, el: (g) => <Reveal g={g} /> },
  { from: I2.from, to: I3.from, el: (g) => <BigPocket g={g} /> },
  { from: I3.from, to: I4.from, el: (g) => <Snug g={g} /> },
  { from: I4.from, to: pTool - 4, el: (g) => <RivetZoom g={g} /> },
  { from: pTool - 4, to: CTA.from, el: (g) => <Pull g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Now g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>청바지 작은 주머니,</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>동전용이 아니다</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 6], [1.15, 1], cl) }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>청바지 작은 주머니</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 116 }}>동전용 아님</Stroked>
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

export const Jeans: React.FC = () => (
  <AbsoluteFill style={{ background: DENIM }}>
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
    <Flash at={[pNo, pReveal]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="생활 속 비밀" light />
    <Audio src={staticFile("jeans/mix.wav")} />
  </AbsoluteFill>
);
