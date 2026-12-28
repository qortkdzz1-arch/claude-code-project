import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/firstlook/timeline.json";

// growth rules (skill 0-9): 28 s, roulette already spinning at frame 0, short outro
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
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", PINK = "#ff5c8a", SKIN = "#f4c9a3";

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

// simple man: hair 0 messy → 1 neat, shirt 0 wrinkled → 1 neat, smile -1 frown → 1 smile
export const Man: React.FC<{ hair?: number; shirt?: number; smile?: number; glow?: number }> = ({ hair = 1, shirt = 1, smile = 1, glow = 0 }) => (
  <g>
    {glow > 0 && <circle cx={0} cy={-120} r={330} fill="#fff3b0" opacity={0.6 * glow} />}
    {/* body */}
    <path d="M-230 420 Q-220 170 -110 130 L110 130 Q220 170 230 420Z" fill={shirt > 0.5 ? "#3d6fb6" : "#8b8f96"} />
    {shirt < 1 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${-150 + i * 90} ${220 + (i % 2) * 60} l30 25 l-25 30`} fill="none" stroke="#5f636a" strokeWidth={6} opacity={1 - shirt} />)}
    <path d="M-60 130 L0 210 L60 130" fill="#fff" opacity={shirt} />
    <path d="M-60 130 L-20 200 M60 130 L20 200" stroke="#2b4f86" strokeWidth={8} opacity={shirt} />
    {/* neck + head */}
    <rect x={-40} y={60} width={80} height={90} rx={20} fill={SKIN} />
    <ellipse cx={0} cy={-60} rx={150} ry={170} fill={SKIN} />
    {/* hair */}
    <path d="M-150 -80 Q-160 -230 0 -240 Q160 -230 150 -80 Q120 -170 0 -170 Q-120 -170 -150 -80Z" fill="#2b2420" opacity={hair} />
    {hair < 1 && <g opacity={1 - hair} fill="#2b2420">{Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${-130 + i * 32} -150 l${(i % 2 ? 1 : -1) * 30} -90 l20 70Z`} />)}<path d="M-150 -90 Q-150 -210 0 -215 Q150 -210 150 -90 Q100 -160 0 -150 Q-100 -160 -150 -90Z" /></g>}
    {/* eyes, brows */}
    <ellipse cx={-55} cy={-60} rx={14} ry={18} fill="#2b2420" />
    <ellipse cx={55} cy={-60} rx={14} ry={18} fill="#2b2420" />
    <path d={`M-85 ${-100 + (smile < 0 ? 12 : 0)} L-25 ${-100 - (smile < 0 ? 8 : 0)} M85 ${-100 + (smile < 0 ? 12 : 0)} L25 ${-100 - (smile < 0 ? 8 : 0)}`} stroke="#2b2420" strokeWidth={10} strokeLinecap="round" />
    {/* mouth */}
    <path d={`M-55 30 Q0 ${30 + 45 * smile} 55 30`} fill={smile > 0.5 ? "#fff" : "none"} stroke="#8a3a2a" strokeWidth={9} strokeLinecap="round" />
    {smile > 0.5 && <><ellipse cx={-95} cy={0} rx={24} ry={14} fill="#ff9a9a" opacity={0.5} /><ellipse cx={95} cy={0} rx={24} ry={14} fill="#ff9a9a" opacity={0.5} /></>}
  </g>
);

// ---------- shots ----------
const ITEMS = [["😎", "얼굴"], ["📏", "키"], ["💰", "돈"], ["💪", "몸매"]];
const pNo = W(HOOK, "아닙니다", 89), pFace = W(HOOK, "얼굴일까요", 55);
const Hook: React.FC<{ g: number }> = ({ g }) => {
  const stop = pFace;
  const pos = g < stop ? g * 0.35 : stop * 0.35 + (Math.ceil(stop * 0.35 / 4) * 4 - stop * 0.35) * ease(g, stop, stop + 10);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#fff0f4" b="#ffd6e2" />
      <g transform="translate(540 860)">
        <rect x={-330} y={-300} width={660} height={600} rx={50} fill="#fff" stroke={NAVY} strokeWidth={12} />
        <rect x={-330} y={-300} width={660} height={110} rx={50} fill={PINK} />
        <text y={-222} textAnchor="middle" fontFamily="BlackHanSans" fontSize={76} fill="#fff">1위</text>
        <clipPath id="flc"><rect x={-300} y={-180} width={600} height={450} /></clipPath>
        <g clipPath="url(#flc)">
          {[-1, 0, 1].map((d) => {
            const k = ((Math.floor(pos) + d) % ITEMS.length + ITEMS.length) % ITEMS.length;
            const y = (d - (pos - Math.floor(pos))) * 470 + 20;
            return <g key={d} transform={`translate(0 ${y})`}><text y={10} textAnchor="middle" fontSize={190}>{ITEMS[k][0]}</text><text y={130} textAnchor="middle" fontFamily="BlackHanSans" fontSize={80} fill={NAVY}>{ITEMS[k][1]}</text></g>;
          })}
        </g>
      </g>
      
      <XMark x={800} y={640} s={sp(g, pNo, 8) * 1.3} />
    </svg>
  );
};
const p01 = W(I1, "0.1초", 25), pRead = W(I1, "이때", 76), pTrust = W(I1, "믿을", 118);
const Stopwatch: React.FC<{ g: number }> = ({ g }) => {
  const t = Math.min(0.1, (lin(g, p01 - 6, p01 + 14)) * 0.1);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <g transform="translate(540 860)">
        <rect x={-40} y={-380} width={80} height={60} rx={12} fill={NAVY} />
        <circle r={320} fill="#fff" stroke={NAVY} strokeWidth={18} />
        <path d={`M0 0 L0 -280 A280 280 0 0 1 ${280 * Math.sin((t / 0.1) * 0.63)} ${-280 * Math.cos((t / 0.1) * 0.63)}Z`} fill={PINK} opacity={0.4} />
        <line x1={0} y1={0} x2={260 * Math.sin((t / 0.1) * 0.63)} y2={-260 * Math.cos((t / 0.1) * 0.63)} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        <circle r={22} fill={RED} />
        <text y={160} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill={NAVY}>{t.toFixed(1)}초</text>
      </g>
      <Tag x={540} y={470} text="첫인상 결정!" s={sp(g, W(I1, "정해지는데요", 49))} size={60} rot={-4} />
    </svg>
  );
};
const Scan: React.FC<{ g: number }> = ({ g }) => {
  const y = 360 + ((g - pRead) * 14) % 760;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <g transform="translate(540 900) scale(1.25)"><Man smile={0.6} glow={sp(g, pTrust)} /></g>
      {g < pTrust + 4 && <rect x={120} y={y} width={840} height={10} fill={PINK} opacity={0.7} />}
      <g transform="translate(870 560)" opacity={sp(g, pTrust)}>
        <path d="M0 -90 L80 -60 L80 10 Q80 80 0 110 Q-80 80 -80 10 L-80 -60Z" fill={GREEN} stroke="#fff" strokeWidth={8} />
        <path d="M-35 10 L-8 38 L40 -20" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Tag x={540} y={1240} text="믿을 만한 사람?" s={sp(g, pTrust)} color={GREEN} size={54} />
    </svg>
  );
};
const pFaceX = W(I2, "얼굴보다", 26), pHair = W(I2, "머리와", 58), pCloth = W(I2, "옷차림", 69), pSmile = W(I2, "표정이", 97);
const Makeover: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff6ea" b="#ffe7c7" />
    <g transform="translate(540 900) scale(1.25)">
      <Man hair={ease(g, pHair - 4, pHair + 10)} shirt={ease(g, pCloth - 4, pCloth + 10)} smile={-0.6 + 1.6 * ease(g, pSmile - 4, pSmile + 10)} glow={lin(g, W(I2, "차이를", 122), W(I2, "차이를", 122) + 10)} />
    </g>
    <g opacity={sp(g, I2.from + 4) * (1 - lin(g, pHair - 8, pHair))}>
      <Tag x={540} y={500} text="잘생긴 얼굴?" s={1} color="#5b636d" size={56} />
      <XMark x={820} y={480} s={sp(g, pFaceX + 6, 8)} />
    </g>
    <Tag x={240} y={520} text="✂ 머리" s={sp(g, pHair)} color={GREEN} size={46} />
    <Tag x={840} y={520} text="👔 옷" s={sp(g, pCloth)} color={GREEN} size={46} />
    <Tag x={540} y={1240} text="🙂 편안한 표정" s={sp(g, pSmile)} color={GREEN} size={50} />
  </svg>
);
const p37 = W(TW, "37개", 45), pTop = W(TW, "1위는", 92), pKind = W(TW, "다정하고", 112);
const PINS = Array.from({ length: 37 }).map((_, i) => [Math.sin(i * 2.4) * 250 * Math.sqrt((i + 1) / 37), Math.cos(i * 2.4) * 250 * Math.sqrt((i + 1) / 37)]);
const World: React.FC<{ g: number }> = ({ g }) => {
  const n = Math.round(37 * ease(g, p37 - 4, p37 + 26));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#e8f3ff" b="#cfe4fb" />
      <g transform="translate(540 860)">
        <circle r={300} fill="#5aa3e0" stroke={NAVY} strokeWidth={10} />
        <path d="M-200 -150 Q-100 -230 -20 -170 Q0 -90 -90 -40 Q-170 -20 -220 -80Z M-120 30 Q-40 10 -20 100 Q-50 200 -120 230 Q-160 140 -150 60Z M60 -220 Q170 -230 220 -130 Q240 -50 160 -10 Q90 -60 60 -120Z M70 30 Q150 10 180 90 Q160 170 90 200 Q50 120 70 30Z" fill="#7cc46a" />
        {PINS.slice(0, n).map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r={11} fill={RED} stroke="#fff" strokeWidth={3} /></g>)}
      </g>
      <text x={540} y={1300} textAnchor="middle" fontFamily="BlackHanSans" fontSize={0}>.</text>
      <Tag x={540} y={470} text={`${n}개 나라 조사`} s={sp(g, p37)} color={NAVY} size={56} />
      <text x={820} y={640} textAnchor="middle" fontFamily="BlackHanSans" fontSize={170} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke" opacity={sp(g, TW.from + 4) * (1 - lin(g, p37 - 10, p37))}>?</text>
    </svg>
  );
};
const Podium: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff0f4" b="#ffd6e2" />
    {Array.from({ length: 10 }).map((_, i) => { const t = ((g - pKind + i * 10) % 70) / 70; return g >= pKind ? <text key={i} x={200 + i * 75} y={900 - t * 420} fontSize={60} opacity={1 - t}>💗</text> : null; })}
    <g transform="translate(540 1000)">
      <rect x={-120} y={-260} width={240} height={360} fill="#ffd23f" stroke={NAVY} strokeWidth={8} />
      <rect x={-380} y={-140} width={240} height={240} fill="#d7dde5" stroke={NAVY} strokeWidth={8} />
      <rect x={140} y={-80} width={240} height={180} fill="#e9b98a" stroke={NAVY} strokeWidth={8} />
      <text y={-150} textAnchor="middle" fontFamily="BlackHanSans" fontSize={110} fill={NAVY}>1</text>
      <text x={-260} y={-40} textAnchor="middle" fontFamily="BlackHanSans" fontSize={90} fill={NAVY}>2</text>
      <text x={260} y={10} textAnchor="middle" fontFamily="BlackHanSans" fontSize={80} fill={NAVY}>3</text>
      <g transform={`translate(0 ${-380 - 30 * (1 - sp(g, pKind))}) scale(${sp(g, pKind)})`}>
        <circle r={110} fill="#fff" stroke={PINK} strokeWidth={10} />
        <text y={45} textAnchor="middle" fontSize={130}>💗</text>
      </g>
      <text x={-260} y={-200} textAnchor="middle" fontSize={100} opacity={sp(g, pTop)}>🧠</text>
      <text x={260} y={-140} textAnchor="middle" fontSize={90} opacity={sp(g, pTop + 4)}>😊</text>
    </g>
    <Tag x={540} y={470} text="다정함·이해심" s={sp(g, pKind + 6)} color={PINK} size={64} rot={-3} />
  </svg>
);
const pBorn = W(I3, "타고나는", 20), pToday = W(I3, "오늘부터", 57);
const Today: React.FC<{ g: number }> = ({ g }) => {
  const list = [["✂", "깔끔한 머리"], ["👔", "단정한 옷"], ["🙂", "편안한 표정"], ["💗", "다정한 말"]];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eafaf0" b="#cdeedb" />
      <g opacity={sp(g, pBorn) * (1 - lin(g, pToday - 6, pToday))}>
        <text x={540} y={800} textAnchor="middle" fontFamily="BlackHanSans" fontSize={120} fill="#5b636d">타고난 것?</text>
        <XMark x={850} y={700} s={sp(g, W(I3, "아니라", 37), 8)} />
      </g>
      <g opacity={lin(g, pToday - 4, pToday + 4)}>
        <rect x={160} y={460} width={760} height={720} rx={40} fill="#fff" stroke={NAVY} strokeWidth={10} />
        <text x={540} y={560} textAnchor="middle" fontFamily="BlackHanSans" fontSize={64} fill={NAVY}>오늘부터 체크</text>
        {list.map(([e, t], i) => (
          <g key={i} transform={`translate(240 ${670 + i * 125})`}>
            <rect x={0} y={-45} width={70} height={70} rx={14} fill="#fff" stroke={NAVY} strokeWidth={6} />
            {g >= pToday + 8 + i * 9 && <path d="M12 -12 L32 10 L62 -32" fill="none" stroke={GREEN} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />}
            <text x={110} y={16} fontFamily="BlackHanSans" fontSize={58} fill={NAVY}>{e} {t}</text>
          </g>
        ))}
      </g>
    </svg>
  );
};
const Poll: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff0f4" b="#ffd6e2" />
    {[["😎 얼굴", "#5b636d"], ["💗 성격", PINK], ["✨ 센스", "#e8a21f"]].map(([t, c], i) => (
      <g key={i} transform={`translate(540 ${560 + i * 220}) scale(${sp(g, CTA.from + 4 + i * 6)})`}>
        <rect x={-300} y={-80} width={600} height={160} rx={40} fill="#fff" stroke={c} strokeWidth={10} />
        <text y={26} textAnchor="middle" fontFamily="BlackHanSans" fontSize={76} fill={c}>{t}</text>
      </g>
    ))}
    <text x={540} y={1230} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill={NAVY} opacity={sp(g, W(CTA, "중요한가요", 46))}>💬 댓글로 투표!</text>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: pRead, el: (g) => <Stopwatch g={g} /> },
  { from: pRead, to: I2.from, el: (g) => <Scan g={g} /> },
  { from: I2.from, to: TW.from, el: (g) => <Makeover g={g} /> },
  { from: TW.from, to: pTop - 4, el: (g) => <World g={g} /> },
  { from: pTop - 4, to: I3.from, el: (g) => <Podium g={g} /> },
  { from: I3.from, to: CTA.from, el: (g) => <Today g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>여자가 남자 볼 때</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 66 }}>진짜 1위는?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>여자가 남자 볼 때</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 120 }}>1위는?</Stroked>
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

export const FirstLook: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff0f4" }}>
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
    <Flash at={[pNo, pKind]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="잡학" light />
    <Audio src={staticFile("firstlook/mix.wav")} />
  </AbsoluteFill>
);
