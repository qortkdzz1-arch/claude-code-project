import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import timeline from "../../public/phonerice/timeline.json";

// 12 shots / 10 scene types: kitchen splash, rice bin top-down, race gauges, port macro,
// circuit board, spotlight, official notice, hand tap, breezy room, hair dryer, comments.

type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), TW = S("twist"), I3 = S("item", 3), I4 = S("item", 4), I5 = S("item", 5), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const RED = "#e8473a", GREEN = "#2f9e44", BLUE = "#1f7ad6";

// ---------- shared art ----------
export const PhoneG: React.FC<{ x: number; y: number; s?: number; rot?: number; tint?: number; xray?: number }> = ({ x, y, s = 1, rot = 0, tint = 0, xray = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-112} y={-222} width={224} height={444} rx={34} fill="#1d2230" />
    <rect x={-100} y={-206} width={200} height={412} rx={24} fill="url(#scr)" />
    <defs>
      <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#7cc4ff" />
        <stop offset="100%" stopColor="#3b6fd8" />
      </linearGradient>
    </defs>
    {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-78 + c * 56} y={-170 + r * 62} width={40} height={40} rx={10} fill="rgba(255,255,255,0.55)" />))}
    <rect x={-30} y={-214} width={60} height={12} rx={6} fill="#0d0f15" />
    <rect x={-26} y={214} width={52} height={8} rx={4} fill="#0d0f15" />
    {xray > 0 && (
      <g opacity={xray}>
        <rect x={-100} y={-206} width={200} height={412} rx={24} fill="#0b3d2a" />
        <rect x={-70} y={-120} width={140} height={90} rx={8} fill="#1f6d4a" stroke="#53d48f" strokeWidth={3} />
        <rect x={-34} y={-96} width={68} height={44} rx={4} fill="#222" />
        {Array.from({ length: 6 }).map((_, i) => <line key={i} x1={-80} y1={0 + i * 26} x2={80} y2={10 + i * 26} stroke="#53d48f" strokeWidth={3} />)}
      </g>
    )}
    {tint > 0 && <rect x={-112} y={-222} width={224} height={444} rx={34} fill="#ff3b1f" opacity={0.55 * tint} />}
  </g>
);

const Grain: React.FC<{ x: number; y: number; r: number; s?: number; c?: string }> = ({ x, y, r, s = 1, c = "#fffdf5" }) => (
  <ellipse cx={x} cy={y} rx={11 * s} ry={5 * s} fill={c} stroke="#d8cfb6" strokeWidth={1.5} transform={`rotate(${r} ${x} ${y})`} />
);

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

// ---------- scenes ----------
const Kitchen: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const hit = t0 + 20;
  const y = interpolate(f, [t0, hit], [-260, 860], { ...cl, easing: Easing.in(Easing.quad) });
  const sink = interpolate(f, [hit, hit + 20], [0, 70], cl);
  const k = f - hit;
  return (
    <g>
      <Bg a="#eaf3fb" b="#d3e2ef" />
      {Array.from({ length: 10 }).map((_, i) => Array.from({ length: 7 }).map((_, j) => <rect key={`${i}${j}`} x={j * 160 - 20} y={300 + i * 90} width={150} height={80} rx={6} fill="#f6fafd" />))}
      <rect x={-100} y={1080} width={1300} height={60} fill="#c08a5a" />
      <rect x={-100} y={1140} width={1300} height={800} fill="#a7734a" />
      {/* glass */}
      <path d="M330 620 L750 620 L700 1080 L380 1080Z" fill="#d6efff" opacity={0.55} stroke="#9cc8e6" strokeWidth={8} />
      <path d={`M${346 + 4} ${760 - (k > 0 ? Math.sin(k / 2) * 14 * Math.exp(-k / 15) : 0)} Q540 ${740 + (k > 0 ? 30 * Math.exp(-k / 12) : 0)} ${734} 760 L700 1080 L380 1080Z`} fill="#5fb4ee" opacity={0.75} />
      <g clipPath="url(#glassClip)">
        <PhoneG x={540} y={Math.min(y, 860) + sink} rot={interpolate(f, [t0, hit], [-30, 8], cl)} s={0.75} />
      </g>
      <defs><clipPath id="glassClip"><rect x={-200} y={-600} width={1500} height={1680} /></clipPath></defs>
      {k > 0 && k < 30 &&
        Array.from({ length: 16 }).map((_, i) => {
          const a = -Math.PI + (i / 15) * Math.PI;
          const r = k * (10 + rnd(i) * 8);
          return <circle key={i} cx={540 + Math.cos(a) * r} cy={740 + Math.sin(a) * r * 1.4 + k * k * 0.25} r={14 + rnd(i + 3) * 10} fill="#5fb4ee" opacity={1 - k / 30} />;
        })}
      {k > 0 && Array.from({ length: 8 }).map((_, i) => <circle key={`b${i}`} cx={430 + rnd(i) * 220} cy={1040 - ((k * 6 + i * 50) % 260)} r={8 + rnd(i + 9) * 8} fill="none" stroke="#fff" strokeWidth={4} opacity={0.8} />)}
      {f < hit && [0, 1, 2].map((i) => <line key={i} x1={480 + i * 60} y1={y - 320} x2={480 + i * 60} y2={y - 230} stroke="#7aa0c0" strokeWidth={8} strokeLinecap="round" opacity={0.7} />)}
      <Tag x={540} y={500} text="퐁당!" s={k > 0 ? sp(f, hit, 9) : 0} color={BLUE} size={64} rot={-6} />
    </g>
  );
};

const RICE = Array.from({ length: 520 }).map((_, i) => {
  const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i + 1000)) * 400;
  return { x: 540 + Math.cos(a) * r, y: 820 + Math.sin(a) * r, r: rnd(i + 2000) * 180 };
});
export const RiceBin: React.FC<{ f: number; t0: number; cover: number; shake?: number }> = ({ f, t0, cover, shake = 0 }) => (
  <g transform={`translate(${shake * Math.sin(f * 2.2) * 14} 0)`}>
    <Bg a="#fff6e3" b="#f2e2c0" />
    <circle cx={540} cy={820} r={470} fill="#8a5a35" />
    <circle cx={540} cy={820} r={440} fill="#6f4628" />
    <circle cx={540} cy={820} r={420} fill="#f5efe0" />
    {RICE.map((g, i) => <Grain key={i} {...g} />)}
    <PhoneG x={540} y={820 + 60 * (1 - ease(f, t0, t0 + 14))} s={0.9 * (1.3 - 0.3 * ease(f, t0, t0 + 14))} rot={-12} />
    {RICE.slice(0, 260).map((g, i) => {
      const dx = (g.x - 540) * 0.5, dy = (g.y - 820) * 0.9;
      const appear = lin(cover, i / 260, i / 260 + 0.05);
      if (appear <= 0) return null;
      return <Grain key={`c${i}`} x={540 + dx} y={820 + dy - (1 - appear) * 120} r={g.r} s={1.1} />;
    })}
    {/* scoop pouring */}
    <g transform={`translate(${760 - 30 * Math.sin(f / 6)} ${330}) rotate(35)`} opacity={cover > 0 && cover < 0.98 ? 1 : 0}>
      <path d="M-120 -40 L120 -40 L90 60 L-90 60Z" fill="#9db7c8" stroke="#6d8798" strokeWidth={6} />
      <rect x={110} y={-30} width={150} height={26} rx={13} fill="#6d8798" />
    </g>
    {cover > 0 && cover < 0.98 && Array.from({ length: 14 }).map((_, i) => {
      const t = ((f * 3 + i * 23) % 100) / 100;
      return <Grain key={`p${i}`} x={680 - t * 120 + rnd(i) * 30} y={380 + t * 420} r={rnd(i) * 180} />;
    })}
  </g>
);

const Race: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const t = ease(f, t0 + 10, t0 + 140);
  const lvlA = 1 - 0.55 * t, lvlB = 1 - 0.58 * t;
  const hours = Math.round(24 * t);
  const panel = (x: number, label: string, rice: boolean, lvl: number) => (
    <g transform={`translate(${x} 0)`}>
      <rect x={-235} y={420} width={470} height={720} rx={36} fill="#fff" stroke="#d6dde6" strokeWidth={4} />
      <text x={0} y={500} textAnchor="middle" fontFamily="BlackHanSans" fontSize={54} fill="#1d2b4f">{label}</text>
      {rice ? (
        <g>
          <path d="M-170 640 Q0 600 170 640 L140 820 Q0 860 -140 820Z" fill="#e9dfc6" stroke="#b7a983" strokeWidth={5} />
          <PhoneG x={0} y={640} s={0.42} rot={-6} />
          {Array.from({ length: 50 }).map((_, i) => <Grain key={i} x={-140 + rnd(i) * 280} y={660 + rnd(i + 50) * 120} r={rnd(i + 99) * 180} s={0.9} />)}
        </g>
      ) : (
        <g>
          <rect x={-150} y={760} width={300} height={40} rx={10} fill="#b8dcf5" />
          <PhoneG x={0} y={700} s={0.42} rot={90} />
          {[0, 1, 2].map((i) => <path key={i} d={`M${-160 + ((f * 3 + i * 110) % 320)} 600 q20 -12 40 0 t40 0`} fill="none" stroke="#8bc4ec" strokeWidth={6} strokeLinecap="round" />)}
        </g>
      )}
      {/* drop gauge */}
      <rect x={-150} y={880} width={300} height={60} rx={30} fill="#e7edf3" />
      <rect x={-150} y={880} width={300 * lvl} height={60} rx={30} fill={BLUE} />
      <text x={0} y={1000} textAnchor="middle" fontFamily="BlackHanSans" fontSize={40} fill="#1d2b4f">남은 물기 {Math.round(lvl * 100)}%</text>
    </g>
  );
  return (
    <g>
      <Bg a="#eef6ff" b="#dfeaf6" />
      {panel(285, "쌀 속에", true, lvlA)}
      {panel(795, "그냥 공기", false, lvlB)}
      <g transform="translate(540 380)">
        <rect x={-120} y={-42} width={240} height={84} rx={42} fill="#1d2b4f" />
        <text y={16} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill="#fff">⏱ {hours}시간</text>
      </g>
      <g transform="translate(540 1080)" opacity={sp(f, W(I1, "별", 125))}>
        <circle r={70} fill="#ffcc00" stroke="#000" strokeWidth={7} />
        <text y={26} textAnchor="middle" fontFamily="BlackHanSans" fontSize={86} fill="#000">≈</text>
      </g>
    </g>
  );
};

const Port: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => (
  <g>
    <Bg a="#f3f5f8" b="#dfe4ea" />
    <rect x={-60} y={520} width={1200} height={560} rx={120} fill="#2a3040" />
    <rect x={-60} y={520} width={1200} height={60} fill="#3a4256" />
    {[140, 220, 860, 940].map((x) => <circle key={x} cx={x} cy={820} r={18} fill="#141823" />)}
    <rect x={300} y={730} width={480} height={180} rx={90} fill="#0b0d12" />
    <rect x={380} y={795} width={320} height={50} rx={14} fill="#1f2533" />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={392 + i * 26} y={803} width={14} height={34} rx={3} fill="#e8b53c" />)}
    {Array.from({ length: 40 }).map((_, i) => {
      const st = t0 + 6 + i * 2.2, k = lin(f, st, st + 22);
      if (k <= 0) return null;
      const sx = 180 + rnd(i) * 720, ex = 340 + rnd(i + 7) * 400, ey = 760 + rnd(i + 3) * 120;
      const x = sx + (ex - sx) * k, y = 200 + (ey - 200) * k;
      return i % 3 === 0 ? <Grain key={i} x={x} y={y} r={rnd(i) * 180} s={1.8} /> : <circle key={i} cx={x} cy={y} r={4 + rnd(i) * 6} fill="#fff8e8" stroke="#d8cfb6" strokeWidth={1} />;
    })}
    <Tag x={540} y={1180} text="충전 구멍" s={sp(f, t0 + 4)} color="#1d2b4f" size={54} />
    <Tag x={760} y={640} text="쌀가루" s={sp(f, t0 + 30)} size={46} rot={6} />
  </g>
);

const Board: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => (
  <g transform={`translate(${Math.sin(f * 2) * 6 * lin(f, t0, t0 + 6)} 0)`}>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#0a2a1d" />
    {Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M${-40} ${420 + i * 38} H${200 + rnd(i) * 300} l40 40 H1120`} fill="none" stroke="#1e7a4f" strokeWidth={6} />)}
    <rect x={180} y={480} width={300} height={220} rx={12} fill="#1b1b1b" stroke="#53d48f" strokeWidth={4} />
    <rect x={600} y={520} width={240} height={160} rx={10} fill="#262626" stroke="#53d48f" strokeWidth={4} />
    <rect x={340} y={900} width={400} height={120} rx={16} fill="#2c2c2c" stroke="#e8b53c" strokeWidth={6} />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={360 + i * 32} y={930} width={18} height={60} fill="#e8b53c" />)}
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={360 + rnd(i) * 360} cy={920 + rnd(i + 5) * 90} r={6 + rnd(i + 2) * 10} fill="#fff6df" opacity={0.9} />)}
    {Array.from({ length: 5 }).map((_, i) => {
      const on = (f + i * 7) % 14 < 6;
      const x = 380 + i * 80, y = 900;
      return on ? <path key={i} d={`M${x} ${y} l-18 -50 l22 6 l-14 -60`} fill="none" stroke="#ffe14d" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null;
    })}
    <g transform="translate(540 780)" opacity={sp(f, t0 + 4)}>
      <path d="M0 -110 L110 80 L-110 80Z" fill="#ffcc00" stroke="#000" strokeWidth={10} strokeLinejoin="round" />
      <text y={60} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill="#000">!</text>
    </g>
    <Tag x={540} y={1160} text="고장!" s={sp(f, t0 + 10)} size={70} />
  </g>
);

const Spotlight: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#0b1020" />
    <g transform="translate(540 1120)">
      <rect x={-200} y={-560} width={400} height={560} fill="#26324a" />
      <rect x={-120} y={-680} width={240} height={140} fill="#2e3c58" />
      {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 4 }).map((_, c) => <rect key={`${r}${c}`} x={-170 + c * 90} y={-520 + r * 85} width={60} height={56} fill={(r + c + Math.floor(f / 8)) % 3 ? "#ffe9a8" : "#3f5272"} />))}
      <g transform="translate(0 -610)"><PhoneG x={0} y={0} s={0.22} /></g>
    </g>
    <defs>
      <radialGradient id="spot" cx="50%" cy="42%" r="40%">
        <stop offset="0%" stopColor="rgba(255,255,255,0)" />
        <stop offset={`${50 + 20 * lin(f, t0, t0 + 20)}%`} stopColor="rgba(255,255,255,0)" />
        <stop offset="100%" stopColor="rgba(5,8,15,0.9)" />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#spot)" />
    <text x={830} y={760} textAnchor="middle" fontFamily="BlackHanSans" fontSize={240} fill="#fff" opacity={sp(f, t0 + 8)} transform={`rotate(12 830 760)`}>?</text>
    <Tag x={540} y={1200} text="휴대폰 회사" s={sp(f, t0 + 12)} color="#1d2b4f" size={52} />
  </g>
);

const Notice: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const y = interpolate(f, [t0, t0 + 10], [-900, 0], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  return (
    <g>
      <Bg a="#fff4cf" b="#ffd46a" />
      {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M540 800 L${540 + Math.cos((i / 16) * Math.PI * 2 + f / 40) * 1400} ${800 + Math.sin((i / 16) * Math.PI * 2 + f / 40) * 1400} L${540 + Math.cos(((i + 0.5) / 16) * Math.PI * 2 + f / 40) * 1400} ${800 + Math.sin(((i + 0.5) / 16) * Math.PI * 2 + f / 40) * 1400}Z`} fill="#ffe58a" opacity={0.6} />)}
      <g transform={`translate(540 ${800 + y}) rotate(-4)`}>
        <rect x={-340} y={-400} width={680} height={800} rx={20} fill="#fff" stroke="#1d2b4f" strokeWidth={8} />
        <rect x={-340} y={-400} width={680} height={120} rx={20} fill="#1d2b4f" />
        <text y={-318} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill="#fff">공식 안내</text>
        <text y={-200} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill="#1d2b4f">휴대폰이 물에 젖었다면</text>
        <g transform="translate(0 20)">
          <path d="M-150 -20 Q0 -60 150 -20 L120 120 Q0 160 -120 120Z" fill="#e9dfc6" stroke="#b7a983" strokeWidth={6} />
          {Array.from({ length: 30 }).map((_, i) => <Grain key={i} x={-110 + rnd(i) * 220} y={-10 + rnd(i + 30) * 110} r={rnd(i + 60) * 180} s={1.2} />)}
          <g opacity={sp(f, t0 + 14, 8)}>
            <circle r={170} fill="none" stroke={RED} strokeWidth={22} />
            <line x1={-120} y1={-120} x2={120} y2={120} stroke={RED} strokeWidth={22} />
          </g>
        </g>
        <text y={300} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill={RED}>쌀에 넣지 마세요</text>
      </g>
    </g>
  );
};

export const Tap: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const tapping = f >= W(I3, "손바닥에", 65) - 4;
  const ph = (f % 12) / 12;
  const bump = tapping ? Math.max(0, Math.sin(ph * Math.PI * 2)) * 50 : 0;
  const flip = ease(f, t0 + 10, t0 + 34);
  return (
    <g>
      <Bg a="#e9f6ff" b="#cfe8f8" />
      {/* palm */}
      <path d="M160 1220 Q160 1020 330 990 L760 990 Q920 1000 920 1140 L920 1300 L160 1300Z" fill="#f2c9a0" stroke="#d9a77c" strokeWidth={6} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={360 + i * 120} y={880} width={96} height={160} rx={48} fill="#f2c9a0" stroke="#d9a77c" strokeWidth={6} />)}
      <PhoneG x={540} y={600 + bump} rot={180 * flip} s={0.9} />
      <Tag x={540} y={270 + 120} text="구멍을 아래로" s={sp(f, W(I3, "아래로", 38))} color="#1d2b4f" size={48} />
      {tapping && Array.from({ length: 10 }).map((_, i) => {
        const t = ((f * 1.5 + i * 13) % 60) / 60;
        return <path key={i} d={`M${520 + rnd(i) * 40} ${800 + t * 160} q12 22 0 32 q-12 -10 0 -32Z`} fill="#3f9be8" opacity={1 - t} transform={`scale(1.6) translate(${-200 + rnd(i) * 10} ${-300})`} />;
      })}
      {tapping && ph < 0.3 && <text x={820} y={620} fontFamily="BlackHanSans" fontSize={90} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke" transform="rotate(10 820 620)">톡!</text>}
    </g>
  );
};

const Room: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const secs = Math.max(0, 1800 - Math.round(lin(f, W(I4, "최소", 60), W(I4, "최소", 60) + 50) * 1800));
  const mm = String(Math.floor(secs / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
  return (
    <g>
      <Bg a="#f7fbff" b="#e4eef6" />
      <rect x={60} y={420} width={360} height={480} rx={10} fill="#bfe6ff" stroke="#fff" strokeWidth={18} />
      <line x1={240} y1={420} x2={240} y2={900} stroke="#fff" strokeWidth={12} />
      <path d={`M60 410 Q${130 + 40 * Math.sin(f / 7)} 650 ${90 + 20 * Math.sin(f / 9)} 920 L40 920 L40 410Z`} fill="#ffb3c1" />
      {Array.from({ length: 5 }).map((_, i) => {
        const x = ((f * 6 + i * 150) % 600) + 340;
        return <path key={i} d={`M${x} ${560 + i * 60} q40 -24 80 0 t80 0`} fill="none" stroke="#8bc4ec" strokeWidth={8} strokeLinecap="round" opacity={1 - (x - 340) / 700} />;
      })}
      <rect x={500} y={960} width={560} height={30} rx={8} fill="#c08a5a" />
      <rect x={540} y={990} width={24} height={250} fill="#a7734a" />
      <rect x={1000} y={990} width={24} height={250} fill="#a7734a" />
      <PhoneG x={780} y={830} s={0.56} rot={-8} />
      {/* timer */}
      <g transform="translate(300 1080)" opacity={sp(f, W(I4, "최소", 60) - 6)}>
        <circle r={110} fill="#fff" stroke="#1d2b4f" strokeWidth={10} />
        <path d={`M0 0 L0 -96 A96 96 0 ${secs > 900 ? 1 : 0} 1 ${96 * Math.sin((secs / 1800) * Math.PI * 2)} ${-96 * Math.cos((secs / 1800) * Math.PI * 2)}Z`} fill="#ffcc00" opacity={0.7} />
        <text y={20} textAnchor="middle" fontFamily="BlackHanSans" fontSize={58} fill="#1d2b4f">{mm}:{ss}</text>
      </g>
      {/* charger with X */}
      <g transform="translate(860 1120)" opacity={sp(f, W(I4, "충전하지", 93) - 4)}>
        <rect x={-50} y={-60} width={100} height={120} rx={18} fill="#fff" stroke="#9aa5b1" strokeWidth={6} />
        <rect x={-26} y={-96} width={14} height={40} fill="#9aa5b1" />
        <rect x={12} y={-96} width={14} height={40} fill="#9aa5b1" />
        <path d="M0 60 Q0 120 -80 130" fill="none" stroke="#9aa5b1" strokeWidth={10} />
        <XMark x={60} y={-60} s={0.6 * sp(f, W(I4, "충전하지", 93), 9)} />
      </g>
    </g>
  );
};

const Dryer: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const on = f >= W(I5, "드라이기", 49) - 6;
  const heat = lin(f, W(I5, "뜨거운", 69), W(I5, "부품을", 102) + 10);
  return (
    <g>
      <Bg a="#fff1ea" b="#ffd9c7" />
      <g transform={`translate(240 760) rotate(-8) scale(${sp(f, t0 + 2, 10)})`}>
        <rect x={-60} y={-100} width={300} height={200} rx={100} fill="#ff7eb6" stroke="#c2477f" strokeWidth={8} />
        <rect x={220} y={-70} width={80} height={140} rx={20} fill="#e05596" />
        <rect x={20} y={80} width={90} height={260} rx={40} fill="#ff7eb6" stroke="#c2477f" strokeWidth={8} />
        <circle cx={40} cy={0} r={50} fill="#c2477f" />
      </g>
      {on && Array.from({ length: 7 }).map((_, i) => {
        const x = ((f * 9 + i * 70) % 460) + 560;
        return <path key={i} d={`M${x - 60} ${640 + i * 30} q20 -20 40 0 t40 0 t40 0`} fill="none" stroke={heat > 0.4 ? "#ff3b1f" : "#ff9a3c"} strokeWidth={10} strokeLinecap="round" opacity={0.85} />;
      })}
      <PhoneG x={860} y={760} s={0.7} rot={6} tint={heat} xray={lin(f, W(I5, "부품을", 102) - 6, W(I5, "부품을", 102) + 4)} />
      {/* thermometer */}
      <g transform="translate(560 1080)">
        <rect x={-24} y={-200} width={48} height={220} rx={24} fill="#fff" stroke="#1d2b4f" strokeWidth={7} />
        <rect x={-12} y={-190 + 190 * (1 - heat)} width={24} height={190 * heat + 10} rx={12} fill={RED} />
        <circle cx={0} cy={36} r={42} fill={RED} stroke="#1d2b4f" strokeWidth={7} />
      </g>
      <XMark x={860} y={480} s={sp(f, W(I5, "망가뜨릴", 120), 8)} />
      <Tag x={540} y={420} text="하나 더!" s={sp(f, t0)} color="#1d2b4f" size={60} rot={-5} />
    </g>
  );
};

const Comments: React.FC<{ f: number; t0: number }> = ({ f, t0 }) => {
  const rows = ["🙋 저요ㅋㅋ 어제도 넣음", "🙋 평생 쌀통에 넣었는데", "🙋 우리 엄마 보여드림", "🙋 헐 몰랐어요"];
  return (
    <g>
      <Bg a="#f2f5f9" b="#dfe6ee" />
      <rect x={110} y={380} width={860} height={820} rx={40} fill="#fff" stroke="#d6dde6" strokeWidth={4} />
      <text x={160} y={460} fontFamily="BlackHanSans" fontSize={46} fill="#1d2b4f">댓글</text>
      {rows.map((r, i) => {
        const s = sp(f, t0 + 8 + i * 12, 11);
        return s > 0 ? (
          <g key={i} transform={`translate(${160 + (1 - s) * 60} ${540 + i * 150})`} opacity={s}>
            <circle cx={40} cy={30} r={40} fill={["#ffd166", "#8fd3ff", "#b8e986", "#ffb3c1"][i]} />
            <rect x={100} y={-10} width={620} height={84} rx={24} fill="#f2f5f9" />
            <text x={124} y={45} fontFamily="NotoSansKR" fontWeight={800} fontSize={36} fill="#1d2b4f">{r}</text>
          </g>
        ) : null;
      })}
      {Array.from({ length: 8 }).map((_, i) => {
        const t = ((f + i * 11) % 80) / 80;
        return <text key={i} x={150 + i * 110} y={1300 - t * 700} fontSize={72} opacity={(1 - t) * lin(f, t0, t0 + 10)}>🙋</text>;
      })}
    </g>
  );
};

// ---------- shot list ----------
type Shot = { from: number; to: number; el: (g: number) => React.ReactNode; whip?: boolean };
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} style={{ position: "absolute" }}>{children}</svg>;

const pRice = W(HOOK, "쌀통에", 43), pNo = W(HOOK, "정반대", 111);
const pBroke = W(I2, "고장을", 98), pReveal = W(TW, "쌀에", 48);

const Stamp: React.FC<{ g: number; at: number; text: string }> = ({ g, at, text }) => {
  const k = g >= at ? interpolate(g, [at, at + 6], [2.4, 1], { ...cl, easing: Easing.out(Easing.cubic) }) : 0;
  return k > 0 ? (
    <div style={{ position: "absolute", top: 700, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: 130, color: RED, border: `14px solid ${RED}`, borderRadius: 30, padding: "0 40px", background: "rgba(255,255,255,0.9)", rotate: "-10deg", scale: k }}>{text}</div>
    </div>
  ) : null;
};

const shots: Shot[] = [
  { from: 0, to: pRice, el: (g) => <Svg><Kitchen f={g} t0={4} /></Svg> },
  { from: pRice, to: HOOK.from + HOOK.dur, whip: true, el: (g) => (
    <>
      <Svg><RiceBin f={g} t0={pRice} cover={lin(g, pRice + 8, pNo - 4)} shake={g >= pNo ? lin(g, pNo, pNo + 2) * (1 - lin(g, pNo + 2, pNo + 14)) : 0} /></Svg>
      <Stamp g={g} at={pNo} text="정반대!" />
    </>
  ) },
  { from: I1.from, to: I2.from, whip: true, el: (g) => <Svg><Race f={g} t0={I1.from} /></Svg> },
  { from: I2.from, to: pBroke, whip: true, el: (g) => <Svg><Port f={g} t0={I2.from} /></Svg> },
  { from: pBroke, to: TW.from, el: (g) => <Svg><Board f={g} t0={pBroke} /></Svg> },
  { from: TW.from, to: pReveal, whip: true, el: (g) => <Svg><Spotlight f={g} t0={TW.from} /></Svg> },
  { from: pReveal, to: I3.from, el: (g) => <Svg><Notice f={g} t0={pReveal} /></Svg> },
  { from: I3.from, to: I4.from, whip: true, el: (g) => (
    <>
      <Svg><Tap f={g} t0={I3.from} /></Svg>
    </>
  ) },
  { from: I4.from, to: I5.from, whip: true, el: (g) => <Svg><Room f={g} t0={I4.from} /></Svg> },
  { from: I5.from, to: CTA.from, whip: true, el: (g) => <Svg><Dryer f={g} t0={I5.from} /></Svg> },
  { from: CTA.from, to: OUT.from, whip: true, el: (g) => <Svg><Comments f={g} t0={CTA.from} /></Svg> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>물에 빠진 휴대폰,</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>쌀통에 넣지 마세요</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 200, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 6], [1.15, 1], cl) }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>물에 빠진 휴대폰</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 116 }}>쌀통에 넣지 마세요</Stroked>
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

export const PhoneRice: React.FC = () => (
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
    <Audio src={staticFile("phonerice/mix.wav")} />
  </AbsoluteFill>
);
