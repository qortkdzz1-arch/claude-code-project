import { AbsoluteFill, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../outro";
import timeline from "../../public/attract/timeline.json";

// Motion-graphics Short: what women notice in men (height, physique/shoulders, face), backed by three studies.
type Scene = { kind: string; vis: string; key?: string; term?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (f: number, t0: number, len = 10) => interpolate(f, [t0, t0 + len], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
const sceneAt = (f: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (f >= s.from) i = k; });
  return i;
};
const S = (vis: string) => SCENES.find((s) => s.vis === vis)!;
const wordAt = (s: Scene, prefix: string) => s.from + Math.round(((s.words.find((w) => w.text.startsWith(prefix))?.startMs ?? 0) / 1000) * FPS);
const TW = SCENES.find((s) => s.kind === "twist")!;
const RF = TW.from + Math.round((TW.revealSec ?? 0) * FPS);
const TAP = SCENES.find((s) => s.kind === "tap")!;
const OUT = SCENES.find((s) => s.kind === "outro")!;
const PINK = "#ff6fa8", BLUE = "#5ad2ff";

// ---------- background ----------
const Bg: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #2a2350 0%, #141026 60%, #0a0815 100%)" }}>
      {Array.from({ length: 40 }, (_, i) => {
        const x = random(`bx${i}`) * 1080, y0 = random(`by${i}`) * 1920;
        const y = (y0 - frame * (0.4 + random(`bs${i}`) * 0.8) + 1920) % 1920;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 4, height: 4, borderRadius: 2, background: i % 3 ? "rgba(255,255,255,0.18)" : "rgba(255,111,168,0.35)" }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- figure ----------
const Figure: React.FC<{ x: number; base: number; h: number; shoulder?: number; color: string; woman?: boolean; dim?: number; headGlow?: number }> = ({ x, base, h, shoulder = 1, color, woman, dim = 0, headGlow = 0 }) => {
  const s = h / 600;
  const sw = 150 * shoulder;
  const body = `M ${100 - sw / 2} 125 Q 100 110 ${100 + sw / 2} 125 L ${100 + 48} 330 L ${100 - 48} 330 Z`;
  const dress = `M ${100 - 60} 125 Q 100 112 ${100 + 60} 125 L ${100 + 85} 380 L ${100 - 85} 380 Z`;
  const fill = dim > 0 ? `rgba(120,120,140,${1 - dim * 0.65})` : color;
  return (
    <svg width={200 * s} height={620 * s} viewBox="0 0 200 620" style={{ position: "absolute", left: x - 100 * s, top: base - 600 * s, overflow: "visible" }}>
      {headGlow > 0 && <circle cx={100} cy={58} r={110} fill={`rgba(255,214,10,${0.35 * headGlow})`} />}
      <circle cx={100} cy={58} r={44} fill={headGlow > 0 ? color : fill} />
      <rect x={88} y={96} width={24} height={22} fill={fill} />
      <path d={woman ? dress : body} fill={fill} />
      {/* arms */}
      <rect x={100 - (woman ? 60 : sw / 2) - 22} y={128} width={24} height={200} rx={12} fill={fill} transform={`rotate(${woman ? 8 : 6 + (shoulder - 1) * 10} ${100 - sw / 2} 128)`} />
      <rect x={100 + (woman ? 60 : sw / 2) - 2} y={128} width={24} height={200} rx={12} fill={fill} transform={`rotate(${woman ? -8 : -6 - (shoulder - 1) * 10} ${100 + sw / 2} 128)`} />
      {/* legs */}
      <rect x={60} y={woman ? 380 : 330} width={34} height={woman ? 220 : 270} rx={14} fill={fill} />
      <rect x={106} y={woman ? 380 : 330} width={34} height={woman ? 220 : 270} rx={14} fill={fill} />
    </svg>
  );
};

// ---------- scenes ----------
const ITEMS = [
  { t: "키", c: BLUE },
  { t: "피지컬", c: "#7ee081" },
  { t: "어깨", c: "#ffb347" },
  { t: "얼굴", c: PINK },
];

const RankIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const s = S("rank");
  if (frame >= s.from + s.dur) return null;
  return (
    <>
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 130, scale: pop(frame, 2, 10) }}>
        <Stroked color={C.white} stroke={12}>1순위는?</Stroked>
      </div>
      <div style={{ position: "absolute", top: 520, left: 90, right: 90, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}>
        {ITEMS.map((it, i) => {
          const k = pop(frame, i * 4, 10);
          const wob = Math.sin(frame * 0.25 + i) * 3;
          return (
            <div key={it.t} style={{ height: 230, borderRadius: 34, background: "rgba(255,255,255,0.08)", border: `5px solid ${it.c}`, display: "flex", alignItems: "center", justifyContent: "center", scale: k, rotate: `${wob}deg` }}>
              <span style={{ fontFamily: TITLE, fontSize: 92, color: it.c }}>{it.t}</span>
            </div>
          );
        })}
      </div>
    </>
  );
};

const Height: React.FC = () => {
  const frame = useCurrentFrame();
  const s = S("height");
  if (frame < s.from - 4 || frame >= s.from + s.dur) return null;
  const grow = interpolate(frame, [s.from, s.from + 30], [0.6, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const gapT = wordAt(s, "21");
  const g = interpolate(frame, [gapT - 6, gapT + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const base = 1150, wH = 520, mH = 520 * (1 + 0.125 * g); // 160 cm vs ~181 cm (21 cm ≈ 13%)
  return (
    <>
      <Figure x={360} base={base} h={wH * grow} color={PINK} woman />
      <Figure x={700} base={base} h={mH * grow} color={BLUE} />
      {/* ruler + gap bracket */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={190} y1={base - wH * grow} x2={900} y2={base - wH * grow} stroke="rgba(255,255,255,0.5)" strokeWidth={4} strokeDasharray="14 10" />
        {g > 0 && (
          <>
            <line x1={860} y1={base - wH * grow} x2={860} y2={base - mH * grow} stroke={C.yellow} strokeWidth={8} />
            <line x1={835} y1={base - mH * grow} x2={885} y2={base - mH * grow} stroke={C.yellow} strokeWidth={8} />
          </>
        )}
        <line x1={150} y1={base} x2={930} y2={base} stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
      </svg>
      {g > 0.3 && (
        <div style={{ position: "absolute", left: 800, top: base - mH * grow - 110, fontFamily: TITLE, fontSize: 70, scale: pop(frame, gapT, 8) }}>
          <Stroked color={C.yellow} stroke={8}>+21cm</Stroked>
        </div>
      )}
    </>
  );
};

const Strength: React.FC = () => {
  const frame = useCurrentFrame();
  const s = S("strength");
  if (frame < s.from - 4 || frame >= s.from + s.dur) return null;
  const t70 = wordAt(s, "70");
  const pct = interpolate(frame, [t70 - 4, t70 + 26], [0, 70], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sh = interpolate(frame, [s.from + 6, s.from + 50], [0.8, 1.3], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const R = 150, circ = 2 * Math.PI * R;
  return (
    <>
      <Figure x={330} base={1180} h={600} shoulder={sh} color={BLUE} />
      {/* V-shape guide */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <polyline points={`${330 - 75 * sh} 715, 330 900, ${330 + 75 * sh} 715`} fill="none" stroke={C.yellow} strokeWidth={6} strokeDasharray="12 10" opacity={interpolate(frame, [s.from + 20, s.from + 30], [0, 1], clamp)} />
        <g transform="translate(770 800)">
          <circle r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={40} />
          <circle r={R} fill="none" stroke="#7ee081" strokeWidth={40} strokeDasharray={`${(circ * pct) / 100} ${circ}`} transform="rotate(-90)" strokeLinecap="round" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 620, width: 300, top: 740, textAlign: "center", fontFamily: TITLE, fontSize: 100 }}>
        <Stroked color={C.white} stroke={9}>{`${Math.round(pct)}%`}</Stroked>
      </div>
      <div style={{ position: "absolute", left: 600, width: 340, top: 990, textAlign: "center", fontFamily: BODY, fontWeight: 900, fontSize: 38, color: "#cfe9d0" }}>상체 힘 신호</div>
    </>
  );
};

const Face: React.FC = () => {
  const frame = useCurrentFrame();
  const s = S("face");
  if (frame < s.from - 4 || frame >= s.from + s.dur) return null;
  const dim = interpolate(frame, [s.from + 10, RF - 4], [0, 1], clamp);
  const glow = frame >= RF - 4 ? interpolate(frame, [RF - 4, RF + 6], [0, 1], clamp) * (0.85 + 0.15 * Math.sin(frame * 0.4)) : 0;
  const shake = frame >= RF && frame < RF + 12 ? Math.sin(frame * 2.3) * (1 - (frame - RF) / 12) * 14 : 0;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)` }}>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * dim})` }} />
      <Figure x={540} base={1200} h={700} shoulder={1.25} color={BLUE} dim={dim} headGlow={glow} />
      {frame < RF && (
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 90, opacity: interpolate(frame, [s.from + 6, s.from + 16], [0, 1], clamp) }}>
          <Stroked color={C.white} stroke={9}>몸보다 더 센 것?</Stroked>
        </div>
      )}
    </div>
  );
};

const Final: React.FC = () => {
  const frame = useCurrentFrame();
  const s = S("rank2");
  if (frame < s.from || frame >= TAP.from) return null;
  const rows = [
    { n: 1, t: "얼굴", d: "전체 매력을 가장 잘 예측", c: PINK },
    { n: 2, t: "상체 힘 (어깨·피지컬)", d: "몸 매력의 70%", c: "#7ee081" },
    { n: 3, t: "키", d: "약 21cm 큰 쪽에 만족", c: BLUE },
  ];
  return (
    <div style={{ position: "absolute", top: 360, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 26 }}>
      <div style={{ textAlign: "center", fontFamily: TITLE, fontSize: 80, marginBottom: 10, scale: pop(frame, s.from) }}>
        <Stroked color={C.white} stroke={9}>연구로 본 순위</Stroked>
      </div>
      {rows.map((r, i) => (
        <div key={r.n} style={{ display: "flex", alignItems: "center", gap: 26, background: "rgba(255,255,255,0.08)", borderLeft: `12px solid ${r.c}`, borderRadius: 26, padding: "22px 30px", scale: pop(frame, s.from + 6 + i * 6) }}>
          <span style={{ fontFamily: TITLE, fontSize: 86, color: r.c, width: 70 }}>{r.n}</span>
          <div>
            <div style={{ fontFamily: TITLE, fontSize: 60, color: "#fff" }}>{r.t}</div>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,0.75)" }}>{r.d}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const KeyChip: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES[sceneAt(frame)];
  if (!s.key) return null;
  const start = s.kind === "twist" ? RF : s.from + 6;
  if (frame < start) return null;
  const k = pop(frame, start);
  return (
    <div style={{ position: "absolute", top: 200, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ fontFamily: TITLE, fontSize: s.kind === "twist" ? 170 : 130, scale: k, lineHeight: 1.05 }}>
        <Stroked color={s.kind === "twist" ? PINK : C.yellow} stroke={13}>{s.key}</Stroked>
      </div>
      {s.term && <div style={{ scale: k, fontFamily: BODY, fontWeight: 800, fontSize: 34, color: "#fff", background: "rgba(0,0,0,0.45)", padding: "8px 22px", borderRadius: 16, textAlign: "center" }}>{s.term}</div>}
    </div>
  );
};

export { Figure, Bg };
export const Attract: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES[sceneAt(frame)];
  return (
    <AbsoluteFill>
      <Bg />
      <RankIntro />
      <Height />
      <Strength />
      <Face />
      <Final />
      <KeyChip />
      <TapOutro tap={TAP} out={OUT} />
      <Captions words={s.words.map((w) => ({ ...w, startMs: w.startMs + s.from * (1000 / FPS), endMs: w.endMs + s.from * (1000 / FPS) }))} y={1260} />
      <div style={{ position: "absolute", top: 1420, left: 60, right: 60, fontFamily: BODY, fontWeight: 700, fontSize: 24, color: "rgba(255,255,255,0.6)" }}>
        자료: Stulp 외 2013(키), Sell 외 2017(상체 힘), Currie & Little 2009(얼굴과 몸). 평균적인 경향이며 사람마다 다름
      </div>
      <Audio src={staticFile("attract/mix.wav")} />
    </AbsoluteFill>
  );
};
