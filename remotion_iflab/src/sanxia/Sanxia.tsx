import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import timeline from "../../public/sanxia/timeline.json";

// Style learned from the reference Short (a Han River explainer):
// - no hard cuts: each shot dissolves in while zooming through (morph feel), camera always drifting
// - a new visual idea every 2-3 s, captions in 2-3 word chunks
// - red annotation layer: dimension lines with numbers, marching arrows, converging dotted rings
// - big centred year card, grey halftone map where water spreads as dots
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), I3 = S("item", 3), I4 = S("item", 4), TW = S("twist"), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const RED = "#e8321f", GREEN = "#2f9e44", WATER = "#5d8fb5", CONC = "#c9ccd0";

// ---------- shared bits ----------
export const Bg: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const id = `bg${a}${b}`.replace(/#/g, "");
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#${id})`} />
    </>
  );
};
export const XMark: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={70} fill={RED} stroke="#fff" strokeWidth={9} />
      <path d="M-28 -28 L28 28 M28 -28 L-28 28" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
    </g>
  );
export const Check: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={70} fill={GREEN} stroke="#fff" strokeWidth={9} />
      <path d="M-30 0 L-8 22 L32 -22" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
// red dimension line, drawn in over [a, a+14]
export const Dim: React.FC<{ x1: number; y1: number; x2: number; y2: number; label: string; f: number; a: number; size?: number; off?: number }> = ({ x1, y1, x2, y2, label, f, a, size = 40, off = 0 }) => {
  const k = ease(f, a, a + 14);
  if (k <= 0) return null;
  const mx = x1 + (x2 - x1) * k, my = y1 + (y2 - y1) * k;
  const vert = Math.abs(x2 - x1) < Math.abs(y2 - y1);
  const t = 18;
  return (
    <g stroke={RED} strokeWidth={5} fill={RED}>
      <line x1={x1} y1={y1} x2={mx} y2={my} />
      {vert ? <line x1={x1 - t} y1={y1} x2={x1 + t} y2={y1} /> : <line x1={x1} y1={y1 - t} x2={x1} y2={y1 + t} />}
      {k > 0.95 && (vert ? <line x1={x2 - t} y1={y2} x2={x2 + t} y2={y2} /> : <line x1={x2} y1={y2 - t} x2={x2} y2={y2 + t} />)}
      <text x={(x1 + x2) / 2 + (vert ? 26 + off : 0)} y={(y1 + y2) / 2 + (vert ? 14 : -22 + off)} textAnchor={vert ? "start" : "middle"} fontFamily="BlackHanSans" fontSize={size} stroke="#fff" strokeWidth={8} paintOrder="stroke" opacity={lin(f, a + 8, a + 16)}>{label}</text>
    </g>
  );
};
// marching red chevrons along a straight segment
export const March: React.FC<{ x1: number; y1: number; x2: number; y2: number; f: number; n?: number; o?: number; s?: number }> = ({ x1, y1, x2, y2, f, n = 5, o = 1, s = 1 }) => {
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g opacity={o}>
      {Array.from({ length: n }).map((_, i) => {
        const t = ((f / 40 + i / n) % 1);
        return <path key={i} d="M-26 -22 L6 0 L-26 22 L-14 0Z" fill={RED} opacity={Math.sin(t * Math.PI)} transform={`translate(${x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t}) rotate(${ang}) scale(${s})`} />;
      })}
    </g>
  );
};
// converging dotted rings onto a point
export const Rings: React.FC<{ x: number; y: number; f: number; a: number }> = ({ x, y, f, a }) => {
  if (f < a) return null;
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const t = ((f - a) / 36 + i / 3) % 1;
        const r = 360 * (1 - t) + 40;
        return <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={RED} strokeWidth={9} strokeDasharray="4 22" strokeLinecap="round" opacity={0.25 + 0.75 * t} />;
      })}
    </g>
  );
};
const Pin: React.FC<{ x: number; y: number; label: string; s: number; hot?: boolean; size?: number }> = ({ x, y, label, s, hot, size = 42 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C-26 -34 -30 -50 -30 -62 A30 30 0 1 1 30 -62 C30 -50 26 -34 0 0Z" fill={hot ? RED : "#2b3440"} stroke="#fff" strokeWidth={5} />
      <circle cy={-62} r={11} fill="#fff" />
      <text y={-104} textAnchor="middle" fontFamily="BlackHanSans" fontSize={size} fill={hot ? RED : "#2b3440"} stroke="#fff" strokeWidth={9} paintOrder="stroke">{label}</text>
    </g>
  );

// ---------- dam art ----------
const Mountains: React.FC = () => (
  <g>
    <path d="M-200 900 L60 520 L220 700 L380 480 L560 760 L-200 1100Z" fill="#7e9483" />
    <path d="M1280 900 L1010 500 L860 700 L700 470 L540 760 L1280 1100Z" fill="#738a7a" />
    <path d="M-200 1000 L120 640 L300 840 L-200 1200Z" fill="#6a7f70" />
    <path d="M1280 1000 L960 640 L780 840 L1280 1200Z" fill="#64796a" />
  </g>
);
const DamFront: React.FC<{ f: number; crack: number }> = ({ f, crack }) => (
  <g>
    <Bg a="#cfdbe4" b="#e9eef2" />
    <rect x={-300} y={640} width={1680} height={150} fill={WATER} />
    <Mountains />
    {/* dam wall */}
    <path d="M90 790 L990 790 L1010 990 L70 990Z" fill={CONC} stroke="#9ea3a8" strokeWidth={5} />
    <rect x={70} y={770} width={940} height={26} fill="#dfe2e5" />
    {Array.from({ length: 23 }).map((_, i) => (
      <g key={i}>
        <rect x={100 + i * 38} y={812} width={20} height={150} fill="#a9aeb3" />
        {i % 2 === 0 && i > 7 && i < 16 && <rect x={102 + i * 38} y={940 + ((f * 4 + i * 7) % 30)} width={16} height={40} fill="#ffffff" opacity={0.7} />}
      </g>
    ))}
    {/* river below */}
    <path d="M60 990 L1020 990 L1380 2400 L-300 2400Z" fill="#7ea6c4" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={200 + rnd(i) * 680} y={1040 + ((f * 3 + i * 37) % 300)} width={60 + rnd(i + 4) * 60} height={6} rx={3} fill="#fff" opacity={0.5} />)}
    {/* cracks */}
    {crack > 0 && (
      <g stroke="#2b2b2b" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - crack)}>
        <path d="M540 790 L520 840 L560 880 L530 930 L555 990" />
        <path d="M520 840 L470 860 L450 910" />
        <path d="M560 880 L620 900 L640 960" />
      </g>
    )}
  </g>
);
// side section: dam on the right of reservoir
const DamSection: React.FC<{ f: number; fill: number; scale?: number }> = ({ f, fill }) => {
  const top = 520, base = 1120, wl = top + 40 + (base - top - 40) * (1 - fill);
  return (
    <g>
      <Bg a="#e7edf2" b="#d3dde6" />
      <path d={`M-300 ${base} L1380 ${base} L1380 1500 L-300 1500Z`} fill="#a89a86" />
      <rect x={-300} y={1500} width={1680} height={1000} fill="#a89a86" />
      <rect x={-300} y={wl} width={970} height={base - wl} fill={WATER} opacity={0.9} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-200 + ((f * 3 + i * 170) % 900)} ${wl + 8} q20 -10 40 0 t40 0`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.6} />)}
      <path d={`M660 ${top} L720 ${top} L900 ${base} L640 ${base}Z`} fill={CONC} stroke="#8f959b" strokeWidth={6} />
      <rect x={900} y={base - 60} width={480} height={60} fill="#7ea6c4" />
    </g>
  );
};

// ---------- map art ----------
const RIVER = "M30 640 C150 700 230 690 300 720 S360 775 410 765 S520 840 640 825 S780 760 870 775 S965 735 1020 725";
const DAM = { x: 300, y: 720 }, YICHANG = { x: 405, y: 765 }, WUHAN = { x: 640, y: 825 };
const MapBase: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <defs>
      <pattern id={`dot${id}`} width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={3.4} fill="#9aa1a8" /></pattern>
      <pattern id={`wdot${id}`} width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={6.5} fill="#2f6fb0" /></pattern>
    </defs>
    <rect x={-500} y={-500} width={2080} height={2920} fill="#e4e6e8" />
    <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#dot${id})`} opacity={0.55} />
    <path d="M1020 -500 L1020 600 Q990 700 1040 760 Q1000 900 1060 1100 L1060 2400 L1580 2400 L1580 -500Z" fill="#c4d3df" />
    {/* province-ish outlines */}
    <g fill="none" stroke="#8b939b" strokeWidth={3} opacity={0.8}>
      <path d="M100 420 L260 460 L340 560 L300 640 L380 700 L520 640 L560 520 L700 560 L760 680 L880 640 L960 700" />
      <path d="M120 980 L260 900 L420 960 L520 900 L640 980 L760 920 L900 960 L1000 900" />
      <path d="M520 640 L540 760 L520 900" />
      <path d="M760 680 L780 800 L760 920" />
    </g>
    <path d={RIVER} fill="none" stroke="#7fa3c2" strokeWidth={14} strokeLinecap="round" />
  </g>
);
const Flood: React.FC<{ id: string; p: number; w: number }> = ({ id, p, w }) => (
  <g>
    <defs>
      <mask id={`fm${id}`}>
        <rect x={-500} y={-500} width={2080} height={2920} fill="#000" />
        <path d={RIVER} pathLength={1} fill="none" stroke="#fff" strokeWidth={w} strokeLinecap="round" strokeDasharray={`${p} 2`} strokeDashoffset={-0.26} />
      </mask>
    </defs>
    <rect x={-500} y={-500} width={2080} height={2920} fill={`url(#wdot${id})`} mask={`url(#fm${id})`} opacity={0.85} />
  </g>
);

// ---------- shots ----------
const pCollapse = W(HOOK, "무너진다면", 65);
const Hook: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <DamFront f={g} crack={ease(g, pCollapse, pCollapse + 18)} />
    <Rings x={540} y={890} f={g} a={pCollapse} />
    <text x={860} y={700} textAnchor="middle" fontFamily="BlackHanSans" fontSize={200} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, W(HOOK, "어떻게", 83))} transform={`rotate(10 860 700)`}>?</text>
  </svg>
);

const p390 = W(I1, "390억", 38), pLake = W(I1, "호수", 78);
const Volume: React.FC<{ g: number }> = ({ g }) => {
  const n = Math.round(390 * ease(g, p390 - 4, p390 + 26));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <DamSection f={g} fill={ease(g, I1.from, p390 + 20)} />
      <Dim x1={960} y1={520} x2={960} y2={1120} label="181m" f={g} a={I1.from + 14} size={44} off={-150} />
      <text x={330} y={760} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill="#fff" stroke="#123" strokeWidth={14} paintOrder="stroke" opacity={lin(g, p390 - 6, p390)}>{n}억 톤</text>
    </svg>
  );
};
const Lake: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pLake, pLake + 30);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#8ea68f" b="#7b917c" />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={420 + rnd(i + 9) * 820} r={30 + rnd(i + 3) * 50} fill="#6d8470" opacity={0.6} />)}
      <path d="M-60 700 C120 620 200 820 360 760 S560 640 700 760 S880 900 960 820" fill="none" stroke={WATER} strokeWidth={70} strokeLinecap="round" />
      <rect x={950} y={760} width={30} height={120} fill={CONC} stroke="#888" strokeWidth={4} transform="rotate(-20 965 820)" />
      <text x={990} y={950} textAnchor="middle" fontFamily="BlackHanSans" fontSize={38} fill="#fff" stroke="#000" strokeWidth={8} paintOrder="stroke">댐</text>
      <g stroke={RED} strokeWidth={6}>
        <line x1={60} y1={1040} x2={60 + 880 * k} y2={1040} />
        <line x1={60} y1={1018} x2={60} y2={1062} />
        {k > 0.95 && <line x1={940} y1={1018} x2={940} y2={1062} />}
      </g>
      <text x={500} y={1010} textAnchor="middle" fontFamily="BlackHanSans" fontSize={86} fill={RED} stroke="#fff" strokeWidth={12} paintOrder="stroke" opacity={lin(g, W(I1, "600", 96), W(I1, "600", 96) + 8)}>600km+</text>
      <text x={60} y={560} fontFamily="BlackHanSans" fontSize={40} fill="#fff" opacity={0.85}>← 충칭까지</text>
    </svg>
  );
};

const pPour = W(I2, "쏟아지면", 12), pYi = W(I2, "이창부터", 60), pWu = W(I2, "우한시까지", 114);
const FloodMap: React.FC<{ g: number }> = ({ g }) => {
  const p = 0.03 + 0.5 * ease(g, pPour, pWu + 10);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <MapBase id="a" />
      <Flood id="a" p={p} w={40 + 70 * lin(g, pPour, pWu + 30)} />
      <March x1={DAM.x + 20} y1={DAM.y + 10} x2={YICHANG.x + 40} y2={YICHANG.y + 20} f={g} n={3} o={lin(g, pPour, pPour + 8)} />
      <March x1={YICHANG.x + 30} y1={YICHANG.y + 20} x2={WUHAN.x - 30} y2={WUHAN.y} f={g} n={5} o={lin(g, pYi, pYi + 8)} />
      <Pin x={DAM.x} y={DAM.y} label="싼샤댐" s={sp(g, I2.from)} />
      <Pin x={YICHANG.x + 30} y={YICHANG.y + 120} label="이창" s={sp(g, pYi)} hot={g >= pYi + 8} />
      <Pin x={WUHAN.x} y={WUHAN.y} label="우한" s={sp(g, W(I2, "인구", 86))} hot={g >= pWu} size={48} />
      <Rings x={WUHAN.x} y={WUHAN.y - 40} f={g} a={W(I2, "인구", 86)} />
      <Pin x={1000} y={700} label="상하이" s={sp(g, I2.from + 6) * 0.8} />
    </svg>
  );
};
const WuhanZoom: React.FC<{ g: number }> = ({ g }) => {
  const z = 2.1;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform={`translate(540 860) scale(${z}) translate(${-WUHAN.x} ${-WUHAN.y})`}>
        <MapBase id="b" />
        <Flood id="b" p={0.6} w={110 + 120 * lin(g, pWu, pWu + 40)} />
        <Pin x={WUHAN.x} y={WUHAN.y} label="우한" s={1} hot size={40} />
      </g>
      <Rings x={540} y={780} f={g} a={pWu - 20} />
      <text x={540} y={1150} textAnchor="middle" fontFamily="BlackHanSans" fontSize={96} fill={RED} stroke="#fff" strokeWidth={14} paintOrder="stroke" opacity={sp(g, pWu - 10)}>인구 1,000만+</text>
    </svg>
  );
};

const pOff = W(I3, "꺼지고", 62), pField = W(I3, "논과", 82);
const Blackout: React.FC<{ g: number }> = ({ g }) => {
  const off = (i: number) => g >= pOff + (i % 9) * 2;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a={g >= pOff + 10 ? "#141a26" : "#2c3b5a"} b={g >= pOff + 10 ? "#0b0f16" : "#495d82"} />
      {Array.from({ length: 9 }).map((_, b) => {
        const x = 40 + b * 112, h = 260 + rnd(b) * 380, y = 1180 - h;
        return (
          <g key={b}>
            <rect x={x} y={y} width={96} height={h} fill="#1d2433" />
            {Array.from({ length: Math.floor(h / 40) * 3 }).map((_, i) => {
              const cx = x + 12 + (i % 3) * 28, cy = y + 16 + Math.floor(i / 3) * 40;
              return <rect key={i} x={cx} y={cy} width={16} height={20} fill={off(b + i) ? "#2a3243" : "#ffd36b"} />;
            })}
          </g>
        );
      })}
      <rect x={-300} y={1180} width={1680} height={1300} fill="#10141c" />
      {/* power line */}
      <path d="M-40 520 Q540 600 1120 520" fill="none" stroke="#9aa3ad" strokeWidth={5} />
      <path d="M540 380 l-60 130 h50 l-40 120 l110 -160 h-55 l40 -90z" fill={g >= pOff ? "#5b636d" : "#ffd400"} stroke="#000" strokeWidth={5} opacity={sp(g, I3.from)} />
      <text x={540} y={1300 - 380} textAnchor="middle" fontFamily="BlackHanSans" fontSize={110} fill={g >= pOff ? RED : "#fff"} stroke="#000" strokeWidth={12} paintOrder="stroke" opacity={sp(g, I3.from + 4)}>2천만 kW+</text>
      <XMark x={850} y={440} s={sp(g, pOff + 6, 8)} />
    </svg>
  );
};
const Fields: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pField, pField + 24);
  const spin = g < W(I3, "멈춥니다", 108) ? g * 4 : W(I3, "멈춥니다", 108) * 4;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#dfe8ee" b="#c9d6df" />
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 60 + (i % 4) * 245, y = 460 + Math.floor(i / 4) * 150;
        return (
          <g key={i}>
            <rect x={x} y={y} width={225} height={130} rx={8} fill="#7cb35e" />
            {Array.from({ length: 5 }).map((_, j) => <line key={j} x1={x + 20 + j * 44} y1={y + 20} x2={x + 20 + j * 44} y2={y + 110} stroke="#5e9443" strokeWidth={6} strokeDasharray="10 8" />)}
            <rect x={x} y={y} width={225} height={130} rx={8} fill={WATER} opacity={0.85 * k} />
          </g>
        );
      })}
      <g transform="translate(300 1050)">
        <rect x={-120} y={-80} width={240} height={160} fill="#9aa3ad" stroke="#555" strokeWidth={5} />
        <rect x={60} y={-170} width={40} height={100} fill="#7b838c" />
        <g transform={`translate(0 0) rotate(${spin})`}>
          {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-12} y={-62} width={24} height={30} fill="#3b434d" transform={`rotate(${i * 45})`} />)}
          <circle r={40} fill="#3b434d" />
          <circle r={16} fill="#9aa3ad" />
        </g>
      </g>
      <text x={720} y={1090} textAnchor="middle" fontFamily="BlackHanSans" fontSize={80} fill={RED} stroke="#fff" strokeWidth={12} paintOrder="stroke" opacity={sp(g, W(I3, "멈춥니다", 108))}>STOP</text>
      <text x={540} y={420} textAnchor="middle" fontFamily="BlackHanSans" fontSize={52} fill="#2b3440" opacity={sp(g, pField)}>논 · 공장</text>
    </svg>
  );
};

// East Asia view: China coast left, Korea upper right
const MOUTH = { x: 250, y: 1020 }, JEJU = { x: 690, y: 960 };
const pJeju = W(I4, "제주도", 59), p2016 = W(I4, "2016년", 138), pSalt = W(I4, "싱거워진", 253);
const SeaMap: React.FC<{ f: number; plume: number }> = ({ f, plume }) => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2920} fill="#bcd0de" />
    <path d="M-500 -500 L420 -500 L380 300 L300 520 L360 640 L250 820 L250 1020 L160 1200 L60 1500 L-500 2400Z" fill="#e1e2df" stroke="#9aa1a8" strokeWidth={4} />
    <path d="M620 300 L760 260 L860 360 L880 520 L840 700 L760 820 L680 840 L640 760 L660 620 L600 520 L640 420Z" fill="#e1e2df" stroke="#9aa1a8" strokeWidth={4} />
    <ellipse cx={JEJU.x} cy={JEJU.y} rx={44} ry={22} fill="#e1e2df" stroke="#9aa1a8" strokeWidth={4} />
    <path d="M60 900 C120 960 180 990 250 1020" fill="none" stroke="#7fa3c2" strokeWidth={12} />
    {plume > 0 && Array.from({ length: 70 }).map((_, i) => {
      const t = Math.min(1, plume * 1.3 - rnd(i) * 0.3);
      if (t <= 0) return null;
      const x = MOUTH.x + (JEJU.x - MOUTH.x) * t + (rnd(i + 2) - 0.5) * 220 * t + Math.sin(f / 15 + i) * 6;
      const y = MOUTH.y + (JEJU.y - MOUTH.y) * t + (rnd(i + 5) - 0.5) * 200 * t;
      return <circle key={i} cx={x} cy={y} r={18 + rnd(i + 7) * 22} fill="#d2b98a" opacity={0.55} />;
    })}
  </g>
);
const Sea: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <SeaMap f={g} plume={ease(g, I4.from + 10, pJeju + 30)} />
    <March x1={MOUTH.x + 60} y1={MOUTH.y - 10} x2={JEJU.x - 60} y2={JEJU.y} f={g} n={5} o={lin(g, I4.from + 20, I4.from + 30)} />
    <Pin x={MOUTH.x} y={MOUTH.y} label="양쯔강 하구" s={sp(g, I4.from)} size={36} />
    <Pin x={JEJU.x} y={JEJU.y - 10} label="제주" s={sp(g, pJeju)} hot size={46} />
    <text x={770} y={560} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill="#5b636d">한국</text>
    <text x={150} y={700} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill="#5b636d">중국</text>
    <Rings x={JEJU.x} y={JEJU.y} f={g} a={pJeju} />
  </svg>
);
const YearCard: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#6f8ea6" b="#a9c1d2" />
    {Array.from({ length: 18 }).map((_, i) => <path key={i} d={`M${((i * 97 + g * 2) % 1300) - 200} ${500 + (i % 9) * 90} q30 -14 60 0 t60 0`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.4} />)}
    {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={rnd(i) * 1080} y1={300 + ((g * 14 + i * 90) % 1000)} x2={rnd(i) * 1080 - 14} y2={340 + ((g * 14 + i * 90) % 1000)} stroke="#e9f2f8" strokeWidth={4} opacity={0.6} />)}
    <text x={540} y={900} textAnchor="middle" fontFamily="BlackHanSans" fontSize={300} fill="#fff" stroke="#1a2530" strokeWidth={14} paintOrder="stroke" transform={`translate(540 860) scale(${1.15 - 0.15 * ease(g, p2016 - 6, p2016 + 10)}) translate(-540 -860)`}>2016</text>
    <text x={540} y={1020} textAnchor="middle" fontFamily="BlackHanSans" fontSize={70} fill="#fff" stroke="#1a2530" strokeWidth={10} paintOrder="stroke" opacity={sp(g, W(I4, "여름", 162))}>여름 · 폭우</text>
  </svg>
);
const Salt: React.FC<{ g: number }> = ({ g }) => {
  const lv = 1 - 0.45 * ease(g, pSalt - 10, pSalt + 20);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#9cc3dc" b="#4f86ab" />
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={i} transform={`translate(${130 + i * 160} ${640 + Math.sin(g / 10 + i) * 8})`}>
          <circle r={26} fill="#ff8a3d" stroke="#fff" strokeWidth={4} />
          <line x1={0} y1={26} x2={0} y2={300} stroke="#e9f2f8" strokeWidth={4} strokeDasharray="10 8" />
        </g>
      ))}
      <rect x={60} y={600} width={960} height={10} fill="#e9f2f8" opacity={0.7} />
      {/* salinity gauge */}
      <g transform="translate(540 1030)">
        <rect x={-330} y={-50} width={660} height={100} rx={50} fill="#fff" stroke="#1a2530" strokeWidth={6} />
        <rect x={-320} y={-40} width={640 * lv} height={80} rx={40} fill={lv < 0.8 ? RED : "#2f6fb0"} />
        <text x={0} y={-80} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill="#fff" stroke="#1a2530" strokeWidth={10} paintOrder="stroke">바닷물 염분</text>
        <text x={360} y={22} fontFamily="BlackHanSans" fontSize={80} fill={RED} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={lin(g, pSalt, pSalt + 8)}>↓</text>
      </g>
      <text x={540} y={500} textAnchor="middle" fontFamily="BlackHanSans" fontSize={54} fill="#fff" stroke="#1a2530" strokeWidth={9} paintOrder="stroke">제주 양식장</text>
    </svg>
  );
};

const pGrav = W(TW, "싼샤댐은", 30), pWeight = W(TW, "무게로", 69), pHard = W(TW, "어렵다고", 176);
const Spot: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#0b1020" />
    <g opacity={0.5}><DamFront f={g} crack={0} /></g>
    <defs>
      <radialGradient id="sx" cx="50%" cy="47%" r="30%">
        <stop offset="0%" stopColor="rgba(0,0,0,0)" />
        <stop offset={`${30 + 30 * lin(g, TW.from, TW.from + 20)}%`} stopColor="rgba(0,0,0,0)" />
        <stop offset="100%" stopColor="rgba(5,8,15,0.95)" />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sx)" />
    <text x={540} y={760} textAnchor="middle" fontFamily="BlackHanSans" fontSize={170} fill="#ffd400" stroke="#000" strokeWidth={12} paintOrder="stroke" opacity={sp(g, W(TW, "반전", 10))}>반전!</text>
  </svg>
);
const Gravity: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform={`translate(540 860) scale(${1.25 - 0.1 * lin(g, pGrav, pGrav + 120)}) translate(-540 -860)`}>
      <DamSection f={g} fill={1} />
    </g>
    {/* weight arrows down inside dam */}
    {[0, 1, 2].map((i) => (
      <g key={i} opacity={sp(g, pWeight + i * 4)}>
        <path d={`M${720 + i * 50} ${700 + i * 40} v${120 + ((g + i * 10) % 20)} m-22 -26 l22 26 l22 -26`} fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ))}
    {/* water pushing arrows */}
    {[0, 1, 2].map((i) => (
      <g key={i} opacity={sp(g, W(TW, "물을", 80) + i * 4)}>
        <path d={`M${440 + ((g * 2) % 30)} ${760 + i * 110} h110 m-28 -24 l28 24 l-28 24`} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ))}
    <Dim x1={636} y1={1180} x2={928} y2={1180} label="바닥이 넓고 무겁다" f={g} a={W(TW, "중력식", 101)} size={40} />
    <text x={300} y={640} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill="#fff" stroke="#123" strokeWidth={10} paintOrder="stroke" opacity={sp(g, W(TW, "물을", 80))}>물이 미는 힘</text>
    <text x={790} y={560} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill={RED} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={sp(g, pWeight)}>무게로 버팀</text>
    <Check x={540} y={480} s={sp(g, pHard, 9)} />
    <text x={540} y={420} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill={GREEN} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={sp(g, pHard + 4)} transform="translate(0 -110)">한 번에 붕괴? 매우 어렵다</text>
  </svg>
);

const Vote: React.FC<{ g: number }> = ({ g }) => {
  const a = W(CTA, "버틴다", 14), b = W(CTA, "무너진다", 39);
  const bar = (x: number, label: string, color: string, at: number, v: number) => (
    <g transform={`translate(${x} 0)`} opacity={sp(g, at)}>
      <rect x={-200} y={480} width={400} height={170} rx={30} fill={color} stroke="#fff" strokeWidth={8} />
      <text y={590} textAnchor="middle" fontFamily="BlackHanSans" fontSize={78} fill="#fff">{label}</text>
      <rect x={-60} y={700} width={120} height={420} rx={20} fill="#ffffff66" />
      <rect x={-60} y={1120 - 420 * v * ease(g, at + 6, at + 50)} width={120} height={420 * v * ease(g, at + 6, at + 50)} rx={20} fill={color} />
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#e9eef2" b="#cfdbe4" />
      {bar(290, "버틴다", "#2f6fb0", a, 0.62)}
      {bar(790, "무너진다", RED, b, 0.48)}
      <text x={540} y={900} textAnchor="middle" fontFamily="BlackHanSans" fontSize={110} fill="#2b3440" opacity={sp(g, a + 8)}>VS</text>
      {Array.from({ length: 4 }).map((_, i) => {
        const t = ((g - W(CTA, "댓글로", 98) + i * 14) % 56) / 56;
        return g >= W(CTA, "댓글로", 98) ? (
          <g key={i} transform={`translate(${200 + i * 220} ${1180 - t * 260})`} opacity={1 - t}>
            <rect x={-80} y={-44} width={160} height={88} rx={26} fill="#fff" stroke="#2b3440" strokeWidth={5} />
            <text y={16} textAnchor="middle" fontSize={44}>{["💬", "🙋", "🤔", "💬"][i]}</text>
          </g>
        ) : null;
      })}
    </svg>
  );
};

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const pSea2016 = W(I4, "실제로", 126), pSaltShot = W(I4, "폭우로", 179);
const pSpot = TW.from, pGravShot = pGrav;
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: pLake, el: (g) => <Volume g={g} /> },
  { from: pLake, to: I2.from, el: (g) => <Lake g={g} /> },
  { from: I2.from, to: pWu + 6, el: (g) => <FloodMap g={g} /> },
  { from: pWu + 6, to: I3.from, el: (g) => <WuhanZoom g={g} /> },
  { from: I3.from, to: pField, el: (g) => <Blackout g={g} /> },
  { from: pField, to: I4.from, el: (g) => <Fields g={g} /> },
  { from: I4.from, to: pSea2016, el: (g) => <Sea g={g} /> },
  { from: pSea2016, to: pSaltShot, el: (g) => <YearCard g={g} /> },
  { from: pSaltShot, to: pSpot, el: (g) => <Salt g={g} /> },
  { from: pSpot, to: pGravShot, el: (g) => <Spot g={g} /> },
  { from: pGravShot, to: CTA.from, el: (g) => <Gravity g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Vote g={g} /> },
];
const OV = 10; // dissolve overlap

// dissolve + zoom-through in, constant slow drift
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 60 }}>만약 싼샤댐이</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 66 }}>무너진다면?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 6], [1.15, 1], cl) }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 100 }}>만약 싼샤댐이</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 120 }}>무너진다면?</Stroked>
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

export const Sanxia: React.FC = () => (
  <AbsoluteFill style={{ background: "#e4e6e8" }}>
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
    <Flash at={[pCollapse + 4, W(TW, "반전", 10)]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="만약에" light />
    <Audio src={staticFile("sanxia/mix.wav")} />
  </AbsoluteFill>
);

export { DamFront, DamSection };
