import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { BODY, C, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../outro";
import { JamsilWorld, JState } from "./JamsilScene";
import timeline from "../../public/jamsil/timeline.json";

type Scene = { kind: string; era: number; year: string; key?: string; term?: string; from: number; dur: number; words: Word[]; revealSec?: number };
type V3 = [number, number, number];
const SCENES = timeline.scenes as Scene[];
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.bezier(0.45, 0, 0.2, 1);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sceneAt = (f: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (f >= s.from) i = k; });
  return i;
};
const eraStart = (e: number) => SCENES.find((x) => x.era === e)!.from;
const TW = SCENES.find((x) => x.kind === "twist")!;
const RF = TW.from + Math.round((TW.revealSec ?? 0) * FPS);
const TAP = SCENES.find((x) => x.kind === "tap")!;
const OUT = SCENES.find((x) => x.kind === "outro")!;
const grow = (f: number, t0: number, len = 30) => interpolate(f, [t0, t0 + len], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.3)) });

const AERIAL = { pos: [0, 15, 17] as V3, look: [0, 0, -1.5] as V3 };
const camFor = (s: Scene): { pos: V3; look: V3 } => {
  if (s.kind === "hook") return AERIAL;
  if (s.era === 1) return { pos: [0, 11, 15], look: [0, 0, 3] }; // look at the channel being filled
  if (s.era === 3) return { pos: [-5, 8, 8], look: [-6, 0.5, -2.6] }; // stadium
  if (s.era === 4 && s.kind === "item") return { pos: [4, 9, 19], look: [2, 4.5, 0] }; // tower
  if (s.kind === "twist") return { pos: [0, 7.5, 12], look: [0, 0, 4.6] }; // lakes
  return AERIAL;
};

const stateAt = (frame: number): JState => {
  const i = sceneAt(frame);
  const s = SCENES[i];
  const local = frame - s.from;
  const cur = camFor(s);
  const prev = i > 0 ? camFor(SCENES[i - 1]) : cur;
  const k = interpolate(local, [0, 24], [0, 1], { ...clamp, easing: inOut });
  let pos = lerp3(prev.pos, cur.pos, k);
  let look = lerp3(prev.look, cur.look, k);
  if (s.kind === "hook") {
    // first frames already move: sweep in low over the river toward the island
    const h = interpolate(frame, [0, 60], [0, 1], { ...clamp, easing: inOut });
    pos = lerp3([-9, 3, -4], AERIAL.pos, h);
    look = lerp3([0, 0, -3], AERIAL.look, h);
  }
  if (s.kind === "tap" || s.kind === "outro") {
    const a = interpolate(frame, [TAP.from, timeline.durationInFrames], [0.35, -0.35]);
    pos = [Math.sin(a) * 17, 12, -1.5 + Math.cos(a) * 17];
    look = [0, 1.5, -1];
    const q = interpolate(frame, [TAP.from, TAP.from + 24], [0, 1], { ...clamp, easing: inOut });
    pos = lerp3(camFor(TW).pos, pos, q);
    look = lerp3(camFor(TW).look, look, q);
  }
  if (frame >= RF && frame < RF + 12) {
    const sh = (1 - (frame - RF) / 12) * 0.15;
    pos = [pos[0] + Math.sin(frame * 2.1) * sh, pos[1] + Math.cos(frame * 2.7) * sh, pos[2]];
  }
  const e1 = eraStart(1), e2 = eraStart(2), e3 = eraStart(3), e4 = eraStart(4);
  return {
    cam: { pos, look },
    fields: interpolate(frame, [e2, e2 + 20], [1, 0], clamp),
    fill: interpolate(frame, [e1 + 10, e1 + 110], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }),
    apt: interpolate(frame, [e2 + 4, e2 + 70], [0, 1], clamp),
    high: interpolate(frame, [e4 + 4, e4 + 50], [0, 1], clamp),
    stadium: grow(frame, e3 + 8),
    tower: interpolate(frame, [e4 + 10, e4 + 60], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }),
    lakeGlow: frame >= RF ? interpolate(frame, [RF, RF + 8], [0, 1], clamp) * (0.75 + 0.25 * Math.sin(frame * 0.3)) : 0,
    islandGlow: interpolate(frame, [20, 32, 80, 95], [0, 1, 1, 0], clamp),
    bridges: interpolate(frame, [e1 + 20, e1 + 50], [0, 1], clamp),
  };
};

// ---------- overlays ----------
const YearLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  const s = SCENES[i];
  const changed = i > 0 && SCENES[i - 1].year !== s.year;
  const bump = changed ? interpolate(frame - s.from, [0, 5, 14], [0.6, 1.12, 1], clamp) : 1;
  return (
    <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 180, scale: bump, lineHeight: 1 }}>
      <Stroked color={C.white} stroke={12}>{s.year}</Stroked>
    </div>
  );
};

const KeyText: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES[sceneAt(frame)];
  if (s.kind === "tap" || s.kind === "outro") return null;
  const key = s.kind === "hook" ? "잠실 = 섬?" : s.key;
  const start = s.kind === "twist" ? RF : s.from + 6;
  const k = interpolate(frame, [start, start + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const termK = interpolate(frame, [s.from + 14, s.from + 24], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <div style={{ position: "absolute", top: 410, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
      {key && frame >= start && (
        <div style={{ fontFamily: TITLE, fontSize: s.kind === "twist" ? 104 : 122, lineHeight: 1.08, scale: k }}>
          <Stroked color={C.yellow} stroke={11}>{key}</Stroked>
        </div>
      )}
      {s.term && (
        <div style={{ marginTop: 12, scale: termK, fontFamily: BODY, fontWeight: 900, fontSize: 38, color: "#111", background: "rgba(255,255,255,0.93)", padding: "8px 24px", borderRadius: 24, maxWidth: 940 }}>
          {s.term}
        </div>
      )}
    </div>
  );
};

const Source: React.FC = () => (
  <div style={{ position: "absolute", top: 1390, left: 60, right: 60, fontFamily: BODY, fontWeight: 700, fontSize: 24, color: "rgba(255,255,255,0.9)", textShadow: "0 2px 4px rgba(0,0,0,0.85)" }}>
    자료: 한국민족문화대백과·송파구청(지명, 매립), 국가기록원(주경기장), 언론 보도(타워). 지도는 단순화한 그림
  </div>
);

export const Jamsil: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SCENES[sceneAt(frame)];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <JamsilWorld st={stateAt(frame)} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 80%)" }} />
      <YearLabel />
      <KeyText />
      <TapOutro tap={TAP} out={OUT} />
      <Captions words={s.words.map((w) => ({ ...w, startMs: w.startMs + s.from * (1000 / FPS), endMs: w.endMs + s.from * (1000 / FPS) }))} y={1220} />
      <Source />
      <Audio src={staticFile("jamsil/mix.wav")} />
    </AbsoluteFill>
  );
};
