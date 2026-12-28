import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Bg, Check, Dim, XMark } from "../sanxia/Sanxia";
import timeline from "../../public/agetaste/timeline.json";

// growth rules (skill 0-9): 31 s, faces already morphing at frame 0, short outro
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), I3 = S("item", 3), TW = S("twist"), I4 = S("item", 4), CTA = S("cta"), OUT = S("outro");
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

// face: m 0 soft/round → 1 angular masculine; tofu = pale round simple
export const Face: React.FC<{ m: number; tofu?: number }> = ({ m, tofu = 0 }) => {
  const jaw = 40 + 70 * m; // corner sharpness
  const skin = tofu > 0 ? "#f8e6d6" : SKIN;
  return (
    <g>
      <rect x={-40} y={150} width={80} height={90} rx={20} fill={skin} />
      <path d="M-200 360 Q-190 230 -90 210 L90 210 Q190 230 200 360Z" fill={tofu > 0 ? "#f2f2f2" : "#3d6fb6"} />
      <path d={`M-150 -60 Q-150 -220 0 -225 Q150 -220 150 -60 L150 ${40 + 20 * m} Q${150 - jaw * 0.3} ${150 + 10 * m} ${60 + 20 * m} ${185 + 5 * m} L${-60 - 20 * m} ${185 + 5 * m} Q${-150 + jaw * 0.3} ${150 + 10 * m} -150 ${40 + 20 * m}Z`} fill={skin} />
      {/* hair */}
      <path d={`M-160 -40 Q-170 -250 0 -255 Q170 -250 160 -40 Q${150 - 60 * (1 - m)} -170 0 ${-175 + 40 * (1 - m)} Q${-150 + 60 * (1 - m)} -170 -160 -40Z`} fill="#2b2420" />
      {/* brows */}
      <path d={`M-95 -70 L-30 ${-75 - 6 * m} M95 -70 L30 ${-75 - 6 * m}`} stroke="#2b2420" strokeWidth={8 + 10 * m} strokeLinecap="round" />
      {/* eyes */}
      {tofu > 0 ? <path d="M-80 -20 q20 -14 40 0 M40 -20 q20 -14 40 0" fill="none" stroke="#2b2420" strokeWidth={8} strokeLinecap="round" /> : <><ellipse cx={-60} cy={-25} rx={14 - 3 * m} ry={18 - 6 * m} fill="#2b2420" /><ellipse cx={60} cy={-25} rx={14 - 3 * m} ry={18 - 6 * m} fill="#2b2420" /></>}
      <path d="M0 0 L-10 55 L10 55" fill="none" stroke="#c99a76" strokeWidth={6} strokeLinecap="round" />
      <path d={`M-45 100 Q0 ${120 - 10 * m} 45 100`} fill="none" stroke="#8a3a2a" strokeWidth={8} strokeLinecap="round" />
      {m > 0.5 && <g opacity={(m - 0.5) * 2} fill="#6b5a50">{Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={-90 + (i % 8) * 26} cy={130 + Math.floor(i / 8) * 18} r={2.5} />)}</g>}
      {(1 - m) > 0.5 && <><ellipse cx={-95} cy={50} rx={24} ry={14} fill="#ff9a9a" opacity={0.5} /><ellipse cx={95} cy={50} rx={24} ry={14} fill="#ff9a9a" opacity={0.5} /></>}
    </g>
  );
};
const AgeBar: React.FC<{ at: number; s: number }> = ({ at, s }) => (
  <g transform="translate(540 1200)" opacity={s}>
    <rect x={-420} y={-14} width={840} height={28} rx={14} fill="#fff" stroke={NAVY} strokeWidth={5} />
    {["10대", "20·30대", "50대+"].map((t, i) => <text key={i} x={-340 + i * 340} y={70} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44} fill={NAVY}>{t}</text>)}
    <circle cx={-340 + 340 * at} cy={0} r={30} fill={PINK} stroke="#fff" strokeWidth={6} />
  </g>
);

// ---------- shots ----------
const pDiff = W(HOOK, "다릅니다", 99);
const Hook: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff0f4" b="#ffd6e2" />
    {[0, 1, 2].map((i) => {
      const m = 0.5 + 0.5 * Math.sin(g / 7 + i * 2);
      return (
        <g key={i} transform={`translate(${200 + i * 340} ${860 + (i === 1 ? -40 : 30)}) scale(${i === 1 ? 0.8 : 0.62})`}>
          <rect x={-230} y={-300} width={460} height={700} rx={40} fill="#fff" stroke={NAVY} strokeWidth={10} />
          <Face m={m} />
          <text y={460} textAnchor="middle" fontFamily="BlackHanSans" fontSize={80} fill={PINK}>{["10대", "30대", "50대"][i]}</text>
        </g>
      );
    })}
    <Tag x={540} y={1260} text="나이마다 다르다!" s={sp(g, pDiff)} size={62} rot={-3} />
  </svg>
);
const FaceShot: React.FC<{ g: number; m: number; at: number; tag: string; tagAt: number; jaw?: number; bg: [string, string] }> = ({ g, m, at, tag, tagAt, jaw, bg }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a={bg[0]} b={bg[1]} />
    <g transform="translate(540 760) scale(1.3)"><Face m={m} /></g>
    {jaw !== undefined && g >= jaw && <Dim x1={330} y1={1010} x2={750} y2={1010} f={g} a={jaw} label="턱선" />}
    <AgeBar at={at} s={1} />
    <Tag x={540} y={470} text={tag} s={sp(g, tagAt)} color={PINK} size={54} rot={-3} />
  </svg>
);
const pSoft = W(I1, "부드러운", 25), pJaw = W(I2, "턱선", 33), pMasc = W(I2, "남자다운", 54), pHigh = W(I2, "가장", 87);
const p50 = W(I3, "50대", 11), pBack = W(I3, "다시", 55), pStudy = W(I3, "연구가", 106);
const Curve: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, I3.from, pBack + 20);
  const pts = Array.from({ length: 41 }).map((_, i) => { const x = i / 40; return [160 + x * 760, 1080 - 520 * Math.exp(-Math.pow((x - 0.45) / 0.28, 2)) * (0.3 + 0.7)]; });
  const n = Math.max(2, Math.round(pts.length * k));
  const d = pts.slice(0, n).map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ");
  const last = pts[n - 1];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#f3f0ff" b="#ddd6fb" />
      <line x1={160} y1={1100} x2={940} y2={1100} stroke={NAVY} strokeWidth={8} />
      <line x1={160} y1={1100} x2={160} y2={500} stroke={NAVY} strokeWidth={8} />
      <text x={190} y={530} fontFamily="BlackHanSans" fontSize={40} fill={NAVY}>남자다운 얼굴 선호</text>
      {["10대", "20·30대", "50대+"].map((t, i) => <text key={i} x={240 + i * 320} y={1160} textAnchor="middle" fontFamily="BlackHanSans" fontSize={42} fill={NAVY}>{t}</text>)}
      <path d={d} fill="none" stroke={PINK} strokeWidth={14} strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r={20} fill={PINK} stroke="#fff" strokeWidth={5} />
      <g transform={`translate(${last[0]} ${last[1] - 150}) scale(0.32)`}><Face m={Math.max(0, 1 - Math.abs((last[0] - 160) / 760 - 0.45) / 0.35)} /></g>
      <Tag x={760} y={1250} text="📚 연구 결과" s={sp(g, pStudy)} color={NAVY} size={44} />
    </svg>
  );
};
const pWed = W(TW, "결혼", 11), pSculpt = W(TW, "조각미남보다", 87), pTofu = W(TW, "두부상을", 128);
const Wedding: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fffaf0" b="#ffeccc" />
    <text x={540} y={900} textAnchor="middle" fontSize={300} opacity={sp(g, pWed)}>💍</text>
    <text x={540} y={1120} textAnchor="middle" fontFamily="BlackHanSans" fontSize={90} fill={NAVY} opacity={sp(g, pWed + 6)}>결혼 상대는?</text>
    <Tag x={540} y={520} text="결혼정보회사 회원" s={sp(g, W(TW, "결정사", 57))} color={NAVY} size={46} />
  </svg>
);
const Versus: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fffaf0" b="#ffeccc" />
    <g transform="translate(290 820) scale(0.78)" opacity={1 - 0.5 * lin(g, pTofu - 4, pTofu + 6)}>
      <rect x={-260} y={-320} width={520} height={720} rx={40} fill="#fff" stroke="#5b636d" strokeWidth={10} />
      <Face m={1} />
    </g>
    <text x={290} y={1180} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill="#5b636d">조각미남</text>
    <XMark x={430} y={600} s={sp(g, pTofu, 8) * 0.9} />
    <g transform={`translate(790 820) scale(${0.78 * (1 + 0.08 * sp(g, pTofu))})`}>
      <rect x={-260} y={-320} width={520} height={720} rx={40} fill="#fff" stroke={PINK} strokeWidth={12} />
      <Face m={0} tofu={1} />
    </g>
    <text x={790} y={1180} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill={PINK}>두부상</text>
    <Check x={940} y={600} s={sp(g, pTofu + 4, 9)} />
    <text x={540} y={830} textAnchor="middle" fontFamily="BlackHanSans" fontSize={90} fill={NAVY} opacity={sp(g, pSculpt)}>VS</text>
  </svg>
);
// torso silhouette with highlight on shoulders
const Torso: React.FC<{ hi: number }> = ({ hi }) => (
  <g>
    <circle cx={0} cy={-330} r={95} fill="#c9ced6" />
    <rect x={-40} y={-250} width={80} height={60} fill="#c9ced6" />
    <path d="M-280 -150 Q-280 -200 -200 -200 L200 -200 Q280 -200 280 -150 L240 200 L150 220 L130 420 L-130 420 L-150 220 L-240 200Z" fill="#c9ced6" />
    {hi > 0 && <path d="M-290 -150 Q-290 -210 -200 -210 L200 -210 Q290 -210 290 -150" fill="none" stroke={PINK} strokeWidth={40} strokeLinecap="round" opacity={0.85 * hi} />}
  </g>
);
const pWhere = W(I4, "어디일까요", 15), pHalf = W(I4, "절반", 83), pShoulder = W(I4, "어깨를", 123);
const BodyQ: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#eef3fb" b="#d6e1f2" />
    <g transform="translate(540 880)"><Torso hi={0} /></g>
    {[[540, 680, 0], [300, 760, 1], [780, 760, 2], [540, 1000, 3], [540, 1220, 4]].map(([x, y, i]) => (
      <text key={i} x={x} y={y} textAnchor="middle" fontFamily="BlackHanSans" fontSize={90} fill={PINK} opacity={sp(g, pWhere - 6 + i * 3)}>?</text>
    ))}
  </svg>
);
const Chart: React.FC<{ g: number }> = ({ g }) => {
  const k = ease(g, pHalf - 6, pHalf + 20);
  const rows: [string, number][] = [["어깨", 48.4], ["등·허리", 17.3], ["다리", 10.5]];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      <Bg a="#eef3fb" b="#d6e1f2" />
      <g transform="translate(260 760) scale(0.62)"><Torso hi={sp(g, pShoulder)} /></g>
      {rows.map(([t, v], i) => (
        <g key={i} transform={`translate(480 ${560 + i * 170})`}>
          <text x={0} y={-30} fontFamily="BlackHanSans" fontSize={48} fill={NAVY}>{i + 1}위 {t}</text>
          <rect x={0} y={-10} width={430} height={60} rx={14} fill="#fff" stroke={NAVY} strokeWidth={4} />
          <rect x={0} y={-10} width={430 * (v / 50) * k} height={60} rx={14} fill={i === 0 ? PINK : "#9aa5b1"} />
          <text x={430 * (v / 50) * k + 14} y={36} fontFamily="BlackHanSans" fontSize={44} fill={i === 0 ? PINK : "#5b636d"} opacity={k}>{(v * k).toFixed(1)}%</text>
        </g>
      ))}
      <Tag x={540} y={1150} text="20·30대 여성 조사" s={sp(g, W(I4, "20", 47))} color={NAVY} size={44} />
    </svg>
  );
};
const AgePoll: React.FC<{ g: number }> = ({ g }) => (
  <svg width={1080} height={1920} style={{ position: "absolute" }}>
    <Bg a="#fff0f4" b="#ffd6e2" />
    {["10대", "20대", "30대", "40대+"].map((t, i) => (
      <g key={i} transform={`translate(${310 + (i % 2) * 460} ${640 + Math.floor(i / 2) * 260}) scale(${sp(g, CTA.from + 2 + i * 4)})`}>
        <rect x={-200} y={-90} width={400} height={180} rx={40} fill="#fff" stroke={PINK} strokeWidth={10} />
        <text y={28} textAnchor="middle" fontFamily="BlackHanSans" fontSize={80} fill={PINK}>{t}</text>
      </g>
    ))}
    <text x={540} y={1210} textAnchor="middle" fontFamily="BlackHanSans" fontSize={54} fill={NAVY} opacity={sp(g, CTA.from + 20)}>💬 내 나이대 취향은?</text>
  </svg>
);

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: I2.from, el: (g) => <FaceShot g={g} m={0} at={0} tag="부드러운 미소년" tagAt={pSoft} bg={["#eaf6ff", "#cfe7fb"]} /> },
  { from: I2.from, to: I3.from, el: (g) => <FaceShot g={g} m={ease(g, pJaw - 6, pMasc + 6)} at={0.5 * ease(g, I2.from, I2.from + 16)} tag="남자다운 얼굴 최고조" tagAt={pHigh} jaw={pJaw} bg={["#fff1e6", "#ffd9bd"]} /> },
  { from: I3.from, to: TW.from, el: (g) => <Curve g={g} /> },
  { from: TW.from, to: pSculpt - 4, el: (g) => <Wedding g={g} /> },
  { from: pSculpt - 4, to: I4.from, el: (g) => <Versus g={g} /> },
  { from: I4.from, to: W(I4, "20", 47) - 2, el: (g) => <BodyQ g={g} /> },
  { from: W(I4, "20", 47) - 2, to: CTA.from, el: (g) => <Chart g={g} /> },
  { from: CTA.from, to: OUT.from, el: (g) => <AgePoll g={g} /> },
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
      <Stroked color={C.white} stroke={9} style={{ fontSize: 58 }}>나이별로 좋아하는</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 64 }}>남자 얼굴이 다르다?</Stroked>
    </div>
  );
};
const HookTitle: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= HOOK.dur) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
      <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>나이마다 다른</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={14} style={{ fontSize: 112 }}>남자 얼굴 취향</Stroked>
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

export const AgeTaste: React.FC = () => (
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
    <Flash at={[pDiff, pTofu]} />
    <HookTitle />
    <TopTitle />
    <CaptionLayer />
    <Header series="잡학" light />
    <Audio src={staticFile("agetaste/mix.wav")} />
  </AbsoluteFill>
);
