import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Check, Rings, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/shoe/timeline.json";

// dissolve-through style (skill 0-7): 12 shots, 9 scene types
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
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", SHOE = "#ffffff", SOLE = "#2b2f36", ACC = "#ff6b2c", LACE = "#3b6fd8";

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

// sneaker side view, toe to the right. top extra eyelet at TOP
const EYES = [[700, 905], [655, 860], [610, 815], [565, 770], [520, 725]];
export const TOP = { x: 470, y: 690 };
export const ShoeSide: React.FC<{ glow?: number; loop?: number; children?: React.ReactNode }> = ({ glow = 0, loop = 0, children }) => (
  <g>
    {/* sole */}
    <path d="M180 1010 Q170 1080 260 1090 L900 1090 Q990 1085 985 1020 L960 990 L200 990Z" fill={SOLE} />
    <path d="M200 990 L960 990 L985 1020 Q990 1050 960 1060 L230 1060 Q180 1050 180 1010Z" fill="#e9e9e9" />
    {/* upper */}
    <path d="M210 1000 Q190 820 260 700 Q300 640 380 650 L470 660 Q560 760 700 860 Q860 920 960 990 L210 1000Z" fill={SHOE} stroke="#c9ccd1" strokeWidth={6} />
    <path d="M210 1000 Q200 880 250 790 L300 800 Q280 900 300 1000Z" fill={ACC} />
    <path d="M380 650 Q330 600 400 590 L480 640 L470 660Z" fill="#dfe2e6" stroke="#c9ccd1" strokeWidth={5} />
    <path d="M520 900 Q640 860 760 960" fill="none" stroke={ACC} strokeWidth={22} strokeLinecap="round" />
    {/* lace zigzag */}
    {EYES.slice(0, -1).map(([x, y], i) => <line key={i} x1={x} y1={y} x2={EYES[i + 1][0] + 30} y2={EYES[i + 1][1] - 20} stroke={LACE} strokeWidth={12} strokeLinecap="round" />)}
    {EYES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={13} fill="#fff" stroke="#8a9099" strokeWidth={5} />)}
    {/* top extra eyelet */}
    {glow > 0 && <circle cx={TOP.x} cy={TOP.y} r={40} fill="#ffe27a" opacity={0.55 * glow} />}
    <circle cx={TOP.x} cy={TOP.y} r={14} fill="#fff" stroke="#8a9099" strokeWidth={5} />
    {loop > 0 && <path d={`M520 725 Q${470 - 40 * loop} ${660 - 30 * loop} ${TOP.x} ${TOP.y}`} fill="none" stroke={LACE} strokeWidth={12} strokeLinecap="round" strokeDasharray={300} strokeDashoffset={300 * (1 - loop)} />}
    {loop > 0.9 && <path d="M520 725 Q560 650 600 620" fill="none" stroke={LACE} strokeWidth={12} strokeLinecap="round" />}
    {children}
  </g>
);
// cutaway: foot inside the shoe; heel lift in px
const Foot: React.FC<{ lift: number }> = ({ lift }) => (
  <g transform={`translate(0 ${-lift})`}>
    <path d="M250 985 Q240 880 300 830 Q340 800 420 800 L430 600 L560 600 L560 780 Q700 880 900 960 Q950 985 900 995 L260 995Z" fill="#f2c9a0" stroke="#c9946a" strokeWidth={5} />
  </g>
);

// top-down lacing board: two columns, top extra eyelets
const LX = 450, RX = 630, ROWS = [1120, 1020, 920, 820, 720];
const TOPY = 620;
const Board: React.FC<{ step: number; k: number }> = ({ step, k }) => {
  const loopR = 34;
  const lx = LX - 50, rx = RX + 50;
  return (
    <g>
      <path d={`M${LX - 140} 1220 Q${LX - 170} 800 ${LX - 90} ${TOPY - 60} L${RX + 90} ${TOPY - 60} Q${RX + 170} 800 ${RX + 140} 1220Z`} fill={SHOE} stroke="#c9ccd1" strokeWidth={6} />
      <rect x={LX + 20} y={TOPY - 40} width={RX - LX - 40} height={600} rx={30} fill="#eef0f3" />
      {/* criss-cross laces up to last row */}
      {ROWS.slice(0, -1).map((y, i) => (
        <g key={i}>
          <line x1={LX} y1={y} x2={RX} y2={ROWS[i + 1]} stroke={LACE} strokeWidth={12} strokeLinecap="round" />
          <line x1={RX} y1={y} x2={LX} y2={ROWS[i + 1]} stroke={LACE} strokeWidth={12} strokeLinecap="round" />
        </g>
      ))}
      {[...ROWS, TOPY].map((y) => [LX, RX].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r={14} fill="#fff" stroke="#8a9099" strokeWidth={5} />))}
      {/* step 1: same-side loops into top eyelets */}
      {step >= 1 && (
        <g>
          <path d={`M${LX} ${ROWS[4]} Q${lx - 20} ${(ROWS[4] + TOPY) / 2} ${LX} ${TOPY}`} fill="none" stroke={LACE} strokeWidth={12} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - (step > 1 ? 1 : k))} />
          <path d={`M${RX} ${ROWS[4]} Q${rx + 20} ${(ROWS[4] + TOPY) / 2} ${RX} ${TOPY}`} fill="none" stroke={LACE} strokeWidth={12} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - (step > 1 ? 1 : k))} />
          {(step > 1 || k > 0.8) && (
            <g fill="none" stroke={LACE} strokeWidth={12}>
              <ellipse cx={lx} cy={(ROWS[4] + TOPY) / 2} rx={loopR * (step === 3 ? 1 - 0.6 * k : 1)} ry={loopR} />
              <ellipse cx={rx} cy={(ROWS[4] + TOPY) / 2} rx={loopR * (step === 3 ? 1 - 0.6 * k : 1)} ry={loopR} />
            </g>
          )}
        </g>
      )}
      {/* step 2: ends cross through opposite loops */}
      {step >= 2 && (
        <g fill="none" stroke="#e8a21f" strokeWidth={12} strokeLinecap="round" strokeDasharray={700} strokeDashoffset={700 * (1 - (step > 2 ? 1 : k))}>
          <path d={`M${LX} ${TOPY} Q${(LX + RX) / 2} ${TOPY - 40} ${rx} ${(ROWS[4] + TOPY) / 2} L${rx + 40} ${ROWS[4] + 120}`} />
          <path d={`M${RX} ${TOPY} Q${(LX + RX) / 2} ${TOPY - 40} ${lx} ${(ROWS[4] + TOPY) / 2} L${lx - 40} ${ROWS[4] + 120}`} />
        </g>
      )}
      {/* step 3: bow */}
      {step === 3 && k > 0.6 && (
        <g transform={`translate(${(LX + RX) / 2} ${TOPY - 70}) scale(${lin(k, 0.6, 1)})`} fill="none" stroke={LACE} strokeWidth={14}>
          <ellipse cx={-60} cy={0} rx={60} ry={30} />
          <ellipse cx={60} cy={0} rx={60} ry={30} />
          <circle r={16} fill={LACE} />
        </g>
      )}
    </g>
  );
};
const StepBadge: React.FC<{ n: number; s: number }> = ({ n, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(170 520) scale(${s})`}>
      <circle r={70} fill={NAVY} stroke="#fff" strokeWidth={8} />
      <text y={30} textAnchor="middle" fontFamily="BlackHanSans" fontSize={90} fill="#fff">{n}</text>
    </g>
  );

// ---------- shots ----------
const pHole = W(HOOK, "구멍", 37), pNo = W(HOOK, "아닙니다", 64);
const Hook: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#e9f1f8" b="#cfdde9" />
    <g transform={`translate(${TOP.x} ${TOP.y + 150}) scale(${1.25 + 0.55 * ease(g, 0, 50)}) translate(${-TOP.x} ${-TOP.y})`}>
      <ShoeSide glow={g >= pHole ? 0.6 + 0.4 * Math.sin(g / 3) : 0} />
    </g>
    <Rings x={TOP.x} y={TOP.y + 150} f={g} a={pHole} />
    <Tag x={800} y={560} text="장식?" s={g >= W(HOOK, "장식이", 55) ? sp(g, W(HOOK, "장식이", 55)) : 0} color="#5b636d" size={54} rot={-6} />
    <XMark x={820} y={760} s={g >= pNo ? sp(g, pNo, 8) * 1.3 : 0} />
  </svg>
);
const Rack: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#f4efe6" b="#e4dccd" />
    {[0, 1].map((r) => (
      <g key={r}>
        <rect x={40} y={760 + r * 380} width={1000} height={26} rx={8} fill="#b98b5e" />
        {[0, 1].map((c) => (
          <g key={c} transform={`translate(${-40 + c * 500} ${215 + r * 380}) scale(0.5)`}>
            <ShoeSide />
            <circle cx={TOP.x} cy={TOP.y} r={40} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="10 10" opacity={sp(g, I1.from + 8 + (r * 2 + c) * 5)} />
          </g>
        ))}
      </g>
    ))}
    <Tag x={540} y={1240} text="다들 비워 둠" s={sp(g, W(I1, "비워", 38))} color={NAVY} size={56} />
  </svg>
);
const pBob = W(I2, "들썩이면서", 53), pBlister = W(I2, "물집이", 81);
const Lift: React.FC<{ g: number }> = ({ g }) => {
  const lift = g >= W(I2, "뒤꿈치가", 37) ? Math.max(0, Math.sin(g / 4)) * 50 : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#e9f1f8" b="#cfdde9" />
      <g transform="translate(-20 60)">
        <g opacity={0.35}><ShoeSide /></g>
        <Foot lift={lift} />
        <path d="M210 1000 Q190 820 260 700 Q300 640 380 650" fill="none" stroke="#c9ccd1" strokeWidth={10} />
        <path d="M210 1000 Q200 880 250 790 L300 800 Q280 900 300 1000Z" fill={ACC} opacity={0.6} />
      </g>
      {g >= pBob - 10 && [0, 1].map((i) => <path key={i} d={`M${160 + i * 60} 840 v-100 m-24 26 l24 -26 l24 26 M${160 + i * 60} 900 v100 m-24 -26 l24 26 l24 -26`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.5 + 0.5 * Math.sin(g / 3)} />)}
      <Tag x={330} y={560} text="들썩들썩" s={sp(g, pBob)} size={58} rot={-5} />
    </svg>
  );
};
const Blister: React.FC<{ g: number }> = ({ g }) => {
  const b = ease(g, pBlister - 4, pBlister + 20);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#fdf0ec" b="#f4dbd3" />
      <path d="M140 1200 Q100 800 300 620 Q460 500 620 560 L700 1200Z" fill="#f2c9a0" stroke="#c9946a" strokeWidth={8} />
      <ellipse cx={360} cy={860} rx={110 * b} ry={80 * b} fill="#ffb0a3" stroke={RED} strokeWidth={6} opacity={b} />
      <ellipse cx={330} cy={830} rx={30 * b} ry={20 * b} fill="#fff" opacity={0.7 * b} />
      <Tag x={700} y={700} text="물집!" s={sp(g, pBlister + 4)} size={66} rot={-6} />
      <XMark x={820} y={1000} s={sp(g, W(I2, "쉽습니다", 103), 8)} />
    </svg>
  );
};
const pReveal = W(TW, "뒤꿈치를", 34), pLock = W(TW, "힐락", 94);
const Spot: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#0b1020" />
    <g transform={`translate(${TOP.x} ${TOP.y + 150}) scale(2) translate(${-TOP.x} ${-TOP.y})`}><ShoeSide glow={1} /></g>
    <defs>
      <radialGradient id="ssp" cx="43%" cy="44%" r="20%">
        <stop offset="0%" stopColor="rgba(0,0,0,0)" />
        <stop offset={`${40 + 20 * lin(g, TW.from, TW.from + 14)}%`} stopColor="rgba(0,0,0,0)" />
        <stop offset="100%" stopColor="rgba(5,8,15,0.95)" />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#ssp)" />
    <text x={780} y={700} textAnchor="middle" fontFamily="BlackHanSans" fontSize={200} fill="#fff" opacity={sp(g, TW.from + 4)}>?</text>
  </svg>
);
const Reveal: React.FC<{ g: number }> = ({ g }) => {
  const loop = ease(g, pReveal, pReveal + 24);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eaf8ee" b="#cfeedc" />
      <g transform="translate(540 900) scale(1.25) translate(-560 -850)">
        <g opacity={0.35}><ShoeSide loop={loop} /></g>
        <Foot lift={0} />
        <ShoeSide loop={loop} />
      </g>
      {g >= W(TW, "꽉", 56) && [0, 1, 2].map((i) => <path key={i} d={`M${330 + ((g * 2) % 20)} ${760 + i * 70} h-90 m26 -24 l-26 24 l26 24`} fill="none" stroke={GREEN} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={sp(g, W(TW, "꽉", 56) + i * 3)} />)}
      <Tag x={540} y={1250} text="힐락(Heel Lock)!" s={sp(g, pLock)} color={GREEN} size={60} />
      <Check x={860} y={560} s={sp(g, pLock + 6, 9)} />
    </svg>
  );
};
const p2 = W(I3, "끈을", 81) + 0, p3 = W(I3, "아래로", 146);
// "끈을" appears twice; find the second occurrence
const p2b = (() => { const ws = I3.words.filter((w) => w.text.startsWith("끈을")); return ws[1] ? I3.from + Math.round((ws[1].startMs / 1000) * 30) : p2; })();
const Step: React.FC<{ g: number; n: number; a: number; b: number }> = ({ g, n, a, b }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#f3f6fa" b="#dde5ee" />
    <g transform={`translate(540 880) scale(1.15) translate(-540 -880)`}>
      <Board step={n} k={ease(g, a + 4, b - 6)} />
    </g>
    <StepBadge n={n} s={sp(g, a)} />
    <Tag x={760} y={520} text={["", "같은 쪽 고리", "반대쪽 고리로", "당겨서 묶기"][n]} s={sp(g, a + 4)} color={NAVY} size={46} />
    {n === 3 && <Check x={880} y={1140} s={sp(g, W(I3, "끝", 176), 9)} />}
  </svg>
);
const pTight = W(I4, "세게", 22), pFinger = W(I4, "손가락", 77);
const Tight: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fdf0ec" b="#f4dbd3" />
    <g transform="translate(540 900) scale(1.25) translate(-560 -850)">
      <Foot lift={0} />
      <ShoeSide loop={1} />
    </g>
    {g >= pTight + 6 && [0, 1, 2, 3].map((i) => <path key={i} d={`M${560 + i * 50} ${640 - i * 10} l20 -60 l-30 0 l20 -50`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(g / 2 + i)} />)}
    <Tag x={760} y={460} text="아야! 발등" s={sp(g, W(I4, "발등이", 43))} size={56} rot={-5} />
    <XMark x={300} y={560} s={sp(g, W(I4, "아프니까", 55), 8)} />
  </svg>
);
const Finger: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pFinger, pFinger + 20);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eaf8ee" b="#cfeedc" />
      <g transform="translate(540 900) scale(1.1) translate(-540 -880)"><Board step={3} k={1} /></g>
      <g transform={`translate(${540} ${380 + 180 * k}) rotate(8)`}>
        <rect x={-36} y={-200} width={72} height={240} rx={36} fill="#f2c9a0" stroke="#c9946a" strokeWidth={5} />
        <ellipse cx={0} cy={22} rx={24} ry={14} fill="#f7dcc0" />
      </g>
      <Tag x={540} y={1260} text="손가락 1개 OK" s={sp(g, W(I4, "들어갈", 95))} color={GREEN} size={56} />
      <Check x={860} y={560} s={sp(g, W(I4, "정도로만요", 105), 9)} />
    </svg>
  );
};
const Closet: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#f4efe6" b="#e4dccd" />
    <rect x={100} y={420} width={880} height={860} rx={20} fill="#c69a6b" stroke="#8a6440" strokeWidth={8} />
    {[0, 1, 2].map((r) => <rect key={r} x={120} y={680 + r * 260} width={840} height={20} fill="#8a6440" />)}
    {[0, 1, 2].map((r) => [0, 1].map((c) => (
      <g key={`${r}${c}`} transform={`translate(${70 + c * 410} ${360 + r * 260}) scale(0.34)`}><ShoeSide loop={c === 1 && r === 1 ? 1 : 0} glow={c === 1 && r === 1 ? 1 : 0} /></g>
    )))}
    <Tag x={540} y={400} text="지금 해 보기!" s={sp(g, CTA.from + 4)} size={62} rot={-4} />
    <g transform="translate(540 1460)" opacity={sp(g, W(CTA, "운동하는", 67))}>
      <rect x={-170} y={-60} width={340} height={120} rx={30} fill="#fff" stroke={NAVY} strokeWidth={6} />
      <text y={16} textAnchor="middle" fontFamily="BlackHanSans" fontSize={42} fill={NAVY}>📤 친구에게</text>
    </g>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: I2.from, el: (g) => <Rack g={g} /> },
  { from: I2.from, to: pBlister - 6, el: (g) => <Lift g={g} /> },
  { from: pBlister - 6, to: TW.from, el: (g) => <Blister g={g} /> },
  { from: TW.from, to: pReveal, el: (g) => <Spot g={g} /> },
  { from: pReveal, to: I3.from, el: (g) => <Reveal g={g} /> },
  { from: I3.from, to: p2b, el: (g) => <Step g={g} n={1} a={I3.from} b={p2b} /> },
  { from: p2b, to: p3, el: (g) => <Step g={g} n={2} a={p2b} b={p3} /> },
  { from: p3, to: I4.from, el: (g) => <Step g={g} n={3} a={p3} b={I4.from + 6} /> },
  { from: I4.from, to: pFinger - 4, el: (g) => <Tight g={g} /> },
  { from: pFinger - 4, to: CTA.from, el: (g) => <Finger g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Closet g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>운동화 맨 위 구멍,</Stroked>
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
      <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>운동화 맨 위 구멍</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 116 }}>장식 아닙니다</Stroked>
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

export const Shoe: React.FC = () => (
  <AbsoluteFill style={{ background: "#e9f1f8" }}>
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
    <Flash at={[pNo, pLock]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="생활 속 비밀" light />
    <Audio src={staticFile("shoe/mix.wav")} />
  </AbsoluteFill>
);
