import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../outro";
import timeline from "../../public/omakase/timeline.json";

// Photo-based Short: the user's own omakase photos in course order, Ken Burns motion, crossfades,
// a zoom punch at the twist, dish labels, one keyword chip per scene, comparison card at the end.
type Scene = { kind: string; imgs: string[]; labels: string[]; key?: string; sub?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const FPS = 30;
const XF = 8; // crossfade frames
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const TW = SCENES.find((s) => s.kind === "twist")!;
const RF = TW.from + Math.round((TW.revealSec ?? 0) * FPS);
const TAP = SCENES.find((s) => s.kind === "tap")!;
const OUT = SCENES.find((s) => s.kind === "outro")!;
const LAST = SCENES.find((s) => s.key === "방식 vs 수준")!;
const wordAt = (s: Scene, prefix: string) => s.from + Math.round(((s.words.find((w) => w.text.startsWith(prefix))?.startMs ?? 0) / 1000) * FPS);

// flatten scenes into shots (one per photo)
type Shot = { img: string; label: string; from: number; dur: number; i: number };
const SHOTS: Shot[] = [];
SCENES.forEach((s) => {
  const n = s.imgs.length;
  s.imgs.forEach((img, k) => {
    const from = s.from + Math.round((s.dur * k) / n);
    const to = s.from + Math.round((s.dur * (k + 1)) / n);
    SHOTS.push({ img, label: s.labels[k] ?? "", from, dur: to - from, i: SHOTS.length });
  });
});

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const local = frame - shot.from;
  if (local < -XF || local > shot.dur + XF) return null;
  const p = interpolate(local, [0, shot.dur], [0, 1], clamp);
  const dir = shot.i % 2 ? 1 : -1;
  let scale = 1.06 + p * 0.08;
  // opening punch-out: the very first frames already move
  if (shot.i === 0) scale *= interpolate(frame, [0, 14], [1.3, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  // zoom punch on the twist word
  if (frame >= RF && frame < RF + 12 && frame >= shot.from && frame < shot.from + shot.dur) scale *= interpolate(frame - RF, [0, 3, 12], [1, 1.08, 1], clamp);
  const x = dir * (p - 0.5) * 50;
  const y = (0.5 - p) * 30;
  const op = interpolate(local, [-XF, 0], [0, 1], clamp);
  const src = staticFile(`omakase/${shot.img}.jpg`);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <Img src={src} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(0.55)", transform: "scale(1.2)" }} />
      <Img src={src} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `translate(${x}px, ${y}px) scale(${scale})`, filter: "contrast(1.05) saturate(1.08)" }} />
      {shot.label && (
        <div style={{ position: "absolute", left: 50, top: 1110, opacity: interpolate(local, [6, 14], [0, 1], clamp), fontFamily: BODY, fontWeight: 800, fontSize: 38, color: "#fff", background: "rgba(0,0,0,0.5)", padding: "8px 22px", borderRadius: 14, borderLeft: `6px solid ${C.yellow}` }}>
          {shot.label}
        </div>
      )}
    </AbsoluteFill>
  );
};

const sceneAt = (f: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (f >= s.from) i = k; });
  return i;
};

const TopText: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES[sceneAt(frame)];
  if (s.kind === "hook") {
    const k = interpolate(frame, [4, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
    return (
      <div style={{ position: "absolute", top: 230, left: 40, right: 40, textAlign: "center", fontFamily: TITLE, fontSize: 118, lineHeight: 1.1, scale: k }}>
        <Stroked color={C.white} stroke={12}>오마카세 =</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={12}>고급 식당?</Stroked>
      </div>
    );
  }
  if (!s.key || s === LAST || s.kind === "tap" || s.kind === "outro") return null;
  const start = s.kind === "twist" ? RF : s.from + 6;
  if (frame < start) return null;
  const k = interpolate(frame, [start, start + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: s.kind === "twist" ? 120 : 104, scale: k }}>
      <Stroked color={C.yellow} stroke={12}>{s.key}</Stroked>
      {s.sub && (
        <div style={{ marginTop: 8, fontFamily: BODY, fontWeight: 900, fontSize: 52 }}>
          <Stroked color={C.white} stroke={8}>{s.sub}</Stroked>
        </div>
      )}
    </div>
  );
};

// comparison card: "파인다이닝 = 수준" then "오마카세 = 방식"
const Compare: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < LAST.from || frame >= LAST.from + LAST.dur) return null;
  const a = wordAt(LAST, "파인다이닝"), b = wordAt(LAST, "오마카세는");
  const row = (t0: number, left: string, right: string, color: string) => {
    const k = interpolate(frame, [t0, t0 + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 18, scale: k, background: "rgba(10,10,12,0.72)", padding: "16px 30px", borderRadius: 22 }}>
        <span style={{ fontFamily: TITLE, fontSize: 70, color: "#fff" }}>{left}</span>
        <span style={{ fontFamily: TITLE, fontSize: 70, color: "#aaa" }}>=</span>
        <span style={{ fontFamily: TITLE, fontSize: 70, color }}>{right}</span>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      {row(a, "파인다이닝", "수준", "#7fd0ff")}
      {frame >= b - 2 && row(b, "오마카세", "방식", C.yellow)}
    </div>
  );
};

export const Omakase: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES[sceneAt(frame)];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((sh) => (
        <ShotView key={sh.i} shot={sh} />
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 82%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.35) 100%)" }} />
      <TopText />
      <Compare />
      <TapOutro tap={TAP} out={OUT} />
      <Captions words={s.words.map((w) => ({ ...w, startMs: w.startMs + s.from * (1000 / FPS), endMs: w.endMs + s.from * (1000 / FPS) }))} y={1250} />
      <Audio src={staticFile("omakase/mix.wav")} />
    </AbsoluteFill>
  );
};
