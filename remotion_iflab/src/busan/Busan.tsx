import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { BODY } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../outro";
import { FilmGrade, YearTag } from "../kit/realism";
import { BState, BusanWorld } from "./BusanScene";
import timeline from "../../public/busan/timeline.json";

type Scene = { kind: string; era: number; year: string; key?: string; term?: string; from: number; dur: number; words: Word[]; revealSec?: number };
type V3 = [number, number, number];
const SCENES = timeline.scenes as Scene[];
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sceneAt = (f: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (f >= s.from) i = k; });
  return i;
};
const eraStart = (e: number) => SCENES.find((x) => x.era === e)!.from;
const TW = SCENES.find((x) => x.kind === "twist")!;
const RF = TW.from + Math.round((TW.revealSec ?? 0) * FPS); // "큰불에"
const TAP = SCENES.find((x) => x.kind === "tap")!;
const OUT = SCENES.find((x) => x.kind === "outro")!;
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });

const stateAt = (frame: number): BState => {
  const s = SCENES[sceneAt(frame)];
  const e1 = eraStart(1), e2 = eraStart(2), e3 = eraStart(3), e4 = eraStart(4);
  // locked drone camera, slow push for the whole video; one short shake when the fire breaks out
  const push = interpolate(frame, [0, timeline.durationInFrames], [0, 1]);
  let pos: V3 = [-9 + push * 0.8, 14 - push * 0.7, 26 - push * 4];
  const look: V3 = [1, 0, -22];
  if (frame >= RF && frame < RF + 12) {
    const sh = (1 - (frame - RF) / 12) * 0.12;
    pos = [pos[0] + Math.sin(frame * 2.1) * sh, pos[1] + Math.cos(frame * 2.7) * sh, pos[2]];
  }
  const fire = frame < RF - 4 ? 0 : interpolate(frame, [RF - 4, RF + 8, e3 - 10, e3 + 6], [0, 1, 0.8, 0], clamp);
  const burnt = ramp(frame, RF + 6, e3 - 4);
  const kind = s.era <= 2 ? 0 : s.era === 3 ? 1 : 2;
  const speed = kind === 2 ? 0.16 : kind === 1 ? 0.1 : 0.07;
  const z = 18 - ((frame * speed) % 70);
  return {
    cam: { pos, look },
    era: s.era,
    oldStation: frame < e3 ? ramp(frame, e1 + 4, e1 + 60) : 1 - ramp(frame, e3, e3 + 14),
    fire,
    burnt,
    newStation: ramp(frame, e3 + 6, e3 + 50),
    glass: ramp(frame, e4 + 8, e4 + 60),
    town: ramp(frame, 0, 30) * 0.6 + ramp(frame, e1, e1 + 60) * 0.4,
    mid: ramp(frame, e3 + 10, e3 + 100),
    high: ramp(frame, e4 + 4, e4 + 110),
    hillside: ramp(frame, e2 + 10, e3 + 80),
    cranes: ramp(frame, e4 + 10, e4 + 50),
    train: { kind, z },
  };
};

const KeyChip: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES[sceneAt(frame)];
  if (!s.key) return null;
  const start = s.kind === "twist" ? RF : s.from + 6;
  if (frame < start) return null;
  const k = interpolate(frame, [start, start + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ scale: k, fontFamily: BODY, fontWeight: 900, fontSize: 58, color: "#fff", background: s.kind === "twist" ? "rgba(200,45,30,0.92)" : "rgba(20,24,28,0.72)", padding: "10px 30px", borderRadius: 18 }}>{s.key}</div>
      {s.term && <div style={{ scale: k, fontFamily: BODY, fontWeight: 700, fontSize: 34, color: "#fff", background: "rgba(20,24,28,0.55)", padding: "6px 20px", borderRadius: 14 }}>{s.term}</div>}
    </div>
  );
};

const Year: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  const s = SCENES[i];
  const changed = i === 0 || SCENES[i - 1].year !== s.year;
  const o = changed ? interpolate(frame - s.from, [0, 10], [0, 1], clamp) : 1;
  return <YearTag text={s.year} opacity={o} y={740} />;
};

export const Busan: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SCENES[sceneAt(frame)];
  const warm = interpolate(frame, [0, eraStart(2), eraStart(3), eraStart(4), eraStart(4) + 60], [0.9, 0.85, 0.6, 0.35, 0.15], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FilmGrade warm={warm}>
        <ThreeCanvas width={width} height={height} shadows flat gl={{ antialias: false, preserveDrawingBuffer: true }}>
          <BusanWorld st={stateAt(frame)} />
        </ThreeCanvas>
      </FilmGrade>
      <KeyChip />
      <Year />
      <TapOutro tap={TAP} out={OUT} />
      <Captions words={s.words.map((w) => ({ ...w, startMs: w.startMs + s.from * (1000 / FPS), endMs: w.endMs + s.from * (1000 / FPS) }))} y={1310} />
      <div style={{ position: "absolute", top: 1450, left: 60, right: 60, fontFamily: BODY, fontWeight: 700, fontSize: 24, color: "rgba(255,255,255,0.85)", textShadow: "0 2px 4px rgba(0,0,0,0.8)" }}>
        자료: 한국민족문화대백과(부산역), 언론 보도(2004 리모델링·KTX). 3D는 위치만 단순화한 그림
      </div>
      <Audio src={staticFile("busan/mix_swell.wav")} />
    </AbsoluteFill>
  );
};
