import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Rings, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/crown/timeline.json";

// growth rules (skill 0-9): 26 s, camera already tilting up at frame 0, short outro
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), TW = S("twist"), I2 = S("item", 2), I3 = S("item", 3), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", GOLD = "#e8b23a", STEEL = "#6d7782";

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

// apartment slab: roof at y=0, width 400 centered at x=0, extends down
export const Slab: React.FC<{ floors?: number; lit?: number }> = ({ floors = 30, lit = 0 }) => (
  <g>
    <rect x={-200} y={0} width={400} height={floors * 44} fill="#eef0f3" stroke="#9aa3ad" strokeWidth={5} />
    {Array.from({ length: floors }).map((_, r) => Array.from({ length: 5 }).map((_, c) => (
      <rect key={`${r}-${c}`} x={-180 + c * 74} y={12 + r * 44} width={56} height={24} rx={3} fill={lit > 0 && (r * 7 + c * 3) % 5 < 3 ? "#ffd36b" : "#a9c7e6"} />
    )))}
  </g>
);
// crown on top of slab: h = height (px), xray 0..1 (panels fade, lattice shows)
export const Crown: React.FC<{ h?: number; xray?: number; style?: number; glow?: number }> = ({ h = 220, xray = 0, style = 0, glow = 0 }) => {
  const top = -h;
  return (
    <g>
      {glow > 0 && <ellipse cx={0} cy={top / 2} rx={300} ry={h / 2 + 80} fill="#fff3b0" opacity={0.6 * glow} />}
      {/* steel lattice (always there, visible when xray) */}
      <g stroke={STEEL} strokeWidth={6} opacity={0.25 + 0.75 * xray}>
        {[-180, -90, 0, 90, 180].map((x) => <line key={x} x1={x} y1={0} x2={x} y2={top + 30} />)}
        {Array.from({ length: 4 }).map((_, i) => <line key={i} x1={-180} y1={(top * (i + 1)) / 5} x2={180} y2={(top * (i + 1)) / 5} />)}
        {[-180, -90, 0, 90].map((x, i) => <line key={i} x1={x} y1={0} x2={x + 90} y2={top / 2} />)}
      </g>
      {/* decorative panels */}
      <g opacity={1 - 0.85 * xray}>
        {style === 0 && <path d={`M-200 0 L-200 ${top * 0.55} L-130 ${top} L-70 ${top * 0.6} L0 ${top - 30} L70 ${top * 0.6} L130 ${top} L200 ${top * 0.55} L200 0Z`} fill={GOLD} stroke="#a37620" strokeWidth={6} />}
        {style === 1 && <path d={`M-200 0 L-200 ${top * 0.7} Q0 ${top - 60} 200 ${top * 0.7} L200 0Z`} fill="#7bb0e0" stroke="#3e78b0" strokeWidth={6} />}
        {style === 2 && <path d={`M-200 0 L-160 ${top} L160 ${top} L200 0Z`} fill="#e07b7b" stroke="#a84848" strokeWidth={6} />}
        {style === 0 && Array.from({ length: 4 }).map((_, i) => <rect key={i} x={-150 + i * 80} y={top * 0.45} width={40} height={-top * 0.3} rx={20} fill="#fff6dd" opacity={0.7} />)}
      </g>
    </g>
  );
};
const Sky: React.FC<{ dusk?: number }> = ({ dusk = 0 }) => <Bg a={dusk ? "#2a3560" : "#9fd0f5"} b={dusk ? "#f0956a" : "#e6f4ff"} />;

// ---------- shots ----------
const pCrown = W(HOOK, "왕관", 35), pWhat = W(HOOK, "뭐가", 61);
const Hook: React.FC<{ g: number }> = ({ g }) => {
  const t = ease(g, 0, 40);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Sky />
      <g transform={`translate(540 ${-300 + 1180 * t}) scale(${1.1 + 0.3 * t})`}>
        <Slab />
        <Crown glow={g >= pCrown ? 0.5 + 0.5 * Math.sin(g / 3) : 0} />
      </g>
      <Rings x={540} y={720} f={g} a={pCrown} />
      <text x={870} y={700} textAnchor="middle" fontFamily="BlackHanSans" fontSize={190} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, pWhat)}>?</text>
    </svg>
  );
};
const pElev = W(I1, "엘리베이터", 36), pTank = W(I1, "물탱크를", 69), pCover = W(I1, "가리는", 87);
const OldRoof: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#f1ece2" b="#ddd3c2" />
    <g transform="translate(540 1180)">
      <Slab floors={6} />
      {/* rooftop box (cutaway) */}
      <rect x={-200} y={-380} width={400} height={380} fill="#fff" stroke="#9aa3ad" strokeWidth={6} />
      <g opacity={sp(g, pElev)} transform="translate(-90 -200)">
        <circle r={70} fill="#c9ced6" stroke={STEEL} strokeWidth={8} />
        {Array.from({ length: 8 }).map((_, i) => <rect key={i} x={-10} y={-88} width={20} height={26} fill={STEEL} transform={`rotate(${i * 45 + g * 3})`} />)}
        <line x1={0} y1={70} x2={0} y2={200} stroke="#333" strokeWidth={6} />
      </g>
      <g opacity={sp(g, pTank)} transform="translate(100 -210)">
        <rect x={-70} y={-110} width={140} height={200} rx={20} fill="#5aa3e0" stroke="#2f6fb0" strokeWidth={6} />
        <rect x={-70} y={-20 - 10 * Math.sin(g / 8)} width={140} height={110 + 10 * Math.sin(g / 8)} rx={10} fill="#3d86c6" />
      </g>
      <g opacity={1 - 0.8 * lin(g, pElev - 6, pElev + 4)}><rect x={-200} y={-380} width={400} height={380} fill="#d9dcd6" stroke="#9aa3ad" strokeWidth={6} /></g>
      <g opacity={sp(g, pCover)}><rect x={-215} y={-395} width={430} height={410} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="22 14" /></g>
    </g>
    <Tag x={290} y={560} text="⚙ 기계실" s={sp(g, pElev)} color={NAVY} size={48} />
    <Tag x={790} y={560} text="💧 물탱크" s={sp(g, pTank)} color="#2f6fb0" size={48} />
    <Tag x={540} y={1250} text="가리는 덮개" s={sp(g, pCover)} size={54} />
  </svg>
);
const pEmpty = W(TW, "아무것도", 60), pSteel = W(TW, "철골", 91);
const XRay: React.FC<{ g: number }> = ({ g }) => {
  const x = ease(g, TW.from + 6, pEmpty);
  const scanY = 300 + ((g - TW.from) * 18) % 900;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <rect x={-300} y={-300} width={1680} height={2520} fill={x > 0.2 ? "#0e1a2b" : "#9fd0f5"} />
      <g transform="translate(540 1130) scale(1.6)">
        <Slab floors={8} />
        <Crown xray={x} h={300} />
        {x > 0.7 && <g opacity={lin(x, 0.7, 1)}>
          <g transform="translate(-60 -150)" opacity={0.6}><circle r={30} fill="none" stroke="#9aa3ad" strokeWidth={5} strokeDasharray="6 6" /></g>
          <g transform="translate(60 -150)" opacity={0.6}><rect x={-30} y={-40} width={60} height={80} fill="none" stroke="#9aa3ad" strokeWidth={5} strokeDasharray="6 6" /></g>
        </g>}
      </g>
      {g < pEmpty && <rect x={100} y={scanY} width={880} height={8} fill="#7ef0ff" opacity={0.8} />}
      <g opacity={sp(g, pEmpty)}><XMark x={440} y={890} s={0.7} /><XMark x={640} y={890} s={0.7} /></g>
      <Tag x={540} y={500} text="텅 빈 철골!" s={sp(g, pSteel)} size={66} rot={-4} />
    </svg>
  );
};
const pSign = W(I2, "간판이자", 55), pBrand = W(I2, "건설사의", 82);
const Skyline: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Sky dusk={1} />
    {[[-80, 0.5, 1], [180, 0.62, 2], [540, 0.8, 0], [880, 0.6, 1], [1120, 0.5, 2]].map(([x, s, st], i) => (
      <g key={i} transform={`translate(${x} ${1260 - 900 * s}) scale(${s})`}>
        <Slab lit={1} />
        <Crown style={st} glow={i === 2 ? sp(g, pSign) : 0} />
        {i === 2 && <g opacity={sp(g, pBrand)}><circle cx={0} cy={-120} r={56} fill="#fff" stroke={NAVY} strokeWidth={8} /><text y={-98} textAnchor="middle" fontFamily="BlackHanSans" fontSize={64} fill={NAVY}>A</text></g>}
      </g>
    ))}
    <rect x={-300} y={1250} width={1680} height={1300} fill="#1a2235" />
    <Tag x={540} y={470} text="우리 단지 간판" s={sp(g, pSign)} color={GOLD} size={56} />
    <Tag x={540} y={1180} text="건설사의 얼굴" s={sp(g, pBrand)} color={NAVY} size={50} />
  </svg>
);
const p12 = W(I3, "12미터까지는", 37), pNot = W(I3, "안", 87), pBig = W(I3, "최대한", 129);
const Height: React.FC<{ g: number }> = ({ g }) => {
  const h = 240 + 120 * ease(g, pBig - 4, pBig + 24);
  const top = 1000 - h;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <g transform="translate(480 1000)"><Slab floors={8} /><Crown h={h} /></g>
      {/* 12m dimension */}
      <g opacity={sp(g, p12)}>
        <line x1={760} y1={1000} x2={760} y2={top} stroke={RED} strokeWidth={8} />
        <line x1={730} y1={1000} x2={790} y2={1000} stroke={RED} strokeWidth={8} />
        <line x1={730} y1={top} x2={790} y2={top} stroke={RED} strokeWidth={8} />
        <text x={800} y={(1000 + top) / 2 + 20} fontFamily="BlackHanSans" fontSize={70} fill={RED}>12m</text>
      </g>
      <Tag x={540} y={470} text="높이 계산에서 빠짐*" s={sp(g, pNot)} color={NAVY} size={46} />
      <Tag x={480} y={1250} text="⬆ 법 안에서 최대한" s={sp(g, pBig)} color={GREEN} size={48} />
      <text x={540} y={1130} textAnchor="middle" fontFamily="BlackHanSans" fontSize={30} fill="#5b636d" opacity={sp(g, pNot + 10)}>*면적 등 조건 충족 시</text>
    </svg>
  );
};
const Poll: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Sky dusk={1} />
    {[0, 1, 2].map((st) => (
      <g key={st} transform={`translate(${220 + st * 320} 980) scale(${0.42 * sp(g, CTA.from + 2 + st * 5)})`}>
        <Slab floors={14} lit={1} />
        <Crown style={st} />
      </g>
    ))}
    <rect x={-300} y={1250} width={1680} height={1300} fill="#1a2235" />
    <g transform="translate(540 480)" opacity={sp(g, CTA.from + 16)}>
      <rect x={-300} y={-64} width={600} height={128} rx={32} fill="#fff" stroke={NAVY} strokeWidth={6} />
      <text y={18} textAnchor="middle" fontFamily="BlackHanSans" fontSize={46} fill={NAVY}>💬 우리 아파트 꼭대기는?</text>
    </g>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: TW.from, el: (g) => <OldRoof g={g} /> },
  { from: TW.from, to: I2.from, el: (g) => <XRay g={g} /> },
  { from: I2.from, to: I3.from, el: (g) => <Skyline g={g} /> },
  { from: I3.from, to: CTA.from, el: (g) => <Height g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>아파트 꼭대기 왕관,</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>안에 뭐가 있을까?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>아파트 꼭대기</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 116 }}>왕관의 정체</Stroked>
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

export const CrownShort: React.FC = () => (
  <AbsoluteFill style={{ background: "#9fd0f5" }}>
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
    <Flash at={[pEmpty]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="건축 비밀" light />
    <Audio src={staticFile("crown/mix.wav")} />
  </AbsoluteFill>
);
