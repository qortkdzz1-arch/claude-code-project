import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/super/timeline.json";

// what-if: room-temperature superconductor. skills 0-9 (motion at 0), 0-10 (real names: 마이스너 효과 etc.)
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
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", CYAN = "#3fd0ff", GOLD = "#f2b134";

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
const Sub: React.FC<{ y: number; text: string; s: number; light?: boolean }> = ({ y, text, s, light }) =>
  s <= 0 ? null : <text x={540} y={y} textAnchor="middle" fontFamily="BlackHanSans" fontSize={36} fill={light ? "#fff" : "#3d4652"} opacity={s}>{text}</text>;
const Dark: React.FC = () => <Bg a="#0b1530" b="#13234a" />;

// levitating magnet over a superconductor disk
export const Levitate: React.FC<{ f: number; lift: number; glow?: number }> = ({ f, lift, glow = 1 }) => (
  <g>
    <ellipse cx={0} cy={60} rx={260} ry={60} fill="#1c2f5c" stroke={CYAN} strokeWidth={6} />
    <ellipse cx={0} cy={40} rx={260} ry={60} fill="#2a4a8a" stroke={CYAN} strokeWidth={6} opacity={0.9} />
    {glow > 0 && <ellipse cx={0} cy={40} rx={280} ry={70} fill={CYAN} opacity={0.15 * glow + 0.05 * Math.sin(f / 4)} />}
    {Array.from({ length: 6 }).map((_, i) => <ellipse key={i} cx={0} cy={-80 - 90 * lift} rx={70 + i * 32} ry={30 + i * 18} fill="none" stroke={CYAN} strokeWidth={3} opacity={0.35 * lift} />)}
    <g transform={`translate(0 ${-80 - 150 * lift + 8 * Math.sin(f / 6) * lift})`}>
      <rect x={-90} y={-50} width={90} height={80} fill={RED} stroke="#7a1a10" strokeWidth={5} />
      <rect x={0} y={-50} width={90} height={80} fill="#3d6fb6" stroke="#1d3a6b" strokeWidth={5} />
      <text x={-45} y={8} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill="#fff">N</text>
      <text x={45} y={8} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill="#fff">S</text>
    </g>
  </g>
);

// ---------- shots ----------
const pHege = W(HOOK, "패권도", 92);
const Hook: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Dark />
    {Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 7) * 1920} r={1.5 + rnd(i + 3) * 2} fill="#fff" opacity={0.5} />)}
    <g transform="translate(540 980) scale(1.2)"><Levitate f={g} lift={0.3 + 0.7 * ease(g, 0, 30)} /></g>
    <g transform={`translate(540 ${640 - 20 * sp(g, pHege)}) scale(${sp(g, pHege)})`}>
      <path d="M-120 40 L-120 -40 L-60 0 L0 -70 L60 0 L120 -40 L120 40Z" fill={GOLD} stroke="#a37620" strokeWidth={6} />
      <text x={170} y={10} fontFamily="BlackHanSans" fontSize={120} fill="#fff" stroke="#000" strokeWidth={10} paintOrder="stroke">?</text>
    </g>
    <Tag x={540} y={1240} text="🇰🇷 상온 초전도체" s={sp(g, W(HOOK, "상온", 26))} color={NAVY} size={52} />
  </svg>
);
const pZero = W(I1, "0이", 41), pMag = W(I1, "자석", 64), pMeis = W(I1, "마이스너", 92), pNow = W(I1, "지금은", 157), pCold = W(I1, "차갑게", 178);
const Graph: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, I1.from, pZero + 6);
  const P = [[900, 700], [560, 820], [540, 1100], [180, 1100]];
  const segs = [0, 340, 300, 360]; const total = 1000; let left = total * k; let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 1; i < P.length && left > 0; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const t = Math.min(1, left / L); d += ` L${P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t} ${P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t}`; left -= L; }
  void segs;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <line x1={180} y1={1100} x2={940} y2={1100} stroke={NAVY} strokeWidth={8} />
      <line x1={180} y1={1100} x2={180} y2={560} stroke={NAVY} strokeWidth={8} />
      <text x={200} y={600} fontFamily="BlackHanSans" fontSize={42} fill={NAVY}>전기 저항</text>
      <text x={200} y={1160} fontFamily="BlackHanSans" fontSize={40} fill="#2f6fb0">❄ 차가움</text>
      <text x={940} y={1160} textAnchor="end" fontFamily="BlackHanSans" fontSize={40} fill={RED}>따뜻함</text>
      <path d={d} fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <Tag x={420} y={1020} text="저항 0" s={sp(g, pZero)} color={GREEN} size={56} />
    </svg>
  );
};
const Meissner: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Dark />
    <g transform="translate(540 1040) scale(1.3)"><Levitate f={g} lift={ease(g, pMag - 4, pMeis + 10)} /></g>
    <Tag x={540} y={560} text="마이스너 효과" s={sp(g, pMeis)} color={CYAN} size={56} />
    <Sub y={640} text="초전도체가 자기장을 밀어내 자석이 둥 뜸" s={sp(g, pMeis + 6)} light />
  </svg>
);
const Cold: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#dff1ff" b="#b9dcf5" />
    <g transform="translate(540 900)">
      <rect x={-200} y={-200} width={400} height={420} rx={40} fill="#e9f6ff" stroke="#6aa9d6" strokeWidth={10} />
      {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${-150 + (i % 4) * 100} ${-120 + Math.floor(i / 4) * 200} l0 60 m-26 -45 l52 30 m0 -30 l-52 30`} stroke="#6aa9d6" strokeWidth={6} opacity={sp(g, pCold + i)} />)}
      <path d={`M-120 ${260 + 10 * Math.sin(g / 5)} q40 -40 80 0 q40 40 80 0 q40 -40 80 0`} fill="none" stroke="#bfe3ff" strokeWidth={10} opacity={0.8} />
    </g>
    <Tag x={540} y={560} text="❄ 지금은 극저온에서만" s={sp(g, pNow)} color="#2f6fb0" size={50} />
    <Sub y={640} text="그래서 냉각 장치가 비싸고 커짐" s={sp(g, pCold + 6)} />
  </svg>
);
const pWire = W(I2, "전선에서", 41), pTrain = W(I2, "자기부상열차", 92), pMRI = W(I2, "MRI", 123), pFusion = W(I2, "핵융합", 143);
const UseCard: React.FC<{ x: number; y: number; s: number; emoji: string; label: string; sub: string }> = ({ x, y, s, emoji, label, sub }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-210} y={-170} width={420} height={340} rx={36} fill="#fff" stroke={NAVY} strokeWidth={8} />
      <text y={-20} textAnchor="middle" fontSize={130}>{emoji}</text>
      <text y={90} textAnchor="middle" fontFamily="BlackHanSans" fontSize={48} fill={NAVY}>{label}</text>
      <text y={140} textAnchor="middle" fontFamily="BlackHanSans" fontSize={30} fill="#5b636d">{sub}</text>
    </g>
  );
const Uses: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff6e6" b="#ffe7bf" />
    <UseCard x={300} y={720} s={sp(g, pWire)} emoji="⚡" label="전력망" sub="전선 손실 거의 0" />
    <UseCard x={780} y={720} s={sp(g, pTrain)} emoji="🚄" label="자기부상열차" sub="떠서 달려 마찰 ↓" />
    <UseCard x={300} y={1100} s={sp(g, pMRI)} emoji="🏥" label="MRI" sub="냉각비 ↓ 더 싸게" />
    <UseCard x={780} y={1100} s={sp(g, pFusion)} emoji="☀️" label="핵융합 자석" sub="더 강한 자기장" />
  </svg>
);
const pPower = W(TW, "패권은요", 7), pNot = W(TW, "부족합니다", 52), pPat = W(TW, "특허는", 83), p20 = W(TW, "20년이면", 95), pFollow = W(TW, "따라오거든요", 163);
const Crown: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#0b1020" />
    <g transform="translate(540 880) scale(2)" opacity={sp(g, TW.from + 2)}>
      <path d="M-120 40 L-120 -40 L-60 0 L0 -70 L60 0 L120 -40 L120 40Z" fill={GOLD} stroke="#a37620" strokeWidth={5} />
    </g>
    <text x={540} y={1160} textAnchor="middle" fontFamily="BlackHanSans" fontSize={90} fill="#fff" opacity={sp(g, pPower)}>세계 패권?</text>
    <g opacity={sp(g, pNot)}><XMark x={760} y={700} s={1} /></g>
    <Tag x={540} y={560} text="기술만으론 부족!" s={sp(g, pNot)} size={56} />
  </svg>
);
const Patent: React.FC<{ g: number }> = ({ g }) => {
  const burn = lin(g, p20, p20 + 40);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#f4efe6" b="#e4dccd" />
      <g transform="translate(330 900)" opacity={sp(g, pPat)}>
        <rect x={-180} y={-240} width={360} height={480} rx={20} fill="#fff" stroke={NAVY} strokeWidth={8} />
        <text y={-160} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill={NAVY}>특허</text>
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-130} y={-100 + i * 60} width={260} height={18} rx={9} fill="#d7dde5" />)}
        <rect x={-180} y={240 - 480 * burn} width={360} height={480 * burn} fill="#e9e3d6" opacity={0.85} />
      </g>
      <g transform="translate(780 760)" opacity={sp(g, p20)}>
        <circle r={110} fill="#fff" stroke={RED} strokeWidth={10} />
        <text y={24} textAnchor="middle" fontFamily="BlackHanSans" fontSize={72} fill={RED}>20년</text>
      </g>
      {g >= pFollow - 10 && [0, 1, 2].map((i) => <g key={i} transform={`translate(${620 + i * 120} ${1150 - 100 * ease(g, pFollow - 10 + i * 4, pFollow + 20 + i * 4)})`}><circle r={40} fill={["#e07b7b", "#7bb0e0", "#8fc97a"][i]} stroke="#fff" strokeWidth={6} /><text y={14} textAnchor="middle" fontSize={40}>🏭</text></g>)}
      <Tag x={540} y={560} text="특허 기간: 출원 후 20년" s={sp(g, p20)} color={NAVY} size={46} />
      <Sub y={640} text="그 뒤엔 누구나 만들 수 있고, 따라잡기도 빠름" s={sp(g, pFollow)} />
    </svg>
  );
};
const pFactory = W(I3, "공장을", 18), pStd = W(I3, "표준을", 60), pChip = W(I3, "반도체처럼요", 113);
const Factory: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#eef3fb" b="#d6e1f2" />
    <g transform={`translate(380 1100) scale(${sp(g, pFactory)})`}>
      <path d="M-260 0 L-260 -200 L-140 -280 L-140 -200 L-20 -280 L-20 -200 L100 -280 L100 0Z" fill="#9aa3ad" stroke="#5b636d" strokeWidth={6} />
      <rect x={140} y={-420} width={60} height={420} fill="#5b636d" />
      {Array.from({ length: 3 }).map((_, i) => <circle key={i} cx={170 + 20 * Math.sin(g / 8 + i)} cy={-460 - i * 60 - ((g * 2) % 60)} r={30 + i * 8} fill="#cfd5dc" opacity={0.7} />)}
    </g>
    <g transform={`translate(800 760) rotate(-12) scale(${sp(g, pStd, 8)})`}>
      <circle r={120} fill="none" stroke={RED} strokeWidth={12} />
      <text y={20} textAnchor="middle" fontFamily="BlackHanSans" fontSize={70} fill={RED}>표준</text>
    </g>
    <g transform="translate(800 1080)" opacity={sp(g, pChip)}>
      <rect x={-90} y={-90} width={180} height={180} rx={14} fill="#2b3440" />
      {Array.from({ length: 6 }).map((_, i) => <g key={i}><rect x={-120} y={-75 + i * 28} width={30} height={10} fill="#c9a24a" /><rect x={90} y={-75 + i * 28} width={30} height={10} fill="#c9a24a" /></g>)}
      <text y={14} textAnchor="middle" fontFamily="BlackHanSans" fontSize={36} fill="#fff">CHIP</text>
    </g>
    <Tag x={540} y={560} text="먼저 대량생산 + 세계 표준" s={sp(g, pStd)} color={GREEN} size={46} />
    <Sub y={640} text="반도체도 기술보다 공장·생태계 싸움" s={sp(g, pChip)} />
  </svg>
);
const pLK = W(I4, "LK-99는", 48), pVerify = W(I4, "검증", 79), pNo = W(I4, "아닌", 113);
const LK: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#f3f0ff" b="#ddd6fb" />
    <g transform="translate(540 920)" opacity={sp(g, pLK)}>
      <path d="M-160 40 Q-180 -80 -60 -110 Q60 -150 150 -60 Q200 40 100 100 Q-40 140 -160 40Z" fill="#6d6a66" stroke="#3d3a36" strokeWidth={8} />
      {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={-120 + rnd(i) * 240} cy={-80 + rnd(i + 3) * 160} r={6} fill="#4a4743" />)}
      <text y={190} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill={NAVY}>LK-99</text>
    </g>
    <g transform={`translate(${720 - 60 * Math.sin(g / 10)} 820)`} opacity={sp(g, pVerify)}>
      <circle r={90} fill="#ffffff55" stroke={NAVY} strokeWidth={14} />
      <line x1={64} y1={64} x2={150} y2={150} stroke={NAVY} strokeWidth={22} strokeLinecap="round" />
    </g>
    <g transform={`translate(540 1180) rotate(-6) scale(${sp(g, pNo, 8)})`}>
      <rect x={-260} y={-60} width={520} height={120} rx={16} fill="none" stroke={RED} strokeWidth={10} />
      <text y={20} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill={RED}>초전도체 아님</text>
    </g>
    <Tag x={540} y={560} text="2023.12 학회 검증위 결론" s={sp(g, pVerify)} color={NAVY} size={44} />
    <Sub y={640} text="저항이 큰 부도체 · 저항 급변은 불순물(황화구리) 때문" s={sp(g, pNo)} />
  </svg>
);
const Poll: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Dark />
    {[["🔮 언젠가 나온다", CYAN], ["🙅 힘들다", "#ff8a8a"]].map(([t, c], i) => (
      <g key={i} transform={`translate(540 ${740 + i * 260}) scale(${sp(g, CTA.from + 4 + i * 6)})`}>
        <rect x={-340} y={-90} width={680} height={180} rx={44} fill="#ffffff11" stroke={c} strokeWidth={10} />
        <text y={26} textAnchor="middle" fontFamily="BlackHanSans" fontSize={70} fill="#fff">{t}</text>
      </g>
    ))}
    <text x={540} y={1240} textAnchor="middle" fontFamily="BlackHanSans" fontSize={52} fill="#fff" opacity={sp(g, CTA.from + 20)}>💬 댓글로 투표!</text>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: pMag - 4, el: (g) => <Graph g={g} /> },
  { from: pMag - 4, to: pNow - 4, el: (g) => <Meissner g={g} /> },
  { from: pNow - 4, to: I2.from, el: (g) => <Cold g={g} /> },
  { from: I2.from, to: TW.from, el: (g) => <Uses g={g} /> },
  { from: TW.from, to: pPat - 4, el: (g) => <Crown g={g} /> },
  { from: pPat - 4, to: I3.from, el: (g) => <Patent g={g} /> },
  { from: I3.from, to: I4.from, el: (g) => <Factory g={g} /> },
  { from: I4.from, to: CTA.from, el: (g) => <LK g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Poll g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 56 }}>한국이 상온 초전도체</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>상용화한다면?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>상온 초전도체로</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 112 }}>세계 패권?</Stroked>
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

export const Superc: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b1530" }}>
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
    <Flash at={[pNot, pNo]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="만약에" light />
    <Audio src={staticFile("super/mix.wav")} />
  </AbsoluteFill>
);
