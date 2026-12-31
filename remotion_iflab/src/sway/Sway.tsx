import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { ballPos, Crack, Ground, Label, lin, Reed, Ruler, sp, Tower, Typhoon, Wind } from "./Art";
import timeline from "../../public/sway/timeline.json";

type Scene = { kind: string; id?: number; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const TOP = ["튼튼한 빌딩은", "안 흔들린다?"];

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

// zoom the 600x600 art toward a point
const Zoom: React.FC<{ z: number; cx: number; cy: number; children: React.ReactNode }> = ({ z, cx, cy, children }) => (
  <g clipPath={z > 1.001 ? "url(#zc)" : undefined}>
  <clipPath id="zc"><rect x={-40} y={-20} width={680} height={640} rx={40} /></clipPath>
  <g transform={`translate(${300 + (cx - 300) * 0} ${300}) scale(${z}) translate(${-cx} ${-(300 + (cy - 300) * Math.min(1, (z - 1) / 0.7))})`}>{children}</g>
  </g>
);
const TOPY = 560 - 24 * 15;

const Stamp: React.FC<{ s: number; text: string; top?: number }> = ({ s, text, top = 560 }) =>
  s <= 0 ? null : (
    <div style={{ position: "absolute", top, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: 110, color: C.red, border: `12px solid ${C.red}`, borderRadius: 24, padding: "0 34px", background: "rgba(255,255,255,0.85)", rotate: "-8deg", scale: 2 - s, opacity: s }}>{text}</div>
    </div>
  );

const HookScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 8], [1.12, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const boom = at(s, "정반대", 130);
  const on = f >= boom;
  const bend = on ? 55 * Math.sin((f - boom) / 8) * lin(f, boom, boom + 20) : 0;
  return (
    <Stage dur={s.dur} shake={on ? interpolate(f, [boom, boom + 10], [1, 0], { extrapolateRight: "clamp" }) : 0}>
      <div style={{ position: "absolute", top: 230, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: punch }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 100 }}>튼튼한 빌딩은</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 128 }}>안 흔들린다?</Stroked>
      </div>
      <ArtBox top={560} size={640} left={185}>
        <Ground />
        <Wind f={f} o={on ? 1 : 0} />
        <Tower bend={bend} />
      </ArtBox>
      <Stamp s={on ? sp(f, boom, 9) : 0} text="정반대!" top={720} />
      <Captions words={s.words} y={1230} />
    </Stage>
  );
};

const Item1: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const q = lin(f, 8, 16) * (1 - lin(f, dur - 20, dur));
  const shake = Math.sin(f * 2.2) * 10 * q;
  const cr = lin(f, 30, 70);
  return (
    <g>
      <Ground shake={shake} />
      <Wind f={f} />
      <g transform={`translate(${shake * 0.6} 0)`}>
        <Tower rigid tilt={2.5 * lin(f, 60, 90)} />
        <Crack x={250} y={470} p={cr} />
        <Crack x={350} y={330} p={lin(f, 45, 80)} flip />
        <Crack x={262} y={220} p={lin(f, 60, 95)} />
      </g>
      <Label x={350} y={330} text="쩍!" s={sp(f, 70)} dx={110} dy={-40} />
    </g>
  );
};
const Item2: React.FC<{ f: number; dur: number }> = ({ f }) => {
  const bend = 55 * Math.sin(f / 9);
  return (
    <g>
      <Ground />
      <Wind f={f} />
      <Tower bend={bend} x={250} />
      <Reed f={f} x={500} />
      <Label x={500} y={400} text="갈대" s={sp(f, 20)} dx={0} dy={-210} color="#2f9e44" />
    </g>
  );
};
const Item3: React.FC<{ f: number; dur: number }> = ({ f }) => {
  const bend = 40 * Math.sin(f / 8);
  return (
    <g>
      <Ground />
      <Wind f={f} y0={60} />
      <Tower bend={bend} />
      <Ruler x={300} y={60} w={110} label="수십 cm" o={sp(f, 10)} />
    </g>
  );
};
const Item4: React.FC<{ f: number; dur: number }> = ({ f }) => {
  const t = f / 10;
  const bend = 34 * Math.sin(t);
  const ball = -bend * 1.1;
  const bp = ballPos(bend, ball);
  return (
    <g>
      <Zoom z={1.8} cx={300} cy={TOPY}>
        <Ground />
        <Tower bend={bend} cut={1} ball={ball} />
      </Zoom>
      {/* direction arrows */}
      {[[bend > 0 ? 1 : -1, 120, "빌딩", "#1f7ad6"], [bend > 0 ? -1 : 1, 470, "쇠공", "#b8860b"]].map(([dir, y, t2, c], i) => (
        <g key={i} transform={`translate(300 ${y as number})`}>
          <path d={`M${-70 * (dir as number)} 0 H${70 * (dir as number)} M${50 * (dir as number)} -18 L${72 * (dir as number)} 0 L${50 * (dir as number)} 18`} stroke={c as string} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={0} y={-24} textAnchor="middle" fontFamily="BlackHanSans" fontSize={36} fill={c as string} stroke="#fff" strokeWidth={7} paintOrder="stroke">{t2}</text>
        </g>
      ))}
      <circle cx={-1000} cy={bp.y} r={1} />
    </g>
  );
};
const Item5: React.FC<{ f: number; dur: number }> = ({ f }) => {
  const bend = 30 * Math.sin(f / 9);
  const ball = -38 * Math.sin(f / 9);
  return (
    <g>
      <Zoom z={1.8} cx={300} cy={TOPY}>
        <Ground />
        <Tower bend={bend} cut={1} ball={ball} />
      </Zoom>
      <Typhoon f={f} x={90} y={90} />
      <Ruler x={300} y={520} w={140} label="최대 1m" o={sp(f, 14)} />
      <text x={490} y={100} textAnchor="middle" fontFamily="BlackHanSans" fontSize={56} fill={C.red} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={sp(f, 4)}>2015년</text>
    </g>
  );
};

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
  const reveal = at(s, "대만", (s.revealSec ?? 4) * 30);
  const on = f >= reveal;
  const bend = on ? 26 * Math.sin(f / 9) : 70 * Math.sin(f / 6);
  const z = on ? 1 + 0.8 * lin(f, reveal, reveal + 24) : 1;
  const k = on ? sp(f, reveal + 14, 10) : 0;
  return (
    <Stage dur={s.dur} shake={on ? interpolate(f, [reveal, reveal + 10], [1, 0], { extrapolateRight: "clamp" }) : 0}>
      <ArtBox>
        <Zoom z={z} cx={300} cy={TOPY}>
          <Ground />
          <Wind f={f} o={on ? 0 : 1} />
          <Tower bend={bend} cut={k} ball={-bend * 1.1} ballK={k} />
        </Zoom>
        {!on && <text x={470} y={200} textAnchor="middle" fontFamily="BlackHanSans" fontSize={150} fill="#fff" stroke="#2b3442" strokeWidth={10} paintOrder="stroke" opacity={sp(f, 10)}>?</text>}
        <Label x={300} y={330} text="660톤 쇠공" s={on ? sp(f, reveal + 30) : 0} dx={150} dy={140} />
      </ArtBox>
      <div style={{ position: "absolute", top: 1165, width: 1010, display: "flex", justifyContent: "center", opacity: sp(f, reveal) }}>
        <div style={{ fontFamily: TITLE, fontSize: 62, color: "#fff", background: C.red, padding: "6px 34px", borderRadius: 40, border: "5px solid #000", rotate: "-3deg" }}>타이베이 101</div>
      </div>
      <Captions words={s.words} y={1290} />
    </Stage>
  );
};

const CtaScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const bend = 30 * Math.sin(f / 9);
  return (
    <Stage dur={s.dur}>
      <ArtBox>
        <Ground />
        <Tower bend={bend} cut={1} ball={-bend * 1.1} x={220} />
        <g transform={`translate(430 170) scale(${sp(f, 6, 10)})`}>
          <path d="M-150 -70 h300 a30 30 0 0 1 30 30 v80 a30 30 0 0 1 -30 30 h-200 l-50 40 l10 -40 h-60 a30 30 0 0 1 -30 -30 v-80 a30 30 0 0 1 30 -30z" fill="#fff" stroke="#000" strokeWidth={6} />
          <text x={0} y={22} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.red}>무섭다? 든든?</text>
        </g>
      </ArtBox>
      <div style={{ position: "absolute", top: 1170, width: 1010, display: "flex", justifyContent: "center", gap: 30 }}>
        {[["무섭다", C.red, 4], ["든든하다", C.navy, 10]].map(([t, c, a]) => (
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

export const Sway: React.FC = () => (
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
    <Audio src={staticFile("sway/mix.wav")} />
  </AbsoluteFill>
);
