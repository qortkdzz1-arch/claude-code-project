import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { BigNum, Check, Courtyard, FLOOR, Hanok, Label, lin, POST, Protractor, Rain, sp, Sun, TIP } from "./Art";
import timeline from "../../public/cheoma/timeline.json";

type Scene = { kind: string; id?: number; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const TOP = ["한옥 처마는", "왜 이렇게 길까?"];

const Stage: React.FC<{ children: React.ReactNode; dur: number; shake?: number }> = ({ children, dur, shake = 0 }) => {
  const f = useCurrentFrame();
  const jitter = shake > 0 ? Math.sin(f * 2.7) * 14 * shake : 0;
  return <AbsoluteFill style={{ scale: interpolate(f, [0, dur], [1, 1.03]), translate: `${jitter}px 0px` }}>{children}</AbsoluteFill>;
};

const ArtBox: React.FC<{ children: React.ReactNode; top?: number; size?: number; left?: number }> = ({ children, top = 370, size = 780, left = 150 }) => (
  <svg viewBox="0 0 600 600" width={size} height={size} style={{ position: "absolute", top, left, fontFamily: BODY, overflow: "visible" }}>
    <g transform="translate(-40 0)">{children}</g>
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
  const punch = interpolate(f, [0, 8], [1.12, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const boom = at(s, "아닙니다", 110);
  const on = f >= boom;
  return (
    <Stage dur={s.dur} shake={on ? interpolate(f, [boom, boom + 10], [1, 0], { extrapolateRight: "clamp" }) : 0}>
      <div style={{ position: "absolute", top: 230, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: punch }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 100 }}>한옥 처마는</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 124 }}>멋으로 길게?</Stroked>
      </div>
      <ArtBox top={560} size={640} left={185}>
        <Hanok />
        <Label x={TIP.x + 30} y={TIP.y} text="처마" s={sp(f, 14)} dx={-40} dy={-120} />
      </ArtBox>
      <Stamp s={on ? sp(f, boom, 9) : 0} text="계산된 길이!" top={800} />
      <Captions words={s.words} y={1230} />
    </Stage>
  );
};

const Item1: React.FC<{ f: number; dur: number }> = ({ f }) => {
  const a = 55 + 21 * lin(f, 0, 24);
  return (
    <g>
      <Hanok />
      <Sun a={a} f={f} label="여름" />
      <Label x={370} y={400} text="그늘" s={sp(f, 60)} dx={60} dy={-150} color="#1d2b4f" />
      <BigNum text={`${Math.round(a)}°`} s={sp(f, 4)} x={470} y={70} />
    </g>
  );
};
const Item2: React.FC<{ f: number; dur: number }> = ({ f }) => {
  const a = 76 - 47 * lin(f, 0, 30);
  return (
    <g>
      <Hanok />
      <Sun a={a} f={f} label="겨울" />
      <Label x={380} y={FLOOR - 12} text="볕이 쏙!" s={sp(f, 70)} dx={60} dy={-170} />
      <BigNum text={`${Math.round(a)}°`} s={sp(f, 4)} x={470} y={70} />
    </g>
  );
};
const Item3: React.FC<{ f: number; dur: number }> = ({ f }) => (
  <g>
    <Hanok />
    <Rain f={f} />
    <Check x={POST.x + 40} y={360} s={sp(f, 30, 9)} />
    <Check x={POST.x + 140} y={360} s={sp(f, 40, 9)} />
  </g>
);
const Item4: React.FC<{ f: number; dur: number }> = ({ f, dur }) => (
  <g>
    <Courtyard f={f} k={lin(f, dur * 0.35, dur * 0.45)} />
  </g>
);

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
  const reveal = at(s, "처마", 60) > 40 ? at(s, "처마", 60) : (s.revealSec ?? 2) * 30;
  const r2 = s.words.filter((w) => w.text.startsWith("처마"));
  const rv = r2.length > 1 ? (r2[1].startMs / 1000) * 30 : reveal;
  const both = at(s, "높은", rv + 90);
  const on = f >= rv;
  const k = on ? lin(f, rv, rv + 30) : 0;
  return (
    <Stage dur={s.dur} shake={f >= rv + 30 && f < rv + 40 ? 0.6 : 0}>
      <ArtBox>
        <Hanok />
        {!on && <text x={130} y={200} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill="#fff" stroke="#2b3442" strokeWidth={10} paintOrder="stroke" opacity={sp(f, 10)}>?</text>}
        {f >= both && <Sun a={76} f={f} rays={lin(f, both, both + 12) * 0.9} label="여름" showArc={false} />}
        {f >= both && <Sun a={29} f={f} rays={lin(f, both + 20, both + 32)} label="겨울" showArc={false} />}
        <Protractor s={k} />
        {on && <BigNum text="약 30°" s={sp(f, rv + 28)} x={POST.x + 90} y={FLOOR - 70} size={56} />}
      </ArtBox>
      <div style={{ position: "absolute", top: 1165, width: 1010, display: "flex", justifyContent: "center", opacity: on ? sp(f, rv + 28) : 0 }}>
        <div style={{ fontFamily: TITLE, fontSize: 62, color: "#fff", background: C.red, padding: "6px 34px", borderRadius: 40, border: "5px solid #000", rotate: "-3deg" }}>해 높이까지 계산!</div>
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
        <Hanok />
        <Sun a={29} f={f} label="겨울" showArc={false} />
        <g transform={`translate(430 80) scale(${sp(f, 6, 10)})`}>
          <path d="M-160 -60 h320 a30 30 0 0 1 30 30 v70 a30 30 0 0 1 -30 30 h-210 l-50 40 l10 -40 h-70 a30 30 0 0 1 -30 -30 v-70 a30 30 0 0 1 30 -30z" fill="#fff" stroke="#000" strokeWidth={6} />
          <text x={0} y={22} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.red}>놀랍지 않나요?</text>
        </g>
      </ArtBox>
      <div style={{ position: "absolute", top: 1170, width: 1010, display: "flex", justifyContent: "center", gap: 30 }}>
        {[["놀랍다", C.red, 4], ["알고 있었다", C.navy, 10]].map(([t, c, a]) => (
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

export const Cheoma: React.FC = () => (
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
    <Header series="건축 미스터리" light />
    <Audio src={staticFile("cheoma/mix.wav")} />
  </AbsoluteFill>
);
