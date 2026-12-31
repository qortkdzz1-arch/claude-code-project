import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../TapOutro";
import { Bg, Check, Dim, Rings, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/sunright/timeline.json";

// 일조권 사선제한: why the north side of Korean villas steps back. skills 0-9 / 0-10, tap outro
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), TW = S("twist"), CTA = S("cta"), TAP = S("tap"), OUT = S("outro");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const RED = "#e8321f", GREEN = "#2f9e44", NAVY = "#1d2b4f", SUN = "#ffc93c";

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

// section: ground at GY; north lot line at LX (left); 1 m = M px. villa sits south (right) of the line.
export const GY = 1180, LX = 330, M = 34;
// envelope: x >= LX + 1.5 m up to 10 m; above 10 m, gap >= h/2
const minX = (hm: number) => LX + (hm <= 10 ? 1.5 : hm / 2) * M;
const FLOOR = 3; // m per floor
// villa as stacked floors; north edge follows the envelope, south edge vertical
export const Villa: React.FC<{ floors: number; stepped?: boolean; south?: number; color?: string; x0?: number }> = ({ floors, stepped = true, south = 820, color = "#e9e2d3", x0 }) => {
  const n = Math.ceil(floors);
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const k = Math.min(1, floors - i);
        const top = (i + 1) * FLOOR;
        const left = x0 ?? (stepped ? minX(top) : minX(1));
        const y = GY - (i + 1) * FLOOR * M;
        return (
          <g key={i} opacity={k}>
            <rect x={left} y={y} width={south - left} height={FLOOR * M} fill={color} stroke="#9a9384" strokeWidth={4} />
            {Array.from({ length: Math.max(1, Math.floor((south - left - 30) / 70)) }).map((_, j) => (
              <rect key={j} x={left + 24 + j * 70} y={y + 26} width={42} height={44} rx={4} fill="#8fb6d6" stroke="#6b8aa4" strokeWidth={3} />
            ))}
          </g>
        );
      })}
      <rect x={(x0 ?? minX(n * FLOOR)) - 10} y={GY - n * FLOOR * M - 12} width={south - (x0 ?? minX(n * FLOOR)) + 20} height={12} fill="#7d7566" opacity={Math.min(1, floors - n + 1)} />
    </g>
  );
};
const Neighbor: React.FC<{ lit: number }> = ({ lit }) => (
  <g>
    <rect x={60} y={GY - 180} width={230} height={180} fill="#d8cdb8" stroke="#9a9384" strokeWidth={4} />
    <path d="M40 1000 L175 920 L310 1000Z" fill="#7a5a4a" />
    {[95, 200].map((x) => <rect key={x} x={x} y={GY - 140} width={60} height={60} fill={lit > 0 ? `rgba(255,214,90,${0.4 + 0.6 * lit})` : "#7e97ad"} stroke="#6b8aa4" strokeWidth={3} />)}
  </g>
);
const Ground: React.FC = () => (
  <g>
    <rect x={-300} y={GY} width={1680} height={1400} fill="#b9ab8f" />
    <line x1={LX} y1={GY + 60} x2={LX} y2={360} stroke={RED} strokeWidth={6} strokeDasharray="18 12" />
    <text x={LX - 12} y={GY + 46} textAnchor="end" fontFamily="BlackHanSans" fontSize={30} fill={RED}>북쪽 경계선</text>
  </g>
);
const Compass: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={60} fill="#fff" stroke={NAVY} strokeWidth={6} />
    <path d="M-40 0 L0 -14 L0 14Z" fill={RED} />
    <path d="M40 0 L0 -14 L0 14Z" fill="#9aa3ad" />
    <text x={-48} y={-22} fontFamily="BlackHanSans" fontSize={30} fill={RED}>N</text>
    <text x={30} y={-22} fontFamily="BlackHanSans" fontSize={30} fill={NAVY}>S</text>
  </g>
);
const SunRays: React.FC<{ f: number; to: [number, number][]; k: number }> = ({ f, to, k }) => (
  <g opacity={k}>
    <circle cx={1000} cy={430} r={70 + 6 * Math.sin(f / 5)} fill={SUN} />
    <circle cx={1000} cy={430} r={110} fill={SUN} opacity={0.2} />
    {to.map(([x, y], i) => <line key={i} x1={960} y1={460} x2={x} y2={y} stroke={SUN} strokeWidth={10} strokeDasharray="30 18" strokeDashoffset={-f * 4} opacity={0.85} />)}
  </g>
);

// ---------- shots ----------
const pStairs = W(HOOK, "계단처럼", 48), pAsk = W(HOOK, "있을까요", 72);
const Street: React.FC<{ g: number }> = ({ g }) => {
  const pan = -260 * lin(g, 0, HOOK.dur + 20);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#bfe0f5" b="#eef7fd" />
      <g transform={`translate(${pan} 0)`}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${i * 420 - 120} 0)`}>
            <Villa floors={5} south={760} color={["#e9e2d3", "#dfd6c4", "#e6dccb", "#e2d8c8"][i]} />
          </g>
        ))}
      </g>
      <rect x={-300} y={GY} width={1680} height={1400} fill="#8f8b84" />
      <Rings x={430} y={720} f={g} a={pStairs} />
      <text x={880} y={640} textAnchor="middle" fontFamily="BlackHanSans" fontSize={170} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, pAsk)}>?</text>
    </svg>
  );
};
const pMistake = W(I1, "실수도", 9), pName = W(I1, "일조권", 41), pNorth = W(I1, "북쪽", 98);
const Name: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#eef3fb" b="#d6e1f2" />
    <Ground />
    <Villa floors={5} />
    <g opacity={sp(g, pMistake) * (1 - lin(g, pName - 4, pName))}><Tag x={720} y={560} text="멋? 실수?" s={1} color="#5b636d" size={50} /><XMark x={900} y={540} s={0.8} /></g>
    <Tag x={540} y={560} text="일조권 사선제한" s={sp(g, pName)} color={NAVY} size={60} />
    <Sub y={640} text="건축법 시행령 제86조 · 주거지역의 높이 제한" s={sp(g, pName + 6)} />
  </svg>
);
const Light: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff6dc" b="#ffe9b8" />
    <Ground />
    <Neighbor lit={lin(g, pNorth + 10, pNorth + 30)} />
    <Villa floors={5} />
    <SunRays f={g} to={[[180, GY - 120], [120, GY - 60], [260, GY - 100]]} k={lin(g, pNorth - 4, pNorth + 10)} />
    <Tag x={540} y={560} text="☀ 북쪽 이웃집 햇빛 보호" s={sp(g, pNorth)} color="#e8a21f" size={48} />
    <Compass x={990} y={1110} s={0.7} />
  </svg>
);
const pHigher = W(I2, "높아질수록", 11), pLine = W(I2, "경계선에서", 50), p10 = W(I2, "10미터가", 114), pHalf = W(I2, "절반", 177);
const Rule: React.FC<{ g: number }> = ({ g }) => {
  const floors = 1 + 6 * ease(g, pHigher - 6, pHalf + 10);
  const env = (hm: number) => minX(hm);
  const pts = Array.from({ length: 27 }).map((_, i) => { const h = i * 0.85; return `${i ? "L" : "M"}${env(h)} ${GY - h * M}`; }).join(" ");
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <Ground />
      <Neighbor lit={1} />
      <Villa floors={floors} />
      <path d={pts} fill="none" stroke={RED} strokeWidth={6} opacity={sp(g, pLine)} />
      <g opacity={sp(g, pLine)}><Dim x1={LX} y1={GY - 40} x2={minX(1)} y2={GY - 40} f={g} a={pLine} label="1.5m" size={34} /></g>
      {g >= p10 && <g opacity={sp(g, p10)}>
        <line x1={150} y1={GY - 10 * M} x2={1000} y2={GY - 10 * M} stroke={NAVY} strokeWidth={4} strokeDasharray="12 10" />
        <text x={980} y={GY - 10 * M - 14} textAnchor="end" fontFamily="BlackHanSans" fontSize={36} fill={NAVY}>높이 10m</text>
      </g>}
      {g >= pHalf - 4 && <g opacity={sp(g, pHalf)}>
        <line x1={LX} y1={GY - 20 * M} x2={minX(20)} y2={GY - 20 * M} stroke={RED} strokeWidth={6} />
        <text x={(LX + minX(20)) / 2} y={GY - 20 * M - 16} textAnchor="middle" fontFamily="BlackHanSans" fontSize={32} fill={RED}>높이의 ½</text>
      </g>}
      <Tag x={540} y={500} text="정북방향 이격거리" s={sp(g, pHigher)} color={NAVY} size={50} />
      <Sub y={580} text="10m까지 1.5m 이상 · 10m 넘으면 높이의 절반 이상" s={sp(g, p10)} />
    </svg>
  );
};
const pSouth = W(TW, "남쪽은요", 7), pNoRule = W(TW, "남쪽엔", 32), pCut = W(TW, "깎인", 89);
const SouthQ: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#0b1020" />
    <g transform="translate(540 900)" opacity={sp(g, TW.from + 2)}>
      <circle r={120} fill={SUN} />
      <text y={260} textAnchor="middle" fontFamily="BlackHanSans" fontSize={100} fill="#fff">남쪽은?</text>
    </g>
  </svg>
);
const Facing: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#eef3fb" b="#d6e1f2" />
    <Ground />
    <Villa floors={7} south={930} />
    <g opacity={sp(g, pNoRule)}>
      <line x1={930} y1={GY} x2={930} y2={GY - 21 * M} stroke={GREEN} strokeWidth={10} />
      <Tag x={900} y={GY - 22 * M - 40} text="남쪽: 반듯" s={1} color={GREEN} size={40} />
    </g>
    <g opacity={sp(g, pCut)}>
      <Tag x={300} y={560} text="깎인 쪽 = 북쪽 🧭" s={1} color={RED} size={52} />
    </g>
    <Compass x={1000} y={1110} s={0.7} />
    <Check x={880} y={500} s={sp(g, pCut + 8, 9)} />
  </svg>
);
const Poll: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff6e6" b="#ffe7bf" />
    <g transform={`translate(540 900) scale(${2.2 * sp(g, CTA.from + 2)})`}><Compass x={0} y={0} /></g>
    <text x={540} y={1230} textAnchor="middle" fontFamily="BlackHanSans" fontSize={54} fill={NAVY} opacity={sp(g, W(CTA, "깎였나요", 46))}>💬 우리 동네 빌라, 어느 쪽?</text>
  </svg>
);
const End: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#7a8fa8" b="#a9b8c8" />
    <g transform={`translate(${-80 - 60 * lin(g, TAP.from, TAP.from + TAP.dur + OUT.dur)} 0)`} opacity={0.55}>
      {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${i * 420 - 120} 0)`}><Villa floors={5} south={760} /></g>)}
    </g>
    <rect x={-300} y={GY} width={1680} height={1400} fill="#6f6b64" />
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Street g={g} /> },
  { from: I1.from, to: pNorth - 6, el: (g) => <Name g={g} /> },
  { from: pNorth - 6, to: I2.from, el: (g) => <Light g={g} /> },
  { from: I2.from, to: TW.from, el: (g) => <Rule g={g} /> },
  { from: TW.from, to: pNoRule - 4, el: (g) => <SouthQ g={g} /> },
  { from: pNoRule - 4, to: CTA.from, el: (g) => <Facing g={g} /> },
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
  if (f >= TAP.from) return null;
  const big = f < HOOK.dur;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08 }}>
      <Stroked color={C.white} stroke={big ? 11 : 9} style={{ fontSize: big ? 96 : 58 }}>동네 빌라 꼭대기,</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={big ? 13 : 10} style={{ fontSize: big ? 112 : 64 }}>왜 깎였을까?</Stroked>
    </div>
  );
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

export const Sunright: React.FC = () => (
  <AbsoluteFill style={{ background: "#eef3fb" }}>
    {shots.map((s, i) => (
      <Sequence key={i} from={i === 0 ? 0 : s.from - OV} durationInFrames={s.to - s.from + (i === 0 ? 0 : OV) + OV} layout="none">
        <ShotView shot={s} first={i === 0} />
      </Sequence>
    ))}
    <Title />
    <CaptionLayer />
    <TapOutro tap={TAP} out={OUT} />
    <Header series="건축 비밀" light />
    <Audio src={staticFile("sunright/mix.wav")} />
  </AbsoluteFill>
);
