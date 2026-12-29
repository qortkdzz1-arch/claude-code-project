import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Dim } from "../sanxia/Sanxia";
import timeline from "../../public/jongmyo/timeline.json";

// Jongmyo Jeongjeon: hall that grew 7 → 11 → 15 → 19 bays. skills 0-9, 0-10 (신실, 증축, 영녕전 named + explained)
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
const RED = "#b8322a", GREEN = "#2f9e44", NAVY = "#1d2b4f", ROOF = "#3f4652", STONE = "#d9d2c0", DANCHEONG = "#2f8a6e";

const Tag: React.FC<{ x: number; y: number; text: string; s: number; color?: string; size?: number; rot?: number }> = ({ x, y, text, s, color = "#e8321f", size = 50, rot = 0 }) => {
  if (s <= 0) return null;
  const w = text.length * size * 0.84 + 56;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.6 + 0.4 * s})`} opacity={Math.min(1, s * 1.5)}>
      <rect x={-w / 2} y={-size * 0.86} width={w} height={size * 1.72} rx={18} fill={color} stroke="#fff" strokeWidth={6} />
      <text y={size * 0.34} textAnchor="middle" fontFamily="BlackHanSans" fontSize={size} fill="#fff">{text}</text>
    </g>
  );
};
const Sub: React.FC<{ y: number; text: string; s: number; light?: boolean }> = ({ y, text, s, light }) =>
  s <= 0 ? null : <text x={540} y={y} textAnchor="middle" fontFamily="BlackHanSans" fontSize={36} fill={light ? "#fff" : "#3d4652"} opacity={s}>{text}</text>;

// hall elevation centered at cx, base y; bays (float) with given bay width
export const Hall: React.FC<{ cx?: number; base?: number; bays: number; bw?: number; glowNew?: number; prev?: number }> = ({ cx = 540, base = 1100, bays, bw = 46, glowNew = 0, prev = 0 }) => {
  const n = Math.floor(bays);
  const wTot = bays * bw;
  const x0 = cx - wTot / 2;
  const colH = 150;
  return (
    <g>
      {/* stone platform (월대) */}
      <rect x={x0 - 60} y={base} width={wTot + 120} height={46} fill={STONE} stroke="#a89f88" strokeWidth={4} />
      <rect x={x0 - 140} y={base + 46} width={wTot + 280} height={40} fill="#cfc7b2" stroke="#a89f88" strokeWidth={4} />
      {/* bays */}
      {Array.from({ length: n }).map((_, i) => {
        const isNew = prev > 0 && (i < (n - prev) / 2 || i >= n - (n - prev) / 2);
        return (
          <g key={i}>
            <rect x={x0 + i * bw + 4} y={base - colH + 20} width={bw - 8} height={colH - 20} fill={isNew && glowNew > 0 ? "#ffe9a8" : "#8a4b2e"} opacity={isNew && glowNew > 0 ? 0.6 + 0.4 * glowNew : 1} />
            <rect x={x0 + i * bw + bw * 0.25} y={base - colH + 40} width={bw * 0.5} height={colH - 50} fill="#5a2f1c" />
          </g>
        );
      })}
      {Array.from({ length: n + 1 }).map((_, i) => <rect key={i} x={x0 + i * bw - 5} y={base - colH} width={10} height={colH} fill={RED} />)}
      <rect x={x0 - 6} y={base - colH - 18} width={wTot + 12} height={22} fill={DANCHEONG} />
      {/* long roof */}
      <path d={`M${x0 - 70} ${base - colH - 14} Q${x0 - 40} ${base - colH - 60} ${x0} ${base - colH - 90} L${x0 + wTot} ${base - colH - 90} Q${x0 + wTot + 40} ${base - colH - 60} ${x0 + wTot + 70} ${base - colH - 14}Z`} fill={ROOF} />
      <rect x={x0 - 10} y={base - colH - 104} width={wTot + 20} height={18} rx={8} fill="#2b3038" />
      {Array.from({ length: Math.floor(wTot / 14) }).map((_, i) => <line key={i} x1={x0 + i * 14} y1={base - colH - 86} x2={x0 + i * 14 - 6} y2={base - colH - 20} stroke="#2b3038" strokeWidth={3} />)}
    </g>
  );
};
const Sky: React.FC<{ dusk?: boolean }> = ({ dusk }) => <Bg a={dusk ? "#f2a36b" : "#bfe0f5"} b={dusk ? "#ffe0b8" : "#eef7fd"} />;
const Ground: React.FC = () => <rect x={-300} y={1186} width={1680} height={1300} fill="#cdbf9e" />;

// ---------- shots ----------
const pAsk = W(HOOK, "아시나요", 98);
const Hook: React.FC<{ g: number }> = ({ g }) => {
  const bays = 7 + 12 * ease(g, 0, 70);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Sky />
      <Ground />
      <Hall bays={bays} bw={46} />
      <text x={540} y={780} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke">{Math.round(bays)}칸</text>
      <text x={900} y={640} textAnchor="middle" fontFamily="BlackHanSans" fontSize={170} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, pAsk)}>?</text>
    </svg>
  );
};
const pName = W(I1, "종묘의", 45), pRoom = W(I1, "신실이", 134), pKing = W(I1, "왕과", 78);
const Hall7: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Sky />
    <Ground />
    <g transform="translate(540 1100) scale(1.6) translate(-540 -1100)"><Hall bays={7} bw={46} /></g>
    <Tag x={540} y={580} text="종묘 정전" s={sp(g, pName)} color={NAVY} size={60} />
    <Sub y={660} text="조선 왕과 왕비의 신주를 모신 사당" s={sp(g, pName + 6)} />
  </svg>
);
const Room: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#3a2418" b="#5a3a26" />
    <rect x={200} y={700} width={680} height={500} fill="#6b3f26" stroke={RED} strokeWidth={14} />
    <rect x={360} y={980} width={360} height={60} fill="#c9a24a" />
    <g transform="translate(540 900)" opacity={sp(g, pRoom)}>
      <rect x={-40} y={-120} width={80} height={200} rx={10} fill="#f4ead3" stroke="#8a6d3a" strokeWidth={5} />
      <rect x={-60} y={80} width={120} height={20} fill="#8a6d3a" />
    </g>
    <circle cx={540} cy={860} r={190} fill="#ffe9a8" opacity={0.15 + 0.05 * Math.sin(g / 6)} />
    <Tag x={540} y={580} text="신실" s={sp(g, pRoom)} color={RED} size={60} />
    <Sub y={660} text="신주(위패)를 한 분씩 모시는 방" s={sp(g, pRoom + 6)} light />
  </svg>
);
const p11 = W(I2, "11칸", 119), p15 = W(I2, "15칸", 141), p19 = W(I2, "19칸이", 177), pAdd = W(I2, "덧붙여", 86);
const Grow: React.FC<{ g: number }> = ({ g }) => {
  const bays = 7 + 4 * ease(g, p11 - 8, p11 + 4) + 4 * ease(g, p15 - 8, p15 + 4) + 4 * ease(g, p19 - 8, p19 + 4);
  const prev = g >= p19 - 8 ? 15 : g >= p15 - 8 ? 11 : g >= p11 - 8 ? 7 : 0;
  const glow = g >= p11 - 8 ? 1 - lin(g, (g >= p19 - 8 ? p19 : g >= p15 - 8 ? p15 : p11) + 4, (g >= p19 - 8 ? p19 : g >= p15 - 8 ? p15 : p11) + 24) : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Sky />
      <Ground />
      <Hall bays={bays} bw={48} prev={prev} glowNew={glow} />
      <text x={540} y={800} textAnchor="middle" fontFamily="BlackHanSans" fontSize={150} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke">{Math.round(bays)}칸</text>
      <Tag x={540} y={580} text="증축: 옆으로 덧붙여 짓기" s={sp(g, pAdd)} color={GREEN} size={48} />
    </svg>
  );
};
const pEnd = W(TW, "끝없이", 8), pNo = W(TW, "아니요", 50), pYN = W(TW, "영녕전으로", 147);
const Endless: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Sky />
    <Ground />
    <g transform={`translate(540 1100) scale(${1 + 0.6 * ease(g, TW.from, pNo)}) translate(-540 -1100)`}><Hall bays={19 + 30 * ease(g, TW.from, pNo)} bw={48} /></g>
    <text x={540} y={760} textAnchor="middle" fontFamily="BlackHanSans" fontSize={170} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke" opacity={sp(g, pEnd)}>∞ ?</text>
  </svg>
);
const Yeong: React.FC<{ g: number }> = ({ g }) => {
  const mv = ease(g, pYN - 6, pYN + 30);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Sky />
      <Ground />
      <g transform="translate(-60 0)"><Hall cx={380} base={1100} bays={9} bw={40} /></g>
      <g transform="translate(830 1100) scale(0.75) translate(-830 -1100)"><Hall cx={830} base={1100} bays={6} bw={40} /></g>
      {[0, 1, 2].map((i) => {
        const x = 420 + i * 40 + (840 - 420) * mv, y = 880 - 120 * Math.sin(mv * Math.PI) - i * 10;
        return <rect key={i} x={x - 14} y={y - 40} width={28} height={70} rx={5} fill="#f4ead3" stroke="#8a6d3a" strokeWidth={4} opacity={lin(g, pYN - 10, pYN - 4)} />;
      })}
      <text x={320} y={1260} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill={NAVY}>정전</text>
      <text x={830} y={1260} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill={NAVY}>영녕전</text>
      <Tag x={540} y={580} text="영녕전" s={sp(g, pYN)} color={NAVY} size={56} />
      <Sub y={660} text="정전에서 옮긴 신주를 모신 별도의 사당" s={sp(g, pYN + 6)} />
    </svg>
  );
};
const p101 = W(I3, "101미터", 50), pRare = W(I3, "세계에서", 133);
const Long: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Sky />
    <Ground />
    <g transform={`translate(${30 - 60 * lin(g, I3.from, CTA.from)} 0)`}><Hall bays={19} bw={50} /></g>
    {g >= p101 - 4 && <Dim x1={65} y1={1250} x2={1015} y2={1250} f={g} a={p101 - 4} label="약 101m" />}
    <Tag x={540} y={580} text="세계에서 보기 드문 수평 건축" s={sp(g, pRare)} color={GREEN} size={44} />
    <Sub y={660} text="1995년 유네스코 세계유산 등재" s={sp(g, pRare + 8)} />
  </svg>
);
const Dusk: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Sky dusk />
    <rect x={-300} y={1186} width={1680} height={1300} fill="#b39878" />
    <Hall bays={19} bw={50} />
    <g transform="translate(540 600)" opacity={sp(g, CTA.from + 6)}>
      <rect x={-280} y={-64} width={560} height={128} rx={32} fill="#fff" stroke={NAVY} strokeWidth={6} />
      <text y={18} textAnchor="middle" fontFamily="BlackHanSans" fontSize={46} fill={NAVY}>💬 직접 본 사람? 🙋</text>
    </g>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: pRoom - 6, el: (g) => <Hall7 g={g} /> },
  { from: pRoom - 6, to: I2.from, el: (g) => <Room g={g} /> },
  { from: I2.from, to: TW.from, el: (g) => <Grow g={g} /> },
  { from: TW.from, to: W(TW, "일부", 110), el: (g) => <Endless g={g} /> },
  { from: W(TW, "일부", 110), to: I3.from, el: (g) => <Yeong g={g} /> },
  { from: I3.from, to: CTA.from, el: (g) => <Long g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <Dusk g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>왕이 죽을 때마다</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>길어진 건물?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>왕이 죽을 때마다</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 112 }}>길어진 건물</Stroked>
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

export const Jongmyo: React.FC = () => (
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
    <Flash at={[p19, pNo]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="건축 비밀" light />
    <Audio src={staticFile("jongmyo/mix.wav")} />
  </AbsoluteFill>
);
