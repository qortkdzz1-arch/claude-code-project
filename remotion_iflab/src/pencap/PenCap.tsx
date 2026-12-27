import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import timeline from "../../public/pencap/timeline.json";

// 10 shots / 8 scene types: product macro, study desk, airway diagram (fall / block / breathe),
// spotlight, standard sheet with air channel, pen cutaway with pressure hole, safe-habit scene.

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
const RED = "#e8473a", GREEN = "#2f9e44", NAVY = "#1d2b4f", BLUE = "#1f7ad6", CAP = "#2f6fe0";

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

// pen cap, upright, centred on (x, y); 320 tall at s=1
export const Cap: React.FC<{ x: number; y: number; s?: number; rot?: number; glow?: number; channel?: number }> = ({ x, y, s = 1, rot = 0, glow = 0, channel = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-44 160 L-44 -120 Q-44 -168 0 -170 Q44 -168 44 -120 L44 160Z" fill={CAP} stroke="#1a3f8a" strokeWidth={6} />
    <rect x={-44} y={130} width={88} height={30} fill="#2457b8" />
    <rect x={-20} y={-150} width={10} height={280} rx={5} fill="#fff" opacity={0.35} />
    {/* clip */}
    <path d="M44 -110 Q86 -110 86 -70 L86 110 Q86 128 70 128 L62 128 L62 -80 Q62 -92 44 -92Z" fill="#2457b8" stroke="#1a3f8a" strokeWidth={5} />
    {channel > 0 && <rect x={-9} y={-168} width={18} height={326} rx={9} fill="#9fe0ff" opacity={channel} stroke="#fff" strokeWidth={3} />}
    {glow > 0 && <circle cx={0} cy={-150} r={26} fill="#ffd400" opacity={0.5 * glow} />}
    <ellipse cx={0} cy={-150} rx={12} ry={9} fill="#0b1a3a" />
  </g>
);

// simplified airway: mouth at top, windpipe down to two lungs
const AW = { x: 540, top: 520, bottom: 1040 };
const Airway: React.FC<{ f: number; breathe: number; blocked?: number; children?: React.ReactNode }> = ({ f, breathe, blocked = 0, children }) => {
  const b = 1 + 0.06 * breathe * Math.sin(f / 7);
  return (
    <g>
      <Bg a="#fdf3f1" b="#f6e1dc" />
      {/* head outline */}
      <path d="M380 560 Q380 380 540 370 Q700 380 700 560 L690 640 Q640 700 600 700 L600 760 L480 760 L480 700 Q420 690 390 640Z" fill="#f6d2b4" stroke="#d9a77c" strokeWidth={6} opacity={0.9} />
      <path d="M510 640 Q540 655 570 640" stroke="#b5634e" strokeWidth={8} fill="none" strokeLinecap="round" />
      {/* lungs */}
      <g transform={`translate(${AW.x} 1150) scale(${b}) translate(${-AW.x} -1150)`}>
        <path d="M520 1040 Q420 1020 380 1120 Q340 1260 420 1300 Q500 1320 520 1240Z" fill={blocked > 0.5 ? "#d9a0a0" : "#ff9db0"} stroke="#c25b74" strokeWidth={6} />
        <path d="M560 1040 Q660 1020 700 1120 Q740 1260 660 1300 Q580 1320 560 1240Z" fill={blocked > 0.5 ? "#d9a0a0" : "#ff9db0"} stroke="#c25b74" strokeWidth={6} />
      </g>
      {/* windpipe */}
      <rect x={AW.x - 40} y={AW.top + 180} width={80} height={AW.bottom - AW.top - 140} rx={20} fill="#ffe4e1" stroke="#c25b74" strokeWidth={6} />
      {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={AW.x - 40} y1={AW.top + 220 + i * 44} x2={AW.x + 40} y2={AW.top + 220 + i * 44} stroke="#e9b3b8" strokeWidth={6} />)}
      <text x={AW.x + 110} y={AW.top + 380} fontFamily="BlackHanSans" fontSize={40} fill="#c25b74">기도</text>
      <text x={AW.x} y={1360} textAnchor="middle" fontFamily="BlackHanSans" fontSize={40} fill="#c25b74">폐</text>
      {children}
    </g>
  );
};
const AirFlow: React.FC<{ f: number; through: boolean; stopY?: number }> = ({ f, through, stopY = 860 }) => (
  <g>
    {Array.from({ length: 10 }).map((_, i) => {
      const t = ((f * 1.4 + i * 13) % 100) / 100;
      let y = 620 + t * 520;
      if (!through && y > stopY - 20) y = stopY - 20 - (i % 3) * 18;
      return <circle key={i} cx={AW.x + (rnd(i) - 0.5) * 40} cy={y} r={9} fill={BLUE} opacity={through ? 0.9 : 0.5} />;
    })}
  </g>
);

// ---------- scenes ----------
const pNo = W(HOOK, "아닙니다", 122), pInk = W(HOOK, "잉크", 73);
const Macro: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#e9f1ff" b="#cfdcf5" />
    {Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={540} cy={820} r={160 + i * 70} fill="none" stroke="#dbe6fa" strokeWidth={3} />)}
    <Cap x={540} y={860} s={1.8 + 0.25 * ease(g, 20, 60)} rot={-8 + 6 * Math.sin(g / 20)} glow={g >= W(HOOK, "구멍", 54) ? 0.6 + 0.4 * Math.sin(g / 3) : 0} />
    {g >= W(HOOK, "구멍", 54) && <g opacity={sp(g, W(HOOK, "구멍", 54))}><circle cx={500} cy={580} r={70} fill="none" stroke={RED} strokeWidth={10} /><path d="M580 520 L700 420" stroke={RED} strokeWidth={10} strokeLinecap="round" /></g>}
    <g transform="translate(820 460)" opacity={g >= pInk && g < pNo ? sp(g, pInk) : 0}>
      <path d="M0 -60 Q40 0 40 30 Q40 70 0 70 Q-40 70 -40 30 Q-40 0 0 -60Z" fill="#1f3a93" />
      <text x={60} y={20} fontFamily="BlackHanSans" fontSize={90} fill={NAVY}>?</text>
    </g>
    <XMark x={820} y={480} s={g >= pNo ? sp(g, pNo, 8) * 1.3 : 0} />
  </svg>
);

const Desk: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I1.from, bite = W(I1, "물고", 66);
  const bob = Math.sin(g / 4) * 6;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#fff8e6" b="#f6e7c4" />
      <rect x={760} y={380} width={200} height={200} rx={100} fill="#fff" stroke={NAVY} strokeWidth={8} />
      <line x1={860} y1={480} x2={860 + 60 * Math.sin(g / 10)} y2={480 - 60 * Math.cos(g / 10)} stroke={NAVY} strokeWidth={8} strokeLinecap="round" />
      <line x1={860} y1={480} x2={900} y2={480} stroke={NAVY} strokeWidth={8} strokeLinecap="round" />
      {/* kid */}
      <g transform={`translate(480 ${820 + bob})`}>
        <rect x={-170} y={120} width={340} height={300} rx={90} fill="#ffb84d" />
        <circle cx={0} cy={0} r={150} fill="#f6d2b4" />
        <path d="M-150 -10 Q-150 -170 0 -166 Q150 -170 150 -10 Q110 -100 -150 -10Z" fill="#3b2a1e" />
        <circle cx={-50} cy={10} r={12} fill="#222" />
        <circle cx={50} cy={10} r={12} fill="#222" />
        <ellipse cx={0} cy={80} rx={34} ry={22} fill="#b5634e" />
        {g >= bite - 10 && <Cap x={30} y={92} s={0.42} rot={78 + 6 * Math.sin(g / 3)} />}
      </g>
      <rect x={-40} y={1160} width={1160} height={60} fill="#b98b5e" />
      <rect x={200} y={1080} width={360} height={90} rx={8} fill="#fff" stroke="#c9d0d8" strokeWidth={5} transform="rotate(-4 380 1120)" />
      {Array.from({ length: 4 }).map((_, i) => <line key={i} x1={230} y1={1100 + i * 18} x2={520} y2={1080 + i * 18} stroke="#9fb7d9" strokeWidth={4} />)}
      <rect x={620} y={1120} width={300} height={26} rx={13} fill="#1f3a93" transform="rotate(-10 770 1133)" />
      <Tag x={480} y={420} text="공부 중..." s={sp(g, t0 + 10)} color={NAVY} />
    </svg>
  );
};

const Fall: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I2.from;
  const y = interpolate(g, [t0 + 20, t0 + 50], [640, 860], { ...cl, easing: Easing.in(Easing.quad) });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Airway f={g} breathe={1}>
        <AirFlow f={g} through />
        <Cap x={AW.x} y={y} s={0.32} rot={interpolate(g, [t0 + 20, t0 + 50], [70, 180], cl)} />
      </Airway>
      <Tag x={830} y={560} text="꿀꺽!" s={sp(g, t0 + 22)} color={NAVY} size={58} rot={-6} />
    </svg>
  );
};

const pChoke = W(I2, "숨이", 73);
const Block: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pChoke, pChoke + 14);
  const z = 1 + 0.6 * k;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g transform={`translate(540 860) scale(${z}) translate(-540 -860)`}>
          <Airway f={g} breathe={0} blocked={1}>
            <AirFlow f={g} through={false} stopY={810} />
            <Cap x={AW.x} y={860} s={0.32} rot={180} />
          </Airway>
        </g>
        <Tag x={540} y={1180} text="숨 막힘!" s={sp(g, pChoke + 4)} size={62} />
      </svg>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 ${150 + 60 * Math.sin(g / 2)}px rgba(232,40,30,${0.5 * k})` }} />
    </>
  );
};

const pReveal = W(TW, "뚜껑이", 38);
const Spot: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#0b1020" />
    <Cap x={540} y={900} s={2.2} glow={0.6 + 0.4 * Math.sin(g / 3)} />
    <defs>
      <radialGradient id="sp" cx="50%" cy="31%" r="30%">
        <stop offset="0%" stopColor="rgba(0,0,0,0)" />
        <stop offset={`${35 + 20 * lin(g, TW.from, TW.from + 20)}%`} stopColor="rgba(0,0,0,0)" />
        <stop offset="100%" stopColor="rgba(5,8,15,0.93)" />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#sp)" />
    <text x={800} y={720} textAnchor="middle" fontFamily="BlackHanSans" fontSize={220} fill="#fff" opacity={sp(g, TW.from + 6)} transform="rotate(10 800 720)">?</text>
  </svg>
);

const Breathe: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform="translate(540 820) scale(1.45) translate(-540 -860)">
      <Airway f={g} breathe={lin(g, pReveal + 20, pReveal + 30)}>
        <AirFlow f={g} through={g >= pReveal + 14} stopY={810} />
        <Cap x={AW.x} y={860} s={0.32} rot={180} channel={lin(g, pReveal + 4, pReveal + 14)} />
      </Airway>
    </g>
    <Tag x={540} y={1180} text="숨구멍!" s={sp(g, W(TW, "숨구멍", 109))} color={GREEN} size={66} />
    <Check x={850} y={1150} s={sp(g, W(TW, "지나가는", 81), 9)} />
  </svg>
);

const Standard: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I3.from;
  const y = interpolate(g, [t0, t0 + 10], [-900, 0], { ...cl, easing: Easing.out(Easing.back(1.4)) });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef6ff" b="#d9e7f6" />
      <g transform={`translate(540 ${820 + y}) rotate(-3)`}>
        <rect x={-360} y={-420} width={720} height={840} rx={20} fill="#fff" stroke={NAVY} strokeWidth={8} />
        <rect x={-360} y={-420} width={720} height={120} rx={20} fill={NAVY} />
        <text y={-340} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill="#fff">국제 안전 기준</text>
        <text y={-230} textAnchor="middle" fontFamily="BlackHanSans" fontSize={40} fill={NAVY}>필기구 뚜껑</text>
        <Cap x={-120} y={60} s={1.2} channel={lin(g, W(I3, "공기", 70), W(I3, "공기", 70) + 10)} />
        {Array.from({ length: 6 }).map((_, i) => {
          const t = ((g * 2 + i * 18) % 100) / 100;
          return g >= W(I3, "공기", 70) + 6 ? <circle key={i} cx={-120} cy={260 - t * 400} r={8} fill={BLUE} /> : null;
        })}
        <g opacity={sp(g, W(I3, "통로를", 80))}>
          <line x1={-90} y1={-120} x2={60} y2={-160} stroke={BLUE} strokeWidth={6} />
          <text x={70} y={-150} fontFamily="BlackHanSans" fontSize={44} fill={BLUE}>공기 통로</text>
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={sp(g, t0 + 20 + i * 8)}>
            <rect x={60} y={-40 + i * 90} width={240} height={22} rx={11} fill="#dde5ef" />
            <rect x={60} y={-4 + i * 90} width={170} height={22} rx={11} fill="#dde5ef" />
          </g>
        ))}
        <Check x={240} y={330} s={sp(g, W(I3, "정해져", 113), 9) * 0.8} />
      </g>
    </svg>
  );
};

const Cutaway: React.FC<{ g: number }> = ({ g }) => {
  const t0 = I4.from, pAir = W(I4, "공기", 83), pInk = W(I4, "잉크가", 124);
  const ink = 1 - 0.25 * lin(g, pInk, pInk + 40);
  const line = lin(g, pInk, pInk + 40);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#f5f7fb" b="#e2e8f1" />
      <g transform="translate(0 -100) translate(540 760) rotate(90) translate(-540 -760)">
        {/* barrel (transparent cutaway) */}
        <rect x={140} y={680} width={760} height={160} rx={30} fill="#e9f4ff" stroke="#6d8aa8" strokeWidth={8} />
        <path d="M900 690 L1000 740 L1000 780 L900 830Z" fill="#c9d0d8" stroke="#6d8aa8" strokeWidth={6} />
        <circle cx={1010} cy={760} r={12} fill="#555" />
        {/* ink tube */}
        <rect x={180} y={735} width={700} height={50} rx={20} fill="#fff" stroke="#9aa5b1" strokeWidth={4} />
        <rect x={180 + 700 * (1 - ink)} y={739} width={700 * ink} height={42} rx={18} fill="#1f3a93" />
        <line x1={880} y1={760} x2={1000} y2={760} stroke="#1f3a93" strokeWidth={8} />
        {/* side hole */}
        <circle cx={300} cy={680} r={14} fill="#0b1a3a" />
        {g >= pAir && Array.from({ length: 6 }).map((_, i) => {
          const t = ((g * 2 + i * 17) % 100) / 100;
          return <circle key={i} cx={300 + (rnd(i) - 0.5) * 10} cy={560 + t * 150} r={8} fill={BLUE} opacity={1 - t * 0.5} />;
        })}
        <g opacity={sp(g, W(I4, "옆", 48))}>
          <circle cx={300} cy={680} r={40} fill="none" stroke={RED} strokeWidth={8} />
        </g>
      </g>
      {/* paper with a smooth line drawn */}
      <rect x={140} y={1120} width={800} height={110} rx={10} fill="#fff" stroke="#c9d0d8" strokeWidth={5} />
      <path d={`M180 1175 q60 -30 120 0 t120 0 t120 0 t120 0 t120 0`} fill="none" stroke="#1f3a93" strokeWidth={10} strokeLinecap="round" strokeDasharray={800} strokeDashoffset={800 * (1 - line)} />
      <Tag x={260} y={440} text="하나 더!" s={sp(g, t0)} color={NAVY} size={58} rot={-6} />
      <Tag x={830} y={420} text="옆 구멍" s={sp(g, W(I4, "옆", 48) + 4)} size={44} />
      <Tag x={790} y={800} text="공기 압력 맞춤" s={sp(g, W(I4, "압력을", 89))} color={BLUE} size={42} />
    </svg>
  );
};

const Habit: React.FC<{ g: number }> = ({ g }) => {
  const t0 = CTA.from;
  const close = ease(g, t0 + 10, t0 + 34);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eaf8ee" b="#cfeedc" />
      <g transform="translate(540 820)">
        <rect x={-300} y={-20} width={600} height={40} rx={20} fill="#1f3a93" transform="rotate(-20)" />
        <g transform={`rotate(-20) translate(${-300 - 120 + 140 * close} 0) rotate(-90)`}><Cap x={0} y={0} s={0.55} /></g>
      </g>
      <Check x={540} y={1080} s={sp(g, t0 + 36, 9)} />
      <g transform="translate(250 560)" opacity={sp(g, W(CTA, "물지", 23))}>
        <circle r={90} fill="#f6d2b4" stroke="#d9a77c" strokeWidth={6} />
        <ellipse cx={0} cy={30} rx={30} ry={10} fill="#b5634e" />
        <circle cx={-30} cy={-10} r={8} fill="#222" />
        <circle cx={30} cy={-10} r={8} fill="#222" />
        <XMark x={70} y={-70} s={0.5} />
      </g>
      {Array.from({ length: 6 }).map((_, i) => {
        const t = ((g + i * 12) % 70) / 70;
        return <text key={i} x={200 + i * 130} y={1150 - t * 500} fontSize={70} opacity={(1 - t) * lin(g, W(CTA, "꼭", 87), W(CTA, "꼭", 87) + 8)}>{["💙", "👍", "📤"][i % 3]}</text>;
      })}
      <Tag x={700} y={460} text="뚜껑 물지 않기" s={sp(g, W(CTA, "않기", 33))} color={GREEN} size={52} />
    </svg>
  );
};

// ---------- shots ----------
type Shot = { from: number; to: number; el: (g: number) => React.ReactNode; whip?: boolean };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Macro g={g} /> },
  { from: I1.from, to: I2.from, whip: true, el: (g) => <Desk g={g} /> },
  { from: I2.from, to: pChoke, whip: true, el: (g) => <Fall g={g} /> },
  { from: pChoke, to: TW.from, el: (g) => <Block g={g} /> },
  { from: TW.from, to: pReveal, whip: true, el: (g) => <Spot g={g} /> },
  { from: pReveal, to: I3.from, el: (g) => <Breathe g={g} /> },
  { from: I3.from, to: I4.from, whip: true, el: (g) => <Standard g={g} /> },
  { from: I4.from, to: CTA.from, whip: true, el: (g) => <Cutaway g={g} /> },
  { from: CTA.from, to: OUT.from, whip: true, el: (g) => <Habit g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>볼펜 뚜껑 구멍,</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>잉크 때문이 아니다</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 6], [1.15, 1], cl) }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 100 }}>볼펜 뚜껑 구멍</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 110 }}>잉크 때문 아님</Stroked>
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

export const PenCap: React.FC = () => (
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
    <Audio src={staticFile("pencap/mix.wav")} />
  </AbsoluteFill>
);
