import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, March, Rings, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/sea/timeline.json";

// growth rules (skill 0-9): 24 s, first frame already moving, short outro. Same arc as Hangang.
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), I3 = S("item", 3), I4 = S("item", 4), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", SEA = "#2f7fd0", DRY = "#9c7f5c";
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

// globe: water 1 = blue oceans, 0 = dry basins; heat tints red
const LANDS = [
  "M-200 -170 Q-120 -260 -40 -200 Q0 -120 -80 -60 Q-160 -20 -220 -80Z",
  "M-140 20 Q-60 0 -40 90 Q-60 200 -130 240 Q-170 150 -160 60Z",
  "M40 -230 Q160 -250 230 -150 Q260 -60 180 -20 Q100 -60 60 -120Z",
  "M60 20 Q140 0 180 80 Q170 170 90 200 Q40 120 60 20Z",
  "M180 200 Q240 180 260 230 Q230 270 190 250Z",
];
export const Globe: React.FC<{ water: number; f: number; heat?: number; r?: number }> = ({ water, f, heat = 0, r = 330 }) => (
  <g>
    <defs>
      <clipPath id={`gc${r}`}><circle r={r} /></clipPath>
      <radialGradient id={`gs${r}`} cx="35%" cy="30%" r="80%"><stop offset="0%" stopColor="#fff" stopOpacity={0.35} /><stop offset="60%" stopColor="#fff" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={0.35} /></radialGradient>
    </defs>
    <circle r={r + 18} fill={mix("#bfe3ff", "#ffb08a", heat)} opacity={0.5} />
    <g clipPath={`url(#gc${r})`}>
      <circle r={r} fill={mix(DRY, SEA, water)} />
      {water < 0.7 && Array.from({ length: 22 }).map((_, i) => <path key={i} d={`M${(rnd(i) - 0.5) * 2 * r} ${(rnd(i + 3) - 0.5) * 2 * r} l${30 + rnd(i + 1) * 40} ${10 + rnd(i + 2) * 20} l${-10 + rnd(i + 4) * 20} ${30 + rnd(i + 5) * 30}`} fill="none" stroke="#6b5236" strokeWidth={4} opacity={1 - water / 0.7} />)}
      {water > 0.3 && Array.from({ length: 8 }).map((_, i) => <rect key={i} x={((f * 2 + i * 120) % (2 * r + 200)) - r - 100} y={(rnd(i) - 0.5) * 1.6 * r} width={50} height={5} rx={3} fill="#fff" opacity={0.45 * water} />)}
      <g transform={`scale(${r / 330})`}>{LANDS.map((d, i) => <path key={i} d={d} fill={mix("#d8c27a", "#5fae5a", water)} stroke={mix("#8a7340", "#3d7d3a", water)} strokeWidth={5} />)}</g>
      {heat > 0 && <circle r={r} fill="#ff4a1a" opacity={0.35 * heat} />}
      <circle r={r} fill={`url(#gs${r})`} />
    </g>
  </g>
);
const Stars: React.FC = () => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2920} fill="#0b1328" />
    {Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 9) * 1920} r={1.5 + rnd(i + 4) * 2.5} fill="#fff" opacity={0.4 + rnd(i + 2) * 0.6} />)}
  </g>
);

// ---------- shots ----------
const pSashimi = W(HOOK, "회만", 51), pNot = W(HOOK, "아닙니다", 76);
const Hook: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Stars />
    <g transform={`translate(540 880) scale(${1.15 - 0.1 * ease(g, 0, 90)}) rotate(${g * 0.15})`}>
      <Globe water={1 - ease(g, 0, 44)} f={g} />
    </g>
    {/* water draining spiral from frame 0 */}
    {g < 50 && [0, 1, 2].map((i) => <circle key={i} cx={540} cy={880} r={(330 - ((g * 9 + i * 110) % 330))} fill="none" stroke="#9fd2ff" strokeWidth={6} opacity={(1 - g / 50) * 0.7} />)}
    <g transform="translate(820 1180)" opacity={sp(g, pSashimi)}>
      <circle r={110} fill="#fff" stroke={NAVY} strokeWidth={8} />
      <text y={40} textAnchor="middle" fontSize={120}>🍣</text>
    </g>
    <XMark x={910} y={1080} s={sp(g, pNot, 8) * 0.9} />
  </svg>
);
const pBreath = W(I1, "막힙니다", 18), pHalf = W(I1, "절반이", 57);
const Oxygen: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pHalf - 4, pHalf + 20);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#e8f4ff" b="#cfe6f8" />
      <g transform="translate(540 820)">
        <circle r={280} fill="#e3e8ee" stroke={NAVY} strokeWidth={8} />
        <path d={`M0 0 L0 -280 A280 280 0 ${k > 0.999 ? 1 : 0} 1 ${280 * Math.sin(Math.PI * k)} ${-280 * Math.cos(Math.PI * k)}Z`} fill={SEA} />
        <text x={130} y={30} textAnchor="middle" fontFamily="BlackHanSans" fontSize={86} fill="#fff" opacity={lin(k, 0.6, 1)}>50%</text>
        <text x={-130} y={30} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill="#8d96a1" opacity={lin(k, 0.6, 1)}>숲 등</text>
      </g>
      {Array.from({ length: 12 }).map((_, i) => {
        const t = ((g * 1.5 + i * 25) % 300) / 300;
        return <g key={i} opacity={(1 - t) * lin(g, pHalf, pHalf + 10)}><circle cx={640 + rnd(i) * 200} cy={1140 - t * 380} r={14 + rnd(i + 2) * 12} fill="none" stroke={SEA} strokeWidth={5} /><text x={640 + rnd(i) * 200} y={1146 - t * 380} textAnchor="middle" fontSize={14} fontFamily="BlackHanSans" fill={SEA}>O₂</text></g>;
      })}
      <Tag x={540} y={450} text="숨 막힘!" s={sp(g, pBreath)} size={62} rot={-4} />
      <Tag x={760} y={1180} text="바다 산소 공장" s={sp(g, W(I1, "바다에서", 68))} color={SEA} size={44} />
    </svg>
  );
};
const pStop = W(I2, "끊깁니다", 9), pCloud = W(I2, "비구름", 38);
const Rain: React.FC<{ g: number }> = ({ g }) => {
  const dry = ease(g, pStop - 6, pStop + 20);
  const cyc = lin(g, pCloud, pCloud + 10);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a={mix("#9fc6e6", "#f3d9a6", dry * (1 - cyc))} b="#e6f0f7" />
      <rect x={-300} y={1000} width={760} height={1500} fill={mix(SEA, DRY, dry * (1 - cyc))} />
      <rect x={460} y={960} width={1000} height={1500} fill={mix("#79b860", "#c9a46a", dry * (1 - cyc))} />
      {dry * (1 - cyc) > 0.4 && Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${500 + rnd(i) * 520} ${1000 + rnd(i + 3) * 200} l40 10 l-10 40`} fill="none" stroke="#7a5a35" strokeWidth={5} />)}
      {/* cycle arrows: evaporate from sea → cloud → rain on land */}
      <g opacity={cyc}>
        {[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 90} ${960 - ((g * 3 + i * 40) % 300)} q14 -20 0 -40 q-14 -20 0 -40`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />)}
        <March x1={230} y1={560} x2={620} y2={500} f={g} n={4} o={1} s={1.1} />
        <g transform="translate(760 520)" fill="#fff">
          <circle cx={-80} cy={20} r={70} /><circle cx={10} cy={-20} r={95} /><circle cx={100} cy={20} r={70} /><rect x={-150} y={20} width={320} height={70} rx={35} />
        </g>
        {Array.from({ length: 16 }).map((_, i) => { const y = ((g * 14 + i * 37) % 360) + 620; return <line key={i} x1={640 + rnd(i) * 260} y1={y} x2={634 + rnd(i) * 260} y2={y + 30} stroke={SEA} strokeWidth={5} />; })}
      </g>
      <Tag x={540} y={470} text="비 끊김" s={sp(g, pStop) * (1 - cyc)} size={66} rot={-4} />
      <Tag x={260} y={1180} text="바다 → 구름" s={sp(g, W(I2, "바다에서", 63))} color={SEA} size={50} />
    </svg>
  );
};
const pHot = W(I3, "끓습니다", 22), p90 = W(I3, "90%를", 61), pSwallow = W(I3, "삼켜", 105);
const Heat: React.FC<{ g: number }> = ({ g }) => {
  const absorb = lin(g, pSwallow - 20, pSwallow + 10);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Stars />
      <circle cx={140} cy={460} r={120} fill="#ffcc33" />
      <circle cx={140} cy={460} r={170} fill="#ffcc33" opacity={0.25} />
      <g transform="translate(600 900)"><Globe water={absorb} heat={1 - absorb * 0.8} f={g} r={300} /></g>
      {Array.from({ length: 6 }).map((_, i) => <March key={i} x1={260} y1={480 + i * 60} x2={420 + i * 20} y2={700 + i * 70} f={g + i * 5} n={3} o={lin(g, I3.from + 6, I3.from + 16)} />)}
      <text x={600} y={940} textAnchor="middle" fontFamily="BlackHanSans" fontSize={210} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, p90)}>90%</text>
      <Tag x={600} y={1240} text="바다가 열 흡수" s={sp(g, pSwallow)} color={SEA} size={50} />
      <Tag x={760} y={470} text="🔥 펄펄" s={sp(g, pHot)} size={56} rot={-4} />
    </svg>
  );
};
const pLung = W(I4, "허파이자", 39), pFactory = W(I4, "구름", 64), pAC = W(I4, "에어컨이었던", 106);
const Icon: React.FC<{ x: number; y: number; s: number; emoji: string; label: string }> = ({ x, y, s, emoji, label }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-140} y={-150} width={280} height={300} rx={40} fill="#fff" stroke={NAVY} strokeWidth={8} />
      <text y={20} textAnchor="middle" fontSize={130}>{emoji}</text>
      <text y={110} textAnchor="middle" fontFamily="BlackHanSans" fontSize={48} fill={NAVY}>{label}</text>
    </g>
  );
const Roles: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Stars />
    <g transform={`translate(540 980) rotate(${g * 0.15})`}><Globe water={ease(g, I4.from, I4.from + 36)} f={g} r={360} /></g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#0b1328" opacity={0.25 * lin(g, pLung - 6, pLung)} />
    <Icon x={200} y={620} s={sp(g, pLung)} emoji="🫁" label="허파" />
    <Icon x={540} y={620} s={sp(g, pFactory)} emoji="☁️" label="구름 공장" />
    <Icon x={880} y={620} s={sp(g, pAC)} emoji="❄️" label="에어컨" />
    <Tag x={540} y={1200} text="바다 = 지구의 생명줄" s={sp(g, W(I4, "겁니다", 127))} color={GREEN} size={52} />
  </svg>
);
const Beach: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#ff9d6a" b="#ffe0b0" />
    <circle cx={540} cy={860} r={160} fill="#fff1c9" />
    <rect x={-300} y={860} width={1680} height={500} fill="#3d86c6" />
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={((g * 2 + i * 140) % 1300) - 150} y={890 + i * 22} width={100} height={6} rx={3} fill="#ffe3c9" opacity={0.6} />)}
    <path d={`M-100 1180 Q200 ${1140 + 10 * Math.sin(g / 6)} 540 1170 T1180 1160 L1180 2400 L-100 2400Z`} fill="#f2d7a6" />
    <path d={`M-100 1180 Q200 ${1140 + 10 * Math.sin(g / 6)} 540 1170 T1180 1160`} fill="none" stroke="#fff" strokeWidth={10} opacity={0.8} />
    <g transform="translate(540 480)" opacity={sp(g, CTA.from + 6)}>
      <rect x={-270} y={-64} width={540} height={128} rx={32} fill="#fff" stroke={NAVY} strokeWidth={6} />
      <text y={18} textAnchor="middle" fontFamily="BlackHanSans" fontSize={46} fill={NAVY}>💬 내 인생 바다는?</text>
    </g>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: I2.from, el: (g) => <Oxygen g={g} /> },
  { from: I2.from, to: I3.from, el: (g) => <Rain g={g} /> },
  { from: I3.from, to: I4.from, el: (g) => <Heat g={g} /> },
  { from: I4.from, to: CTA.from, el: (g) => <Roles g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Beach g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 60 }}>만약 바다가</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 66 }}>사라진다면?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 100 }}>만약 바다가</Stroked>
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

export const Sea: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b1328" }}>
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
    <Flash at={[pNot, I4.from]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="만약에" light />
    <Audio src={staticFile("sea/mix.wav")} />
  </AbsoluteFill>
);
