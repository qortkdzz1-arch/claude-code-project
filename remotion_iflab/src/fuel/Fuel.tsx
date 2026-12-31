import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import timeline from "../../public/fuel/timeline.json";

// 9 shots / 7 scene types: gauge macro, station top-down, driver close-up, short hose,
// reversing, spotlight, dash-to-car link, two-car icon comparison, driver seat POV.

type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), TW = S("twist"), I3 = S("item", 3), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const RED = "#e8473a", GREEN = "#2f9e44", NAVY = "#1d2b4f", AMBER = "#ffb21e";

const Bg: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const id = `bg${a}${b}`.replace(/#/g, "");
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#${id})`} />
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

// fuel pump icon + side arrow. side: -1 arrow points left, +1 right. hose: which side the hose hangs.
export const FuelIcon: React.FC<{ x: number; y: number; s?: number; side?: number; hose?: number; glow?: number; color?: string }> = ({ x, y, s = 1, side = -1, hose = 1, glow = 0, color = AMBER }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`scale(${hose} 1)`}>
      <rect x={-40} y={-60} width={60} height={110} rx={8} fill={color} />
      <rect x={-30} y={-48} width={40} height={30} rx={4} fill="#1b1f27" />
      <rect x={-50} y={46} width={80} height={14} rx={4} fill={color} />
      <path d="M20 -30 L42 -30 L42 30 Q42 44 52 44 Q62 44 62 30 L62 -20 L50 -40" fill="none" stroke={color} strokeWidth={9} strokeLinejoin="round" />
    </g>
    {glow > 0 && <circle cx={side * 108} cy={0} r={44} fill="#ffe27a" opacity={0.45 * glow} />}
    <path d={side < 0 ? "M-86 -26 L-86 26 L-130 0Z" : "M86 -26 L86 26 L130 0Z"} fill={color} />
  </g>
);

// car seen from above, nose up. fuelSide -1 left, +1 right
export const CarTop: React.FC<{ x: number; y: number; r?: number; s?: number; color?: string; fuelSide?: number; door?: number }> = ({ x, y, r = 0, s = 1, color = "#e8473a", fuelSide = -1, door = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {[[-110, -130], [80, -130], [-110, 90], [80, 90]].map(([wx, wy], i) => <rect key={i} x={wx} y={wy} width={30} height={70} rx={10} fill="#1b1f27" />)}
    <rect x={-100} y={-200} width={200} height={400} rx={70} fill={color} stroke="#00000033" strokeWidth={6} />
    <path d="M-80 -110 Q0 -150 80 -110 L70 -50 L-70 -50Z" fill="#9fd3f5" />
    <rect x={-72} y={-40} width={144} height={150} rx={20} fill="#00000022" />
    <path d="M-70 120 L70 120 L80 160 Q0 180 -80 160Z" fill="#9fd3f5" />
    <rect x={fuelSide * 100 - (fuelSide < 0 ? 8 : 0)} y={70} width={10} height={40} rx={4} fill={door > 0 ? "#ffd400" : "#00000055"} stroke={door > 0 ? "#fff" : "none"} strokeWidth={3} />
    {door > 0 && <circle cx={fuelSide * 104} cy={90} r={46 + 6 * Math.sin(door * 20)} fill="none" stroke="#ffd400" strokeWidth={8} />}
  </g>
);

const Gauge: React.FC<{ f: number; side?: number; glow?: number; level?: number }> = ({ f, side = -1, glow = 0, level = 0.18 }) => {
  const a = -120 + 240 * level;
  return (
    <g>
      <circle cx={540} cy={820} r={330} fill="#11151c" stroke="#3a4250" strokeWidth={20} />
      {Array.from({ length: 9 }).map((_, i) => {
        const t = (-120 + i * 30) * Math.PI / 180;
        return <line key={i} x1={540 + Math.sin(t) * 260} y1={820 - Math.cos(t) * 260} x2={540 + Math.sin(t) * 300} y2={820 - Math.cos(t) * 300} stroke={i < 2 ? RED : "#e9edf2"} strokeWidth={i % 4 === 0 ? 12 : 6} />;
      })}
      <text x={540 + Math.sin(-2.1) * 210} y={820 - Math.cos(-2.1) * 210 + 20} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill={RED}>E</text>
      <text x={540 + Math.sin(2.1) * 210} y={820 - Math.cos(2.1) * 210 + 20} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill="#e9edf2">F</text>
      <g transform={`rotate(${a + Math.sin(f / 9) * 1.5} 540 820)`}>
        <path d="M534 820 L540 560 L546 820Z" fill="#ff5a2a" />
      </g>
      <circle cx={540} cy={820} r={26} fill="#3a4250" />
      <FuelIcon x={540} y={1000} s={1} side={side} glow={glow} />
    </g>
  );
};

// ---------- scenes ----------
const pArrow = W(HOOK, "화살표", 60), pNo = W(HOOK, "아닙니다", 103);
const Dash: React.FC<{ g: number }> = ({ g }) => {
  const z = 1 + 0.35 * ease(g, 10, 70);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#1f2633" b="#0e1218" />
      <g transform={`translate(540 980) scale(${z}) translate(-540 -980)`}>
        <Gauge f={g} glow={g >= pArrow ? 0.6 + 0.4 * Math.sin(g / 3) : 0} />
        {g >= pArrow && <circle cx={432} cy={1000} r={60 + 4 * Math.sin(g / 3)} fill="none" stroke={RED} strokeWidth={10} opacity={sp(g, pArrow)} />}
      </g>
      <XMark x={830} y={560} s={g >= pNo ? sp(g, pNo, 8) * 1.3 : 0} />
      <Tag x={300} y={560} text="장식?" s={g >= W(HOOK, "장식이", 90) ? sp(g, W(HOOK, "장식이", 90)) : 0} color="#5b636d" size={54} rot={-8} />
    </svg>
  );
};

const Station: React.FC<{ g: number; car: React.ReactNode; hose?: React.ReactNode }> = ({ g, car, hose }) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#9aa3ad" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={538} y={i * 180 - ((g * 6) % 180) * 0} width={4} height={90} fill="#fff" opacity={0} />)}
    <rect x={460} y={560} width={160} height={600} rx={20} fill="#d6dbe1" stroke="#7a838d" strokeWidth={6} />
    {[700, 1000].map((y) => (
      <g key={y}>
        <rect x={490} y={y - 60} width={100} height={120} rx={12} fill={RED} />
        <rect x={505} y={y - 45} width={70} height={36} rx={6} fill="#1b1f27" />
      </g>
    ))}
    <rect x={-100} y={420} width={1280} height={40} fill="#e94b3c" />
    <text x={540} y={452} textAnchor="middle" fontFamily="BlackHanSans" fontSize={32} fill="#fff">주유소</text>
    {hose}
    {car}
  </g>
);

const Arrive: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I1.from;
  const y = interpolate(g, [t0, t0 + 30], [1700, 860], { ...cl, easing: Easing.out(Easing.cubic) });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Station g={g} car={<CarTop x={790} y={y} color="#4c7bd9" fuelSide={-1} />} />
      {[0, 1, 2].map((i) => <text key={i} x={700 + i * 90} y={600 - 10 * Math.sin(g / 4 + i)} fontFamily="BlackHanSans" fontSize={110} fill="#fff" stroke="#000" strokeWidth={10} paintOrder="stroke" opacity={sp(g, t0 + 34 + i * 6)}>?</text>)}
      <Tag x={300} y={1240} text="렌터카" s={sp(g, t0 + 10)} color={NAVY} />
    </svg>
  );
};

const Peek: React.FC<{ g: number }> = ({ g }) => {
  const look = Math.sin(g / 5);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#cfe6f7" b="#9fc3df" />
      <rect x={-100} y={600} width={1280} height={700} rx={60} fill="#4c7bd9" />
      <rect x={160} y={460} width={760} height={300} rx={40} fill="#9fd3f5" stroke="#3a64b8" strokeWidth={14} />
      <g transform={`translate(${540 + look * 30} 640) rotate(${look * 18})`}>
        <circle r={120} fill="#f2c9a0" />
        <path d="M-120 -10 Q-118 -140 0 -136 Q118 -140 120 -10 Q80 -80 -120 -10Z" fill="#2b2b2b" />
        <circle cx={-40 + look * 20} cy={0} r={12} fill="#222" />
        <circle cx={40 + look * 20} cy={0} r={12} fill="#222" />
        <path d="M-30 60 Q0 40 30 60" stroke="#222" strokeWidth={8} fill="none" />
      </g>
      <text x={200} y={560} fontFamily="BlackHanSans" fontSize={90} fill={NAVY}>←?</text>
      <text x={760} y={560} fontFamily="BlackHanSans" fontSize={90} fill={NAVY}>?→</text>
      <Tag x={540} y={1160} text="주유구 어디지?" s={sp(g, W(I1, "주유구가", 52))} color={NAVY} size={56} />
    </svg>
  );
};

const pBack = W(I2, "차를", 69);
const Short: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I2.from;
  const stretch = ease(g, t0 + 10, t0 + 40);
  const snap = lin(g, t0 + 44, t0 + 52);
  const reach = 160 * stretch * (1 - snap);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Station g={g} car={<CarTop x={790} y={860} color="#4c7bd9" fuelSide={1} door={1} />} hose={
        <path d={`M590 760 Q${650 + reach * 0.5} ${880} ${640 + reach} ${920}`} fill="none" stroke="#1b1f27" strokeWidth={16} strokeLinecap="round" />
      } />
      <circle cx={640 + reach} cy={920} r={16} fill="#1b1f27" />
      <line x1={660 + reach} y1={920} x2={880} y2={950} stroke={RED} strokeWidth={8} strokeDasharray="18 12" opacity={stretch} />
      <Tag x={760} y={1150} text="안 닿아!" s={sp(g, W(I2, "안", 43))} size={60} rot={-5} />
      <XMark x={300} y={600} s={sp(g, t0 + 46, 8)} />
    </svg>
  );
};
const Reverse: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pBack + 4, I2.from + I2.dur - 4);
  const y = 860 + 500 * Math.min(1, k * 1.6);
  const x = 790 - 500 * Math.max(0, k * 1.6 - 0.6);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Station g={g} car={<CarTop x={x} y={y} r={-60 * Math.max(0, k * 1.6 - 0.6)} color="#4c7bd9" fuelSide={1} />} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${x - 40 + i * 40} ${y + 260} l0 40 l-14 -14 M${x - 40 + i * 40} ${y + 300} l14 -14`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />)}
      <g transform="translate(260 640)" opacity={sp(g, pBack + 6)}>
        <circle r={90} fill="#fff" stroke={NAVY} strokeWidth={8} />
        <line x1={0} y1={0} x2={60 * Math.sin(g / 2)} y2={-60 * Math.cos(g / 2)} stroke={RED} strokeWidth={8} strokeLinecap="round" />
      </g>
      <Tag x={260} y={800} text="다시 빼기" s={sp(g, pBack + 8)} size={46} />
    </svg>
  );
};

const pReveal = W(TW, "주유구가", 42);
const Spot: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#1f2633" b="#0e1218" />
    <g transform="translate(540 820) scale(2.6) translate(-540 -1000)"><FuelIcon x={540} y={1000} side={-1} glow={0.6 + 0.4 * Math.sin(g / 3)} /></g>
    <defs>
      <radialGradient id="sp" cx="28%" cy="43%" r="26%">
        <stop offset="0%" stopColor="rgba(0,0,0,0)" />
        <stop offset={`${40 + 20 * lin(g, TW.from, TW.from + 20)}%`} stopColor="rgba(0,0,0,0)" />
        <stop offset="100%" stopColor="rgba(5,8,15,0.94)" />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sp)" />
    <text x={820} y={640} textAnchor="middle" fontFamily="BlackHanSans" fontSize={200} fill="#fff" opacity={sp(g, TW.from + 6)}>?</text>
  </svg>
);

const Link: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pReveal + 2, pReveal + 20);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef4fa" b="#d8e3ee" />
      <rect x={140} y={400} width={800} height={330} rx={40} fill="#11151c" />
      <g transform="translate(540 565) scale(1.6) translate(-540 -1000)"><FuelIcon x={540} y={1000} side={-1} glow={1} /></g>
      <path d={`M356 640 Q300 ${800} 420 ${800 + 200 * k}`} fill="none" stroke="#ffd400" strokeWidth={12} strokeDasharray="26 16" opacity={k} />
      <CarTop x={560} y={1080} s={0.95} color="#4c7bd9" fuelSide={-1} door={g >= pReveal + 18 ? 1 + Math.sin(g / 4) * 0.01 + (g % 2) * 0.001 : 0} />
      <Tag x={760} y={1180} text="여기!" s={sp(g, pReveal + 20)} color={GREEN} size={60} />
      <Check x={880} y={920} s={sp(g, W(TW, "가리킵니다", 80), 9) * 0.9} />
    </svg>
  );
};

const Icons: React.FC<{ g: number }> = ({ g }) => {
  const pHose = W(I3, "호스", 23), pKkok = W(I3, "꼭", 80);
  const col = (x: number, hose: number, side: number, color: string) => (
    <g transform={`translate(${x} 0)`}>
      <rect x={-220} y={420} width={440} height={300} rx={30} fill="#11151c" />
      <g transform="translate(0 570) scale(1.3) translate(0 -1000)"><FuelIcon x={0} y={1000} side={side} hose={hose} glow={g >= pKkok ? 1 : 0} /></g>
      {g >= pHose && g < pKkok && <circle cx={hose * 75} cy={560} r={60} fill="none" stroke="#9aa5b1" strokeWidth={8} strokeDasharray="12 10" />}
      <CarTop x={0} y={1000} s={0.7} color={color} fuelSide={side} door={g >= pKkok ? 1 : 0} />
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#f6f8fb" b="#e3e9f0" />
      {col(285, 1, -1, "#4c7bd9")}
      {col(795, 1, 1, "#59b36a")}
      <Tag x={540} y={790} text="호스는 둘 다 오른쪽" s={g >= pHose && g < pKkok ? sp(g, pHose + 4) : 0} color="#5b636d" size={44} />
      <XMark x={540} y={560} s={g >= W(I3, "차마다", 46) && g < pKkok ? sp(g, W(I3, "차마다", 46), 9) * 0.6 : 0} />
      <Tag x={540} y={1250} text="화살표 = 정답" s={sp(g, W(I3, "화살표를", 98))} color={GREEN} size={56} />
    </svg>
  );
};

const POV: React.FC<{ g: number }> = ({ g }) => {
  const t0 = CTA.from;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#cfe6f7" b="#8fb6d4" />
      <rect x={-100} y={300} width={1280} height={420} fill="#bfe3f7" />
      <path d="M-100 720 L1180 720 L1180 1920 L-100 1920Z" fill="#2a303b" />
      <rect x={140} y={760} width={800} height={320} rx={60} fill="#11151c" />
      <g transform="translate(360 920) scale(0.42) translate(-540 -820)"><Gauge f={g} glow={0.6 + 0.4 * Math.sin(g / 3)} /></g>
      <g transform="translate(720 920) scale(0.42) translate(-540 -820)">
        <circle cx={540} cy={820} r={330} fill="#11151c" stroke="#3a4250" strokeWidth={20} />
        <text x={540} y={860} textAnchor="middle" fontFamily="BlackHanSans" fontSize={140} fill="#e9edf2">60</text>
      </g>
      <circle cx={540} cy={1320} r={300} fill="none" stroke="#1b1f27" strokeWidth={60} />
      <rect x={300} y={1300} width={480} height={50} rx={25} fill="#1b1f27" />
      {/* pointing hand */}
      <g transform={`translate(${470 + 10 * Math.sin(g / 4)} ${1100}) rotate(-30)`} opacity={sp(g, t0 + 10)}>
        <rect x={-30} y={0} width={60} height={160} rx={30} fill="#f2c9a0" />
        <rect x={-18} y={-110} width={36} height={130} rx={18} fill="#f2c9a0" />
      </g>
      <Tag x={540} y={460} text="지금 확인!" s={sp(g, t0 + 4)} color={RED} size={64} rot={-5} />
      <g transform="translate(830 620)" opacity={sp(g, W(CTA, "운전하는", 99))}>
        <rect x={-150} y={-60} width={300} height={120} rx={30} fill="#fff" stroke={NAVY} strokeWidth={6} />
        <text y={16} textAnchor="middle" fontFamily="BlackHanSans" fontSize={42} fill={NAVY}>📤 친구에게</text>
      </g>
    </svg>
  );
};

// ---------- shots ----------
type Shot = { from: number; to: number; el: (g: number) => React.ReactNode; whip?: boolean };
const pPeek = W(I1, "주유구가", 52);
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Dash g={g} /> },
  { from: I1.from, to: pPeek, whip: true, el: (g) => <Arrive g={g} /> },
  { from: pPeek, to: I2.from, whip: true, el: (g) => <Peek g={g} /> },
  { from: I2.from, to: pBack, whip: true, el: (g) => <Short g={g} /> },
  { from: pBack, to: TW.from, el: (g) => <Reverse g={g} /> },
  { from: TW.from, to: pReveal, whip: true, el: (g) => <Spot g={g} /> },
  { from: pReveal, to: I3.from, el: (g) => <Link g={g} /> },
  { from: I3.from, to: CTA.from, whip: true, el: (g) => <Icons g={g} /> },
  { from: CTA.from, to: OUT.from, whip: true, el: (g) => <POV g={g} /> },
];

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const f = useCurrentFrame();
  const g = shot.from + f;
  const e = shot.whip ? interpolate(f, [0, 7], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 1;
  const push = 1 + 0.04 * lin(f, 0, shot.to - shot.from);
  return (
    <AbsoluteFill style={{ translate: `${(1 - e) * 170}px 0px`, scale: (1.06 - 0.06 * e) * push, filter: e < 1 ? `blur(${(1 - e) * 10}px)` : undefined }}>
      {shot.el(g)}
    </AbsoluteFill>
  );
};
const TopTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f < HOOK.dur || f >= OUT.from) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08, opacity: lin(f, HOOK.dur, HOOK.dur + 6) }}>
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>주유 표시 옆 화살표,</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>장식이 아니다</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 6], [1.15, 1], cl) }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>주유 표시 옆 ◀</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 110 }}>장식 아닙니다</Stroked>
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
      <Captions words={s.words} y={1300} />
    </Sequence>
  );
};

export const Fuel: React.FC = () => (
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
    <Flash at={[pNo, pReveal]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="생활 속 비밀" light />
    <Audio src={staticFile("fuel/mix.wav")} />
  </AbsoluteFill>
);

export { Gauge };
