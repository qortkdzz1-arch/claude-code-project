import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Armor, COPPER, GREEN, Plates, sp, Statue, Thickness, Weather } from "./Art";
import timeline from "../../public/liberty/timeline.json";

type Scene = { kind: string; id?: number; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];

const Stage: React.FC<{ children: React.ReactNode; dur: number; shake?: number }> = ({ children, dur, shake = 0 }) => {
  const f = useCurrentFrame();
  const jitter = shake > 0 ? Math.sin(f * 2.7) * 14 * shake : 0;
  return <AbsoluteFill style={{ scale: interpolate(f, [0, dur], [1, 1.03]), translate: `${jitter}px 0px` }}>{children}</AbsoluteFill>;
};

const ArtBox: React.FC<{ children: React.ReactNode; top?: number; size?: number; left?: number }> = ({ children, top = 290, size = 600, left = 205 }) => (
  <svg viewBox="0 0 600 600" width={size} height={size} style={{ position: "absolute", top, left, fontFamily: BODY, overflow: "visible" }}>
    {children}
  </svg>
);

const Keyword: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 885, width: 1010, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: 50, color: "#fff", background: C.navy, padding: "6px 30px", borderRadius: 40, border: "4px solid #000", scale: sp(f, 4) }}>
        {text}
      </div>
    </div>
  );
};

const HookScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const at = ((s.words.find((w) => w.text.startsWith("상상"))?.startMs ?? 3500) / 1000) * 30;
  const punch = interpolate(f, [0, 8], [1.12, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  // copper statue first; on "상상만 해도" the familiar green one appears beside it for comparison
  const cmp = sp(f, at, 13);
  return (
    <Stage dur={s.dur}>
      <div style={{ position: "absolute", top: 230, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: punch }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 84 }}>만약 자유의 여신상이</Stroked>
        <br />
        <Stroked color={COPPER} stroke={14} style={{ fontSize: 170 }}>이 색이라면?</Stroked>
      </div>
      <ArtBox top={540} size={620} left={interpolate(cmp, [0, 1], [195, 40])}>
        <Statue age={0} shine={1} f={f} />
      </ArtBox>
      <div style={{ opacity: cmp }}>
        <ArtBox top={560} size={560} left={480}>
          <Statue age={1} f={f} />
        </ArtBox>
      </div>
      <Captions words={s.words} y={1190} />
    </Stage>
  );
};

const ART: Record<number, React.FC<{ f: number; dur: number }>> = { 1: Plates, 2: Thickness, 3: Weather, 4: Armor };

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
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

const TwistScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const w = s.words.find((x) => x.text.startsWith("진짜"));
  const reveal = w ? (w.startMs / 1000) * 30 : (s.revealSec ?? 2) * 30;
  const on = f >= reveal;
  const shake = on ? interpolate(f, [reveal, reveal + 10], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const morph = interpolate(f, [reveal - 4, reveal + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Stage dur={s.dur} shake={shake}>
      <div style={{ position: "absolute", top: 225, width: 1010, textAlign: "center", fontFamily: TITLE, fontSize: 80 }}>
        <Stroked color={on ? COPPER : C.white} stroke={10}>{on ? "실제로 이랬어요!" : "1886년 처음엔?"}</Stroked>
      </div>
      <ArtBox top={330} size={640} left={185}>
        <Statue age={morph} shine={on ? 1 : 0} f={f} />
      </ArtBox>
      <div style={{ position: "absolute", top: 400, left: 700, opacity: sp(f, reveal + 4), rotate: "8deg" }}>
        <div style={{ fontFamily: TITLE, fontSize: 64, color: "#fff", background: C.red, padding: "8px 26px", borderRadius: 20, border: "5px solid #000" }}>1886</div>
      </div>
      <Captions words={s.words} y={1010} />
    </Stage>
  );
};

const CtaScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const vote = (label: string, color: string, x: number, at: number) => (
    <div style={{ position: "absolute", top: 800, left: x, width: 300, textAlign: "center", fontFamily: TITLE, fontSize: 60, color: "#fff", background: color,
      borderRadius: 40, border: "5px solid #000", padding: "8px 0", scale: sp(f, at, 10) }}>{label}</div>
  );
  return (
    <Stage dur={s.dur}>
      <div style={{ position: "absolute", top: 230, width: 1010, textAlign: "center", fontFamily: TITLE, fontSize: 96 }}>
        <Stroked color={C.white} stroke={10}>여러분의 선택은?</Stroked>
      </div>
      <ArtBox top={330} size={500} left={40}>
        <Statue age={0} shine={1} f={f} />
      </ArtBox>
      <ArtBox top={330} size={500} left={470}>
        <Statue age={1} f={f} />
      </ArtBox>
      <div style={{ position: "absolute", top: 560, width: 1010, textAlign: "center", fontFamily: TITLE, fontSize: 110 }}>
        <Stroked color={C.yellow} stroke={12}>VS</Stroked>
      </div>
      {vote("구릿빛", COPPER, 110, 6)}
      {vote("초록색", GREEN, 600, 12)}
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

const OutroScene: React.FC<{ s: Scene }> = ({ s }) => (
  <Stage dur={s.dur}>
    <Outro words={s.words} />
  </Stage>
);

export const Liberty: React.FC = () => (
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
    <Header series="만약에" light />
    <Audio src={staticFile("liberty/mix.wav")} />
  </AbsoluteFill>
);
