import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Blueprint, BODY, C, Header, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { ICONS, sp, TongueRoll } from "./Icons";
import timeline from "../../public/genes9/timeline.json";

type Scene = { kind: string; id?: number; tile?: string; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const ITEMS = SCENES.filter((s) => s.kind === "item");

// ---------- DNA helix drifting behind everything ----------
const Helix: React.FC<{ x: number; opacity: number }> = ({ x, opacity }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity }}>
      {Array.from({ length: 26 }).map((_, i) => {
        const y = 140 + i * 68;
        const ph = i * 0.55 + frame / 25;
        const a = Math.sin(ph) * 60, b = -a;
        const front = Math.cos(ph) > 0;
        return (
          <g key={i}>
            <line x1={x + a} y1={y} x2={x + b} y2={y} stroke={C.cyan} strokeWidth={4} opacity={0.5} />
            <circle cx={x + a} cy={y} r={11} fill={front ? C.cyan : "#2a5a8a"} />
            <circle cx={x + b} cy={y} r={11} fill={front ? "#2a5a8a" : C.orange} />
          </g>
        );
      })}
    </svg>
  );
};

// ---------- participation board: 3x3 tiles light up as items are named ----------
const Board: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 1150, left: 70, width: 870, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
      {ITEMS.map((s) => {
        const on = frame >= s.from;
        const current = on && frame < s.from + s.dur;
        return (
          <div
            key={s.id}
            style={{
              height: 78,
              borderRadius: 22,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              fontFamily: BODY,
              fontWeight: 900,
              fontSize: 34,
              color: on ? C.navy : "rgba(240,246,255,0.45)",
              background: on ? (current ? C.yellow : "#9fe3ff") : "rgba(255,255,255,0.06)",
              border: `4px solid ${on ? "#000" : "rgba(255,255,255,0.18)"}`,
              scale: interpolate(frame, [s.from, s.from + 6, s.from + 12], [1, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            <span style={{ fontFamily: TITLE, fontSize: 36 }}>{s.id}</span>
            {on ? s.tile : "?"}
          </div>
        );
      })}
    </div>
  );
};

const Counter: React.FC = () => {
  const frame = useCurrentFrame();
  const n = ITEMS.filter((s) => frame >= s.from).length;
  const twist = SCENES.find((s) => s.kind === "twist")!;
  if (n === 0 || frame >= twist.from) return null;
  return (
    <div style={{ position: "absolute", top: 230, width: 1010, textAlign: "center", fontFamily: TITLE, fontSize: 64 }}>
      <Stroked color={C.yellow} stroke={8}>{n}</Stroked>
      <Stroked color={C.white} stroke={8} style={{ fontSize: 48 }}>{" / 9"}</Stroked>
    </div>
  );
};

// ---------- scenes ----------
const Stage: React.FC<{ children: React.ReactNode; dur: number; shake?: number }> = ({ children, dur, shake = 0 }) => {
  const f = useCurrentFrame();
  const jitter = shake > 0 ? Math.sin(f * 2.7) * 14 * shake : 0;
  return (
    <AbsoluteFill style={{ scale: interpolate(f, [0, dur], [1, 1.03]), translate: `${jitter}px 0px` }}>{children}</AbsoluteFill>
  );
};

const IconBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 600 600" width={600} height={600} style={{ position: "absolute", top: 300, left: 205, fontFamily: BODY }}>
    {children}
  </svg>
);

const Keyword: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 885, width: 1010, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: TITLE,
          fontSize: 50,
          color: C.navy,
          background: C.cyan,
          padding: "6px 30px",
          borderRadius: 40,
          border: "4px solid #000",
          scale: interpolate(f, [4, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.spring({ damping: 12 }) }),
        }}
      >
        {text}
      </div>
    </div>
  );
};

const ItemScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const Icon = ICONS[s.id!];
  return (
    <Stage dur={s.dur}>
      <IconBox>
        <g style={{ scale: interpolate(f, [0, 12], [0.85, 1], { extrapolateRight: "clamp", easing: Easing.spring({ damping: 14 }) }), transformOrigin: "300px 300px" }}>
          <Icon f={f} />
        </g>
      </IconBox>
      <Keyword text={s.key!} />
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

const HookScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [s.words[4]?.startMs / 1000 * 30 || 40, (s.words[4]?.startMs / 1000 * 30 || 40) + 8], [1.12, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <Stage dur={s.dur}>
      {/* frame 0 already shows the keyword: it doubles as the cover frame */}
      <div style={{ position: "absolute", top: 330, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: punch }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>엄마 아빠한테</Stroked>
        <br />
        <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>물려받은</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 280 }}>9가지</Stroked>
      </div>
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

const TwistScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const reveal = (s.revealSec ?? 2) * 30;
  const shake = interpolate(f, [reveal, reveal + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (f >= reveal ? 1 : 0);
  return (
    <Stage dur={s.dur} shake={shake}>
      <div style={{ position: "absolute", top: 225, width: 1010, textAlign: "center", fontFamily: TITLE, fontSize: 72 }}>
        <Stroked color={C.red} stroke={9}>보너스: 혀 말기?</Stroked>
      </div>
      <IconBox>
        <TongueRoll f={f} reveal={reveal} />
      </IconBox>
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

const CtaScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={s.dur}>
      <div style={{ position: "absolute", top: 380, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.1 }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 110 }}>나는</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 230, scale: interpolate(f, [0, 14], [0.6, 1], { extrapolateRight: "clamp", easing: Easing.spring({ damping: 10 }) }) }}>
          ? / 9
        </Stroked>
      </div>
      <div
        style={{
          position: "absolute",
          top: 800,
          left: 170,
          width: 680,
          textAlign: "center",
          fontFamily: TITLE,
          fontSize: 58,
          color: C.navy,
          background: C.white,
          borderRadius: 60,
          padding: "18px 0",
          translate: `0px ${Math.sin(f / 6) * 8}px`,
          opacity: sp(f, 10),
        }}
      >
        댓글로 숫자만!
      </div>
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

export const Genes9: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <Blueprint />
      <Helix x={985} opacity={0.35} />
      {SCENES.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur} layout="none">
          {s.kind === "hook" && <HookScene s={s} />}
          {s.kind === "item" && <ItemScene s={s} />}
          {s.kind === "twist" && <TwistScene s={s} />}
          {s.kind === "cta" && <CtaScene s={s} />}
        </Sequence>
      ))}
      <Counter />
      <Board />
      <Header series="유전자 체크" />
      <Audio src={staticFile("genes9/mix.wav")} />
    </AbsoluteFill>
  );
};
