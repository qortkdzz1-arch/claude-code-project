import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { BODY } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../TapOutro";
import { FilmGrade, YearTag } from "../kit/realism";
import { DState, DdpWorld } from "./DdpScene";
import timeline from "../../public/ddp/timeline.json";

// premium-3d-timelapse skill: locked drone camera, stages grow in place, small year tag, swell at the reveal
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
const RF = TW.from + Math.round((TW.revealSec ?? 0) * FPS); // "땅속에서"
const TAP = SCENES.find((x) => x.kind === "tap")!;
const OUT = SCENES.find((x) => x.kind === "outro")!;
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });

const stateAt = (frame: number): DState => {
  const s = SCENES[sceneAt(frame)];
  const e1 = eraStart(1), e2 = eraStart(2), e3 = eraStart(3), e4 = eraStart(4);
  const push = interpolate(frame, [0, timeline.durationInFrames], [0, 1]);
  let pos: V3 = [-2.5 + push * 0.5, 11 - push * 0.6, 10 - push * 3];
  const look: V3 = [0.5, 0, -26];
  if (frame >= RF && frame < RF + 12) {
    const sh = (1 - (frame - RF) / 12) * 0.1;
    pos = [pos[0] + Math.sin(frame * 2.1) * sh, pos[1] + Math.cos(frame * 2.7) * sh, pos[2]];
  }
  return {
    cam: { pos, look },
    era: s.era,
    houses: ramp(frame, 0, 30) * (1 - ramp(frame, e2, e2 + 50)),
    stadium: ramp(frame, e1 + 4, e1 + 70),
    lights: ramp(frame, e2 + 10, e2 + 40),
    demolish: ramp(frame, e3, e3 + 40),
    dig: ramp(frame, e3 + 20, e3 + 60) * (1 - ramp(frame, e4, e4 + 30)),
    reveal: frame < RF - 2 ? 0 : interpolate(frame, [RF - 2, RF + 8, e4 - 6, e4 + 20], [0, 1, 0.9, 0], clamp),
    ddp: ramp(frame, e4 + 6, e4 + 60),
    park: ramp(frame, e4 + 30, e4 + 80),
    mid: ramp(frame, e2 + 4, e2 + 90),
    high: ramp(frame, e4 + 4, e4 + 110),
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
  if (s.kind === "tap" || s.kind === "outro") return null;
  return <YearTag text={s.year} opacity={o} y={740} />;
};

export const Ddp: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SCENES[sceneAt(frame)];
  const warm = interpolate(frame, [0, eraStart(2), eraStart(3), eraStart(4), eraStart(4) + 60], [0.9, 0.7, 0.45, 0.3, 0.15], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FilmGrade warm={warm}>
        <ThreeCanvas width={width} height={height} shadows flat gl={{ antialias: false, preserveDrawingBuffer: true }}>
          <DdpWorld st={stateAt(frame)} />
        </ThreeCanvas>
      </FilmGrade>
      <KeyChip />
      <Year />
      <TapOutro tap={TAP} out={OUT} />
      <Captions words={s.words.map((w) => ({ ...w, startMs: w.startMs + s.from * (1000 / FPS), endMs: w.endMs + s.from * (1000 / FPS) }))} y={1310} />
      <div style={{ position: "absolute", top: 1450, left: 60, right: 60, fontFamily: BODY, fontWeight: 700, fontSize: 24, color: "rgba(255,255,255,0.85)", textShadow: "0 2px 4px rgba(0,0,0,0.8)" }}>
        자료: 서울시 미디어허브·국가기록원(동대문운동장, DDP). 3D는 위치만 단순화한 그림
      </div>
      <Audio src={staticFile("ddp/mix_swell.wav")} />
    </AbsoluteFill>
  );
};

// clean 3D plate (no text) for thumbnails
export const DdpPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FilmGrade warm={frame < eraStart(3) ? 0.7 : 0.15}>
        <ThreeCanvas width={width} height={height} shadows flat gl={{ antialias: false, preserveDrawingBuffer: true }}>
          <DdpWorld st={stateAt(frame)} />
        </ThreeCanvas>
      </FilmGrade>
    </AbsoluteFill>
  );
};
