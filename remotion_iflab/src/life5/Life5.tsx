import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Check, Rings, XMark } from "../sanxia/Sanxia";
import { JeansFront, Watch } from "../jeans/Jeans";
import { ShoeSide, TOP } from "../shoe/Shoe";
import { CarTop, FuelIcon } from "../fuel/Fuel";
import { PhoneG, RiceBin } from "../phonerice/PhoneRice";
import { Cap } from "../pencap/PenCap";
import timeline from "../../public/life5/timeline.json";

// listicle countdown (pattern of the top-viewed knowledge Short: "알고 보니 ~ 것들", ~60 s list)
// + skill 0-9 (motion at frame 0, short outro) + 0-10 (real names with one-line explanation)
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), CTA = S("cta"), OUT = S("outro");
const IT = [1, 2, 3, 4, 5].map((i) => S("item", i));
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", GOLD = "#f2b134";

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
  s <= 0 ? null : <text x={540} y={y} textAnchor="middle" fontFamily="BlackHanSans" fontSize={36} fill={light ? "#ffffff" : "#3d4652"} stroke={light ? "#00000099" : "none"} strokeWidth={light ? 6 : 0} paintOrder="stroke" opacity={s}>{text}</text>;

// ---------- item scenes ----------
const JeansS: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[0];
  const pPocket = W(s, "작은", 31), pCoin = W(s, "동전용이", 66), pWatch = W(s, "회중시계를", 107), pTag = W(s, "시계", 135);
  const wk = ease(g, pWatch - 4, pWatch + 22);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <JeansFront id="l5" glow={g >= pPocket ? 0.6 + 0.4 * Math.sin(g / 3) : 0}>
        {g >= pCoin && g < pWatch && <circle cx={650} cy={360 + Math.min(1, (g - pCoin) / 14) * 220} r={34} fill="#d9b44a" stroke="#8a6d1c" strokeWidth={5} />}
        {wk > 0 && <Watch x={650} y={420 + 200 * wk} s={0.9} rot={-10 + 10 * wk} />}
      </JeansFront>
      <g opacity={sp(g, pCoin + 8) * (1 - lin(g, pWatch - 4, pWatch))}><XMark x={820} y={760} s={0.9} /></g>
      <Tag x={540} y={560} text="⌚ 시계 주머니" s={sp(g, pTag)} color={GREEN} size={54} />
      <Sub y={640} text="1800년대 작업복 시절, 회중시계를 넣던 곳" s={sp(g, pTag + 6)} light />
    </svg>
  );
};
const ShoeS: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[1];
  const pHole = W(s, "구멍", 41), pLoop = W(s, "엮어", 82), pHeel = W(s, "뒤꿈치를", 89), pName = W(s, "힐락", 131);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <g transform={`translate(${TOP.x} ${TOP.y + 200}) scale(1.15) translate(${-TOP.x} ${-TOP.y})`}>
        <ShoeSide glow={g >= pHole && g < pLoop ? 0.6 + 0.4 * Math.sin(g / 3) : 0} loop={ease(g, pLoop - 6, pLoop + 16)} />
      </g>
      {g >= pHeel && [0, 1, 2].map((i) => <path key={i} d={`M${300 + ((g * 2) % 20)} ${900 + i * 70} h-90 m26 -24 l-26 24 l26 24`} fill="none" stroke={GREEN} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={sp(g, pHeel + i * 3)} />)}
      <Tag x={540} y={560} text="힐락(Heel Lock) 매듭" s={sp(g, pName)} color={GREEN} size={50} />
      <Sub y={640} text="뒤꿈치 들썩임·물집을 줄여 줌" s={sp(g, pName + 6)} />
    </svg>
  );
};
const FuelS: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[2];
  const pArrow = W(s, "화살표", 62), pHole = W(s, "구멍이", 104), pSide = W(s, "쪽에", 131);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#1b2230" b="#2a3346" />
      <circle cx={540} cy={780} r={230} fill="#11151c" stroke="#3a4250" strokeWidth={14} />
      <FuelIcon x={540} y={780} s={1.6} side={-1} glow={g >= pArrow ? 0.6 + 0.4 * Math.sin(g / 3) : 0} />
      <g opacity={sp(g, pHole - 6)}><CarTop x={540} y={1150} r={-90} s={0.55} fuelSide={-1} door={g >= pSide ? (g - pSide) / 30 : 0} /></g>
      {g >= pHole && <path d={`M300 860 Q250 1000 ${430} 1110`} fill="none" stroke="#ffd400" strokeWidth={8} strokeDasharray="20 14" strokeDashoffset={-g * 3} />}
      <Tag x={540} y={580} text="주유구 방향 표시" s={sp(g, pHole)} color="#e8a21f" size={52} />
      <text x={540} y={660} textAnchor="middle" fontFamily="BlackHanSans" fontSize={36} fill="#e9edf2" opacity={sp(g, pHole + 6)}>화살표가 가리키는 쪽에 기름 넣는 곳</text>
    </svg>
  );
};
const RiceS: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[3];
  const pNo = W(s, "넣지", 114), pDust = W(s, "쌀가루가", 167);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {g < pDust - 6 ? <RiceBin f={g} t0={s.from + 20} cover={0} /> : (
        <g>
          <Bg a="#fff6e3" b="#f2e2c0" />
          <rect x={200} y={720} width={680} height={560} rx={80} fill="#1d2230" />
          <rect x={230} y={700} width={620} height={200} rx={30} fill="#3b6fd8" />
          <rect x={420} y={1130} width={240} height={64} rx={32} fill="#0d0f15" stroke="#5b636d" strokeWidth={6} />
          {[300, 360, 720, 780].map((x) => <circle key={x} cx={x} cy={1162} r={12} fill="#0d0f15" />)}
          {Array.from({ length: 16 }).map((_, i) => { const t = (((g - pDust) * 2 + i * 9) % 60) / 60; return <ellipse key={i} cx={440 + (i * 37) % 200} cy={930 + t * 220} rx={10} ry={6} fill="#f5efe0" stroke="#c9b98f" strokeWidth={2} />; })}
          <text x={540} y={1250} textAnchor="middle" fontFamily="BlackHanSans" fontSize={36} fill="#e9edf2">충전 구멍</text>
        </g>
      )}
      <g opacity={sp(g, pNo)}><XMark x={860} y={820} s={1.1} /></g>
      <Tag x={540} y={580} text="휴대폰 회사: 쌀 금지" s={sp(g, W(s, "회사는", 80))} size={50} />
      <Sub y={660} text="쌀가루·녹말이 충전 구멍에 들어가 고장 날 수 있음" s={sp(g, pDust)} />
    </svg>
  );
};
const CapS: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[4];
  const pHole = W(s, "구멍", 37), pSwallow = W(s, "삼켜도", 77), pBreath = W(s, "숨", 89), pName = W(s, "질식", 127);
  const ch = ease(g, pBreath - 4, pBreath + 10);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eaf6ff" b="#cfe7fb" />
      <Cap x={540} y={1000} s={1.7} rot={0} glow={g >= pHole ? 0.6 + 0.4 * Math.sin(g / 3) : 0} channel={ch} />
      {ch > 0 && Array.from({ length: 8 }).map((_, i) => { const t = ((g * 2 + i * 15) % 120) / 120; return <circle key={i} cx={540} cy={1260 - t * 520} r={11} fill="#7fd0ff" opacity={1 - t * 0.5} />; })}
      <Rings x={540} y={745} f={g} a={pHole} />
      <Tag x={540} y={580} text="질식 방지 숨구멍" s={sp(g, pName)} color={GREEN} size={54} />
      <Sub y={660} text="삼켜도 공기가 통하게 · 국제 안전 기준" s={sp(g, pName + 6)} />
      <Tag x={820} y={1180} text="꿀꺽해도 🫁" s={sp(g, pSwallow)} color="#2f6fb0" size={42} />
    </svg>
  );
};
const ICONS = ["👖", "👟", "⛽", "📱", "🖊️"];
const Hook: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff6e6" b="#ffe7bf" />
    {ICONS.map((e, i) => {
      const a = (g * 2.2 + i * 72) * Math.PI / 180;
      const r = 300 - 60 * ease(g, 60, 100);
      return (
        <g key={i} transform={`translate(${540 + r * Math.cos(a)} ${900 + r * 0.8 * Math.sin(a)})`}>
          <circle r={95} fill="#fff" stroke={NAVY} strokeWidth={8} />
          <text y={40} textAnchor="middle" fontSize={110}>{e}</text>
        </g>
      );
    })}
    <text x={540} y={940} textAnchor="middle" fontFamily="BlackHanSans" fontSize={150} fill={RED} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={sp(g, W(HOOK, "다섯", 91))}>TOP 5</text>
  </svg>
);
const Comment: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff6e6" b="#ffe7bf" />
    {[0, 1, 2, 3, 4, 5].map((n) => (
      <g key={n} transform={`translate(${240 + (n % 3) * 300} ${680 + Math.floor(n / 3) * 260}) scale(${sp(g, CTA.from + 2 + n * 3)})`}>
        <circle r={100} fill="#fff" stroke={n === 5 ? RED : NAVY} strokeWidth={10} />
        <text y={45} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill={n === 5 ? RED : NAVY}>{n}</text>
      </g>
    ))}
    <text x={540} y={1230} textAnchor="middle" fontFamily="BlackHanSans" fontSize={54} fill={NAVY} opacity={sp(g, W(CTA, "댓글로", 50))}>💬 숫자만 댓글로!</text>
  </svg>
);
// rank badge + progress dots (retention: viewers wait for #1)
const Rank: React.FC = () => {
  const f = useCurrentFrame();
  const idx = IT.findIndex((s) => f >= s.from - 4 && f < s.from + s.dur - 4);
  if (idx < 0) return null;
  const s = IT[idx];
  const pop = sp(f, s.from - 4, 9);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform={`translate(110 470) scale(${0.6 + 0.4 * pop}) rotate(${-8 + 8 * pop})`}>
        <circle r={86} fill={idx === 4 ? GOLD : RED} stroke="#fff" strokeWidth={8} />
        <text y={26} textAnchor="middle" fontFamily="BlackHanSans" fontSize={idx === 4 ? 70 : 64} fill="#fff">{5 - idx}위</text>
      </g>
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={230 + i * 44} cy={470} r={13} fill={i <= idx ? (i === 4 ? GOLD : RED) : "#ffffff"} stroke={NAVY} strokeWidth={4} />)}
    </svg>
  );
};

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: IT[0].from, el: (g) => <Hook g={g} /> },
  { from: IT[0].from, to: IT[1].from, el: (g) => <JeansS g={g} /> },
  { from: IT[1].from, to: IT[2].from, el: (g) => <ShoeS g={g} /> },
  { from: IT[2].from, to: IT[3].from, el: (g) => <FuelS g={g} /> },
  { from: IT[3].from, to: IT[4].from, el: (g) => <RiceS g={g} /> },
  { from: IT[4].from, to: CTA.from, el: (g) => <CapS g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Comment g={g} /> },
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
const ITEM_TITLES = ["청바지 작은 주머니", "운동화 맨 위 구멍", "기름 표시 옆 화살표", "물에 빠진 휴대폰", "볼펜 뚜껑 구멍"];
const TopTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f < HOOK.dur || f >= OUT.from) return null;
  const idx = IT.findIndex((s) => f >= s.from && f < s.from + s.dur);
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08, opacity: lin(f, HOOK.dur, HOOK.dur + 6) }}>
      <Stroked color={C.white} stroke={9} style={{ fontSize: 52 }}>생활 속 비밀 TOP 5</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 66 }}>{idx >= 0 ? ITEM_TITLES[idx] : "몇 개 알았어요?"}</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 88 }}>알고 보면 이유 있는</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 108 }}>생활 속 비밀</Stroked>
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

export const Life5: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff6e6" }}>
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
    <Rank />
    <Flash at={[IT[4].from]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="생활 속 비밀" light />
    <Audio src={staticFile("life5/mix.wav")} />
  </AbsoluteFill>
);
