import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Check, March, Rings, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/planedoor/timeline.json";

// dissolve-through style (skill 0-7): top-down apron views, 11 shots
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
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", BLUE = "#2f7fd8", ORANGE = "#f08a24", APRON = "#c9cdd2";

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

// top-down plane, nose up. left door L, right cargo doors
export const LD = { x: 480, y: 560 };
export const PlaneTop: React.FC<{ doorGlow?: number; rightGlow?: number }> = ({ doorGlow = 0, rightGlow = 0 }) => (
  <g>
    <path d="M200 860 L480 760 L600 760 L880 860 L880 900 L600 850 L480 850 L200 900Z" fill="#e6e9ee" stroke="#8d96a1" strokeWidth={6} />
    <path d="M400 1200 L480 1150 L600 1150 L680 1200 L680 1225 L480 1210 L400 1225Z" fill="#e6e9ee" stroke="#8d96a1" strokeWidth={6} />
    <rect x={300} y={850} width={50} height={90} rx={20} fill="#b8c0c9" stroke="#8d96a1" strokeWidth={5} />
    <rect x={730} y={850} width={50} height={90} rx={20} fill="#b8c0c9" stroke="#8d96a1" strokeWidth={5} />
    <path d="M480 520 Q480 400 540 380 Q600 400 600 520 L600 1220 Q540 1260 480 1220Z" fill="#f7f8fa" stroke="#8d96a1" strokeWidth={6} />
    <path d="M505 455 Q540 430 575 455 L570 475 Q540 462 510 475Z" fill="#3a4a5e" />
    <rect x={528} y={560} width={24} height={620} rx={10} fill={BLUE} opacity={0.25} />
    {doorGlow > 0 && <circle cx={LD.x} cy={LD.y} r={46} fill="#ffe27a" opacity={0.6 * doorGlow} />}
    <rect x={LD.x - 8} y={LD.y - 26} width={16} height={52} rx={4} fill={BLUE} />
    {rightGlow > 0 && <rect x={600} y={600} width={300} height={560} fill="#ffe27a" opacity={0.25 * rightGlow} />}
    <rect x={594} y={640} width={14} height={44} rx={3} fill={ORANGE} />
    <rect x={594} y={1020} width={14} height={44} rx={3} fill={ORANGE} />
  </g>
);
export const Jetway: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <g>
    <rect x={-300} y={420} width={320} height={300} fill="#a9b6c4" stroke="#7c8896" strokeWidth={6} />
    <rect x={20} y={LD.y - 34} width={(LD.x - 30) * k} height={68} fill="#dfe5ec" stroke="#7c8896" strokeWidth={6} />
  </g>
);
const Walkers: React.FC<{ f: number; n?: number }> = ({ f, n = 6 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const t = ((f * 4 + i * 70) % 440) / 440;
      return <circle key={i} cx={30 + t * (LD.x - 50)} cy={LD.y + (i % 2 ? 12 : -12)} r={12} fill={BLUE} stroke="#fff" strokeWidth={3} />;
    })}
  </g>
);
export const FuelTruck: React.FC<{ x?: number; y?: number }> = ({ x = 780, y = 960 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-50} y={-110} width={100} height={70} rx={12} fill="#ffd23f" stroke="#8a6d00" strokeWidth={5} />
    <rect x={-50} y={-30} width={100} height={170} rx={50} fill="#e5ecf3" stroke="#8d96a1" strokeWidth={5} />
    <path d="M-40 -100 Q-80 -140 -60 -180" fill="none" stroke="#333" strokeWidth={8} />
  </g>
);
export const Belt: React.FC<{ f: number; x?: number; y?: number }> = ({ f, x = 610, y = 662 }) => (
  <g>
    <rect x={x} y={y - 18} width={230} height={36} rx={8} fill="#5b636d" transform={`rotate(18 ${x} ${y})`} />
    {[0, 1, 2].map((i) => {
      const t = ((f * 3 + i * 80) % 230) / 230;
      return <rect key={i} x={x + 200 - t * 200} y={y - 16} width={36} height={30} rx={5} fill="#b5763f" transform={`rotate(18 ${x} ${y})`} />;
    })}
    <rect x={x + 220} y={y + 60} width={130} height={90} rx={10} fill="#9aa5b1" stroke="#5b636d" strokeWidth={5} />
  </g>
);
export const Apron: React.FC = () => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2920} fill={APRON} />
    <line x1={540} y1={-200} x2={540} y2={2200} stroke="#f2d64b" strokeWidth={10} strokeDasharray="40 30" />
  </g>
);
const Ship: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-500} y={-500} width={2080} height={2920} fill="#5ea3d6" />
    {Array.from({ length: 10 }).map((_, i) => <path key={i} d={`M${500 + (i % 3) * 180} ${400 + i * 100 + ((f * 2) % 100)} q30 -12 60 0`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.5} />)}
    <rect x={-300} y={-300} width={680} height={2520} fill="#b49a74" />
    {Array.from({ length: 14 }).map((_, i) => <line key={i} x1={-300} y1={i * 140} x2={380} y2={i * 140} stroke="#8a7354" strokeWidth={4} />)}
    <path d="M460 520 Q560 330 660 520 L660 1180 Q560 1230 460 1180Z" fill="#8a4b2e" stroke="#4e2a19" strokeWidth={8} />
    <rect x={490} y={700} width={140} height={200} rx={14} fill="#f1e5cc" stroke="#4e2a19" strokeWidth={6} />
    <circle cx={560} cy={1020} r={26} fill="#4e2a19" />
    <rect x={380} y={786} width={84} height={48} fill="#d9c39a" stroke="#4e2a19" strokeWidth={5} />
    {Array.from({ length: 4 }).map((_, i) => {
      const t = ((f * 3 + i * 60) % 240) / 240;
      return i % 2 ? <rect key={i} x={460 - t * 300 - 16} y={794} width={32} height={32} fill="#c48a4a" stroke="#6b4a24" strokeWidth={3} /> : <circle key={i} cx={460 - t * 300} cy={810} r={14} fill={NAVY} stroke="#fff" strokeWidth={3} />;
    })}
  </g>
);

// ---------- shots ----------
const pLeft = W(HOOK, "왼쪽", 42);
const Hook: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform={`translate(${LD.x} ${LD.y + 300}) scale(${1.05 + 0.5 * ease(g, 10, 80)}) translate(${-LD.x} ${-LD.y - 60})`}>
      <Apron />
      <Jetway />
      <PlaneTop doorGlow={g >= pLeft ? 0.6 + 0.4 * Math.sin(g / 3) : 0} />
      <Walkers f={g} />
    </g>
    <Rings x={LD.x + 40} y={LD.y + 330} f={g} a={pLeft} />
    <Tag x={260} y={1180} text="항상 왼쪽!" s={sp(g, pLeft + 4)} size={60} rot={-5} />
  </svg>
);
const pShip = W(I1, "배였습니다", 87);
const Origin: React.FC<{ g: number }> = ({ g }) => {
  const m = ease(g, pShip - 16, pShip + 6);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3f8" b="#d6e1ec" />
      <text x={540} y={700} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill="#5b636d" opacity={1 - m}>우연?</text>
      <XMark x={800} y={600} s={sp(g, W(I1, "아닙니다", 12), 8) * (1 - m)} />
      <g transform="translate(320 950)" opacity={lin(g, W(I1, "시작은", 38), W(I1, "시작은", 38) + 10)}>
        <circle r={130} fill="#fff" stroke={NAVY} strokeWidth={8} />
        <text y={45} textAnchor="middle" fontSize={130}>✈️</text>
        <g opacity={sp(g, W(I1, "아니라", 69))}><XMark x={90} y={-90} s={0.6} /></g>
      </g>
      <March x1={480} y1={950} x2={620} y2={950} f={g} n={3} o={lin(g, W(I1, "아니라", 69), W(I1, "아니라", 69) + 8)} />
      <g transform={`translate(780 950) scale(${0.6 + 0.4 * sp(g, pShip - 10)})`} opacity={sp(g, pShip - 10)}>
        <circle r={150} fill="#fff7e0" stroke="#e8a21f" strokeWidth={10} />
        <text y={50} textAnchor="middle" fontSize={150}>⛵</text>
      </g>
    </svg>
  );
};
const pPort = W(I2, "포트", 150), pThen = W(I2, "그래서", 94);
const Dock: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform="translate(540 870) scale(1.05) translate(-500 -830)"><Ship f={g} /></g>
    <Tag x={240} y={540} text="부두" s={sp(g, W(I2, "부두에", 32))} color="#6b4a24" size={54} />
    <Tag x={760} y={1140} text="왼쪽을 붙임" s={sp(g, W(I2, "대고", 40))} color={NAVY} size={48} />
    <Tag x={760} y={520} text="사람·짐 ←" s={sp(g, W(I2, "사람과", 47))} color={GREEN} size={48} />
  </svg>
);
const Port: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#e8f2fa" b="#cfe2f2" />
    <g transform="translate(760 900) scale(1.25)">
      <path d="M-90 -230 Q0 -400 90 -230 L90 330 Q0 370 -90 330Z" fill="#8a4b2e" stroke="#4e2a19" strokeWidth={8} />
      <path d="M-100 -200 L-100 300" stroke={RED} strokeWidth={16} opacity={sp(g, W(I2, "왼쪽을", 125))} />
    </g>
    <g opacity={sp(g, pPort)}>
      <text x={300} y={890} textAnchor="middle" fontFamily="BlackHanSans" fontSize={140} fill={RED} stroke="#fff" strokeWidth={10} paintOrder="stroke">PORT</text>
    </g>
    <Tag x={300} y={1040} text="부두 쪽" s={sp(g, W(I2, "부두", 192))} color={NAVY} size={50} />
    <text x={300} y={700} textAnchor="middle" fontFamily="BlackHanSans" fontSize={76} fill={NAVY} opacity={sp(g, pThen + 6)}>배의 왼쪽 =</text>
  </svg>
);
const pReal = W(TW, "진짜", 11), pRight = W(TW, "오른쪽은", 78), pFuel = W(TW, "연료를", 102), pBag = W(TW, "짐을", 121);
const Spot: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#0b1020" />
    <g transform="translate(540 900) scale(1.1) translate(-540 -820)" opacity={0.5}><Apron /><PlaneTop /></g>
    <defs>
      <radialGradient id="pds" cx="70%" cy="47%" r="24%">
        <stop offset="0%" stopColor="rgba(0,0,0,0)" />
        <stop offset={`${40 + 20 * lin(g, TW.from, TW.from + 14)}%`} stopColor="rgba(0,0,0,0)" />
        <stop offset="100%" stopColor="rgba(5,8,15,0.95)" />
      </radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#pds)" />
    <text x={760} y={960} textAnchor="middle" fontFamily="BlackHanSans" fontSize={220} fill="#fff" opacity={sp(g, pReal)}>?</text>
  </svg>
);
const RightSide: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform="translate(540 900) scale(1.15) translate(-620 -820)">
      <Apron />
      <Jetway />
      <PlaneTop rightGlow={g >= pRight ? 1 : 0} />
      <g opacity={sp(g, pFuel)}><FuelTruck /></g>
      <g opacity={sp(g, pBag)}><Belt f={g} /></g>
    </g>
    <Tag x={820} y={1220} text="⛽ 연료" s={sp(g, pFuel + 4)} color={ORANGE} size={52} />
    <Tag x={820} y={480} text="🧳 짐" s={sp(g, pBag + 4)} color={ORANGE} size={52} />
    <Tag x={260} y={480} text="작업 공간 →" s={sp(g, W(TW, "작업", 140))} color={NAVY} size={46} />
  </svg>
);
const pSafe = W(I3, "안전하고", 101), pFast = W(I3, "빨리", 126);
const Split: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <g transform="translate(540 870) scale(0.95) translate(-540 -820)">
      <Apron />
      <rect x={-500} y={-500} width={1040} height={2920} fill={BLUE} opacity={0.12 * sp(g, I3.from + 6)} />
      <rect x={540} y={-500} width={1040} height={2920} fill={ORANGE} opacity={0.14 * sp(g, W(I3, "작업은", 33))} />
      <Jetway />
      <PlaneTop />
      <Walkers f={g} />
      <FuelTruck />
      <Belt f={g} />
    </g>
    <line x1={540} y1={330} x2={540} y2={1260} stroke="#fff" strokeWidth={10} strokeDasharray="30 20" opacity={sp(g, W(I3, "서로", 67))} />
    <Tag x={250} y={1110} text="승객" s={sp(g, I3.from + 6)} color={BLUE} size={58} />
    <Tag x={830} y={1110} text="작업" s={sp(g, W(I3, "작업은", 33))} color={ORANGE} size={58} />
    <Check x={220} y={470} s={sp(g, pSafe, 9)} />
    <Tag x={800} y={470} text="⏱ 더 빨리 출발" s={sp(g, pFast)} color={GREEN} size={44} />
  </svg>
);
const pCap = W(I4, "기장은", 10), pJet = W(I4, "탑승교에", 64);
const Cockpit: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pJet - 4, pJet + 30);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <g transform={`translate(540 860) scale(2.1) translate(-500 -500)`}>
        <Apron />
        <Jetway k={0.55 + 0.45 * k} />
        <PlaneTop doorGlow={k} />
        <g opacity={sp(g, pCap)}>
          <rect x={496} y={470} width={30} height={34} rx={8} fill={RED} stroke="#fff" strokeWidth={3} />
          <rect x={554} y={470} width={30} height={34} rx={8} fill="#9aa5b1" />
        </g>
      </g>
      <Tag x={330} y={520} text="기장석 = 왼쪽" s={sp(g, W(I4, "왼쪽", 25))} color={RED} size={50} />
      <Tag x={330} y={1180} text="탑승교 맞추기 쉬움" s={sp(g, W(I4, "맞추기도", 87))} color={NAVY} size={44} />
    </svg>
  );
};
const Window: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#f0eee9" b="#ddd8cf" />
    <rect x={240} y={420} width={600} height={760} rx={260} fill="#d0cbc2" stroke="#a49d92" strokeWidth={10} />
    <rect x={300} y={480} width={480} height={640} rx={220} fill="#8fc2ea" />
    <clipPath id="pdw"><rect x={300} y={480} width={480} height={640} rx={220} /></clipPath>
    <g clipPath="url(#pdw)">
      <rect x={260} y={850} width={560} height={300} fill={APRON} />
      <g transform="translate(430 980) scale(0.8)"><FuelTruck x={0} y={0} /></g>
      <g transform="translate(560 880) scale(0.7)"><Belt f={g} x={0} y={0} /></g>
    </g>
    <Tag x={540} y={470} text="오른쪽 창밖 보기!" s={sp(g, W(CTA, "창밖", 33))} size={52} rot={-4} />
    <g transform="translate(540 1212) scale(0.8)" opacity={sp(g, W(CTA, "친구한테도", 110))}>
      <rect x={-200} y={-60} width={400} height={120} rx={30} fill="#fff" stroke={NAVY} strokeWidth={6} />
      <text y={16} textAnchor="middle" fontFamily="BlackHanSans" fontSize={42} fill={NAVY}>📤 여행 친구에게</text>
    </g>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: I2.from, el: (g) => <Origin g={g} /> },
  { from: I2.from, to: pThen, el: (g) => <Dock g={g} /> },
  { from: pThen, to: TW.from, el: (g) => <Port g={g} /> },
  { from: TW.from, to: TW.from + 58, el: (g) => <Spot g={g} /> },
  { from: TW.from + 58, to: I3.from, el: (g) => <RightSide g={g} /> },
  { from: I3.from, to: I4.from, el: (g) => <Split g={g} /> },
  { from: I4.from, to: CTA.from, el: (g) => <Cockpit g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Window g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 60 }}>비행기는 왜</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>왼쪽 문으로만 탈까?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 6], [1.15, 1], cl) }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 100 }}>비행기는 왜</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 110 }}>왼쪽으로만?</Stroked>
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

export const PlaneDoor: React.FC = () => (
  <AbsoluteFill style={{ background: APRON }}>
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
    <Flash at={[pShip, TW.from + 58]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="생활 속 비밀" light />
    <Audio src={staticFile("planedoor/mix.wav")} />
  </AbsoluteFill>
);
