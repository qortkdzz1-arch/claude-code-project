import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Check, Rings, XMark } from "../sanxia/Sanxia";
import { Crown, Slab } from "../crown/Crown";
import timeline from "../../public/top5/timeline.json";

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
const Sub: React.FC<{ y: number; text: string; s: number }> = ({ y, text, s }) =>
  s <= 0 ? null : <text x={540} y={y} textAnchor="middle" fontFamily="BlackHanSans" fontSize={36} fill="#3d4652" opacity={s}>{text}</text>;

// ---------- item scenes ----------
const Esc: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[0];
  const pShoe = W(s, "신발", 50), pGap = W(s, "틈에", 93), pSafe = W(s, "안전장치예요", 132);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <g transform="translate(0 40)">
        {/* steps */}
        {Array.from({ length: 9 }).map((_, i) => { const o = (g * 1.5) % 70; return <rect key={i} x={140 + i * 90 - o * 1.28} y={1100 - i * 70 + o} width={110} height={26} fill="#9aa3ad" />; })}
        {/* side skirt + brush */}
        <path d="M120 1180 L960 520 L960 600 L120 1260Z" fill="#c9ced6" />
        <path d="M120 1172 L960 512" stroke="#2b2b2b" strokeWidth={26} strokeDasharray="3 5" />
        <path d="M120 1172 L960 512" stroke="#ffd23f" strokeWidth={40} opacity={0.35 + 0.3 * Math.sin(g / 4)} />
        {/* shoe rubbing on brush */}
        {g >= pShoe - 4 && g < pGap && <g transform={`translate(${460 + 20 * Math.sin(g / 2)} 900)`}><path d="M-70 0 Q-70 -50 -10 -50 L40 -50 Q80 -40 80 0Z" fill="#ff6f91" stroke="#b4405e" strokeWidth={5} /></g>}
        <g opacity={sp(g, W(s, "아니라", 75)) * (1 - lin(g, pGap - 4, pGap))}><XMark x={620} y={800} s={0.8} /></g>
      </g>
      <Rings x={540} y={900} f={g} a={pGap} />
      <Tag x={540} y={560} text="구두솔? ❌" s={sp(g, pShoe) * (1 - lin(g, pGap - 4, pGap))} color="#5b636d" size={50} />
      <Tag x={540} y={560} text="끼임 방지 안전장치" s={sp(g, pSafe)} color={GREEN} size={50} />
      <Sub y={640} text="발이 틈에 가까워지면 솔이 먼저 닿아 떼어 냄" s={sp(g, pSafe + 6)} />
    </svg>
  );
};
const Lift: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[1];
  const pChair = W(s, "휠체어가", 55), pBack = W(s, "뒤로", 68), pLook = W(s, "뒤를", 90), pFac = W(s, "장애인", 126);
  const x = 540 + 200 * ease(g, pBack, pBack + 40);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#f4f1ea" b="#e2dccf" />
      {/* cabin */}
      <rect x={140} y={560} width={800} height={660} fill="#d9dde2" stroke="#8d96a1" strokeWidth={8} />
      <rect x={260} y={600} width={560} height={420} rx={12} fill="#cfe6f7" stroke="#8d96a1" strokeWidth={8} />
      <rect x={260} y={600} width={560} height={420} rx={12} fill="#fff" opacity={0.25 + 0.35 * sp(g, pLook)} />
      <text x={540} y={680} textAnchor="middle" fontFamily="BlackHanSans" fontSize={40} fill="#5b7a94">거울</text>
      {/* reflected door in mirror */}
      <g opacity={sp(g, pLook)}><rect x={480} y={720} width={120} height={240} fill="#9aa3ad" /><line x1={540} y1={720} x2={540} y2={960} stroke="#6d7782" strokeWidth={4} /></g>
      {/* wheelchair from above-side */}
      <g transform={`translate(${x} 1130)`} opacity={sp(g, pChair)}>
        <circle cx={-60} cy={40} r={60} fill="none" stroke="#333" strokeWidth={12} />
        <circle cx={70} cy={70} r={30} fill="none" stroke="#333" strokeWidth={10} />
        <path d="M-90 -40 L60 -40 L60 20" fill="none" stroke="#2f6fb0" strokeWidth={16} strokeLinecap="round" />
        <circle cx={-10} cy={-120} r={40} fill="#f4c9a3" />
        <path d="M-40 -80 L20 -80 L40 -20 L-40 -20Z" fill="#2f9e44" />
      </g>
      {g >= pBack && <path d={`M${x + 120} 1080 h120 m-30 -24 l30 24 l-30 24`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
      <Tag x={540} y={470} text="장애인 편의시설" s={sp(g, pFac)} color={GREEN} size={52} />
      <Sub y={545} text="뒤로 나올 때 거울로 뒤를 확인" s={sp(g, pFac + 6)} />
    </svg>
  );
};
const Tunnel: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[2];
  const pDark = W(s, "깜깜해지는", 105), pBH = W(s, "블랙홀", 124), pLight = W(s, "입구부", 157);
  const lit = ease(g, pLight - 6, pLight + 10);
  const dark = lin(g, pDark - 4, pDark + 6) * (1 - lit);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#9fd0f5" b="#e6f4ff" />
      <path d="M-100 700 Q540 380 1180 700 L1180 1300 L-100 1300Z" fill="#7a8a5a" />
      <path d="M200 1300 L460 760 L620 760 L880 1300Z" fill="#555c66" />
      <path d="M540 760 L540 1300" stroke="#fff" strokeWidth={8} strokeDasharray="40 30" />
      {/* tunnel mouth */}
      <path d="M300 900 Q540 560 780 900Z" fill="#0d0f14" />
      {/* lights: entrance brighter */}
      {Array.from({ length: 8 }).map((_, i) => { const t = i / 7; const x1 = 360 + t * 120, x2 = 720 - t * 120, y = 860 - t * 150; const b = (1 - t * 0.85) * lit; return <g key={i}><circle cx={x1} cy={y} r={14 - t * 8} fill="#fff3b0" opacity={0.25 + b} /><circle cx={x2} cy={y} r={14 - t * 8} fill="#fff3b0" opacity={0.25 + b} /></g>; })}
      {lit > 0 && <path d="M330 890 Q540 600 750 890Z" fill="#fff3b0" opacity={0.25 * lit} />}
      <rect x={-300} y={-300} width={1680} height={2520} fill="#000" opacity={0.85 * dark} />
      <Tag x={540} y={470} text="⚫ 블랙홀 현상" s={sp(g, pBH) * (1 - lit)} color="#333" size={52} />
      <Tag x={540} y={470} text="💡 입구부 조명" s={sp(g, pLight)} color={GOLD} size={52} />
      <Sub y={545} text="입구를 가장 밝게, 안쪽으로 갈수록 서서히 어둡게" s={sp(g, pLight + 6)} />
    </svg>
  );
};
const Glass: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[3];
  const pDots = W(s, "점들", 43), pBird = W(s, "새가", 65), p5 = W(s, "5", 118), p10 = W(s, "10", 133), pTag = W(s, "조류", 170);
  const t = lin(g, pBird - 6, pBird + 30);
  const bx = 120 + 420 * Math.min(t * 1.4, 1) - 360 * Math.max(0, t - 0.7) / 0.3 * 0.5;
  const by = 760 - 60 * Math.sin(t * Math.PI);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#9fd0f5" b="#e6f4ff" />
      <rect x={560} y={500} width={420} height={760} fill="#bfe3f7" stroke="#6d7782" strokeWidth={8} />
      <path d="M560 500 L980 1260" stroke="#fff" strokeWidth={30} opacity={0.35} />
      <g opacity={sp(g, pDots)}>{Array.from({ length: 15 }).map((_, r) => Array.from({ length: 8 }).map((_, c) => <circle key={`${r}${c}`} cx={600 + c * 50} cy={530 + r * 50} r={7} fill="#2b2b2b" />))}</g>
      {/* bird */}
      <g transform={`translate(${bx} ${by}) scale(${t > 0.7 ? -1 : 1} 1)`} opacity={sp(g, pBird - 6)}>
        <ellipse rx={40} ry={22} fill="#6b4f3a" />
        <circle cx={34} cy={-10} r={16} fill="#6b4f3a" />
        <path d="M48 -10 l18 4 l-18 4Z" fill="#f2b134" />
        <path d={`M-10 -10 Q-30 ${-60 + 30 * Math.sin(g / 2)} -60 -20`} fill="#5a412f" />
      </g>
      {/* spacing dims */}
      <g opacity={sp(g, p5)}><line x1={600} y1={1210} x2={600} y2={1260} stroke={RED} strokeWidth={6} /><text x={585} y={1245} textAnchor="end" fontFamily="BlackHanSans" fontSize={40} fill={RED}>5cm</text></g>
      <g opacity={sp(g, p10)}><line x1={600} y1={500 - 20} x2={700} y2={500 - 20} stroke={RED} strokeWidth={6} /><text x={650} y={470} textAnchor="middle" fontFamily="BlackHanSans" fontSize={40} fill={RED}>10cm</text></g>
      <Tag x={300} y={560} text="조류 충돌 방지" s={sp(g, pTag)} color={GREEN} size={46} />
      <text x={300} y={640} textAnchor="middle" fontFamily="BlackHanSans" fontSize={32} fill="#3d4652" opacity={sp(g, pTag + 6)}>새가 못 지나간다고</text>
      <text x={300} y={685} textAnchor="middle" fontFamily="BlackHanSans" fontSize={32} fill="#3d4652" opacity={sp(g, pTag + 6)}>느끼는 간격(5×10 규칙)</text>
    </svg>
  );
};
const Top: React.FC<{ g: number }> = ({ g }) => {
  const s = IT[4];
  const pCrown = W(s, "왕관", 46), pMost = W(s, "대부분", 112), pSteel = W(s, "철골", 135);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <rect x={-300} y={-300} width={1680} height={2520} fill={g >= pMost ? "#0e1a2b" : "#9fd0f5"} />
      <g transform="translate(540 1220) scale(1.5)"><Slab floors={6} /><Crown h={300} xray={ease(g, pMost, pMost + 16)} glow={g >= pCrown && g < pMost ? 0.6 : 0} /></g>
      <Rings x={540} y={1000} f={g} a={pCrown} />
      <Tag x={540} y={560} text="텅 빈 철골 장식!" s={sp(g, pSteel)} size={56} rot={-3} />
      <text x={540} y={640} textAnchor="middle" fontFamily="BlackHanSans" fontSize={36} fill="#fff" opacity={sp(g, pSteel + 6)}>단지를 알아보게 하는 간판 역할</text>
    </svg>
  );
};
const ICONS = ["🛗", "🪞", "🚇", "🐦", "👑"];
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
  { from: IT[0].from, to: IT[1].from, el: (g) => <Esc g={g} /> },
  { from: IT[1].from, to: IT[2].from, el: (g) => <Lift g={g} /> },
  { from: IT[2].from, to: IT[3].from, el: (g) => <Tunnel g={g} /> },
  { from: IT[3].from, to: IT[4].from, el: (g) => <Glass g={g} /> },
  { from: IT[4].from, to: CTA.from, el: (g) => <Top g={g} /> },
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
const ITEM_TITLES = ["에스컬레이터 옆 솔", "엘리베이터 거울", "터널 입구 조명", "유리창의 작은 점", "아파트 꼭대기 왕관"];
const TopTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f < HOOK.dur || f >= OUT.from) return null;
  const idx = IT.findIndex((s) => f >= s.from && f < s.from + s.dur);
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08, opacity: lin(f, HOOK.dur, HOOK.dur + 6) }}>
      <Stroked color={C.white} stroke={9} style={{ fontSize: 52 }}>건물 속 비밀 TOP 5</Stroked>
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
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 108 }}>건물 속 비밀</Stroked>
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

export const Top5: React.FC = () => (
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
    <Flash at={[IT[4].from, W(IT[4], "대부분", 112)]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="건축 비밀" light />
    <Audio src={staticFile("top5/mix.wav")} />
  </AbsoluteFill>
);
