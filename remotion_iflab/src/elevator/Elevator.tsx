import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import timeline from "../../public/elevator/timeline.json";

// 10 shots / 8 scene types: interior front, mirror push-in, top-down plan, side section,
// spotlight, reflected sight line, mirror POV with doors, before/after split, etiquette scene.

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
const RED = "#e8473a", GREEN = "#2f9e44", NAVY = "#1d2b4f", STEEL = "#c9d0d8", STEEL_D = "#9aa5b1";

// ---------- shared art ----------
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
const XMark: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={70} fill={RED} stroke="#fff" strokeWidth={9} />
      <path d="M-28 -28 L28 28 M28 -28 L-28 28" stroke="#fff" strokeWidth={16} strokeLinecap="round" />
    </g>
  );
const Check: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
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

// person seen from behind / front
const Person: React.FC<{ x: number; y: number; s?: number; body?: string; back?: boolean; arm?: number }> = ({ x, y, s = 1, body = "#4c7bd9", back, arm = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-34} y={-170} width={28} height={170} rx={12} fill="#3a4250" />
    <rect x={6} y={-170} width={28} height={170} rx={12} fill="#3a4250" />
    <rect x={-60} y={-360} width={120} height={200} rx={44} fill={body} />
    <g transform={`rotate(${-40 - 90 * arm} 50 -330)`}><rect x={40} y={-340} width={26} height={150} rx={13} fill={body} /></g>
    <rect x={-66} y={-340} width={26} height={150} rx={13} fill={body} />
    <circle cx={0} cy={-410} r={56} fill="#f2c9a0" />
    <path d={back ? "M-58 -410 Q-60 -480 0 -476 Q60 -480 58 -410 Q58 -380 40 -366 L-40 -366 Q-58 -380 -58 -410Z" : "M-56 -420 Q-54 -478 0 -476 Q54 -478 56 -420 Q30 -446 -56 -420Z"} fill="#2b2b2b" />
    {!back && <><circle cx={-20} cy={-410} r={6} fill="#222" /><circle cx={20} cy={-410} r={6} fill="#222" /><path d="M-16 -384 Q0 -372 16 -384" stroke="#222" strokeWidth={5} fill="none" /></>}
  </g>
);

// wheelchair, side view, facing right (+1) or left (-1)
const ChairSide: React.FC<{ x: number; y: number; s?: number; dir?: number; turn?: number }> = ({ x, y, s = 1, dir = 1, turn = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
    <circle cx={-20} cy={-90} r={90} fill="none" stroke="#2b2f36" strokeWidth={16} />
    <circle cx={-20} cy={-90} r={60} fill="none" stroke="#8e98a3" strokeWidth={6} />
    <circle cx={-20} cy={-90} r={10} fill="#2b2f36" />
    <circle cx={110} cy={-24} r={24} fill="none" stroke="#2b2f36" strokeWidth={10} />
    <path d="M-80 -200 L-60 -60 M-70 -140 L100 -140 L110 -50 M100 -140 L130 -40" stroke="#4b5563" strokeWidth={12} fill="none" strokeLinecap="round" />
    {/* rider */}
    <rect x={-60} y={-160} width={150} height={40} rx={14} fill="#3a4250" />
    <rect x={70} y={-160} width={36} height={110} rx={14} fill="#3a4250" />
    <rect x={-70} y={-320} width={100} height={170} rx={40} fill="#f0a63a" />
    <g transform={`rotate(${-turn * 70} -20 -370)`}>
      <circle cx={-20} cy={-370} r={48} fill="#f2c9a0" />
      <path d="M-68 -376 Q-66 -428 -20 -424 Q26 -428 28 -380 Q0 -400 -68 -376Z" fill="#6e4826" />
      <circle cx={8} cy={-372} r={6} fill="#222" />
    </g>
    <rect x={0} y={-270} width={90} height={26} rx={13} fill="#f0a63a" />
  </g>
);

// wheelchair, top view
const ChairTop: React.FC<{ x: number; y: number; r: number; s?: number }> = ({ x, y, r, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-95} y={-70} width={22} height={150} rx={10} fill="#2b2f36" />
    <rect x={73} y={-70} width={22} height={150} rx={10} fill="#2b2f36" />
    <rect x={-70} y={-60} width={140} height={130} rx={20} fill="#4b5563" />
    <rect x={-50} y={70} width={100} height={60} rx={12} fill="#6b7280" />
    <ellipse cx={0} cy={-20} rx={70} ry={50} fill="#f0a63a" />
    <circle cx={0} cy={-30} r={38} fill="#6e4826" />
    <rect x={-30} y={20} width={20} height={90} rx={10} fill="#3a4250" />
    <rect x={10} y={20} width={20} height={90} rx={10} fill="#3a4250" />
  </g>
);

// elevator interior seen from the doors
const Interior: React.FC<{ f: number; mirrorGlow?: number; reflect?: React.ReactNode; children?: React.ReactNode }> = ({ f, mirrorGlow = 0, reflect, children }) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#b9c2cc" />
    {/* side walls */}
    <polygon points="0,300 260,470 260,1110 0,1360" fill="#d3d9e0" />
    <polygon points="1080,300 820,470 820,1110 1080,1360" fill="#c8cfd7" />
    <polygon points="0,300 1080,300 820,470 260,470" fill="#eef1f4" />
    <polygon points="0,1360 1080,1360 820,1110 260,1110" fill="#8a7768" />
    {[350, 540, 730].map((x) => <rect key={x} x={x - 60} y={360} width={120} height={22} rx={11} fill="#fffbe0" />)}
    {/* back wall = mirror */}
    <rect x={260} y={470} width={560} height={640} fill="#dfe9f2" />
    <defs>
      <clipPath id="mir"><rect x={300} y={500} width={480} height={520} rx={6} /></clipPath>
      <linearGradient id="mirG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e9f5ff" />
        <stop offset="100%" stopColor="#b8d2e6" />
      </linearGradient>
    </defs>
    <rect x={300} y={500} width={480} height={520} rx={6} fill="url(#mirG)" stroke="#8fa7bb" strokeWidth={8} />
    <g clipPath="url(#mir)">
      {reflect}
      {[0, 1].map((i) => <rect key={i} x={340 + i * 160 + ((f * 2) % 40)} y={480} width={40} height={600} fill="#fff" opacity={0.3} transform={`skewX(-20)`} />)}
    </g>
    {mirrorGlow > 0 && <rect x={290} y={490} width={500} height={540} rx={10} fill="none" stroke="#ffd400" strokeWidth={14} opacity={mirrorGlow} />}
    {/* handrail */}
    <rect x={260} y={880} width={560} height={18} rx={9} fill={STEEL_D} />
    {children}
  </g>
);

// side cross-section of the car: door on the left, back wall (mirror) on the right
const Section: React.FC<{ f: number; mirror?: boolean; dark?: number; children?: React.ReactNode }> = ({ mirror = true, dark = 0, children }) => (
  <g>
    <Bg a="#eef4fa" b="#dbe5ef" />
    <rect x={120} y={420} width={840} height={760} fill="#f4f6f8" stroke="#5b636d" strokeWidth={14} />
    <rect x={120} y={1180} width={840} height={30} fill="#8a7768" />
    {/* door (left wall) */}
    <rect x={106} y={520} width={28} height={660} fill="#9aa5b1" />
    <text x={70} y={860} fontFamily="BlackHanSans" fontSize={40} fill={NAVY} transform="rotate(-90 70 860)" textAnchor="middle">문</text>
    {/* mirror on back wall */}
    {mirror && <rect x={930} y={560} width={24} height={420} fill="#9fd3f5" stroke="#5aa0cc" strokeWidth={4} />}
    {mirror && <text x={1010} y={780} fontFamily="BlackHanSans" fontSize={40} fill={NAVY} transform="rotate(90 1010 780)" textAnchor="middle">거울</text>}
    {dark > 0 && <rect x={134} y={434} width={360} height={746} fill="#0b1020" opacity={0.75 * dark} />}
    {children}
  </g>
);

// ---------- scenes ----------
const pNo = W(HOOK, "아닙니다", 72), pWhy = W(HOOK, "진짜", 99);
const Hook: React.FC<{ g: number }> = ({ g }) => {
  const z = 1 + 0.5 * ease(g, pWhy, pWhy + 30);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform={`translate(540 760) scale(${z}) translate(-540 -760)`}>
        <Interior f={g} mirrorGlow={g >= pWhy ? 0.6 + 0.4 * Math.sin(g / 3) : 0} reflect={<Person x={450} y={1120} s={0.85} body="#59b36a" arm={0.5 + 0.5 * Math.sin(g / 5)} />}>
          <Person x={330} y={1440} s={1.25} body="#59b36a" back arm={0.5 + 0.5 * Math.sin(g / 5)} />
        </Interior>
      </g>
      <XMark x={830} y={560} s={g >= pNo && g < pWhy ? sp(g, pNo, 8) * 1.3 : 0} />
      {g >= pWhy && <text x={540} y={700} textAnchor="middle" fontFamily="BlackHanSans" fontSize={200} fill="#ffd400" stroke="#000" strokeWidth={12} paintOrder="stroke" opacity={sp(g, pWhy + 4)}>?</text>}
    </svg>
  );
};

const Plan: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I1.from;
  const r = 20 * Math.sin(lin(g, t0 + 40, t0 + 120) * Math.PI * 5) * lin(g, t0 + 40, t0 + 60);
  const hit = Math.abs(r) > 15;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#f6f8fb" b="#e3e9f0" />
      {Array.from({ length: 30 }).map((_, i) => <line key={i} x1={0} y1={i * 70} x2={1080} y2={i * 70} stroke="#e4eaf1" strokeWidth={2} />)}
      <rect x={290} y={470} width={500} height={620} fill="#fff" stroke={hit ? RED : "#5b636d"} strokeWidth={18} />
      <rect x={380} y={1080} width={320} height={20} fill="#9aa5b1" />
      <text x={540} y={1150} textAnchor="middle" fontFamily="BlackHanSans" fontSize={42} fill={NAVY}>문</text>
      <rect x={340} y={474} width={400} height={14} fill="#9fd3f5" />
      <ChairTop x={540} y={800} r={180 + r} s={1.25} />
      <path d={`M380 640 A220 220 0 1 1 380 960`} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="22 16" opacity={lin(g, t0 + 40, t0 + 50)} />
      <path d="M380 960 l-36 -6 l20 -30" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={lin(g, t0 + 40, t0 + 50)} />
      <Tag x={540} y={420} text="좁아요" s={sp(g, t0 + 20)} color={NAVY} />
      <XMark x={830} y={1020} s={sp(g, W(I1, "어렵거든요", 109), 9)} />
    </svg>
  );
};

const Backward: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I2.from, pBack = W(I2, "뒤가", 77);
  const x = 700 - 160 * ease(g, t0 + 30, t0 + 70);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Section f={g} dark={lin(g, pBack, pBack + 10)}>
        <ChairSide x={x} y={1180} s={1.05} dir={1} turn={g > pBack ? 0.3 * Math.sin((g - pBack) / 5) : 0} />
        <path d={`M${x + 20} ${800} L940 700 L940 900Z`} fill="#ffd400" opacity={0.25 * lin(g, pBack, pBack + 8)} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${x - 150 - i * 40} 980 l-30 0 l12 -14 M${x - 180 - i * 40} 980 l12 14`} stroke="#1f7ad6" strokeWidth={9} fill="none" strokeLinecap="round" opacity={lin(g, t0 + 30, t0 + 40) * (1 - lin(g, t0 + 70, t0 + 80))} />)}
        <text x={300} y={860} textAnchor="middle" fontFamily="BlackHanSans" fontSize={200} fill="#fff" opacity={sp(g, pBack + 4)}>?</text>
      </Section>
      <Tag x={540} y={400} text="뒤로 나가야 함" s={sp(g, t0 + 30)} color={NAVY} />
    </svg>
  );
};

const Spot: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Interior f={g} mirrorGlow={0.5 + 0.5 * Math.sin(g / 4)} />
    <defs>
      <radialGradient id="sp" cx="50%" cy="40%" r="38%">
        <stop offset="0%" stopColor="rgba(0,0,0,0)" />
        <stop offset={`${45 + 20 * lin(g, TW.from, TW.from + 20)}%`} stopColor="rgba(0,0,0,0)" />
        <stop offset="100%" stopColor="rgba(5,8,15,0.93)" />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sp)" />
    <text x={540} y={830} textAnchor="middle" fontFamily="BlackHanSans" fontSize={240} fill="#fff" stroke="#000" strokeWidth={10} paintOrder="stroke" opacity={sp(g, TW.from + 6)}>?</text>
  </svg>
);

const pReveal = W(TW, "휠체어", 41);
const Sight: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pReveal + 4, pReveal + 26);
  const eye = [470, 815], m = [930, 760], door = [134, 900];
  const p1 = [eye[0] + (m[0] - eye[0]) * Math.min(1, k * 2), eye[1] + (m[1] - eye[1]) * Math.min(1, k * 2)];
  const k2 = Math.max(0, k * 2 - 1);
  const p2 = [m[0] + (door[0] - m[0]) * k2, m[1] + (door[1] - m[1]) * k2];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Section f={g}>
        <ChairSide x={540} y={1180} s={1.05} dir={1} />
        <line x1={eye[0]} y1={eye[1]} x2={p1[0]} y2={p1[1]} stroke="#ffb400" strokeWidth={12} strokeDasharray="26 14" strokeLinecap="round" />
        {k2 > 0 && <line x1={m[0]} y1={m[1]} x2={p2[0]} y2={p2[1]} stroke="#ffb400" strokeWidth={12} strokeDasharray="26 14" strokeLinecap="round" />}
        {k2 > 0.95 && <rect x={96} y={520} width={48} height={660} fill="none" stroke={GREEN} strokeWidth={10} opacity={0.6 + 0.4 * Math.sin(g / 3)} />}
        <g transform={`translate(${m[0]} ${m[1]}) scale(${sp(g, pReveal + 14)})`}><circle r={30} fill="#fff" stroke="#ffb400" strokeWidth={8} /></g>
      </Section>
      <Tag x={540} y={400} text="뒤를 보는 눈!" s={sp(g, W(TW, "뒤를", 86))} color={GREEN} size={60} />
    </svg>
  );
};

const MirrorPOV: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I3.from;
  const open = ease(g, t0 + 6, t0 + 30);
  const walker = lin(g, W(I3, "밖에", 51), W(I3, "보고", 81));
  const clear = g >= W(I3, "안전하게", 90);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#2a3346" b="#1b2232" />
      <rect x={130} y={430} width={820} height={780} rx={40} fill="#8fa7bb" />
      <defs><clipPath id="pov"><rect x={160} y={460} width={760} height={720} rx={26} /></clipPath></defs>
      <g clipPath="url(#pov)">
        <rect x={160} y={460} width={760} height={720} fill="#e8f3fb" />
        {/* hallway seen through the door, in the mirror */}
        <rect x={340} y={560} width={400} height={620} fill="#f9e9c8" />
        <rect x={340} y={1060} width={400} height={120} fill="#d8c3a0" />
        {walker > 0 && walker < 1 && <Person x={300 + 500 * walker} y={1160} s={0.9} body="#e05596" />}
        {/* doors sliding */}
        <rect x={340 - 200 * open} y={560} width={200} height={620} fill={STEEL} stroke={STEEL_D} strokeWidth={6} />
        <rect x={540 + 200 * open} y={560} width={200} height={620} fill={STEEL} stroke={STEEL_D} strokeWidth={6} />
        <rect x={160} y={460} width={760} height={720} fill="#cfe6f7" opacity={0.18} />
        {[0, 1].map((i) => <rect key={i} x={260 + i * 260} y={380} width={60} height={900} fill="#fff" opacity={0.25} transform="skewX(-18)" />)}
      </g>
      <g transform="translate(540 380)">
        <rect x={-90} y={-46} width={180} height={92} rx={16} fill="#111" />
        <text y={20} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill="#ff6a3d">▲ 1</text>
      </g>
      <Tag x={540} y={520} text="문 열림 확인" s={sp(g, W(I3, "문이", 13))} color={NAVY} size={46} />
      <Check x={830} y={1080} s={clear ? sp(g, W(I3, "안전하게", 90), 9) : 0} />
    </svg>
  );
};

const Compare: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I4.from;
  const squeeze = 1 - 0.12 * (0.5 + 0.5 * Math.sin(g / 6));
  const box = (x: number, mirror: boolean) => (
    <g transform={`translate(${x} 0)`}>
      <rect x={-230} y={480} width={460} height={620} rx={20} fill="#fff" stroke="#5b636d" strokeWidth={10} />
      <defs><clipPath id={`bx${mirror}`}><rect x={-220} y={490} width={440} height={600} rx={14} /></clipPath></defs>
      <g clipPath={`url(#bx${mirror})`}>
        {mirror ? (
          <g>
            {[0.55, 0.75, 1].map((s, i) => <rect key={i} x={-220 * s} y={790 - 300 * s} width={440 * s} height={600 * s} fill="none" stroke="#9fd3f5" strokeWidth={6} opacity={0.5 + i * 0.2} />)}
            <rect x={-220} y={490} width={440} height={600} fill="#d6ecfa" opacity={0.35} />
            <Person x={-80} y={1080} s={0.75} body="#59b36a" />
            <Person x={110} y={1000} s={0.5} body="#59b36a" back />
          </g>
        ) : (
          <g transform={`translate(0 790) scale(${squeeze} 1) translate(0 -790)`}>
            <rect x={-220} y={490} width={440} height={600} fill="#f1e7e5" />
            <Person x={0} y={1080} s={0.75} body="#59b36a" />
            {[0, 1].map((i) => <path key={i} d={`M${-30 + i * 70} 800 q8 18 0 26 q-8 -8 0 -26Z`} fill="#5fb4ee" transform={`translate(0 ${(g * 2 + i * 20) % 40})`} />)}
          </g>
        )}
      </g>
      <text x={0} y={1170} textAnchor="middle" fontFamily="BlackHanSans" fontSize={48} fill={mirror ? GREEN : RED}>{mirror ? "거울 있으면" : "거울 없으면"}</text>
    </g>
  );
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#fffaf0" b="#f1e6d0" />
      {box(285, false)}
      {box(795, true)}
      <Tag x={540} y={420} text="하나 더!" s={sp(g, t0)} color={NAVY} size={60} rot={-5} />
      <XMark x={440} y={560} s={sp(g, W(I4, "답답한", 92), 9) * 0.7} />
      <Check x={950} y={560} s={sp(g, W(I4, "넓어", 63), 9) * 0.7} />
    </svg>
  );
};

const Etiquette: React.FC<{ g: number }> = ({ g }) => {
  const t0 = CTA.from;
  const step = ease(g, t0 + 10, t0 + 40);
  const chairIn = ease(g, t0 + 30, t0 + 70);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Interior f={g} mirrorGlow={lin(g, W(CTA, "거울", 49), W(CTA, "거울", 49) + 8)}>
        <Person x={540 + 290 * step} y={1300 - 20 * step} s={1.05} body="#59b36a" back />
        <g opacity={chairIn}><ChairSide x={540} y={1560 - 180 * chairIn} s={1.2} dir={-1} /></g>
      </Interior>
      {Array.from({ length: 6 }).map((_, i) => {
        const t = ((g + i * 12) % 70) / 70;
        return <text key={i} x={200 + i * 130} y={1100 - t * 500} fontSize={70} opacity={(1 - t) * lin(g, t0 + 40, t0 + 50)}>{["💛", "👍", "😊"][i % 3]}</text>;
      })}
      <Tag x={540} y={420} text="거울 앞 비워 주기" s={sp(g, W(CTA, "비워", 64))} color={GREEN} size={54} />
    </svg>
  );
};

// ---------- shots ----------
type Shot = { from: number; to: number; el: (g: number) => React.ReactNode; whip?: boolean };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: I2.from, whip: true, el: (g) => <Plan g={g} /> },
  { from: I2.from, to: TW.from, whip: true, el: (g) => <Backward g={g} /> },
  { from: TW.from, to: pReveal, whip: true, el: (g) => <Spot g={g} /> },
  { from: pReveal, to: I3.from, el: (g) => <Sight g={g} /> },
  { from: I3.from, to: I4.from, whip: true, el: (g) => <MirrorPOV g={g} /> },
  { from: I4.from, to: CTA.from, whip: true, el: (g) => <Compare g={g} /> },
  { from: CTA.from, to: OUT.from, whip: true, el: (g) => <Etiquette g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>엘리베이터 거울,</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 60 }}>얼굴 보라고만 있는 게 아니다</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 180, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 6], [1.15, 1], cl) }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>엘리베이터 거울</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 100 }}>얼굴 보라고 있다?</Stroked>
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

export const Elevator: React.FC = () => (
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
    <Audio src={staticFile("elevator/mix.wav")} />
  </AbsoluteFill>
);

export { ChairSide, Interior, Person, XMark, Check };
