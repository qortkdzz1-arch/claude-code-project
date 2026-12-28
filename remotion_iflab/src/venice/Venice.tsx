import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Check, XMark } from "../sanxia/Sanxia";
import { FILL, ROCKY, Section, TOPMUD, Tower } from "../songdo/Songdo";
import timeline from "../../public/venice/timeline.json";

// growth rules (0-9) + real method names (0-10): split-screen from frame 0
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), TW = S("twist"), I2 = S("item", 2), I3 = S("item", 3), I4 = S("item", 4), CTA = S("cta"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const Wn = (s: Scene, p: string, n: number, fb: number) => {
  const w = s.words.filter((x) => x.text.startsWith(p))[n];
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", WOOD = "#9a6a3a", MUD = "#7d6d5c", CANAL = "#3f8f9f", STONE = "#e9e2d0", WATER = "#5fb0ff";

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
const Sub: React.FC<{ x: number; y: number; text: string; s: number }> = ({ x, y, text, s }) =>
  s <= 0 ? null : <text x={x} y={y} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill="#3d4652" opacity={s}>{text}</text>;

// Venice palazzo (front), base at y=0
export const Palazzo: React.FC<{ w?: number; h?: number; c?: string }> = ({ w = 300, h = 360, c = "#e8a87c" }) => (
  <g>
    <rect x={-w / 2} y={-h} width={w} height={h} fill={c} stroke="#9a6a4a" strokeWidth={5} />
    <rect x={-w / 2 - 10} y={-h - 18} width={w + 20} height={22} fill="#c97b5a" />
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((k) => {
      const x = -w / 2 + 28 + k * ((w - 56) / 4) + 6, y = -h + 40 + r * (h / 3.4);
      return <path key={`${r}${k}`} d={`M${x} ${y + 60} L${x} ${y + 20} Q${x + 22} ${y - 6} ${x + 44} ${y + 20} L${x + 44} ${y + 60}Z`} fill="#3d5a6e" />;
    }))}
  </g>
);
// Venice cross-section: canal + stone + wooden piles (not reaching rock)
const VTOP = 860;
export const VSection: React.FC<{ f: number; piles?: number; stone?: number; city?: number; fric?: number; wet?: number }> = ({ f, piles = 1, stone = 1, city = 1, fric = 0, wet = 1 }) => (
  <g>
    <rect x={-300} y={ROCKY} width={1680} height={1400} fill="#4a4f57" />
    <rect x={-300} y={VTOP} width={1680} height={ROCKY - VTOP} fill={MUD} />
    {Array.from({ length: 36 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${VTOP + 30 + rnd(i + 5) * (ROCKY - VTOP - 60)} q-8 14 0 18 q8 -4 0 -18`} fill={WATER} opacity={0.7 * wet} />)}
    {/* canal on the left */}
    <rect x={-300} y={VTOP - 120} width={420} height={120} fill={CANAL} />
    {Array.from({ length: 5 }).map((_, i) => <rect key={i} x={((f * 2 + i * 90) % 420) - 300} y={VTOP - 100 + i * 18} width={50} height={4} rx={2} fill="#fff" opacity={0.5} />)}
    {/* piles */}
    {Array.from({ length: 22 }).map((_, i) => {
      const x = 150 + i * 38;
      const d = Math.min(1, Math.max(0, piles * 22 - i));
      const len = (ROCKY - 110 - VTOP) * d;
      return <rect key={i} x={x - 11} y={VTOP - 10} width={22} height={len} fill={WOOD} stroke="#6b4422" strokeWidth={3} />;
    })}
    {fric > 0 && [190, 380, 570, 760, 950].map((x, i) => [0, 1, 2].map((k) => <path key={`${i}${k}`} d={`M${x + 22} ${VTOP + 70 + k * 90} v-40 m-12 14 l12 -14 l12 14`} fill="none" stroke="#ffd23f" strokeWidth={6} strokeLinecap="round" opacity={fric * (0.6 + 0.4 * Math.sin(f / 4 + k))} />))}
    {/* stone slab */}
    {stone > 0 && <rect x={130} y={VTOP - 40} width={860} height={40 * stone} fill={STONE} stroke="#b8ae96" strokeWidth={4} />}
    {stone > 0 && Array.from({ length: 8 }).map((_, i) => <line key={i} x1={130 + i * 108} y1={VTOP - 40} x2={130 + i * 108} y2={VTOP} stroke="#b8ae96" strokeWidth={3} opacity={stone} />)}
    {city > 0 && <g transform={`translate(0 ${VTOP - 40})`} opacity={city}>
      <g transform={`translate(330 0) scale(${0.7 + 0.3 * city})`}><Palazzo c="#e8a87c" /></g>
      <g transform={`translate(640 0) scale(${0.6 + 0.3 * city})`}><Palazzo c="#f2d07a" h={420} /></g>
      <g transform={`translate(880 0) scale(${0.5 + 0.3 * city})`}><Palazzo c="#d98f8f" w={220} h={300} /></g>
    </g>}
  </g>
);

// ---------- shots ----------
const pMud = W(HOOK, "진흙", 46);
const Hook: React.FC<{ g: number }> = ({ g }) => {
  const k = 0.35 + 0.65 * ease(g, 0, 22);
  const mud = ease(g, pMud - 6, pMud + 14);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#bfe0f5" b="#eaf5fc" />
      <g transform={`translate(${-540 * (1 - k)} 0)`}>
        <rect x={0} y={1000} width={540} height={1000} fill={CANAL} />
        <g transform="translate(150 1000) scale(0.75)"><Palazzo c="#e8a87c" /></g>
        <g transform="translate(380 1000) scale(0.85)"><Palazzo c="#f2d07a" h={420} w={240} /></g>
        <path d="M60 1080 q120 30 240 0 l-20 20 q-100 20 -200 0Z" fill="#222" />
        <text x={270} y={560} textAnchor="middle" fontFamily="BlackHanSans" fontSize={70} fill={NAVY}>베네치아</text>
      </g>
      <g transform={`translate(${540 * (1 - k)} 0)`}>
        <rect x={540} y={1000} width={540} height={1000} fill="#c9cdd2" />
        <Tower x={680} base={1000} h={380} w={120} />
        <Tower x={860} base={1000} h={300} w={130} />
        <Tower x={1010} base={1000} h={220} w={100} />
        <text x={810} y={560} textAnchor="middle" fontFamily="BlackHanSans" fontSize={70} fill={NAVY}>송도</text>
      </g>
      <line x1={540} y1={300} x2={540} y2={2000} stroke="#fff" strokeWidth={10} />
      <rect x={-300} y={1000 + 260 * (1 - mud)} width={1680} height={1200} fill={MUD} opacity={mud} />
      {mud > 0 && Array.from({ length: 30 }).map((_, i) => <path key={i} d={`M${rnd(i) * 1080} ${1080 + rnd(i + 4) * 180} q-8 14 0 18 q8 -4 0 -18`} fill={WATER} opacity={0.7 * mud} />)}
      <Tag x={540} y={1180} text="둘 다 진흙 위!" s={sp(g, pMud + 6)} color="#8a6a3a" size={58} />
    </svg>
  );
};
const pPiles = W(I1, "말뚝을", 48), pHammer = W(I1, "때려", 75), pStone = W(I1, "돌판을", 111), pCity = W(I1, "도시를", 132);
const VBuild: React.FC<{ g: number }> = ({ g }) => {
  const piles = ease(g, pPiles - 6, pHammer + 20);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#bfe0f5" b="#eaf5fc" />
      <VSection f={g} piles={piles} stone={ease(g, pStone - 4, pStone + 10)} city={ease(g, pCity - 4, pCity + 18)} />
      {g >= pHammer - 4 && g < pStone && <g transform={`translate(${150 + Math.min(21, Math.floor(piles * 22)) * 38} ${VTOP - 120 + 30 * Math.abs(Math.sin(g / 2))})`}><rect x={-40} y={-30} width={80} height={50} rx={8} fill="#5b636d" /><rect x={-6} y={-90} width={12} height={60} fill="#8d6e4a" /></g>}
      <Tag x={540} y={470} text="🪵 나무 말뚝 빽빽이" s={sp(g, pPiles)} color={WOOD} size={50} />
      <Tag x={300} y={VTOP - 230} text="돌판" s={sp(g, pStone)} color="#8a7d5c" size={44} />
    </svg>
  );
};
const pRot = W(TW, "상하지", 52), pO2 = W(TW, "산소가", 84), pFungus = W(TW, "균이", 170), pYears = W(TW, "수백", 215);
const RotQ: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#e8f4f6" b="#cfe6ea" />
    <rect x={-300} y={560} width={1680} height={700} fill={CANAL} opacity={0.5} />
    <g transform="translate(540 900)">
      <rect x={-50} y={-380} width={100} height={760} rx={14} fill={WOOD} stroke="#6b4422" strokeWidth={6} />
      {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M-40 ${-330 + i * 120} q40 20 80 0`} fill="none" stroke="#6b4422" strokeWidth={4} />)}
      {g >= pRot && [[-90, -120], [80, 40], [-80, 200]].map(([x, y], i) => <text key={i} x={x} y={y} textAnchor="middle" fontSize={70} opacity={sp(g, pRot + i * 4)}>🍄</text>)}
    </g>
    <text x={840} y={760} textAnchor="middle" fontFamily="BlackHanSans" fontSize={190} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, TW.from + 4)}>?</text>
    <Tag x={540} y={470} text="물속 나무, 썩지 않을까?" s={sp(g, TW.from + 8)} color={NAVY} size={46} />
  </svg>
);
const Anaerobic: React.FC<{ g: number }> = ({ g }) => {
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#6e5e4e" b="#5a4b3d" />
      <rect x={-300} y={-300} width={1680} height={2520} fill={MUD} />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={360 + rnd(i + 3) * 900} r={3 + rnd(i + 5) * 5} fill="#5e5040" />)}
      <rect x={490} y={300} width={100} height={1000} fill={WOOD} stroke="#6b4422" strokeWidth={6} />
      {[[250, 620], [830, 560], [220, 960], [860, 1000]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`} opacity={sp(g, pO2 + i * 3)}>
          <circle r={56} fill="none" stroke={WATER} strokeWidth={6} />
          <text y={18} textAnchor="middle" fontFamily="BlackHanSans" fontSize={46} fill={WATER}>O₂</text>
          <g opacity={sp(g, W(TW, "없는", 110))}><XMark x={40} y={-40} s={0.45} /></g>
        </g>
      ))}
      {g >= pFungus && <g opacity={sp(g, pFungus)}>
        <text x={360} y={800} textAnchor="middle" fontSize={80} opacity={0.5}>🦠</text>
        <text x={720} y={820} textAnchor="middle" fontSize={80} opacity={0.5}>🦠</text>
        <XMark x={360} y={790} s={0.55} /><XMark x={720} y={810} s={0.55} />
      </g>}
      <Tag x={540} y={470} text="산소 없음 → 균이 못 삶" s={sp(g, pO2)} color="#2f6fb0" size={44} />
      <g transform="translate(540 1180)" opacity={sp(g, pYears)}>
        <rect x={-230} y={-60} width={460} height={110} rx={30} fill="#fff" stroke={NAVY} strokeWidth={6} />
        <text y={18} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill={NAVY}>⏳ 수백 년</text>
      </g>
    </svg>
  );
};
const pNoRock = W(I2, "닿지", 35), pFric = W(I2, "마찰로", 73), pFricPile = W(I2, "마찰말뚝이에요", 96);
const Friction: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#bfe0f5" b="#eaf5fc" />
    <VSection f={g} fric={sp(g, pFric)} />
    <g opacity={sp(g, pNoRock)}>
      <line x1={980} y1={ROCKY - 110} x2={980} y2={ROCKY} stroke={RED} strokeWidth={6} strokeDasharray="12 8" />
      <text x={950} y={ROCKY - 40} textAnchor="end" fontFamily="BlackHanSans" fontSize={36} fill="#fff">바위까지 안 닿음</text>
    </g>
    <Tag x={540} y={470} text="마찰말뚝" s={sp(g, pFricPile)} color={WOOD} size={60} />
    <Sub x={540} y={550} text="진흙과 맞닿은 면의 마찰로 무게를 버팀" s={sp(g, pFricPile + 6)} />
  </svg>
);
const pPBD = W(I3, "PBD로", 30), pOut = W(I3, "빼고", 69), pConc = W(I3, "콘크리트", 86), pRock = W(I3, "바위층까지", 108), pBear = W(I3, "지지말뚝을", 135);
const SongdoSec: React.FC<{ g: number }> = ({ g }) => {
  const surf = TOPMUD + 50 - FILL;
  const d = ease(g, pConc - 4, pRock + 10);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#bfe0f5" b="#eaf5fc" />
      <Section f={g} drains={1} flow={lin(g, pPBD, pOut) * (1 - lin(g, pOut + 10, pOut + 20))} squeeze={ease(g, pOut - 6, pOut + 20)} wet={1 - 0.75 * ease(g, pOut - 6, pOut + 20)} />
      {[300, 360, 420, 480, 540].map((x, i) => <rect key={i} x={x - 13} y={surf} width={26} height={(ROCKY + 60 - surf) * d} fill="#c3cad2" stroke="#5b636d" strokeWidth={4} />)}
      <rect x={-300} y={ROCKY} width={1680} height={8} fill="#ffd23f" opacity={sp(g, pRock)} />
      <Tower x={420} base={surf} h={300 * sp(g, pBear)} w={300} />
      <Tag x={800} y={600} text="① PBD로 물 빼기" s={sp(g, pPBD)} color={NAVY} size={42} />
      <Tag x={800} y={700} text="② 지지말뚝" s={sp(g, pBear)} color={GREEN} size={50} />
      <Sub x={800} y={780} text="말뚝 끝을 바위층이 받쳐 줌" s={sp(g, pBear + 6)} />
    </svg>
  );
};
const pKeep = W(I4, "품고", 7), pDrainOut = Wn(I4, "빼고", 0, 55), pWin = W(I4, "이겼네요", 137);
const Summary: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#eef3fb" b="#d6e1f2" />
    <line x1={540} y1={420} x2={540} y2={1240} stroke="#fff" strokeWidth={10} />
    <g opacity={sp(g, I4.from + 2)}>
      <rect x={60} y={500} width={440} height={560} rx={30} fill={MUD} />
      {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${90 + rnd(i) * 380} ${540 + rnd(i + 2) * 480} q-10 16 0 22 q10 -6 0 -22`} fill={WATER} />)}
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={120 + i * 80} y={520} width={22} height={420} fill={WOOD} />)}
      <text x={280} y={1130} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill={NAVY}>베네치아</text>
    </g>
    <Tag x={280} y={460} text="💧 물을 품고" s={sp(g, pKeep)} color={CANAL} size={46} />
    <g opacity={sp(g, pDrainOut - 10)}>
      <rect x={580} y={500} width={440} height={560} rx={30} fill={MUD} />
      {Array.from({ length: 10 }).map((_, i) => { const t = ((g * 2 + i * 20) % 100) / 100; return <path key={i} d={`M${620 + (i % 5) * 85} ${1000 - t * 520} q-10 16 0 22 q10 -6 0 -22`} fill={WATER} opacity={1 - t} />; })}
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={640 + i * 80} y={520} width={22} height={540} fill="#c3cad2" />)}
      <rect x={580} y={1040} width={440} height={20} fill="#ffd23f" />
      <text x={800} y={1130} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill={NAVY}>송도</text>
    </g>
    <Tag x={800} y={460} text="⬆ 물을 빼고" s={sp(g, pDrainOut)} color="#2f6fb0" size={46} />
    <Check x={280} y={780} s={sp(g, pWin, 9)} />
    <Check x={800} y={780} s={sp(g, pWin + 4, 9)} />
  </svg>
);
const Next: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#bfe0f5" b="#eaf5fc" />
    {["🇳🇱 암스테르담", "🇦🇪 두바이 인공섬", "🏙 여의도"].map((t, i) => (
      <g key={i} transform={`translate(540 ${600 + i * 200}) scale(${sp(g, CTA.from + 2 + i * 5)})`}>
        <rect x={-320} y={-74} width={640} height={148} rx={36} fill="#fff" stroke={NAVY} strokeWidth={8} />
        <text y={22} textAnchor="middle" fontFamily="BlackHanSans" fontSize={60} fill={NAVY}>{t}</text>
      </g>
    ))}
    <text x={540} y={1240} textAnchor="middle" fontFamily="BlackHanSans" fontSize={54} fill={NAVY} opacity={sp(g, CTA.from + 20)}>💬 다음 도시 투표!</text>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: TW.from, el: (g) => <VBuild g={g} /> },
  { from: TW.from, to: pO2 - 4, el: (g) => <RotQ g={g} /> },
  { from: pO2 - 4, to: I2.from, el: (g) => <Anaerobic g={g} /> },
  { from: I2.from, to: I3.from, el: (g) => <Friction g={g} /> },
  { from: I3.from, to: I4.from, el: (g) => <SongdoSec g={g} /> },
  { from: I4.from, to: CTA.from, el: (g) => <Summary g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Next g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>진흙 위 도시</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>베네치아 vs 송도</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>베네치아 vs 송도</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 104 }}>진흙 위 도시</Stroked>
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

export const Venice: React.FC = () => (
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
    <Flash at={[pO2 - 4, I3.from]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="건축 비밀" light />
    <Audio src={staticFile("venice/mix.wav")} />
  </AbsoluteFill>
);
