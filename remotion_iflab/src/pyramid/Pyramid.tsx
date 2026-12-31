import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { CutLine, Ground, Label, lin, Muons, Mystery, Pyramid as PyramidArt, Section, sp, VOID } from "./Art";
import timeline from "../../public/pyramid/timeline.json";

type Scene = { kind: string; id?: number; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const TOP = ["만약 피라미드를", "반으로 자르면?"];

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

const VM = { x: (VOID.x1 + VOID.x2) / 2, y: (VOID.y1 + VOID.y2) / 2 };

const HookScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 8], [1.12, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const p = lin(f, 18, 70);
  const split = p >= 1 ? 0.12 * (0.5 + 0.5 * Math.sin((f - 70) / 6)) : 0;
  return (
    <Stage dur={s.dur}>
      <div style={{ position: "absolute", top: 230, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: punch }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>만약 피라미드를</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 128 }}>반으로 자르면?</Stroked>
      </div>
      <ArtBox top={560} size={620} left={195}>
        <Ground />
        <PyramidArt split={split} />
        <CutLine p={p} />
      </ArtBox>
      <Captions words={s.words} y={1230} />
    </Stage>
  );
};

const Count: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const v = Math.round(230 * interpolate(f, [4, dur * 0.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  return (
    <text x={300} y={40} textAnchor="middle" fontFamily="BlackHanSans" fontSize={84} fill={C.red} stroke="#fff" strokeWidth={10} paintOrder="stroke">
      {`${v}만 개`}
    </text>
  );
};

const Item1: React.FC<{ f: number; dur: number }> = ({ f, dur }) => (
  <g>
    <Ground />
    <PyramidArt reveal={interpolate(f, [0, dur * 0.7], [0.05, 1], { extrapolateRight: "clamp" })} />
    <Count f={f} dur={dur} />
  </g>
);
const Item2: React.FC<{ f: number; dur: number }> = ({ f }) => (
  <g>
    <Ground />
    <Section faint={0.28} />
    <PyramidArt split={lin(f, 4, 24)} o={1 - lin(f, 12, 28)} />
    <CutLine p={f < 6 ? 1 : 0} />
    <g transform={`translate(300 230) rotate(-10) scale(${sp(f, 26, 9)})`}>
      <rect x={-95} y={-60} width={190} height={110} rx={18} fill="none" stroke={C.red} strokeWidth={10} />
      <text x={0} y={30} textAnchor="middle" fontFamily="BlackHanSans" fontSize={88} fill={C.red}>꽉!</text>
    </g>
  </g>
);
const Item3: React.FC<{ f: number; dur: number }> = ({ f }) => {
  const h: [number, number, number] = [sp(f, 22), sp(f, 40), sp(f, 58)];
  return (
    <g>
      <Ground />
      <Section draw={lin(f, 0, 24)} hl={h} />
      <Label x={307} y={312} text="왕의 방" s={h[0]} dx={150} dy={-120} />
      <Label x={290} y={432} text="왕비의 방" s={h[1]} dx={-170} dy={-150} />
      <Label x={266} y={548} text="지하 방" s={h[2]} dx={150} dy={10} />
    </g>
  );
};
const Item4: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const z = 1.9 + 0.1 * lin(f, 0, dur);
  return (
    <g>
      <clipPath id="zoomClip"><rect x={10} y={40} width={580} height={540} rx={40} /></clipPath>
      <rect x={10} y={40} width={580} height={540} rx={40} fill="#e4c48a" />
      <g clipPath="url(#zoomClip)">
      <g transform={`translate(${300 - VM.x * z} ${300 - VM.y * z}) scale(${z})`}>
        <Section voidOn={1} f={f} />
      </g>
      <g transform={`translate(${300 - VM.x} ${300 - VM.y + 20})`}>
        <Mystery f={f} />
      </g>
      </g>
      <rect x={10} y={40} width={580} height={540} rx={40} fill="none" stroke="#9c7a43" strokeWidth={6} />
    </g>
  );
};

const ART: Record<number, React.FC<{ f: number; dur: number }>> = { 1: Item1, 2: Item2, 3: Item3, 4: Item4 };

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
  const w = s.words.find((x) => x.text.startsWith("길이"));
  const reveal = w ? (w.startMs / 1000) * 30 : (s.revealSec ?? 4) * 30;
  const on = f >= reveal;
  const shake = on ? interpolate(f, [reveal, reveal + 10], [1, 0], { extrapolateRight: "clamp" }) : 0;
  return (
    <Stage dur={s.dur} shake={shake}>
      <ArtBox>
        <Ground />
        <Section voidOn={on ? sp(f, reveal, 9) : 0} f={f} />
        <Muons f={f} o={on ? 1 - lin(f, reveal, reveal + 12) : lin(f, 6, 16)} />
        {!on && <Label x={303} y={434} text="입자 검출기" s={sp(f, 20)} dx={150} dy={20} color="#1f7ad6" />}
        <Label x={VM.x} y={VM.y} text="빈 공간 30m+" s={on ? sp(f, reveal + 6) : 0} dx={-60} dy={-190} />
      </ArtBox>
      <div style={{ position: "absolute", top: 1165, width: 1010, display: "flex", justifyContent: "center", opacity: sp(f, reveal) }}>
        <div style={{ fontFamily: TITLE, fontSize: 62, color: "#fff", background: C.red, padding: "6px 34px", borderRadius: 40, border: "5px solid #000", rotate: "-3deg" }}>정체불명!</div>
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
        <Ground />
        <Section voidOn={1} f={f} />
        <g transform={`translate(430 170) scale(${sp(f, 6, 10)})`}>
          <path d="M-150 -70 h300 a30 30 0 0 1 30 30 v80 a30 30 0 0 1 -30 30 h-200 l-50 40 l10 -40 h-60 a30 30 0 0 1 -30 -30 v-80 a30 30 0 0 1 30 -30z" fill="#fff" stroke="#000" strokeWidth={6} />
          <text x={0} y={22} textAnchor="middle" fontSize={62} fontWeight={900} fill={C.red}>뭐가 있을까?</text>
        </g>
      </ArtBox>
      <div style={{ position: "absolute", top: 1170, width: 1010, display: "flex", justifyContent: "center", gap: 30 }}>
        {[["숨은 방", C.navy, 4], ["그냥 빈 공간", C.red, 10]].map(([t, c, at]) => (
          <div key={t as string} style={{ fontFamily: TITLE, fontSize: 52, color: "#fff", background: c as string, padding: "6px 30px", borderRadius: 40, border: "4px solid #000", scale: sp(f, at as number, 10) }}>{t}</div>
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

export const Pyramid: React.FC = () => (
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
    <Audio src={staticFile("pyramid/mix.wav")} />
  </AbsoluteFill>
);
