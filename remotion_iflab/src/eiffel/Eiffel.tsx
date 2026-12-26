import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Expand, Ground, lin, Lean, Ruler, sp, Sun, Thermo, Tower, Weight, Winter } from "./Art";
import timeline from "../../public/eiffel/timeline.json";

type Scene = { kind: string; id?: number; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const TOP = ["만약 에펠탑이", "여름마다 키가 큰다면?"];

const Stage: React.FC<{ children: React.ReactNode; dur: number; shake?: number }> = ({ children, dur, shake = 0 }) => {
  const f = useCurrentFrame();
  const jitter = shake > 0 ? Math.sin(f * 2.7) * 14 * shake : 0;
  return <AbsoluteFill style={{ scale: interpolate(f, [0, dur], [1, 1.03]), translate: `${jitter}px 0px` }}>{children}</AbsoluteFill>;
};

const ArtBox: React.FC<{ children: React.ReactNode; top?: number; size?: number; left?: number }> = ({ children, top = 380, size = 540, left = 235 }) => (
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
    <div style={{ position: "absolute", top: 955, width: 1010, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: 50, color: "#fff", background: C.navy, padding: "6px 30px", borderRadius: 40, border: "4px solid #000", scale: sp(f, 4) }}>
        {text}
      </div>
    </div>
  );
};

const HookScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 8], [1.12, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const grow = 1 + 0.06 * (0.5 + 0.5 * Math.sin(f / 9)); // breathing tower: "키가 큰다면?"
  return (
    <Stage dur={s.dur}>
      <div style={{ position: "absolute", top: 220, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: punch }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>만약 에펠탑이</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 118 }}>여름마다</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 118 }}>키가 큰다면?</Stroked>
      </div>
      <ArtBox top={600} size={600} left={205}>
        <Sun x={500} y={150} r={46} f={f} />
        <Ground />
        <Tower x={280} s={0.78} stretch={grow} />
        <Ruler x={440} top={90} bottom={590} />
      </ArtBox>
      <Captions words={s.words} y={1230} />
    </Stage>
  );
};

const ART: Record<number, React.FC<{ f: number; dur: number }>> = { 1: Weight, 2: Expand, 3: Winter, 4: Lean };

const ItemScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const Art = ART[s.id!];
  return (
    <Stage dur={s.dur}>
      <ArtBox>
        <g style={{ scale: interpolate(f, [0, 12], [0.92, 1], { extrapolateRight: "clamp", easing: Easing.spring({ damping: 14 }) }), transformOrigin: "300px 300px" }}>
          <Art f={f} dur={s.dur} />
        </g>
      </ArtBox>
      <Keyword text={s.key!} />
      <Captions words={s.words} y={1060} />
    </Stage>
  );
};

const TwistScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const w = s.words.find((x) => x.text.startsWith("실제로"));
  const reveal = w ? (w.startMs / 1000) * 30 : (s.revealSec ?? 2) * 30;
  const on = f >= reveal;
  const shake = on ? interpolate(f, [reveal, reveal + 10], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const k = interpolate(f, [reveal, reveal + 18], [1, 1.07], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  const tip = 590 - 600 * 0.9 * k;
  return (
    <Stage dur={s.dur} shake={shake}>
      <ArtBox>
        <Sun x={80} y={90} r={48} f={f} />
        <Ground />
        <Tower x={270} s={0.9} stretch={k} heat={on ? 0.6 : 0.2} />
        <Ruler x={460} top={20} bottom={590} mark={tip} label={on ? "+15cm" : undefined} o={1} />
        <Thermo x={560} y={300} v={0.9} s={0.6} />
      </ArtBox>
      <div style={{ position: "absolute", top: 945, width: 1010, display: "flex", justifyContent: "center", opacity: sp(f, reveal) }}>
        <div style={{ fontFamily: TITLE, fontSize: 62, color: "#fff", background: C.red, padding: "6px 34px", borderRadius: 40, border: "5px solid #000", rotate: "-3deg" }}>진짜로 커집니다!</div>
      </div>
      <Captions words={s.words} y={1060} />
    </Stage>
  );
};

const CtaScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={s.dur}>
      <ArtBox>
        <Ground />
        <Tower x={210} s={0.85} />
        <g transform={`translate(440 220) scale(${sp(f, 6, 10)})`}>
          <path d="M-110 -80 h220 a30 30 0 0 1 30 30 v100 a30 30 0 0 1 -30 30 h-120 l-40 40 l0 -40 h-60 a30 30 0 0 1 -30 -30 v-100 a30 30 0 0 1 30 -30z" fill="#fff" stroke="#000" strokeWidth={6} />
          <text x={0} y={30} textAnchor="middle" fontSize={88} fontWeight={900} fill={C.red}>알았다?</text>
        </g>
      </ArtBox>
      <div style={{ position: "absolute", top: 955, width: 1010, display: "flex", justifyContent: "center", gap: 30 }}>
        {[["알았다", C.navy, 4], ["처음 안다", C.red, 10]].map(([t, c, at]) => (
          <div key={t as string} style={{ fontFamily: TITLE, fontSize: 52, color: "#fff", background: c as string, padding: "6px 30px", borderRadius: 40, border: "4px solid #000", scale: sp(f, at as number, 10) }}>{t}</div>
        ))}
      </div>
      <Captions words={s.words} y={1060} />
    </Stage>
  );
};

const OutroScene: React.FC<{ s: Scene }> = ({ s }) => (
  <Stage dur={s.dur}>
    <Outro words={s.words} />
  </Stage>
);

export const Eiffel: React.FC = () => (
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
    <Audio src={staticFile("eiffel/mix.wav")} />
  </AbsoluteFill>
);
