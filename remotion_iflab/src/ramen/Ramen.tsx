import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { BODY, C, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { SceneState, Street } from "../jjajang/Scene3D";
import timeline from "../../public/ramen/timeline.json";

type Scene = { kind: string; year: number; price: number; era: number; tag?: string; big?: string; from: number; dur: number; words: Word[]; revealSec?: number };
type V3 = [number, number, number];
const SCENES = timeline.scenes as Scene[];
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.bezier(0.45, 0, 0.2, 1);
const won = (n: number) => `${Math.round(n).toLocaleString("en-US")}원`;
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sceneAt = (f: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (f >= s.from) i = k; });
  return i;
};
const TW = SCENES.find((x) => x.kind === "twist")!;
const RF = TW.from + Math.round((TW.revealSec ?? 0) * FPS);
const BIG = SCENES.find((x) => x.big)!;
const OUT = SCENES.find((x) => x.kind === "outro")!;
const TAPS = SCENES.find((x) => x.kind === "tap")!;
// absolute frame of the first word in a scene starting with a prefix
const wordAt = (s: Scene, prefix: string) => {
  const w = s.words.find((x) => x.text.startsWith(prefix));
  return s.from + Math.round(((w?.startMs ?? 0) / 1000) * FPS);
};
const TAP = wordAt(TAPS, "톡톡");
const LIKE = wordAt(OUT, "좋아요");
const SUB = wordAt(OUT, "구독");
const BELL = wordAt(OUT, "알림");

const stateAt = (frame: number): SceneState => {
  const i = sceneAt(frame);
  const s = SCENES[i];
  const era = s.era;
  const eraT = SCENES.find((x) => x.era === era)!.from;
  const local = frame - s.from;
  const p = interpolate(local, [0, s.dur], [0, 1], clamp);
  let pos: V3, look: V3;
  const base: { pos: V3; look: V3 } = { pos: [0, 2.7, 6.4], look: [0, 1.45, -1.2] };
  if (s.kind === "hook") {
    const k = interpolate(frame, [8, 70], [0, 1], { ...clamp, easing: inOut });
    pos = lerp3([0, 1.9, 2.6], base.pos, k);
    look = lerp3([0, 1.25, -0.4], base.look, k);
  } else if (s.kind === "twist") {
    // pull back and up so the bus on the road and the pot are both in view
    const k = interpolate(local, [0, 26], [0, 1], { ...clamp, easing: inOut });
    pos = lerp3(base.pos, [0.9, 5.6, 14.5], k);
    look = lerp3(base.look, [-1.1, 0.8, 0.4], k);
  } else if (s.big) {
    const k = interpolate(local, [0, 20], [0, 1], { ...clamp, easing: inOut });
    pos = lerp3(base.pos, [2.2, 2.4, 5.4], k);
    look = lerp3(base.look, [0.9, 1.5, -0.4], k);
  } else if (s.kind === "ask" || s.kind === "tap" || s.kind === "outro") {
    const a = interpolate(frame, [SCENES.find((x) => x.kind === "ask")!.from, timeline.durationInFrames], [0.35, -0.35]);
    pos = [Math.sin(a) * 5.8, 2.6, -0.4 + Math.cos(a) * 5.8];
    look = [0, 1.3, -0.6];
  } else {
    const back = SCENES[i - 1].kind === "twist";
    const settle = interpolate(local, [0, 16], [0, 1], { ...clamp, easing: inOut });
    const side = i % 2 ? 1 : -1;
    const cur: V3 = [side * 0.5 * (1 - p), 2.7, 6.4 - 0.7 * p];
    pos = back ? lerp3([0.9, 5.6, 14.5], cur, settle) : cur;
    look = back ? lerp3([-1.1, 0.8, 0.4], base.look, settle) : base.look;
  }
  let bowlY = 0, squash = 0;
  if (frame < 14) bowlY = interpolate(frame, [0, 12], [1.5, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  squash = frame >= 12 ? Math.sin((frame - 12) * 0.7) * Math.exp(-(frame - 12) * 0.25) * 0.18 : 0;
  if (i > 0 && SCENES[i - 1].era !== era) {
    bowlY = local < 12 ? Math.sin((local / 12) * Math.PI) * 0.35 : 0;
    squash = local >= 12 ? Math.sin((local - 12) * 0.8) * Math.exp(-(local - 12) * 0.3) * 0.12 : 0;
  }
  const coins = frame < BIG.from ? 0 : Math.round(interpolate(frame, [BIG.from + 4, BIG.from + 58], [0, 91], { ...clamp, easing: Easing.out(Easing.quad) }));
  const shake = frame >= RF && frame < RF + 12 ? (1 - (frame - RF) / 12) * 3 : 0;
  const bus = era === 0 && frame >= TW.from ? interpolate(frame, [TW.from, TW.from + 36], [0.001, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  return { era, eraT, cam: { pos, look, fov: 50 }, bowlY, squash, coins, shake, drive: 0, phone: 0, bus };
};

// ---------- overlays ----------
const YearCounter: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  const s = SCENES[i];
  const prev = i > 0 ? SCENES[i - 1].year : s.year;
  const y = interpolate(frame, [s.from, s.from + 14], [prev, s.year], { ...clamp, easing: Easing.out(Easing.cubic) });
  const bump = prev !== s.year ? interpolate(frame - s.from, [0, 5, 14], [1, 1.12, 1], clamp) : 1;
  return (
    <div style={{ position: "absolute", top: 205, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 190, scale: bump, lineHeight: 1 }}>
      <Stroked color={C.white} stroke={12}>{Math.round(y)}</Stroked>
    </div>
  );
};

const Chip: React.FC<{ children: React.ReactNode; bg?: string; color?: string }> = ({ children, bg = "rgba(255,255,255,0.92)", color = "#111" }) => (
  <div style={{ marginTop: 6, fontFamily: BODY, fontWeight: 900, fontSize: 44, color, background: bg, padding: "6px 26px", borderRadius: 30 }}>{children}</div>
);

const PriceTag: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneAt(frame);
  const s = SCENES[i];
  if (s.big || s.kind === "outro" || s.kind === "tap" || s.kind === "twist") return null;
  const prevPrice = i > 0 ? SCENES[i - 1].price : s.price;
  const appear = interpolate(frame, [12, 20], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const v = interpolate(frame, [s.from, s.from + 14], [prevPrice, s.price], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pop = prevPrice !== s.price ? interpolate(frame - s.from, [0, 6, 14], [1, 1.12, 1], clamp) : 1;
  return (
    <div style={{ position: "absolute", top: 660, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", scale: appear * pop }}>
      <div style={{ fontFamily: TITLE, fontSize: 132, lineHeight: 1.05 }}>
        <Stroked color={C.yellow} stroke={11}>{won(v)}</Stroked>
      </div>
      {s.tag && <Chip>라면 한 봉지 · {s.tag}</Chip>}
    </div>
  );
};

// twist: ramen 10원 next to bus 5원, then "2배"
const BusCompare: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < TW.from || frame >= TW.from + TW.dur) return null;
  const busOn = frame >= RF;
  const pop = busOn ? interpolate(frame - RF, [0, 4, 12], [1.5, 1.15, 1], clamp) : 1;
  const two = interpolate(frame, [RF + 8, RF + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.5)) });
  const box = (label: string, value: string, color: string, s = 1) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", scale: s, width: 380 }}>
      <Chip>{label}</Chip>
      <div style={{ fontFamily: TITLE, fontSize: 130, lineHeight: 1.1 }}>
        <Stroked color={color} stroke={11}>{value}</Stroked>
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 20 }}>
        {box("라면 한 봉지", "10원", C.yellow)}
        {box("버스 기본요금", busOn ? "5원" : "?원", "#7fd0ff", pop)}
      </div>
      <div style={{ fontFamily: TITLE, fontSize: 92, marginTop: 4, scale: two, rotate: "-4deg" }}>
        <Stroked color="#ff5a4a" stroke={10}>라면이 버스비 2배!</Stroked>
      </div>
    </div>
  );
};

const BigRatio: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < BIG.from || frame >= BIG.from + BIG.dur) return null;
  const local = frame - BIG.from;
  const k = interpolate(local, [4, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const n = Math.round(interpolate(local, [6, 58], [1, 91], { ...clamp, easing: Easing.out(Easing.quad) }));
  return (
    <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", scale: k }}>
      <div style={{ fontFamily: BODY, fontWeight: 900, fontSize: 56 }}>
        <Stroked color={C.white} stroke={8}>10원 → 910원</Stroked>
      </div>
      <div style={{ fontFamily: TITLE, fontSize: 190, lineHeight: 1.05 }}>
        <Stroked color={C.yellow} stroke={12}>{`${n}배`}</Stroked>
      </div>
      <div style={{ fontFamily: BODY, fontWeight: 900, fontSize: 40 }}>
        <Stroked color={C.white} stroke={7}>10원 동전 91개</Stroked>
      </div>
    </div>
  );
};

// outro: double-tap hint first, then like / subscribe / notifications
const Heart: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 21s-7.5-4.6-10-9.3C.3 8.4 2.2 4.5 6 4.5c2.2 0 3.6 1.2 4.5 2.5h3c.9-1.3 2.3-2.5 4.5-2.5 3.8 0 5.7 3.9 4 7.2C19.5 16.4 12 21 12 21z" fill="#ff3b5c" stroke="#fff" strokeWidth={1.2} />
  </svg>
);
const Bell: React.FC = () => (
  <svg width={60} height={60} viewBox="0 0 24 24">
    <path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zm-2.5 15a2.5 2.5 0 0 0 5 0z" fill="#fff" />
  </svg>
);
const Thumb: React.FC = () => (
  <svg width={60} height={60} viewBox="0 0 24 24">
    <path d="M2 10h4v11H2zM8 21h9.5a2 2 0 0 0 2-1.6l1.4-7A2 2 0 0 0 19 10h-5.5l.8-4a1.8 1.8 0 0 0-3.3-1.2L8 10z" fill="#fff" />
  </svg>
);

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < TAPS.from) return null;
  // two taps on "톡톡"
  const taps = [TAP, TAP + 7];
  const ripple = (t0: number, k: number) => {
    const q = interpolate(frame, [t0, t0 + 14], [0, 1], clamp);
    if (frame < t0 || q >= 1) return null;
    return <div key={k} style={{ position: "absolute", left: 540 - 60 - q * 70, top: 900 - 60 - q * 70, width: 120 + q * 140, height: 120 + q * 140, borderRadius: "50%", border: `8px solid rgba(255,255,255,${1 - q})` }} />;
  };
  const fingerIn = interpolate(frame, [TAPS.from, TAPS.from + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const press = taps.some((t) => frame >= t && frame < t + 4) ? 0.85 : 1;
  const tapPhase = frame < OUT.from;
  const heartK = interpolate(frame, [taps[1] + 2, taps[1] + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.5)) });
  const pill = (t0: number, label: string, bg: string, icon: React.ReactNode) => {
    const k = interpolate(frame, [t0 - 2, t0 + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
    return (
      <div style={{ scale: k, display: "flex", alignItems: "center", gap: 14, fontFamily: TITLE, fontSize: 64, color: "#fff", background: bg, padding: "14px 36px", borderRadius: 60, boxShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>
        {icon}
        {label}
      </div>
    );
  };
  return (
    <>
      {tapPhase && (
        <>
          <div style={{ position: "absolute", top: 640, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 110, scale: fingerIn }}>
            <Stroked color={C.yellow} stroke={11}>화면 두 번 톡톡!</Stroked>
          </div>
          {taps.map((t, k) => ripple(t, k))}
          <div style={{ position: "absolute", left: 540 - 55, top: 900 - 40, width: 110, height: 150, scale: fingerIn * press, transformOrigin: "50% 0%" }}>
            <svg width={110} height={150} viewBox="0 0 44 60">
              <path d="M16 4a4 4 0 0 1 8 0v20l10 2a6 6 0 0 1 5 7l-3 15a8 8 0 0 1-8 7H18a8 8 0 0 1-7-4L4 38a4 4 0 0 1 6-5l6 5z" fill="#fff" stroke="#111" strokeWidth={2.5} strokeLinejoin="round" />
            </svg>
          </div>
          {heartK > 0 && (
            <div style={{ position: "absolute", left: 540 - 130, top: 760, scale: heartK }}>
              <Heart size={260} />
            </div>
          )}
        </>
      )}
      {!tapPhase && (
        <div style={{ position: "absolute", top: 650, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          {pill(LIKE, "좋아요", "#222", <Thumb />)}
          {pill(SUB, "구독", "#e62117", null)}
          {pill(BELL, "알림 설정", "#1f6feb", <Bell />)}
        </div>
      )}
    </>
  );
};

const Source: React.FC = () => (
  <div style={{ position: "absolute", top: 1395, left: 60, fontFamily: BODY, fontWeight: 700, fontSize: 26, color: "rgba(255,255,255,0.85)", textShadow: "0 2px 4px rgba(0,0,0,0.8)" }}>
    자료: 같은 라면 1봉지 소비자가(뉴시스·시대 보도), 1963년 서울 시내버스 기본요금
  </div>
);

export const Ramen: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SCENES[sceneAt(frame)];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Street st={stateAt(frame)} theme="ramen" />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.45) 80%)" }} />
      <YearCounter />
      <PriceTag />
      <BusCompare />
      <BigRatio />
      <Outro />
      <Captions words={s.words.map((w) => ({ ...w, startMs: w.startMs + s.from * (1000 / FPS), endMs: w.endMs + s.from * (1000 / FPS) }))} y={1220} />
      <Source />
      <Audio src={staticFile("ramen/mix.wav")} />
    </AbsoluteFill>
  );
};
