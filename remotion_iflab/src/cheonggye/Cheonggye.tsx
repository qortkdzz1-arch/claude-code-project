import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, Header, TITLE } from "../brand";
import { Word } from "../Captions";
import { Outro } from "../Outro";
import { Cam, proj, World, WorldState } from "./World";
import timeline from "../../public/cheonggye/timeline.json";

type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[]; revealSec?: number };
const SC = timeline.scenes as Scene[];
const byKind = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = byKind("hook"), I1 = byKind("item", 1), I2 = byKind("item", 2), I3 = byKind("item", 3);
const TW = byKind("twist"), I4 = byKind("item", 4), CTA = byKind("cta"), OUT = byKind("outro");
const wordAt = (s: Scene, prefix: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(prefix));
  return s.from + (w ? (w.startMs / 1000) * 30 : fb);
};
const REVEAL = wordAt(TW, "그래서", (TW.revealSec ?? 4) * 30);

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const rng = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: ease });
const pop = (f: number, at: number) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: 11 }) });

// ---------- continuous camera: one flight over the map ----------
const KEYS: [number, number, number, number][] = [
  [0, 0, 16, 1.75],
  [HOOK.from + HOOK.dur - 4, 0, 7, 1.3],
  [I1.from + 14, 0, 3, 1.45],
  [I2.from + 16, 0, -1, 2.05],
  [I3.from + 20, 0, 0, 0.6],
  [I3.from + I3.dur, 0, 0, 0.62],
  [TW.from + 16, 0, -8, 1.15],
  [REVEAL + 18, 0.6, -27, 1.3],
  [I4.from + 14, 0.4, -18, 0.95],
  [CTA.from + 16, 1, -26, 1.6],
  [OUT.from + 24, 0, -6, 0.62],
];
const camAt = (f: number): Cam => {
  let i = 0;
  while (i < KEYS.length - 2 && f > KEYS[i + 1][0]) i++;
  const [f0, x0, y0, z0] = KEYS[i], [f1, x1, y1, z1] = KEYS[i + 1];
  const t = rng(f, f0, f1);
  return { tx: x0 + (x1 - x0) * t, ty: y0 + (y1 - y0) * t, zoom: z0 * Math.pow(z1 / z0, t) };
};

const stateAt = (f: number): WorldState => {
  const past = f >= I1.from && f < TW.from;
  const covered = past ? rng(f, I1.from, I1.from + 8) : 0;
  const slabAlpha = 1 - 0.7 * rng(f, I2.from + 8, I2.from + 22) * (f < I3.from + 10 ? 1 : 0) - 0.7 * (f >= I3.from + 10 ? 1 : 0);
  const removal = rng(f, I3.from + 12, I3.from + I3.dur - 12);
  let water = 1;
  if (past && f < I3.from + 12) water = 0.7;
  if (f >= TW.from) water = 1 - rng(f, TW.from + 6, TW.from + 40);
  if (f >= REVEAL) water = 1;
  const fill = f >= REVEAL ? rng(f, REVEAL, REVEAL + 45) : 1;
  const pumpOn = f >= REVEAL ? (f >= CTA.from && f < OUT.from ? 0.5 + 0.5 * Math.sin(f / 4) : 1) : 0;
  return { covered, slabAlpha: Math.max(0.25, slabAlpha), removal, water, fill, flow: f, pumpOn, f };
};

// ---------- overlays ----------
const RedLabel: React.FC<{ at: [number, number, number]; cam: Cam; text: string; show: number; dy?: number }> = ({ at, cam, text, show, dy = 90 }) => {
  if (show <= 0) return null;
  const [x, y] = proj(at[0], at[1], at[2], cam);
  return (
    <g opacity={Math.min(1, show * 1.5)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * show})`}>
      <line x1={0} y1={0} x2={0} y2={-dy} stroke="#e8473a" strokeWidth={5} />
      <circle r={9} fill="#e8473a" stroke="#fff" strokeWidth={3} />
      <g transform={`translate(0 ${-dy - 34})`}>
        <rect x={-text.length * 22 - 22} y={-34} width={text.length * 44 + 44} height={68} rx={10} fill="#e8473a" stroke="#fff" strokeWidth={4} />
        <text x={0} y={14} textAnchor="middle" fontFamily={TITLE} fontSize={44} fill="#fff">{text}</text>
      </g>
    </g>
  );
};

const BigText: React.FC<{ text: string; show: number; color?: string; top?: number; size?: number }> = ({ text, show, color = "#111", top = 560, size = 150 }) =>
  show <= 0 ? null : (
    <div style={{ position: "absolute", top, width: 1080, textAlign: "center", fontFamily: TITLE, fontSize: size, opacity: Math.min(1, show * 1.4), scale: 0.7 + 0.3 * show }}>
      <Outline color={color}>{text}</Outline>
    </div>
  );

// dark or red text with a white outline (readable on the white map)
const Outline: React.FC<{ color: string; children: React.ReactNode; stroke?: number }> = ({ color, children, stroke = 14 }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span aria-hidden style={{ position: "absolute", inset: 0, color: "#fff", WebkitTextStroke: `${stroke * 2}px #fff`, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.25))" }}>{children}</span>
    <span style={{ position: "relative", color }}>{children}</span>
  </span>
);

// white text with a soft dark shadow, centered, 1-2 short words at a time (like the reference)
const CenterCaptions: React.FC<{ words: Word[]; from: number; y?: number }> = ({ words, from, y = 1180 }) => {
  const f = useCurrentFrame();
  const ms = ((f - from) / 30) * 1000;
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    const len = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    if (cur.length && (cur.length >= 2 || len > 8)) {
      chunks.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) chunks.push(cur);
  const c = chunks.findLast((k) => k[0].startMs <= ms + 40) ?? chunks[0];
  const st = from + (c[0].startMs / 1000) * 30;
  return (
    <div style={{ position: "absolute", top: y, width: 1080, textAlign: "center", fontFamily: BODY, fontWeight: 900, fontSize: 92, color: "#fff",
      textShadow: "0 0 18px rgba(0,0,0,0.55), 0 4px 10px rgba(0,0,0,0.6), 0 0 3px #000", scale: interpolate(f, [st, st + 5], [0.9, 1], cl) }}>
      {c.map((w) => w.text.replace(/[,.!?]$/, "")).join(" ")}
    </div>
  );
};

export const Cheonggye: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const st = stateAt(f);
  const inScene = (s: Scene) => f >= s.from && f < s.from + s.dur;
  const cur = SC.find(inScene) ?? SC[SC.length - 1];
  const showIn = (s: Scene, a = 6, b?: number) => (inScene(s) ? pop(f, s.from + a) * (b !== undefined && f > s.from + b ? 0 : 1) : 0);
  return (
    <AbsoluteFill style={{ background: "#dfe9f3" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cfe6fb" />
            <stop offset="100%" stopColor="#f3f6f9" />
          </linearGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#sky)" />
        <World cam={cam} s={st} />
        {/* labels anchored to the map */}
        <RedLabel at={[0, 8, 0]} cam={cam} text="청계천" show={showIn(HOOK, 8)} />
        <RedLabel at={[0, 3, 1.5]} cam={cam} text="청계고가도로" show={showIn(I1, 10)} dy={110} />
        <RedLabel at={[0, -1, 0]} cam={cam} text="덮어 버린 하천" show={showIn(I2, 18)} dy={120} />
        {inScene(I2) && (() => {
          const p = [[-1.1, -9], [1.1, -9], [1.1, 7], [-1.1, 7]].map(([x, y]) => proj(x, y, -0.2, cam).join(",")).join(" ");
          return <polygon points={p} fill="none" stroke="#e8473a" strokeWidth={6} strokeDasharray="18 12" opacity={pop(f, I2.from + 14)} />;
        })()}
        {inScene(I3) && (() => {
          const a = proj(3.0, -30, 0.1, cam), b = proj(3.0, 30, 0.1, cam);
          const t = rng(f, I3.from + 30, I3.from + 60);
          const mx = a[0] + (b[0] - a[0]) * t, my = a[1] + (b[1] - a[1]) * t;
          const mid = proj(3.0, 0, 0.1, cam);
          return (
            <g>
              <line x1={a[0]} y1={a[1]} x2={mx} y2={my} stroke="#e8473a" strokeWidth={7} />
              <line x1={a[0] - 16} y1={a[1]} x2={a[0] + 16} y2={a[1]} stroke="#e8473a" strokeWidth={7} />
              {t > 0.98 && <line x1={b[0] - 16} y1={b[1]} x2={b[0] + 16} y2={b[1]} stroke="#e8473a" strokeWidth={7} />}
              <g opacity={rng(f, I3.from + 50, I3.from + 60)} transform={`translate(${mid[0] + 40} ${mid[1]})`}>
                <rect x={0} y={-40} width={210} height={80} rx={12} fill="#e8473a" stroke="#fff" strokeWidth={4} />
                <text x={105} y={17} textAnchor="middle" fontFamily={TITLE} fontSize={52} fill="#fff">5.8km</text>
              </g>
            </g>
          );
        })()}
        <RedLabel at={[-6, -37, 0]} cam={cam} text="한강" show={f >= REVEAL && f < I4.from ? pop(f, REVEAL + 10) : 0} dy={70} />
        <RedLabel at={[1.6, -32.8, 1.2]} cam={cam} text="펌프" show={f >= REVEAL && f < I4.from ? pop(f, REVEAL + 18) : 0} dy={90} />
        <RedLabel at={[1.6, -32.8, 1.2]} cam={cam} text="펌프를 끄면?" show={showIn(CTA, 10)} dy={110} />
      </svg>
      {/* big numbers / concepts */}
      {inScene(HOOK) && (
        <div style={{ position: "absolute", top: 250, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: interpolate(f, [0, 8], [1.1, 1], cl) }}>
          <span style={{ fontSize: 104 }}><Outline color="#111">청계천 물은</Outline></span>
          <br />
          <span style={{ fontSize: 132 }}><Outline color="#e8473a">저절로 흐를까?</Outline></span>
        </div>
      )}
      <BigText text="20여 년 전" show={showIn(I1, 2, 60)} top={430} size={130} />
      <BigText text="2005년" show={showIn(I3, 2, 70)} top={430} />
      {inScene(TW) && f < REVEAL && <BigText text="마른 하천" show={pop(f, TW.from + 30)} color="#e8473a" top={300} size={130} />}
      {inScene(I4) && (
        <div style={{ position: "absolute", top: 380, width: 1080, textAlign: "center", fontFamily: TITLE, opacity: pop(f, I4.from + 4) }}>
          <span style={{ fontSize: 70 }}><Outline color="#111" stroke={10}>하루 약</Outline></span>
          <br />
          <span style={{ fontSize: 170 }}><Outline color="#1f7ad6">
            {`${Math.round(interpolate(f, [I4.from + 6, I4.from + 40], [0, 10], { ...cl, easing: Easing.out(Easing.cubic) }))}만 톤`}
          </Outline></span>
        </div>
      )}
      {cur.kind !== "outro" && <CenterCaptions words={cur.words} from={cur.from} />}
      {cur.kind === "outro" && (
        <AbsoluteFill style={{ background: `rgba(238,246,255,${0.78 * pop(f, OUT.from)})` }}>
          <AbsoluteFill style={{ translate: "0 0" }}>
            <OutroWrap s={cur} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      <Header series="건축 미스터리" light />
      <Audio src={staticFile("cheonggye/mix.wav")} />
    </AbsoluteFill>
  );
};

// Outro uses its own frame clock starting at the outro scene
const OutroWrap: React.FC<{ s: Scene }> = ({ s }) => (
  <Sequence from={s.from} durationInFrames={s.dur} layout="none">
    <Outro words={s.words} />
  </Sequence>
);
