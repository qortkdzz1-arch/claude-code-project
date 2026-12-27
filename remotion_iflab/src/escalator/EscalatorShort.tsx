import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Escalator, GAP, Label, lin, Section, Shield, sp, XMark } from "./Art";
import timeline from "../../public/escalator/timeline.json";

type Scene = { kind: string; id?: number; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const TOP = ["에스컬레이터 옆 솔,", "신발 닦는 거 아니다"];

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

const Zoom: React.FC<{ z: number; cx: number; cy: number; children: React.ReactNode }> = ({ z, cx, cy, children }) => (
  <g clipPath={z > 1.001 ? "url(#zc)" : undefined}>
    <clipPath id="zc"><rect x={-40} y={-20} width={680} height={640} rx={40} /></clipPath>
    <g transform={`translate(300 300) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>
  </g>
);

const Stamp: React.FC<{ s: number; text: string; top?: number }> = ({ s, text, top = 560 }) =>
  s <= 0 ? null : (
    <div style={{ position: "absolute", top, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: 110, color: C.red, border: `12px solid ${C.red}`, borderRadius: 24, padding: "0 34px", background: "rgba(255,255,255,0.85)", rotate: "-8deg", scale: 2 - s, opacity: s }}>{text}</div>
    </div>
  );

const HookScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const no = at(s, "아닙니다", 70);
  const on = f >= no;
  return (
    <Stage dur={s.dur} shake={on ? interpolate(f, [no, no + 10], [1, 0], { extrapolateRight: "clamp" }) : 0}>
      <div style={{ position: "absolute", top: 220, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>에스컬레이터 옆 솔</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 112 }}>신발 닦는 거 아니다</Stroked>
      </div>
      <ArtBox top={520} size={700} left={155}>
        <Escalator f={f} brushHL={0.5 + 0.5 * Math.sin(f / 4)} />
        <Label x={118} y={420} text="이 솔" s={sp(f, 2)} dx={30} dy={-150} />
        <XMark x={480} y={150} s={on ? sp(f, no, 9) : 0} />
      </ArtBox>
      <Captions words={s.words} y={1270} />
    </Stage>
  );
};

const Z: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g clipPath="url(#zc2)">
    <clipPath id="zc2"><rect x={-40} y={-20} width={680} height={640} rx={40} /></clipPath>
    <g transform="translate(300 300) scale(1.35) translate(-345 -330)">{children}</g>
  </g>
);

const Item1: React.FC<{ f: number; dur: number }> = ({ f }) => (
  <Z>
    <Section f={f} brush={0} shoe={0} />
    <circle cx={GAP.x0 + 6} cy={GAP.top + 20} r={46} fill="none" stroke={C.red} strokeWidth={6} opacity={sp(f, 10)} />
    <Label x={GAP.x0 + 6} y={GAP.top + 60} text="약 4mm 틈" s={sp(f, 18)} dx={-150} dy={40} />
    <Label x={200} y={GAP.top + 20} text="계단 (움직임)" s={sp(f, 30)} dx={0} dy={-170} color="#1d2b4f" />
    <Label x={GAP.x1 + 55} y={200} text="옆벽" s={sp(f, 40)} dx={-20} dy={-70} color="#1d2b4f" />
  </Z>
);
const Item2: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const x = 200 + 172 * lin(f, 10, 50);
  const pull = lin(f, 55, dur - 20);
  return (
    <Z><g transform={`translate(${pull > 0 && pull < 1 ? Math.sin(f * 2.5) * 5 : 0} 0)`}>
      <Section f={f} brush={0} shoeX={x} pull={pull} />
      <Label x={GAP.x0} y={GAP.top + 60} text="끌려 들어감!" s={sp(f, 60)} dx={-160} dy={40} />
    </g></Z>
  );
};
const Item3: React.FC<{ f: number; dur: number }> = ({ f }) => (
  <Z>
    <Section f={f} brushHL={0} shoeX={280} rub={1} />
    <XMark x={150} y={180} s={sp(f, 20, 9)} />
    <Label x={GAP.x0 + 6} y={GAP.top + 10} text="틈 바로 옆!" s={sp(f, 36)} dx={-170} dy={60} />
  </Z>
);
const Item4: React.FC<{ f: number; dur: number }> = ({ f }) => <Escalator f={f} lines={sp(f, 6)} feet={sp(f, 18)} />;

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
  const reveal = at(s, "발이", (s.revealSec ?? 1.5) * 30);
  const on = f >= reveal;
  const b = on ? sp(f, reveal, 10) : 0;
  const x = on ? 200 + 94 * lin(f, reveal + 10, reveal + 34) - 14 * Math.sin(lin(f, reveal + 34, reveal + 46) * Math.PI) : 200;
  return (
    <Stage dur={s.dur} shake={on ? interpolate(f, [reveal, reveal + 10], [0.8, 0], { extrapolateRight: "clamp" }) : 0}>
      <ArtBox>
        <Z>
        <Section f={f} brush={b} brushHL={on ? 0.6 + 0.4 * Math.sin(f / 4) : 0} shoeX={x} />
        {!on && <text x={GAP.x1 - 60} y={250} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill="#fff" stroke="#2b3442" strokeWidth={10} paintOrder="stroke" opacity={sp(f, 4)}>?</text>}
        <Shield x={160} y={170} s={on ? sp(f, reveal + 40, 9) : 0} />
        <Label x={GAP.x1 - 50} y={350} text="여기서 멈춤" s={on ? sp(f, reveal + 46) : 0} dx={-80} dy={-170} color="#2f9e44" />
        </Z>
      </ArtBox>
      <div style={{ position: "absolute", top: 1165, width: 1010, display: "flex", justifyContent: "center", opacity: on ? sp(f, reveal + 30) : 0 }}>
        <div style={{ fontFamily: TITLE, fontSize: 62, color: "#fff", background: "#2f9e44", padding: "6px 34px", borderRadius: 40, border: "5px solid #000", rotate: "-3deg" }}>안전장치!</div>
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
        <Escalator f={f} brushHL={0.6 + 0.4 * Math.sin(f / 4)} lines={1} />
        <g transform={`translate(300 120) scale(${sp(f, 6, 10)})`}>
          <path d="M-170 -60 h340 a30 30 0 0 1 30 30 v70 a30 30 0 0 1 -30 30 h-150 l-40 40 l0 -40 h-150 a30 30 0 0 1 -30 -30 v-70 a30 30 0 0 1 30 -30z" fill="#fff" stroke="#000" strokeWidth={6} />
          <text x={0} y={22} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.red}>꼭 공유하기!</text>
        </g>
      </ArtBox>
      <div style={{ position: "absolute", top: 1170, width: 1010, display: "flex", justifyContent: "center", gap: 30 }}>
        {[["알았다", C.navy, 4], ["몰랐다", C.red, 10]].map(([t, c, a]) => (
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

export const EscalatorShort: React.FC = () => (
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
    <Header series="생활 속 비밀" light />
    <Audio src={staticFile("escalator/mix.wav")} />
  </AbsoluteFill>
);
