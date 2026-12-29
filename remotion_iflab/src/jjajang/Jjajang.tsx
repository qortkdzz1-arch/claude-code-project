import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { BODY, C, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { SceneState, Street } from "./Scene3D";
import timeline from "../../public/jjajang/timeline.json";

type Scene = {
  kind: string; year: number; price: number; era: number; tag?: string; big?: string; deliv?: string;
  from: number; dur: number; words: Word[]; revealSec?: number;
};
type V3 = [number, number, number];
export const SCENES = timeline.scenes as Scene[];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.bezier(0.45, 0, 0.2, 1);
const won = (n: number) => `${Math.round(n).toLocaleString("en-US")}원`;

const sceneAt = (f: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (f >= s.from) i = k; });
  return i;
};
const revealFrame = (s: Scene) => s.from + Math.round((s.revealSec ?? 0) * 30);

// frame where the delivery line starts in each era (first word that names it)
const DELIV_WORDS = ["자전거로", "전화", "주문은", "2023년부터는"];
const delivStart = (era: number) => {
  for (const sc of SCENES) {
    if (sc.era !== era) continue;
    const w = sc.words.find((x) => DELIV_WORDS.includes(x.text));
    if (w) return sc.from + Math.round((w.startMs / 1000) * 30);
  }
  return 0;
};
const DELIV_T = [0, 1, 2, 3].map(delivStart);

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const stateAt = (frame: number): SceneState => {
  const i = sceneAt(frame);
  const s = SCENES[i];
  const era = s.era;
  const eraT = SCENES.find((x) => x.era === era)!.from;
  const local = frame - s.from;
  const p = interpolate(local, [0, s.dur], [0, 1], clamp);

  // camera
  let pos: V3, look: V3, fov = 50;
  if (s.kind === "hook") {
    const k = interpolate(frame, [8, 70], [0, 1], { ...clamp, easing: inOut });
    pos = lerp3([0, 1.9, 2.6], [0, 2.7, 6.4], k);
    look = lerp3([0, 1.25, -0.4], [0, 1.45, -1.2], k);
    pos[2] -= interpolate(frame, [70, s.dur], [0, 0.5], clamp);
  } else if (s.kind === "item" && s.era === 3 && !s.big) {
    // robot line: swing left and lower to feature the robot by the table
    const k = interpolate(local, [0, 22], [0, 1], { ...clamp, easing: inOut });
    pos = lerp3([0, 2.6, 5.6], [-1.3, 1.9, 4.6], k);
    look = lerp3([0, 1.4, -1.0], [-0.9, 0.95, -0.9], k);
  } else if (s.big) {
    const k = interpolate(local, [0, 20], [0, 1], { ...clamp, easing: inOut });
    pos = lerp3([-1.3, 1.9, 4.6], [2.2, 2.4, 5.4], k);
    look = lerp3([-0.9, 0.95, -0.9], [0.9, 1.5, -0.4], k);
  } else if (s.kind === "ask" || s.kind === "outro") {
    const a = interpolate(frame, [SCENES[i - (s.kind === "outro" ? 1 : 0)].from, timeline.durationInFrames], [0.35, -0.35]);
    const r = 5.8;
    pos = [Math.sin(a) * r, 2.6, -0.4 + Math.cos(a) * r];
    look = [0, 1.3, -0.6];
  } else {
    const side = i % 2 ? 1 : -1;
    const settle = interpolate(local, [0, 14], [0, 1], { ...clamp, easing: inOut });
    pos = [side * 0.5 * (1 - p) * settle, 2.7, 6.4 - 0.7 * p];
    look = [0, 1.45, -1.2];
    if (s.kind === "twist") {
      const rf = revealFrame(s) - s.from;
      const zoom = interpolate(local, [0, rf], [0, 1], { ...clamp, easing: inOut });
      pos = lerp3([0, 2.7, 6.2], [0, 2.1, 3.6], zoom);
      look = lerp3([0, 1.45, -1.2], [0, 1.05, -0.5], zoom);
      pos = lerp3(pos, [0, 2.6, 5.6], interpolate(local, [rf + 10, rf + 30], [0, 1], { ...clamp, easing: inOut }));
      look = lerp3(look, [0, 1.4, -1.0], interpolate(local, [rf + 10, rf + 30], [0, 1], { ...clamp, easing: inOut }));
    }
  }

  // bowl: drops in at the very start, hops at each new era
  let bowlY = 0, squash = 0;
  if (frame < 14) bowlY = interpolate(frame, [0, 12], [1.5, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  squash = frame >= 12 ? Math.sin((frame - 12) * 0.7) * Math.exp(-(frame - 12) * 0.25) * 0.18 : 0;
  if (i > 0 && SCENES[i - 1].era !== era) {
    bowlY = Math.max(0, Math.sin((local / 12) * Math.PI)) * 0.35 * (local < 12 ? 1 : 0);
    squash = local >= 12 ? Math.sin((local - 12) * 0.8) * Math.exp(-(local - 12) * 0.3) * 0.12 : 0;
  }

  // coin tower in the "75배" scene
  const big = SCENES.find((x) => x.big)!;
  const coins = frame < big.from ? 0 : Math.round(interpolate(frame, [big.from + 6, big.from + 60], [0, 75], { ...clamp, easing: Easing.out(Easing.quad) }));

  // shake at the twist reveal only
  const tw = SCENES.find((x) => x.kind === "twist")!;
  const rf = revealFrame(tw);
  const shake = frame >= rf && frame < rf + 12 ? (1 - (frame - rf) / 12) * 3 : 0;

  // delivery vehicle drives in when its line starts and stays parked
  const ds = DELIV_T[era] - (era === 0 ? 4 : 8);
  const drive = interpolate(frame, [ds, ds + 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ap = SCENES.find((x) => x.era === 2)!;
  const appW = ap.words.find((w) => w.text.startsWith("배달앱"));
  const appF = ap.from + Math.round(((appW?.startMs ?? 0) / 1000) * 30);
  const phone = era === 2 ? interpolate(frame, [appF - 6, appF + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) : 0;

  return { era, eraT, cam: { pos, look, fov }, bowlY, squash, coins, shake, drive, phone };
};

// ---------- overlays ----------
const YearCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1].year : s.year;
  const y = interpolate(frame, [s.from, s.from + 14], [prev, s.year], { ...clamp, easing: Easing.out(Easing.cubic) });
  const changed = prev !== s.year;
  const bump = changed ? interpolate(frame - s.from, [0, 5, 14], [1, 1.12, 1], clamp) : 1;
  return (
    <div style={{ position: "absolute", top: 205, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 190, scale: bump, lineHeight: 1 }}>
      <Stroked color={C.white} stroke={12}>{Math.round(y)}</Stroked>
    </div>
  );
};

const PriceTag: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  const s = SCENES[i];
  if (s.big || s.kind === "outro") return null;
  const prevPrice = i > 0 ? SCENES[i - 1].price : s.price;
  let txt: string, pop = 1;
  const appear = interpolate(frame, [12, 20], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  if (s.kind === "twist") {
    const rf = revealFrame(s);
    if (frame < rf) {
      txt = "?원";
    } else {
      txt = won(interpolate(frame, [rf, rf + 10], [prevPrice, s.price], clamp));
      pop = interpolate(frame - rf, [0, 4, 12], [1.5, 1.15, 1], clamp);
    }
  } else {
    txt = won(interpolate(frame, [s.from, s.from + 14], [prevPrice, s.price], { ...clamp, easing: Easing.out(Easing.cubic) }));
    if (prevPrice !== s.price) pop = interpolate(frame - s.from, [0, 6, 14], [1, 1.12, 1], clamp);
  }
  return (
    <div style={{ position: "absolute", top: 660, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", scale: appear * pop }}>
      <div style={{ fontFamily: TITLE, fontSize: 132, lineHeight: 1.05 }}>
        <Stroked color={C.yellow} stroke={11}>{txt}</Stroked>
      </div>
      {s.tag && (
        <div style={{ marginTop: 6, fontFamily: BODY, fontWeight: 900, fontSize: 44, color: "#111", background: "rgba(255,255,255,0.92)", padding: "6px 26px", borderRadius: 30 }}>
          짜장면 한 그릇 · {s.tag}
        </div>
      )}
    </div>
  );
};

const DelivChip: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES[sceneAt(frame)];
  if (!s.deliv) return null;
  const t0 = DELIV_T[s.era];
  if (frame < t0) return null;
  const k = interpolate(frame, [t0, t0 + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ scale: k, fontFamily: BODY, fontWeight: 900, fontSize: 42, color: "#fff", background: "#1f6feb", padding: "8px 28px", borderRadius: 30, boxShadow: "0 6px 0 rgba(0,0,0,0.3)" }}>
        배달 · {s.deliv}
      </div>
    </div>
  );
};

const BigRatio: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES.find((x) => x.big)!;
  if (frame < s.from || frame >= s.from + s.dur) return null;
  const local = frame - s.from;
  const k = interpolate(local, [4, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const n = Math.round(interpolate(local, [6, 60], [1, 75], { ...clamp, easing: Easing.out(Easing.quad) }));
  return (
    <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", scale: k }}>
      <div style={{ fontFamily: BODY, fontWeight: 900, fontSize: 56 }}>
        <Stroked color={C.white} stroke={8}>100원 → 7,577원</Stroked>
      </div>
      <div style={{ fontFamily: TITLE, fontSize: 190, lineHeight: 1.05 }}>
        <Stroked color={C.yellow} stroke={12}>{`약 ${n}배`}</Stroked>
      </div>
    </div>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES.find((x) => x.kind === "outro")!;
  if (frame < s.from) return null;
  const k = interpolate(frame - s.from, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const pill = (t: string, bg: string) => (
    <div style={{ fontFamily: TITLE, fontSize: 70, color: "#fff", background: bg, padding: "16px 46px", borderRadius: 60, boxShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>{t}</div>
  );
  return (
    <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, scale: k }}>
      {pill("구독", "#e62117")}
      {pill("좋아요", "#222")}
    </div>
  );
};

const Source: React.FC = () => (
  <div style={{ position: "absolute", top: 1395, left: 60, fontFamily: BODY, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.85)", textShadow: "0 2px 4px rgba(0,0,0,0.8)" }}>
    자료: 한국물가정보(1970·2000 전국), 한국소비자원 참가격(2014·2025.8 서울)
  </div>
);

export const Jjajang: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const st = stateAt(frame);
  const s = SCENES[sceneAt(frame)];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Street st={st} />
      </ThreeCanvas>
      {/* soft top/bottom gradient so text reads on any sky */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 80%)" }} />
      <YearCounter />
      <PriceTag />
      <DelivChip />
      <BigRatio />
      <Outro />
      <Captions words={s.words.map((w) => ({ ...w, startMs: w.startMs + s.from * (1000 / 30), endMs: w.endMs + s.from * (1000 / 30) }))} y={1220} />
      <Source />
      <Audio src={staticFile("jjajang/mix.wav")} />
    </AbsoluteFill>
  );
};
