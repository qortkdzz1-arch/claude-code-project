import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Check } from "../sanxia/Sanxia";
import timeline from "../../public/songdo/timeline.json";

// growth rules (skill 0-9): 31 s, mudflat already turning into city at frame 0, short outro
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), TW = S("twist"), I2 = S("item", 2), I3 = S("item", 3), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const Wn = (s: Scene, p: string, n: number, fb: number) => {
  const ws = s.words.filter((x) => x.text.startsWith(p));
  const w = ws[n];
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", SEA = "#4f8fc9", SAND = "#e8cf8f", MUD = "#7d6d5c", ROCK = "#4a4f57", WATER = "#5fb0ff";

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

// cross-section. ground surface at y = G - fill*FILL + settle; mud 760..1100 (shrinks when squeezed); rock below
export const TOPMUD = 860, ROCKY = 1190, FILL = 150;
export const Section: React.FC<{ f: number; fill?: number; wet?: number; squeeze?: number; drains?: number; mound?: number; flow?: number; sea?: number }> = ({ f, fill = 1, wet = 1, squeeze = 0, drains = 0, mound = 0, flow = 0, sea = 0 }) => {
  const mudTop = TOPMUD + 50 * squeeze;
  const surf = mudTop - FILL * fill;
  return (
    <g>
      <rect x={-300} y={ROCKY} width={1680} height={1400} fill={ROCK} />
      {Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${ROCKY + 40 + rnd(i + 3) * 300} l30 -10 l20 18`} fill="none" stroke="#3a3e45" strokeWidth={5} />)}
      <rect x={-300} y={mudTop} width={1680} height={ROCKY - mudTop} fill={MUD} />
      {wet > 0 && Array.from({ length: 40 }).map((_, i) => {
        const x = 30 + rnd(i) * 1020, y0 = mudTop + 20 + rnd(i + 5) * (ROCKY - mudTop - 40);
        return <path key={i} d={`M${x} ${y0} q-10 16 0 22 q10 -6 0 -22`} fill={WATER} opacity={0.85 * wet} />;
      })}
      {fill > 0 && <rect x={-300} y={surf} width={1680} height={mudTop - surf} fill={SAND} />}
      {fill > 0 && Array.from({ length: 50 }).map((_, i) => <circle key={i} cx={rnd(i + 9) * 1080} cy={surf + 10 + rnd(i + 2) * (mudTop - surf - 20)} r={3} fill="#c9ad66" />)}
      {sea > 0 && <rect x={-300} y={surf - 120 * sea} width={1680} height={120 * sea} fill={SEA} opacity={0.8} />}
      {/* vertical drains */}
      {drains > 0 && Array.from({ length: 8 }).map((_, i) => {
        const x = 130 + i * 117;
        const d = Math.min(1, Math.max(0, drains * 8 - i));
        return <rect key={i} x={x - 9} y={surf} width={18} height={(ROCKY - 20 - surf) * d} fill="#f2f2f2" stroke="#9aa3ad" strokeWidth={3} />;
      })}
      {flow > 0 && Array.from({ length: 16 }).map((_, i) => {
        const x = 130 + (i % 8) * 117;
        const t = ((f * 2 + i * 23) % 100) / 100;
        return <circle key={i} cx={x} cy={ROCKY - 40 - t * (ROCKY - 40 - surf)} r={9} fill={WATER} opacity={flow * (1 - t * 0.3)} />;
      })}
      {mound > 0 && <path d={`M${80} ${surf} Q540 ${surf - 260 * mound} ${1000} ${surf}Z`} fill="#c9a86a" stroke="#9a7e45" strokeWidth={5} />}
    </g>
  );
};
export const Tower: React.FC<{ x: number; base: number; h: number; tilt?: number; w?: number }> = ({ x, base, h, tilt = 0, w = 160 }) => (
  <g transform={`rotate(${tilt} ${x} ${base})`}>
    <rect x={x - w / 2} y={base - h} width={w} height={h} fill="#dfe6ee" stroke="#8d96a1" strokeWidth={5} />
    {Array.from({ length: Math.floor(h / 40) }).map((_, r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={x - w / 2 + 16 + c * ((w - 32) / 3)} y={base - h + 14 + r * 40} width={(w - 32) / 3 - 10} height={20} fill="#9cc3e6" />))}
  </g>
);

// ---------- shots ----------
const pFlat = W(HOOK, "갯벌이었습니다", 35), pMud = W(HOOK, "진흙", 66), pHow = W(HOOK, "어떻게", 98);
const Aerial: React.FC<{ g: number }> = ({ g }) => {
  const city = 1 - ease(g, 0, pFlat + 10); // starts as city, rewinds to mudflat
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#bfe0f5" b="#eaf5fc" />
      <rect x={-300} y={1000} width={1680} height={1500} fill="#8c7b66" />
      {Array.from({ length: 18 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${1040 + rnd(i + 4) * 300} q40 -10 80 0`} fill="none" stroke="#a8977f" strokeWidth={6} opacity={1 - city} />)}
      {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${100 + i * 120} ${1100 + (i % 3) * 60} q60 10 120 -4`} fill="none" stroke={SEA} strokeWidth={8} opacity={0.6 * (1 - city)} />)}
      <text x={300} y={1180} fontSize={70} opacity={1 - city}>🦀</text>
      <text x={720} y={1240} fontSize={60} opacity={1 - city}>🐚</text>
      {[[150, 300], [300, 440], [450, 540], [620, 480], [780, 380], [930, 280]].map(([x, h], i) => <Tower key={i} x={x} base={1010} h={h * city} w={130} />)}
      <Tag x={540} y={1180} text={city > 0.5 ? "지금 송도" : "원래는 갯벌"} s={city > 0.5 ? 1 : sp(g, pFlat)} color={city > 0.5 ? NAVY : "#8a6a3a"} size={60} />
    </svg>
  );
};
const MudQ: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#bfe0f5" b="#eaf5fc" />
    <Section f={g} fill={0} />
    <Tower x={540} base={TOPMUD} h={420} tilt={4 * Math.sin(g / 8)} w={200} />
    <text x={850} y={560} textAnchor="middle" fontFamily="BlackHanSans" fontSize={190} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, pHow)}>?</text>
    <Tag x={540} y={1250} text="진흙 위 빌딩?" s={sp(g, pMud)} color="#8a6a3a" size={58} />
  </svg>
);
const pWall = W(I1, "막고", 21), pPour = W(I1, "부어", 43), pBelow = W(I1, "그", 87), pBuild = W(I1, "올리면", 156), pSink = W(I1, "푹", 167);
const Fill: React.FC<{ g: number }> = ({ g }) => {
  const fill = ease(g, pPour - 6, pBelow);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#bfe0f5" b="#eaf5fc" />
      <Section f={g} fill={fill} sea={1 - lin(g, pWall, pPour)} />
      <g opacity={sp(g, pWall)}><rect x={-20} y={TOPMUD - 230} width={70} height={240} fill="#9aa3ad" stroke="#5b636d" strokeWidth={5} /><rect x={1030} y={TOPMUD - 230} width={70} height={240} fill="#9aa3ad" stroke="#5b636d" strokeWidth={5} /></g>
      {g >= pPour - 6 && g < pBelow && Array.from({ length: 20 }).map((_, i) => <circle key={i} cx={200 + rnd(i) * 680} cy={420 + ((g * 12 + i * 31) % 300)} r={7} fill={SAND} stroke="#c9ad66" strokeWidth={2} />)}
      <Tag x={540} y={470} text="바다를 막고" s={sp(g, pWall)} color={NAVY} size={52} />
      <Tag x={540} y={1250} text="모래로 메우기" s={sp(g, pPour)} color="#c9962a" size={52} />
    </svg>
  );
};
const Sink: React.FC<{ g: number }> = ({ g }) => {
  const s = ease(g, pSink - 4, pSink + 16);
  const surf = TOPMUD - FILL;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#bfe0f5" b="#eaf5fc" />
      <Section f={g} />
      <g opacity={sp(g, pBuild - 6)}><Tower x={540} base={surf + 140 * s} h={420} tilt={8 * s} w={200} /></g>
      {s > 0.3 && <path d={`M380 ${surf} l40 30 l-20 30 l40 30 M700 ${surf} l-30 24 l20 30`} fill="none" stroke="#3a2a1a" strokeWidth={8} />}
      <Tag x={760} y={TOPMUD + 120} text="💧 물투성이 진흙" s={sp(g, W(I1, "진흙은", 108))} color="#2f6fb0" size={44} />
      <Tag x={540} y={470} text="푹 꺼짐!" s={sp(g, pSink)} size={66} rot={-4} />
    </svg>
  );
};
const pMethod = W(TW, "연직배수공법입니다", 34), pPBD = W(TW, "PBD라는", 74), pBoard = W(TW, "배수판을", 119), pKkot = W(TW, "꽂고", 158);
const pMound = W(TW, "흙을", 198), pPre = W(TW, "선행재하공법으로", 237), pSqueeze = Wn(TW, "진흙", 1, 273);
const MethodCard: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff6e6" b="#ffe7bf" />
    <g transform={`translate(540 860) scale(${0.7 + 0.3 * sp(g, pMethod)})`} opacity={sp(g, pMethod)}>
      <rect x={-420} y={-260} width={840} height={520} rx={40} fill="#fff" stroke={NAVY} strokeWidth={12} />
      <text y={-150} textAnchor="middle" fontFamily="BlackHanSans" fontSize={48} fill="#8d96a1">땅속 물을 빼는 기술</text>
      <text y={-20} textAnchor="middle" fontFamily="BlackHanSans" fontSize={120} fill={NAVY}>연직배수공법</text>
      <text y={70} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill="#5b636d">Vertical Drain</text>
      <rect x={-330} y={120} width={660} height={90} rx={24} fill="#eaf3ff" />
      <text y={180} textAnchor="middle" fontFamily="BlackHanSans" fontSize={46} fill="#2f6fb0">💧 진흙 속에 세로 물길 만들기</text>
    </g>
  </svg>
);
const Board: React.FC<{ g: number }> = ({ g }) => {
  const k = sp(g, pPBD);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <g transform={`translate(540 860) rotate(-8) scale(${0.8 + 0.2 * k})`} opacity={k}>
        {/* filter sleeve */}
        <rect x={-110} y={-380} width={220} height={760} rx={14} fill="#f4f6f8" stroke="#9aa3ad" strokeWidth={6} />
        {/* corrugated core */}
        <g clipPath="url(#pbdc)">
          {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={-100 + i * 24} y={-370} width={12} height={740} fill="#d7dde5" />)}
        </g>
        <clipPath id="pbdc"><rect x={-100} y={-370} width={200} height={740} /></clipPath>
        {Array.from({ length: 10 }).map((_, i) => { const t = ((g * 2.5 + i * 30) % 300) / 300; return <circle key={i} cx={-80 + (i % 7) * 26} cy={360 - t * 720} r={10} fill={WATER} opacity={lin(g, pBoard, pBoard + 8) * (1 - t * 0.4)} />; })}
        <path d="M110 -120 q60 0 100 -60" fill="none" stroke={NAVY} strokeWidth={5} />
      </g>
      <Tag x={540} y={470} text="PBD = 플라스틱 배수판" s={sp(g, pPBD + 4)} color={NAVY} size={48} />
      <Tag x={800} y={640} text="겉: 필터 천" s={sp(g, W(TW, "얇은", 98))} color="#5b636d" size={38} />
      <Tag x={270} y={1080} text="속: 물길 홈" s={sp(g, W(TW, "플라스틱", 106))} color="#2f6fb0" size={38} />
    </svg>
  );
};
const Drain: React.FC<{ g: number }> = ({ g }) => {
  const drains = ease(g, pKkot - 14, pKkot + 10);
  const mound = ease(g, pMound - 4, pMound + 26);
  const flow = lin(g, pMound + 10, pSqueeze);
  const squeeze = ease(g, pSqueeze, pSqueeze + 30);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#bfe0f5" b="#eaf5fc" />
      <g transform="translate(540 900) scale(1.05) translate(-540 -900)">
        <Section f={g} drains={drains} mound={mound} flow={flow} squeeze={squeeze} wet={1 - 0.75 * squeeze} />
      </g>
      {flow > 0 && [200, 540, 880].map((x, i) => <path key={i} d={`M${x} ${TOPMUD - FILL - 230 * mound - 20} q-14 -30 0 -60 q14 -30 0 -60`} fill="none" stroke={WATER} strokeWidth={8} opacity={flow} />)}
      <Tag x={290} y={470} text="① 연직배수 (PBD)" s={sp(g, pKkot - 14)} color={NAVY} size={42} />
      <Tag x={790} y={470} text="② 선행재하 (프리로딩)" s={sp(g, pPre)} color="#9a7e45" size={40} />
      <text x={790} y={540} textAnchor="middle" fontFamily="BlackHanSans" fontSize={32} fill="#5b636d" opacity={sp(g, pPre + 6)}>흙을 미리 쌓아 눌러 물 빼기</text>
      <Tag x={540} y={1250} text="💧 진흙 속 물 짜내기" s={sp(g, pSqueeze)} color="#2f6fb0" size={50} />
    </svg>
  );
};
const pDrill = W(I2, "파일", 24), pRock = W(I2, "바위층까지", 62), pPile = W(I2, "말뚝을", 82);
const Piles: React.FC<{ g: number }> = ({ g }) => {
  const d = ease(g, pDrill - 10, pRock + 6);
  const surf = TOPMUD + 50 - FILL;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#bfe0f5" b="#eaf5fc" />
      <Section f={g} wet={0.25} squeeze={1} />
      {[290, 350, 410, 470, 530].map((x, i) => <rect key={i} x={x - 12} y={surf} width={24} height={(ROCKY + 60 - surf) * d} fill="#b9c2cb" stroke="#5b636d" strokeWidth={4} />)}
      <rect x={-300} y={ROCKY} width={1680} height={8} fill="#ffd23f" opacity={sp(g, pRock)} />
      <Tower x={410} base={surf} h={300 * sp(g, pPile + 6)} w={300} />
      <Tag x={830} y={ROCKY - 50} text="🪨 단단한 바위층" s={sp(g, pRock)} color={ROCK} size={44} />
      <Tag x={800} y={600} text="③ 파일 기초" s={sp(g, pDrill)} color={GREEN} size={54} />
      <text x={800} y={690} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill="#3d4652" opacity={sp(g, pDrill + 6)}>바위층까지 말뚝을 박아 받치기</text>
      <Check x={800} y={460} s={sp(g, W(I2, "세우고요", 101), 9)} />
    </svg>
  );
};
const pSettle = W(I3, "가라앉아서", 34), pWatch = W(I3, "지켜보며", 83), pManage = W(I3, "관리하고", 99);
const Monitor: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, I3.from, pWatch);
  const pts = Array.from({ length: 21 }).map((_, i) => [180 + i * 36, 640 + 220 * (1 - Math.exp(-i / 6)) + 6 * Math.sin(i)]);
  const n = Math.max(2, Math.round(21 * k));
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <rect x={120} y={460} width={840} height={560} rx={30} fill="#fff" stroke={NAVY} strokeWidth={8} />
      <text x={160} y={540} fontFamily="BlackHanSans" fontSize={46} fill={NAVY}>지반 높이 기록</text>
      <line x1={180} y1={620} x2={180} y2={960} stroke="#9aa3ad" strokeWidth={4} />
      <line x1={180} y1={960} x2={920} y2={960} stroke="#9aa3ad" strokeWidth={4} />
      <path d={pts.slice(0, n).map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ")} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" />
      <text x={900} y={1000} textAnchor="end" fontFamily="BlackHanSans" fontSize={34} fill="#5b636d">시간 →</text>
      <Tag x={720} y={600} text="⬇ 조금씩 침하" s={sp(g, pSettle)} size={44} />
      <g transform="translate(540 1170)" opacity={sp(g, pWatch)}>
        <circle r={60} fill="#fff" stroke={NAVY} strokeWidth={8} />
        <text y={22} textAnchor="middle" fontSize={64}>🔍</text>
      </g>
      <Tag x={540} y={470 - 70} text="지금도 관리 중" s={sp(g, pManage)} color={GREEN} size={50} />
    </svg>
  );
};
const Night: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#1a2240" b="#3a3f70" />
    {[[120, 420], [260, 600], [400, 760], [560, 680], [700, 520], [850, 640], [980, 380]].map(([x, h], i) => (
      <g key={i}>
        <rect x={x - 60} y={1100 - h} width={120} height={h} fill="#2b3456" />
        {Array.from({ length: Math.floor(h / 40) }).map((_, r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={x - 40 + c * 44} y={1100 - h + 16 + r * 40} width={30} height={18} fill={(r + c + i) % 3 ? "#ffd36b" : "#4a5378"} />))}
      </g>
    ))}
    <rect x={-300} y={1100} width={1680} height={1400} fill="#24324f" />
    {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={((g * 2 + i * 130) % 1300) - 150} y={1130 + i * 20} width={90} height={5} rx={3} fill="#ffd36b" opacity={0.4} />)}
    <g transform="translate(540 480)" opacity={sp(g, CTA.from + 6)}>
      <rect x={-280} y={-64} width={560} height={128} rx={32} fill="#fff" stroke={NAVY} strokeWidth={6} />
      <text y={18} textAnchor="middle" fontFamily="BlackHanSans" fontSize={46} fill={NAVY}>💬 송도 가 본 사람?</text>
    </g>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: pMud - 4, el: (g) => <Aerial g={g} /> },
  { from: pMud - 4, to: I1.from, el: (g) => <MudQ g={g} /> },
  { from: I1.from, to: pBelow, el: (g) => <Fill g={g} /> },
  { from: pBelow, to: TW.from, el: (g) => <Sink g={g} /> },
  { from: TW.from, to: pPBD - 4, el: (g) => <MethodCard g={g} /> },
  { from: pPBD - 4, to: pKkot - 16, el: (g) => <Board g={g} /> },
  { from: pKkot - 16, to: I2.from, el: (g) => <Drain g={g} /> },
  { from: I2.from, to: I3.from, el: (g) => <Piles g={g} /> },
  { from: I3.from, to: CTA.from, el: (g) => <Monitor g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Night g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>갯벌 위 도시 송도,</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>어떻게 버틸까?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>갯벌 위 도시</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 112 }}>송도의 비밀</Stroked>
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

export const Songdo: React.FC = () => (
  <AbsoluteFill style={{ background: "#bfe0f5" }}>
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
    <Flash at={[pSink, pMethod]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="건축 비밀" light />
    <Audio src={staticFile("songdo/mix.wav")} />
  </AbsoluteFill>
);
