import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { BODY, C, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../outro";
import { AmazonWorld, AState, fullScales, savannaScales, sweepScales } from "./AmazonScene";
import timeline from "../../public/amazon/timeline.json";

type Scene = { kind: string; mode: string; key?: string; term?: string; from: number; dur: number; words: Word[]; revealSec?: number };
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
const TW = SCENES.find((x) => x.kind === "twist")!;
const RF = TW.from + Math.round((TW.revealSec ?? 0) * FPS);
const TAP = SCENES.find((x) => x.kind === "tap")!;
const OUT = SCENES.find((x) => x.kind === "outro")!;
const SAV = SCENES.find((x) => x.mode === "savanna")!;
const COF = SCENES.find((x) => x.mode === "coffee")!;
const wordAt = (s: Scene, prefix: string) => s.from + Math.round(((s.words.find((x) => x.text.startsWith(prefix))?.startMs ?? 0) / 1000) * FPS);
const CUP = wordAt(COF, "한국");

// camera per scene (pos, look)
const CAM: Record<string, { pos: V3; look: V3 }> = {
  hook: { pos: [-1, 8.5, 9.5], look: [-3, 0, -4] },
  twist: { pos: [-3, 4.2, 4.5], look: [-4, 1.2, -3] },
  oxygen: { pos: [-3.5, 4.6, 4.2], look: [-4.5, 1.8, -3.5] },
  vapor: { pos: [-2, 5.5, 6.5], look: [-3.5, 2.6, -4] },
  river: { pos: [3, 9.5, 13], look: [3, 3.2, -3] },
  coffee: { pos: [10.2, 3.6, 7], look: [10.2, 1.2, -1] },
  carbon: { pos: [5, 9, 11], look: [3, 1.5, -5] },
  savanna: { pos: [-2.5, 11.5, 10.5], look: [-3, 0, -5] },
  tap: { pos: [-1, 9, 11], look: [-2, 0.5, -4] },
  outro: { pos: [-1, 9, 11], look: [-2, 0.5, -4] },
};
const camKey = (s: Scene) => (s.kind === "hook" ? "hook" : s.kind === "twist" ? "twist" : s.kind === "tap" || s.kind === "outro" ? s.kind : s.mode);

const stateAt = (frame: number): AState => {
  const i = sceneAt(frame);
  const s = SCENES[i];
  const local = frame - s.from;
  const cur = CAM[camKey(s)];
  const prev = i > 0 ? CAM[camKey(SCENES[i - 1])] : cur;
  const k = interpolate(local, [0, 22], [0, 1], { ...clamp, easing: inOut });
  let pos = lerp3(prev.pos, cur.pos, k);
  const look = lerp3(prev.look, cur.look, k);
  // slow push in during each scene
  const p = interpolate(local, [0, s.dur], [0, 1], clamp);
  pos = lerp3(pos, look, 0.06 * p);
  if (s.kind === "tap" || s.kind === "outro") {
    const a = interpolate(frame, [TAP.from, timeline.durationInFrames], [0.25, -0.25]);
    const r = Math.hypot(cur.pos[0] - cur.look[0], cur.pos[2] - cur.look[2]);
    pos = [cur.look[0] + Math.sin(a) * r, cur.pos[1], cur.look[2] + Math.cos(a) * r];
  }
  // shake at the twist reveal only
  if (frame >= RF && frame < RF + 12) {
    const sh = (1 - (frame - RF) / 12) * 0.12;
    pos = [pos[0] + Math.sin(frame * 2.1) * sh, pos[1] + Math.cos(frame * 2.7) * sh, pos[2]];
  }

  // forest
  let forest: number[], dry = 0;
  if (s.kind === "hook") {
    const v = interpolate(frame, [2, 55], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
    forest = sweepScales(v);
    dry = v * 0.85;
  } else if (frame < SAV.from) {
    const g = interpolate(frame, [TW.from, TW.from + 26], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
    forest = frame < TW.from + 26 ? sweepScales(g) : fullScales();
    dry = g * 0.85;
  } else if (frame < TAP.from) {
    const v = interpolate(frame, [SAV.from + 4, SAV.from + 80], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
    forest = savannaScales(v);
    dry = v;
  } else {
    // hopeful ending: the forest grows back
    const g = interpolate(frame, [TAP.from, TAP.from + 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    const sv = savannaScales(1);
    const full = fullScales();
    forest = sv.map((x, j) => x + (full[j] - x) * g);
    dry = 1 - g;
  }
  const on = (mode: string, fadeIn = 12) => {
    const sc = SCENES.filter((x) => x.mode === mode);
    if (!sc.length) return 0;
    const a = sc[0].from, b = sc[sc.length - 1].from + sc[sc.length - 1].dur;
    return interpolate(frame, [a, a + fadeIn, b - 8, b], [0, 1, 1, 0], clamp);
  };
  const o2 = Math.max(on("oxygen"), 0);
  const vapor = Math.max(on("vapor"), on("river") * 0.6);
  const sky = Math.max(on("river"), on("coffee"));
  const rain = on("coffee");
  const co2 = on("carbon");
  const cup = frame < CUP - 4 || frame >= COF.from + COF.dur ? 0 : interpolate(frame, [CUP - 4, CUP + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return { cam: { pos, look }, forest, dry, vapor, sky, rain, o2, co2, cup };
};

// ---------- overlays ----------
const TitleChip: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < SCENES[1].from) return null;
  return (
    <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: BODY, fontWeight: 900, fontSize: 40, color: "#fff", background: "#1f7a3a", padding: "8px 28px", borderRadius: 30, boxShadow: "0 6px 0 rgba(0,0,0,0.3)" }}>
        만약 아마존이 없다면?
      </div>
    </div>
  );
};

const KeyText: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES[sceneAt(frame)];
  if (s.kind === "tap" || s.kind === "outro") return null;
  const key = s.kind === "hook" ? "만약 아마존이\n없다면?" : s.key;
  const start = s.kind === "twist" ? RF : s.from + 4;
  const k = interpolate(frame, [start, start + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const termK = interpolate(frame, [s.from + 12, s.from + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <div style={{ position: "absolute", top: s.kind === "hook" ? 330 : 215, left: 50, right: 50, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
      {key && frame >= start && (
        <div style={{ fontFamily: TITLE, fontSize: s.kind === "hook" ? 150 : 128, lineHeight: 1.08, scale: k, whiteSpace: "pre-line" }}>
          <Stroked color={s.kind === "hook" ? C.white : C.yellow} stroke={11}>{key}</Stroked>
        </div>
      )}
      {s.term && (
        <div style={{ marginTop: 14, scale: termK, fontFamily: BODY, fontWeight: 900, fontSize: 40, color: "#111", background: "rgba(255,255,255,0.93)", padding: "8px 26px", borderRadius: 26, maxWidth: 900 }}>
          {s.term}
        </div>
      )}
    </div>
  );
};

const Source: React.FC = () => (
  <div style={{ position: "absolute", top: 1385, left: 60, right: 60, fontFamily: BODY, fontWeight: 700, fontSize: 24, lineHeight: 1.35, color: "rgba(255,255,255,0.88)", textShadow: "0 2px 4px rgba(0,0,0,0.8)" }}>
    자료: National Geographic(산소), WWF·TED(수증기), Science News(탄소), Lovejoy·Nobre 2018(티핑 포인트), 언론 보도(커피 수입)
  </div>
);

export const Amazon: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SCENES[sceneAt(frame)];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <AmazonWorld st={stateAt(frame)} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 32%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 80%)" }} />
      <TitleChip />
      <KeyText />
      <TapOutro tap={TAP} out={OUT} />
      <Captions words={s.words.map((w) => ({ ...w, startMs: w.startMs + s.from * (1000 / FPS), endMs: w.endMs + s.from * (1000 / FPS) }))} y={1220} />
      <Source />
      <Audio src={staticFile("amazon/mix.wav")} />
    </AbsoluteFill>
  );
};
