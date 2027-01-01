import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../outro";
import { Bg } from "../attract/Attract";
import timeline from "../../public/resolution/timeline.json";

// Motion-graphics Short for New Year's day: resolutions are not doomed (Norcross 2002), and "do" goals beat "don't" goals (Oscarsson 2020).
type Scene = { kind: string; vis: string; key?: string; term?: string; from: number; dur: number; words: Word[] };
const SCENES = timeline.scenes as Scene[];
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = (f: number, t0: number, len = 10) => interpolate(f, [t0, t0 + len], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
const grow = (f: number, t0: number, len = 24) => interpolate(f, [t0, t0 + len], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const sceneAt = (f: number) => {
  let i = 0;
  SCENES.forEach((s, k) => { if (f >= s.from) i = k; });
  return i;
};
const wordAt = (s: Scene, prefix: string) => s.from + Math.round(((s.words.find((w) => w.text.startsWith(prefix))?.startMs ?? 0) / 1000) * FPS);
const HOOK = SCENES[0];
const TW = SCENES.find((s) => s.kind === "twist")!;
const B2 = SCENES.filter((s) => s.vis === "bars")[1];
const FLIP = SCENES.find((s) => s.vis === "flip")!;
const CMP = SCENES.find((s) => s.vis === "compare")!;
const ASK = SCENES.find((s) => s.kind === "ask")!;
const TAP = SCENES.find((s) => s.kind === "tap")!;
const OUT = SCENES.find((s) => s.kind === "outro")!;
const RF = wordAt(TW, "46"); // the reveal: 46%
const GREEN = "#7ee081", RED = "#ff5a4a";

// tear-off calendar: 1일 -> 2일 -> 3일, then a red X on "작심삼일"
const Calendar: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= TW.from) return null;
  const xT = wordAt(HOOK, "작심");
  const day = frame < 12 ? 1 : frame < 24 ? 2 : 3;
  const flip = ((frame % 12) / 12);
  const tearing = frame < 24;
  const page = (d: number, y = 0, rot = 0, op = 1) => (
    <div style={{ position: "absolute", left: 290, top: 480 + y, width: 500, height: 560, borderRadius: 30, background: "#fff", boxShadow: "0 20px 40px rgba(0,0,0,0.4)", overflow: "hidden", rotate: `${rot}deg`, opacity: op, transformOrigin: "50% 0%" }}>
      <div style={{ height: 150, background: RED, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITLE, fontSize: 80, color: "#fff" }}>2027 · 1월</div>
      <div style={{ textAlign: "center", fontFamily: TITLE, fontSize: 300, color: "#222", lineHeight: 1.3 }}>{d}</div>
    </div>
  );
  return (
    <>
      {page(day)}
      {tearing && page(day, flip * 500, flip * 30, 1 - flip)}
      {frame >= xT && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {[[320, 560, 760, 1000], [760, 560, 320, 1000]].map(([x1, y1, x2, y2], i) => {
            const k = interpolate(frame, [xT + i * 4, xT + i * 4 + 8], [0, 1], clamp);
            return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={RED} strokeWidth={34} strokeLinecap="round" />;
          })}
        </svg>
      )}
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 120, scale: pop(frame, 2) }}>
        <Stroked color={C.white} stroke={12}>작심삼일?</Stroked>
      </div>
    </>
  );
};

// 46% vs 4% after six months
const Bars: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < TW.from || frame >= FLIP.from) return null;
  const a = grow(frame, RF - 6) * 46;
  const b = grow(frame, wordAt(B2, "4%") - 6) * 4;
  const H = 620, base = 1120;
  const bar = (x: number, v: number, c: string, label: string) => (
    <>
      <div style={{ position: "absolute", left: x, width: 220, top: base - (H * v) / 50, height: (H * v) / 50, background: c, borderRadius: "20px 20px 0 0" }} />
      <div style={{ position: "absolute", left: x - 40, width: 300, top: base - (H * v) / 50 - 110, textAlign: "center", fontFamily: TITLE, fontSize: 90 }}>
        <Stroked color={c} stroke={9}>{`${Math.round(v)}%`}</Stroked>
      </div>
      <div style={{ position: "absolute", left: x - 60, width: 340, top: base + 20, textAlign: "center", fontFamily: BODY, fontWeight: 900, fontSize: 38, color: "#fff" }}>{label}</div>
    </>
  );
  const badge = wordAt(B2, "4%") + 20;
  return (
    <>
      <div style={{ position: "absolute", left: 150, right: 150, top: base, height: 6, background: "rgba(255,255,255,0.4)" }} />
      {bar(230, a, C.yellow, "결심한 사람")}
      {frame >= B2.from - 4 && bar(630, b, "#9aa0aa", "결심 안 한 사람")}
      <div style={{ position: "absolute", top: 1200, left: 0, right: 0, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 34, color: "rgba(255,255,255,0.7)" }}>6개월 뒤에도 지킨 비율</div>
      {frame >= badge && (
        <div style={{ position: "absolute", left: 600, top: 560, rotate: "-10deg", scale: pop(frame, badge), fontFamily: TITLE, fontSize: 76, color: "#111", background: C.yellow, padding: "10px 30px", borderRadius: 20, boxShadow: "0 10px 0 rgba(0,0,0,0.4)" }}>11배 차이</div>
      )}
    </>
  );
};

// card flip: "덜 앉아 있자" -> "매일 걷자"
const Flip: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < FLIP.from || frame >= CMP.from) return null;
  const t = wordAt(FLIP, "하자로");
  const r = interpolate(frame, [t - 8, t + 6], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const front = r < 90;
  const card = (txt: string, sub: string, c: string, strike: boolean) => (
    <div style={{ position: "absolute", left: 160, top: 620, width: 760, height: 420, borderRadius: 40, background: "#fff", border: `12px solid ${c}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `perspective(1400px) rotateY(${front ? r : r - 180}deg)`, scale: pop(frame, FLIP.from) }}>
      <div style={{ fontFamily: BODY, fontWeight: 900, fontSize: 44, color: c }}>{sub}</div>
      <div style={{ position: "relative", fontFamily: TITLE, fontSize: 130, color: "#222" }}>
        {txt}
        {strike && <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 14, background: RED, borderRadius: 7, scale: `${interpolate(frame, [wordAt(FLIP, "말자"), wordAt(FLIP, "말자") + 8], [0, 1], clamp)} 1`, transformOrigin: "0 50%" }} />}
      </div>
    </div>
  );
  return front ? card("덜 앉아 있자", "하지 말자 목표", RED, true) : card("매일 걷자", "하자 목표", GREEN, false);
};

// 59% vs 47% horizontal bars
const Compare: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < CMP.from || frame >= ASK.from) return null;
  const t = wordAt(CMP, "더");
  const row = (y: number, label: string, v: number, c: string, t0: number) => {
    const k = grow(frame, t0) * v;
    return (
      <div style={{ position: "absolute", left: 90, right: 90, top: y }}>
        <div style={{ fontFamily: TITLE, fontSize: 60, color: "#fff", marginBottom: 14 }}>{label}</div>
        <div style={{ height: 110, borderRadius: 24, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
          <div style={{ width: `${(k / 70) * 100}%`, height: "100%", background: c, borderRadius: 24, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 24, fontFamily: TITLE, fontSize: 70, color: "#111", boxSizing: "border-box" }}>{k > 10 ? `${Math.round(k)}%` : ""}</div>
        </div>
      </div>
    );
  };
  return (
    <>
      {row(600, "하자 (매일 걷자)", 59, GREEN, t - 6)}
      {row(860, "말자 (덜 앉아 있자)", 47, RED, t)}
      <div style={{ position: "absolute", top: 1130, left: 0, right: 0, textAlign: "center", fontFamily: BODY, fontWeight: 800, fontSize: 34, color: "rgba(255,255,255,0.7)" }}>1년 뒤 결심을 지킨 비율 (1,066명 연구)</div>
    </>
  );
};

// comment box typing "올해 결심: 매일 ○○ 하자"
const Comment: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < ASK.from || frame >= TAP.from) return null;
  const full = "올해 결심: 매일 ○○ 하자!";
  const n = Math.floor(interpolate(frame, [ASK.from + 8, ASK.from + 50], [0, full.length], clamp));
  const cursor = Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 640, scale: pop(frame, ASK.from) }}>
      <div style={{ fontFamily: TITLE, fontSize: 70, color: "#fff", marginBottom: 24, textAlign: "center" }}>댓글로 남겨 주세요</div>
      <div style={{ background: "#fff", borderRadius: 30, padding: "30px 34px", display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 90, height: 90, borderRadius: 45, background: "linear-gradient(135deg, #ffb347, #ff6fa8)" }} />
        <div style={{ fontFamily: BODY, fontWeight: 800, fontSize: 52, color: "#222" }}>
          {full.slice(0, n)}
          <span style={{ opacity: cursor ? 1 : 0, color: "#888" }}>|</span>
        </div>
      </div>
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
      <div style={{ fontFamily: TITLE, fontSize: s.kind === "twist" ? 160 : 120, scale: k, lineHeight: 1.05 }}>
        <Stroked color={C.yellow} stroke={13}>{s.key}</Stroked>
      </div>
      {s.term && <div style={{ scale: k, fontFamily: BODY, fontWeight: 800, fontSize: 34, color: "#fff", background: "rgba(0,0,0,0.45)", padding: "8px 22px", borderRadius: 16 }}>{s.term}</div>}
    </div>
  );
};

export const Resolution: React.FC = () => {
  const frame = useCurrentFrame();
  const s = SCENES[sceneAt(frame)];
  const shake = frame >= RF && frame < RF + 12 ? Math.sin(frame * 2.3) * (1 - (frame - RF) / 12) * 14 : 0;
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
        <Calendar />
        <Bars />
        <Flip />
        <Compare />
        <Comment />
        <KeyChip />
      </AbsoluteFill>
      <TapOutro tap={TAP} out={OUT} />
      <Captions words={s.words.map((w) => ({ ...w, startMs: w.startMs + s.from * (1000 / FPS), endMs: w.endMs + s.from * (1000 / FPS) }))} y={1290} />
      <div style={{ position: "absolute", top: 1440, left: 60, right: 60, fontFamily: BODY, fontWeight: 700, fontSize: 24, color: "rgba(255,255,255,0.6)" }}>
        자료: Norcross 외 2002(46% vs 4%, 6개월), Oscarsson 외 2020, PLOS ONE(59% vs 47%, 1년)
      </div>
      <Audio src={staticFile("resolution/mix.wav")} />
    </AbsoluteFill>
  );
};
