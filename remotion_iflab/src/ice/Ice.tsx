import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Blueprint, BODY, C, Header, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Exterior, Harvest, IceBlock, RiverMap, SectionAir, SectionDig, sp, Summer, Sun } from "./Art";
import timeline from "../../public/ice/timeline.json";

type Scene = { kind: string; id?: number; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const ITEMS = SCENES.filter((s) => s.kind === "item");
const ART: Record<number, React.FC<{ f: number }>> = { 1: Harvest, 2: Exterior, 3: SectionDig, 4: SectionAir, 5: Summer };

const Stage: React.FC<{ children: React.ReactNode; dur: number; shake?: number }> = ({ children, dur, shake = 0 }) => {
  const f = useCurrentFrame();
  const jitter = shake > 0 ? Math.sin(f * 2.7) * 14 * shake : 0;
  return <AbsoluteFill style={{ scale: interpolate(f, [0, dur], [1, 1.03]), translate: `${jitter}px 0px` }}>{children}</AbsoluteFill>;
};

const ArtBox: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 300 }) => (
  <svg viewBox="0 0 600 600" width={600} height={600} style={{ position: "absolute", top, left: 205, fontFamily: BODY, overflow: "visible" }}>
    {children}
  </svg>
);

const Keyword: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 885, width: 1010, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: 50, color: C.navy, background: C.cyan, padding: "6px 30px", borderRadius: 40, border: "4px solid #000", scale: sp(f, 4) }}>
        {text}
      </div>
    </div>
  );
};

// Season track: winter -> summer, a marker walks along as the story goes
const Seasons: React.FC = () => {
  const frame = useCurrentFrame();
  const a = ITEMS[0].from, b = ITEMS[ITEMS.length - 1].from + 40;
  const twist = SCENES.find((s) => s.kind === "twist")!;
  if (frame < a || frame >= twist.from) return null;
  const p = interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const steps = ["한겨울", "보관", "한여름"];
  return (
    <div style={{ position: "absolute", top: 1190, left: 110, width: 790, height: 120, opacity: sp(frame - a, 0) }}>
      <div style={{ position: "absolute", top: 44, left: 0, right: 0, height: 16, borderRadius: 8, background: "linear-gradient(90deg,#5ad2ff,#ffd60a,#ff4848)", border: "3px solid #000" }} />
      {steps.map((t, i) => (
        <div key={t} style={{ position: "absolute", top: 76, left: `${i * 50}%`, translate: "-50% 0", fontFamily: BODY, fontWeight: 900, fontSize: 34, color: C.white, whiteSpace: "nowrap" }}>{t}</div>
      ))}
      <div style={{ position: "absolute", top: 8, left: `${p * 100}%`, translate: "-50% 0" }}>
        <svg width={90} height={90} viewBox="-55 -55 110 110"><IceBlock x={0} y={0} s={0.8} /></svg>
      </div>
    </div>
  );
};

const HookScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const at = (s.words.find((w) => w.text.startsWith("근데"))?.startMs ?? 2500) / 1000 * 30;
  const punch = interpolate(f, [at, at + 8], [1.1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <Stage dur={s.dur}>
      {/* frame 0 shows the question: doubles as the cover frame */}
      <div style={{ position: "absolute", top: 290, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: punch }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>냉장고 없던 조선,</Stroked>
        <br />
        <Stroked color={C.white} stroke={10} style={{ fontSize: 92 }}>한여름에</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 200 }}>얼음을?</Stroked>
      </div>
      <ArtBox top={700}>
        <g transform="translate(0 40)">
          <Sun x={470} y={90} r={50} f={f} hot />
          <IceBlock x={250} y={210} s={2} />
          {[0, 1].map((i) => {
            const p = ((f + i * 20) % 40) / 40;
            return <path key={i} d="M0 0 C-10 14 -10 24 0 26 C10 24 10 14 0 0Z" fill="#8fd8f2" stroke="#000" strokeWidth={3} transform={`translate(${200 + i * 110} ${270 + p * 60})`} opacity={1 - p} />;
          })}
        </g>
      </ArtBox>
      <Captions words={s.words} y={1150} />
    </Stage>
  );
};

const ItemScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const Art = ART[s.id!];
  return (
    <Stage dur={s.dur}>
      <ArtBox>
        <g style={{ scale: interpolate(f, [0, 12], [0.9, 1], { extrapolateRight: "clamp", easing: Easing.spring({ damping: 14 }) }), transformOrigin: "300px 300px" }}>
          <Art f={f} />
        </g>
      </ArtBox>
      <Keyword text={s.key!} />
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

const TwistScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  // reveal on the word 서빙고동
  const w = s.words.find((x) => x.text.startsWith("서빙고"));
  const reveal = w ? (w.startMs / 1000) * 30 : (s.revealSec ?? 3) * 30;
  const shake = f >= reveal ? interpolate(f, [reveal, reveal + 10], [1, 0], { extrapolateRight: "clamp" }) : 0;
  return (
    <Stage dur={s.dur} shake={shake}>
      <div style={{ position: "absolute", top: 225, width: 1010, textAlign: "center", fontFamily: TITLE, fontSize: 72 }}>
        <Stroked color={f >= reveal ? C.yellow : C.red} stroke={9}>{f >= reveal ? "지금도 있는 이름!" : "이 창고 이름은?"}</Stroked>
      </div>
      <ArtBox>
        <g transform="translate(300 300) scale(1.3) translate(-300 -250)">
          <RiverMap f={f} reveal={reveal} />
        </g>
      </ArtBox>
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

const CtaScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={s.dur}>
      <div style={{ position: "absolute", top: 360, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.1 }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 100 }}>우리 동네 이름</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 170, scale: interpolate(f, [0, 14], [0.6, 1], { extrapolateRight: "clamp", easing: Easing.spring({ damping: 10 }) }) }}>
          무슨 뜻?
        </Stroked>
      </div>
      <div style={{ position: "absolute", top: 790, left: 190, width: 640, textAlign: "center", fontFamily: TITLE, fontSize: 58, color: C.navy, background: C.white, borderRadius: 60, padding: "18px 0", translate: `0px ${Math.sin(f / 6) * 8}px`, opacity: sp(f, 10) }}>
        댓글로 알려 주세요!
      </div>
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

// Like / subscribe / bell: each button is "clicked" when the narrator says it
const OutroScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const at = (prefix: string, fallback: number) => {
    const w = s.words.find((x) => x.text.startsWith(prefix));
    return w ? (w.startMs / 1000) * 30 : fallback;
  };
  const tSub = at("구독", 20), tLike = at("좋아요", 40), tBell = at("알림", 60);
  const pressed = (t: number) => f >= t;
  const pop = (t: number) => interpolate(f, [t, t + 4, t + 10], [1, 0.88, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // cursor glides to each button just before it is clicked
  const targets: [number, number, number][] = [[tSub, 300, 680], [tLike, 730, 680], [tBell, 520, 860]];
  let cx = 900, cy = 1300;
  for (const [t, x, y] of targets) {
    const k = interpolate(f, [t - 10, t], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    cx = cx + (x - cx) * k; cy = cy + (y - cy) * k;
  }
  const btn = (t: number, onBg: string, offBg: string, onTxt: string, offTxt: string, label: string, icon: React.ReactNode, x: number, y: number, w: number) => (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 130, borderRadius: 65, border: "6px solid #000", background: pressed(t) ? onBg : offBg,
      color: pressed(t) ? onTxt : offTxt, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: TITLE, fontSize: 60,
      scale: pop(t) * sp(f, 2, 12) }}>
      {icon}{label}
    </div>
  );
  const thumb = (on: boolean) => (
    <svg width={64} height={64} viewBox="0 0 24 24"><path d="M2 10h4v12H2zM8 22h10.5a2 2 0 0 0 2-1.6l1.4-7A2 2 0 0 0 20 11h-5.5l.9-4.3a1.8 1.8 0 0 0-3.3-1.3L8 11z" fill={on ? "#fff" : C.navy} /></svg>
  );
  const bell = (on: boolean) => (
    <svg width={64} height={64} viewBox="0 0 24 24" style={{ rotate: on ? `${Math.sin((f - tBell) / 2) * 18 * Math.max(0, 1 - (f - tBell) / 30)}deg` : "0deg" }}>
      <path d="M12 22a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.8V3a1.5 1.5 0 0 0-3 0v1.2A7 7 0 0 0 5 11v5l-2 2v1h18v-1z" fill={on ? C.navy : C.white} />
    </svg>
  );
  return (
    <Stage dur={s.dur}>
      <div style={{ position: "absolute", top: 330, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.1 }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>유익하셨다면</Stroked>
      </div>
      {btn(tSub, "#3a3a3a", C.red, "#ccc", "#fff", pressed(tSub) ? "구독중" : "구독", null, 110, 600, 400)}
      {btn(tLike, C.cyan, C.white, "#fff", C.navy, "좋아요", thumb(pressed(tLike)), 540, 600, 400)}
      {btn(tBell, C.yellow, "rgba(255,255,255,0.12)", C.navy, C.white, "알림 설정", bell(pressed(tBell)), 270, 790, 480)}
      {/* cursor */}
      <svg width={70} height={90} viewBox="0 0 14 18" style={{ position: "absolute", left: cx, top: cy, opacity: sp(f, 6) }}>
        <path d="M1 1 L1 15 L4.5 11.5 L7 17 L9 16 L6.5 10.5 L11.5 10.5Z" fill="#fff" stroke="#000" strokeWidth={1.2} strokeLinejoin="round" />
      </svg>
      <Captions words={s.words} y={990} />
    </Stage>
  );
};

export const Ice: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy }}>
    <Blueprint />
    {SCENES.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.dur} layout="none">
        {s.kind === "hook" && <HookScene s={s} />}
        {s.kind === "item" && <ItemScene s={s} />}
        {s.kind === "twist" && <TwistScene s={s} />}
        {s.kind === "cta" && <CtaScene s={s} />}
        {s.kind === "outro" && <OutroScene s={s} />}
      </Sequence>
    ))}
    <Seasons />
    <Header series="조선 미스터리" />
    <Audio src={staticFile("ice/mix.wav")} />
  </AbsoluteFill>
);
