import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../TapOutro";
import { Bg } from "../sanxia/Sanxia";
import { Man } from "../firstlook/FirstLook";
import timeline from "../../public/womenpick/timeline.json";

// what women rank first in men: real survey numbers only (no made-up age split). tap outro
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), TW = S("twist"), I3 = S("item", 3), CTA = S("cta"), TAP = S("tap"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const PINK = "#ff5c8a", NAVY = "#1d2b4f", GOLD = "#f2b134";

const Tag: React.FC<{ x: number; y: number; text: string; s: number; color?: string; size?: number }> = ({ x, y, text, s, color = PINK, size = 50 }) => {
  if (s <= 0) return null;
  const w = text.length * size * 0.84 + 56;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * s})`} opacity={Math.min(1, s * 1.5)}>
      <rect x={-w / 2} y={-size * 0.86} width={w} height={size * 1.72} rx={18} fill={color} stroke="#fff" strokeWidth={6} />
      <text y={size * 0.34} textAnchor="middle" fontFamily="BlackHanSans" fontSize={size} fill="#fff">{text}</text>
    </g>
  );
};
const Sub: React.FC<{ y: number; text: string; s: number }> = ({ y, text, s }) =>
  s <= 0 ? null : <text x={540} y={y} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill="#3d4652" opacity={s}>{text}</text>;
const Bar: React.FC<{ x: number; y: number; label: string; v: number; max: number; k: number; color: string; w?: number }> = ({ x, y, label, v, max, k, color, w = 560 }) => (
  <g transform={`translate(${x} ${y})`} opacity={Math.min(1, k * 2)}>
    <text x={0} y={-16} fontFamily="BlackHanSans" fontSize={46} fill={NAVY}>{label}</text>
    <rect x={0} y={0} width={w} height={70} rx={16} fill="#fff" stroke={NAVY} strokeWidth={4} />
    <rect x={0} y={0} width={w * (v / max) * k} height={70} rx={16} fill={color} />
    <text x={w * (v / max) * k + 14} y={50} fontFamily="BlackHanSans" fontSize={46} fill={color}>{(v * k).toFixed(v % 1 ? 1 : 0)}%</text>
  </g>
);

// ---------- shots ----------
const ITEMS: [string, string][] = [["😎", "얼굴"], ["📏", "키"], ["💪", "어깨"], ["🏃", "몸매"]];
const pAsk = W(HOOK, "키일까요", 88);
const Hook: React.FC<{ g: number }> = ({ g }) => {
  const pos = g * 0.32;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#fff0f4" b="#ffd6e2" />
      <g transform="translate(540 870)">
        <rect x={-330} y={-300} width={660} height={600} rx={50} fill="#fff" stroke={NAVY} strokeWidth={12} />
        <rect x={-330} y={-300} width={660} height={110} rx={50} fill={PINK} />
        <text y={-222} textAnchor="middle" fontFamily="BlackHanSans" fontSize={70} fill="#fff">1순위?</text>
        <clipPath id="wpc"><rect x={-300} y={-180} width={600} height={450} /></clipPath>
        <g clipPath="url(#wpc)">
          {[-1, 0, 1].map((d) => {
            const k = ((Math.floor(pos) + d) % 4 + 4) % 4;
            const y = (d - (pos - Math.floor(pos))) * 470 + 20;
            return <g key={d} transform={`translate(0 ${y})`}><text y={10} textAnchor="middle" fontSize={190}>{ITEMS[k][0]}</text><text y={130} textAnchor="middle" fontFamily="BlackHanSans" fontSize={80} fill={NAVY}>{ITEMS[k][1]}</text></g>;
          })}
        </g>
      </g>
      <text x={880} y={600} textAnchor="middle" fontFamily="BlackHanSans" fontSize={170} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, pAsk)}>?</text>
    </svg>
  );
};
const pKey = W(I1, "키", 90), p33 = W(I1, "33%였어요", 104), pSurvey = W(I1, "조사에서", 36);
const Height: React.FC<{ g: number }> = ({ g }) => {
  const grow = ease(g, pKey - 6, pKey + 18);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <g transform={`translate(440 ${1060 - 40 * grow}) scale(${0.78 + 0.08 * grow})`}><Man smile={0.6} /></g>
      <g transform="translate(780 0)">
        <rect x={-24} y={560} width={48} height={680} rx={10} fill="#fff" stroke={NAVY} strokeWidth={5} />
        {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={-24} y1={1220 - i * 48} x2={i % 2 ? -4 : 8} y2={1220 - i * 48} stroke={NAVY} strokeWidth={4} />)}
        <rect x={-30} y={1220 - 640 * grow} width={60} height={10} fill={PINK} />
      </g>
      <Tag x={540} y={560} text="🥇 1위 키" s={sp(g, pKey)} size={60} />
      <text x={540} y={700} textAnchor="middle" fontFamily="BlackHanSans" fontSize={140} fill={PINK} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={sp(g, p33)}>33%</text>
      <Sub y={775} text="미혼남녀 14,664명 조사 · 여성이 꼽은 남성 외모 1순위" s={sp(g, pSurvey)} />
    </svg>
  );
};
const pBody = W(I2, "몸매", 11), pSkin = W(I2, "피부", 74);
const Chart: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff6e6" b="#ffe7bf" />
    <Bar x={220} y={620} label="🥇 키" v={33} max={36} k={1} color={PINK} />
    <Bar x={220} y={820} label="🥈 몸매" v={28} max={36} k={ease(g, pBody - 4, pBody + 14)} color="#e8a21f" />
    <Bar x={220} y={1020} label="🥉 피부" v={18} max={36} k={ease(g, pSkin - 4, pSkin + 14)} color="#7bb0e0" />
    <Sub y={1240} text="여성 응답 '가장 중요한 남성 외모' (데이팅앱 설문)" s={1} />
  </svg>
);
const pShoulderQ = W(TW, "어깨는요", 8), pHalf = W(TW, "절반", 140), pShoulder = W(TW, "어깨를", 166);
const ShoulderQ: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#1b1430" />
    <g transform="translate(540 1050) scale(1.4)" opacity={0.85}><Man smile={0.2} shirt={1} /></g>
    <text x={540} y={640} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill="#fff" opacity={sp(g, pShoulderQ)}>어깨는?</text>
  </svg>
);
const Shoulder: React.FC<{ g: number }> = ({ g }) => {
  const glow = sp(g, pShoulder);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#fff0f4" b="#ffd6e2" />
      <g transform="translate(540 1110) scale(1.15)">
        <Man smile={0.8} />
        <path d="M-235 300 Q-225 150 -110 128 M235 300 Q225 150 110 128" fill="none" stroke={PINK} strokeWidth={28} strokeLinecap="round" opacity={0.85 * glow} />
      </g>
      <text x={540} y={640} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill={PINK} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={sp(g, pHalf)}>48.4%</text>
      <Tag x={540} y={500} text="몸 부위 1위 어깨" s={glow} size={52} />
      <Sub y={730} text="20·30대 미혼 여성 · '가장 매력적인 이성의 신체 부위' (결혼정보회사 설문)" s={sp(g, pHalf)} />
    </svg>
  );
};
const pOther = W(I3, "다른", 10), pFace = W(I3, "얼굴이라", 70);
const Other: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#eef3fb" b="#d6e1f2" />
    <Bar x={220} y={720} label="📏 키" v={73.8} max={80} k={ease(g, pOther, pOther + 16)} color={PINK} />
    <Bar x={220} y={940} label="😎 얼굴" v={67.2} max={80} k={ease(g, pFace - 6, pFace + 12)} color="#e8a21f" />
    <Tag x={540} y={540} text="다른 조사에선?" s={sp(g, pOther)} color={NAVY} size={52} />
    <Sub y={1150} text="20~30대 여성이 '이성 볼 때 보는 외모' (취업포털 설문, 복수응답)" s={sp(g, pOther + 6)} />
  </svg>
);
const Poll: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff0f4" b="#ffd6e2" />
    {ITEMS.map(([e, t], i) => (
      <g key={i} transform={`translate(${310 + (i % 2) * 460} ${680 + Math.floor(i / 2) * 260}) scale(${sp(g, CTA.from + 2 + i * 4)})`}>
        <rect x={-200} y={-90} width={400} height={180} rx={40} fill="#fff" stroke={PINK} strokeWidth={10} />
        <text y={28} textAnchor="middle" fontFamily="BlackHanSans" fontSize={70} fill={PINK}>{e} {t}</text>
      </g>
    ))}
    <text x={540} y={1210} textAnchor="middle" fontFamily="BlackHanSans" fontSize={54} fill={NAVY} opacity={sp(g, CTA.from + 16)}>💬 내 1순위는?</text>
  </svg>
);
const End: React.FC<{ g: number }> = () => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#c98aa0" b="#e8b8c8" />
    <g transform="translate(540 1100) scale(1.3)" opacity={0.45}><Man smile={1} /></g>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: I2.from, el: (g) => <Height g={g} /> },
  { from: I2.from, to: TW.from, el: (g) => <Chart g={g} /> },
  { from: TW.from, to: W(TW, "몸에서", 32), el: (g) => <ShoulderQ g={g} /> },
  { from: W(TW, "몸에서", 32), to: I3.from, el: (g) => <Shoulder g={g} /> },
  { from: I3.from, to: CTA.from, el: (g) => <Other g={g} /> },
  { from: CTA.from, to: TAP.from, el: (g) => <Poll g={g} /> },
  { from: TAP.from, to: OUT.from + OUT.dur, el: (g) => <End g={g} /> },
];
const OV = 10;
const ShotView: React.FC<{ shot: Shot; first: boolean }> = ({ shot, first }) => {
  const f = useCurrentFrame();
  const local = f - (first ? 0 : OV);
  const g = shot.from + local;
  const k = first ? 1 : interpolate(f, [0, OV], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const drift = 1 + 0.04 * lin(local, 0, shot.to - shot.from);
  return <AbsoluteFill style={{ opacity: k, scale: (1.1 - 0.1 * k) * drift }}>{shot.el(g)}</AbsoluteFill>;
};
const Title: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= CTA.from) return null;
  const big = f < HOOK.dur;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08 }}>
      <Stroked color={C.white} stroke={big ? 11 : 9} style={{ fontSize: big ? 92 : 58 }}>여자가 남자 볼 때</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={big ? 13 : 10} style={{ fontSize: big ? 116 : 64 }}>1순위는?</Stroked>
    </div>
  );
};
const CaptionLayer: React.FC = () => {
  const f = useCurrentFrame();
  const s = SC.find((x) => f >= x.from && f < x.from + x.dur);
  if (!s || s.kind === "outro") return null;
  return (
    <Sequence from={s.from} durationInFrames={s.dur} layout="none">
      <Captions words={s.words} y={1330} />
    </Sequence>
  );
};

export const WomenPick: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff0f4" }}>
    {shots.map((s, i) => (
      <Sequence key={i} from={i === 0 ? 0 : s.from - OV} durationInFrames={s.to - s.from + (i === 0 ? 0 : OV) + OV} layout="none">
        <ShotView shot={s} first={i === 0} />
      </Sequence>
    ))}
    <Title />
    <CaptionLayer />
    <TapOutro tap={TAP} out={OUT} />
    <Header series="잡학" light />
    <Audio src={staticFile("womenpick/mix.wav")} />
  </AbsoluteFill>
);
