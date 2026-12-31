import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Comet, Crack, Flow, Fuselage, Label, lin, Panes, RED, sp, Stress, Wall, Win } from "./Art";
import timeline from "../../public/window/timeline.json";

type Scene = { kind: string; id?: number; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const TOP = ["만약 비행기 창문이", "네모라면?"];

const Stage: React.FC<{ children: React.ReactNode; dur: number; shake?: number }> = ({ children, dur, shake = 0 }) => {
  const f = useCurrentFrame();
  const jitter = shake > 0 ? Math.sin(f * 2.7) * 14 * shake : 0;
  return <AbsoluteFill style={{ scale: interpolate(f, [0, dur], [1, 1.03]), translate: `${jitter}px 0px` }}>{children}</AbsoluteFill>;
};

const ArtBox: React.FC<{ children: React.ReactNode; top?: number; size?: number; left?: number }> = ({ children, top = 370, size = 780, left = 150 }) => (
  <svg viewBox="0 0 600 600" width={size} height={size} style={{ position: "absolute", top, left, fontFamily: BODY, overflow: "visible" }}>
    {children}
  </svg>
);

// Title that stays on screen after the hook (the question the whole video answers)
const TopTitle: React.FC = () => {
  const f = useCurrentFrame();
  const hook = SCENES[0];
  const outro = SCENES.find((s) => s.kind === "outro")!;
  if (f < hook.dur || f >= outro.from) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08, opacity: lin(f, hook.dur, hook.dur + 6) }}>
      <Stroked color={C.white} stroke={9} style={{ fontSize: 60 }}>{TOP[0]}</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 66 }}>{TOP[1]}</Stroked>
    </div>
  );
};

const Keyword: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 1170, width: 1010, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: 56, color: "#fff", background: C.navy, padding: "6px 30px", borderRadius: 40, border: "4px solid #000", scale: sp(f, 4) }}>
        {text}
      </div>
    </div>
  );
};

const at = (s: Scene, prefix: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(prefix));
  return w ? (w.startMs / 1000) * 30 : fb;
};

const HookScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 8], [1.12, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const r = interpolate(f, [22, 52], [120, 4], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const big = at(s, "진짜", 150);
  const shake = f >= big ? interpolate(f, [big, big + 12], [1, 0], { extrapolateRight: "clamp" }) : 0;
  return (
    <Stage dur={s.dur} shake={shake}>
      <div style={{ position: "absolute", top: 230, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: punch }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>만약 비행기 창문이</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 132 }}>네모라면?</Stroked>
      </div>
      <ArtBox top={540} size={640} left={185}>
        <Wall />
        <Win r={r} f={f} />
        <Stress k={f >= big ? sp(f, big) : 0} f={f} />
      </ArtBox>
      <Captions words={s.words} y={1230} />
    </Stage>
  );
};

const Item1: React.FC<{ f: number; dur: number }> = ({ f }) => <Fuselage f={f} />;
const Item2: React.FC<{ f: number; dur: number }> = ({ f }) => (
  <g>
    <Wall />
    <Win r={4} f={f} />
    <Flow f={f} o={lin(f, 2, 14)} />
    <Stress k={lin(f, 22, 40)} f={f} />
    <Label x={420} y={135} text="힘이 몰리는 곳" s={sp(f, 40)} dx={-60} dy={-60} />
  </g>
);
const Item3: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const crackAt = dur * 0.5;
  return (
    <g transform={`translate(${f > crackAt ? Math.sin(f * 3) * 4 * (1 - lin(f, crackAt, crackAt + 20)) : 0} 0)`}>
      <Wall />
      <Win r={4} f={f} />
      <Stress k={0.7} f={f} />
      <Crack x={420} y={135} p={lin(f, crackAt, crackAt + 30)} />
      <text x={300} y={30} textAnchor="middle" fontFamily="BlackHanSans" fontSize={84} fill={RED} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={sp(f, 4)}>1954년</text>
    </g>
  );
};
const Item4: React.FC<{ f: number; dur: number }> = ({ f }) => (
  <g>
    <Wall />
    <Win r={120} f={f} />
    <Flow round f={f} o={lin(f, 2, 14)} />
    <Stress round k={lin(f, 18, 34)} f={f} />
    <g transform={`translate(470 110) scale(${sp(f, 34, 9)})`}>
      <circle r={44} fill="#2f9e44" stroke="#fff" strokeWidth={6} />
      <path d="M-20 0 L-5 16 L22 -14" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </g>
);
const Item5: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const sw = dur * 0.45;
  const a = 1 - lin(f, sw, sw + 10), b = lin(f, sw + 4, sw + 16);
  return (
    <g>
      <g opacity={a}>
        <Wall />
        <Win r={120} f={f} hole={sp(f, 10)} />
        <g transform="translate(300 431)" opacity={sp(f, 24)}>
          <circle cx={130} cy={-30} r={70} fill="#fff" stroke={NAVY_} strokeWidth={10} />
          <line x1={180} y1={20} x2={225} y2={65} stroke={NAVY_} strokeWidth={18} strokeLinecap="round" />
          <circle cx={130} cy={-30} r={14} fill="#2b3442" />
          <line x1={0} y1={0} x2={70} y2={-24} stroke={NAVY_} strokeWidth={3} strokeDasharray="6 6" />
        </g>
        <Label x={300} y={431} text="작은 구멍" s={sp(f, 30)} dx={-120} dy={60} />
      </g>
      {b > 0 && <Panes f={f} k={b} />}
    </g>
  );
};
const NAVY_ = "#1d2b4f";

const ART: Record<number, React.FC<{ f: number; dur: number }>> = { 1: Item1, 2: Item2, 3: Item3, 4: Item4, 5: Item5 };

const ItemScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const Art = ART[s.id!];
  return (
    <Stage dur={s.dur}>
      <ArtBox>
        <g style={{ scale: interpolate(f, [0, 12], [0.94, 1], { extrapolateRight: "clamp", easing: Easing.spring({ damping: 14 }) }), transformOrigin: "300px 300px" }}>
          <Art f={f} dur={s.dur} />
        </g>
      </ArtBox>
      <Keyword text={s.key!} />
      <Captions words={s.words} y={1290} />
    </Stage>
  );
};

const TwistScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const reveal = at(s, "있었습니다", (s.revealSec ?? 4) * 30);
  const on = f >= reveal;
  const shake = on ? interpolate(f, [reveal, reveal + 10], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const k = on ? sp(f, reveal, 10) : 0;
  return (
    <Stage dur={s.dur} shake={shake}>
      <ArtBox>
        <Comet dark o={1 - k} />
        {!on && (
          <text x={300} y={250} textAnchor="middle" fontFamily="BlackHanSans" fontSize={150} fill="#fff" stroke="#2b3442" strokeWidth={10} paintOrder="stroke" opacity={sp(f, 10)}>?</text>
        )}
        <Comet o={k} s={0.9 + 0.1 * k} />
        <Label x={300} y={312} text="세계 최초 제트 여객기 · 1952" s={on ? sp(f, reveal + 10) : 0} dx={0} dy={-150} />
        {on && (
          <g transform={`translate(300 450) scale(${sp(f, reveal + 20)})`}>
            <rect x={-150} y={-26} width={300} height={52} rx={10} fill="#fff" stroke="#2b3442" strokeWidth={4} />
            <text x={0} y={12} textAnchor="middle" fontFamily="BlackHanSans" fontSize={32} fill="#2b3442">창문이 네모!</text>
          </g>
        )}
      </ArtBox>
      <div style={{ position: "absolute", top: 1165, width: 1010, display: "flex", justifyContent: "center", opacity: sp(f, reveal) }}>
        <div style={{ fontFamily: TITLE, fontSize: 62, color: "#fff", background: C.red, padding: "6px 34px", borderRadius: 40, border: "5px solid #000", rotate: "-3deg" }}>진짜 있었다!</div>
      </div>
      <Captions words={s.words} y={1290} />
    </Stage>
  );
};

const CtaScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={s.dur}>
      <ArtBox>
        <Wall />
        <Win r={120} f={f} hole={1} />
        <g transform={`translate(420 130) scale(${sp(f, 6, 10)})`}>
          <path d="M-150 -70 h300 a30 30 0 0 1 30 30 v80 a30 30 0 0 1 -30 30 h-200 l-50 40 l10 -40 h-60 a30 30 0 0 1 -30 -30 v-80 a30 30 0 0 1 30 -30z" fill="#fff" stroke="#000" strokeWidth={6} />
          <text x={0} y={22} textAnchor="middle" fontSize={60} fontWeight={900} fill={C.red}>찾아보세요!</text>
        </g>
      </ArtBox>
      <div style={{ position: "absolute", top: 1170, width: 1010, display: "flex", justifyContent: "center", gap: 30 }}>
        {[["알았다", C.navy, 4], ["처음 안다", C.red, 10]].map(([t, c, a]) => (
          <div key={t as string} style={{ fontFamily: TITLE, fontSize: 52, color: "#fff", background: c as string, padding: "6px 30px", borderRadius: 40, border: "4px solid #000", scale: sp(f, a as number, 10) }}>{t}</div>
        ))}
      </div>
      <Captions words={s.words} y={1290} />
    </Stage>
  );
};

const OutroScene: React.FC<{ s: Scene }> = ({ s }) => (
  <Stage dur={s.dur}>
    <Outro words={s.words} />
  </Stage>
);

export const AirWindow: React.FC = () => (
  <AbsoluteFill style={{ background: "#eef8ff" }}>
    <LightBg />
    {SCENES.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.dur} layout="none">
        {s.kind === "hook" && <HookScene s={s} />}
        {s.kind === "item" && <ItemScene s={s} />}
        {s.kind === "twist" && <TwistScene s={s} />}
        {s.kind === "cta" && <CtaScene s={s} />}
        {s.kind === "outro" && <OutroScene s={s} />}
      </Sequence>
    ))}
    <TopTitle />
    <Header series="만약에" light />
    <Audio src={staticFile("window/mix.wav")} />
  </AbsoluteFill>
);
