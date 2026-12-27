import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, C, Header, LightBg, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { Outro } from "../Outro";
import { Air, BigNum, Concrete, Drops, GROUND, Hall, Label, lin, Shelves, sp } from "./Art";
import timeline from "../../public/janggyeong/timeline.json";

type Scene = { kind: string; id?: number; key?: string; from: number; dur: number; words: Word[]; revealSec?: number };
const SCENES = timeline.scenes as Scene[];
const TOP = ["500년 동안 안 썩은", "건물의 비밀"];

const Stage: React.FC<{ children: React.ReactNode; dur: number; shake?: number }> = ({ children, dur, shake = 0 }) => {
  const f = useCurrentFrame();
  const jitter = shake > 0 ? Math.sin(f * 2.7) * 14 * shake : 0;
  return <AbsoluteFill style={{ scale: interpolate(f, [0, dur], [1, 1.03]), translate: `${jitter}px 0px` }}>{children}</AbsoluteFill>;
};

const ArtBox: React.FC<{ children: React.ReactNode; top?: number; size?: number; left?: number }> = ({ children, top = 370, size = 780, left = 150 }) => (
  <svg viewBox="0 0 600 600" width={size} height={size} style={{ position: "absolute", top, left, fontFamily: BODY, overflow: "visible" }}>
    {children}
  </svg>
);

// Title that stays on screen after the hook (the question the whole video answers)
const TopTitle: React.FC = () => {
  const f = useCurrentFrame();
  const hook = SCENES[0];
  const outro = SCENES.find((s) => s.kind === "outro")!;
  if (f < hook.dur || f >= outro.from) return null;
  return (
    <div style={{ position: "absolute", top: 190, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08, opacity: lin(f, hook.dur, hook.dur + 6) }}>
      <Stroked color={C.white} stroke={9} style={{ fontSize: 60 }}>{TOP[0]}</Stroked>
      <br />
      <Stroked color={C.yellow} stroke={10} style={{ fontSize: 66 }}>{TOP[1]}</Stroked>
    </div>
  );
};

const Keyword: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 1170, width: 1010, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: 56, color: "#fff", background: C.navy, padding: "6px 30px", borderRadius: 40, border: "4px solid #000", scale: sp(f, 4) }}>
        {text}
      </div>
    </div>
  );
};

const at = (s: Scene, prefix: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(prefix));
  return w ? (w.startMs / 1000) * 30 : fb;
};

const Zoom: React.FC<{ z: number; cx: number; cy: number; children: React.ReactNode }> = ({ z, cx, cy, children }) => (
  <g clipPath={z > 1.001 ? "url(#zc)" : undefined}>
    <clipPath id="zc"><rect x={-40} y={-20} width={680} height={640} rx={40} /></clipPath>
    <g transform={`translate(300 300) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>
  </g>
);

const Stamp: React.FC<{ s: number; text: string; top?: number }> = ({ s, text, top = 560 }) =>
  s <= 0 ? null : (
    <div style={{ position: "absolute", top, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: TITLE, fontSize: 110, color: C.red, border: `12px solid ${C.red}`, borderRadius: 24, padding: "0 34px", background: "rgba(255,255,255,0.85)", rotate: "-8deg", scale: 2 - s, opacity: s }}>{text}</div>
    </div>
  );

const HookScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 8], [1.12, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const boom = at(s, "정반대", 230);
  const on = f >= boom;
  const n = Math.round(8 * lin(f, 10, 80));
  return (
    <Stage dur={s.dur} shake={on ? interpolate(f, [boom, boom + 10], [1, 0], { extrapolateRight: "clamp" }) : 0}>
      <div style={{ position: "absolute", top: 230, width: 1010, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05, scale: punch }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 96 }}>500년 동안 안 썩은</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 128 }}>나무판의 비밀</Stroked>
      </div>
      <ArtBox top={560} size={640} left={185}>
        <Shelves x0={60} x1={540} y0={180} y1={520} tiers={7} reveal={lin(f, 6, 80)} />
        <BigNum text={`${n}만 장+`} s={sp(f, 8)} y={150} />
      </ArtBox>
      <Stamp s={on ? sp(f, boom, 9) : 0} text="정반대!" top={760} />
      <Captions words={s.words} y={1230} />
    </Stage>
  );
};

const Item1: React.FC<{ f: number; dur: number }> = ({ f }) => (
  <g>
    <Hall />
    <Label x={300} y={160} text="해인사 장경판전" s={sp(f, 12)} dx={0} dy={-70} />
  </g>
);
const Item2: React.FC<{ f: number; dur: number }> = ({ f, dur }) => (
  <g>
    <Hall hlWin={sp(f, 10)} />
    <Label x={113} y={446} text="앞: 아래 창 크게" s={sp(f, 14)} dx={90} dy={110} />
    <Label x={487} y={262} text="뒤: 위 창 크게" s={sp(f, 40)} dx={-110} dy={-110} />
    <Air f={f} o={lin(f, dur * 0.45, dur * 0.55)} />
  </g>
);
const Item3: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const z = 1 + 0.5 * lin(f, 0, 20);
  const half = dur * 0.55;
  return (
    <g>
      <Zoom z={z} cx={300} cy={420}>
        <Hall cutFloor={lin(f, 6, 20)} />
        <Drops f={f} o={f < half ? lin(f, 20, 30) : 0} />
        <Drops f={f} up o={f >= half ? lin(f, half, half + 10) : 0} />
        {[["숯", 0, 22], ["석회", 22, 20], ["소금", 42, 16], ["찰흙", 58, 30]].map(([t, y, h], i) => (
          <g key={i} opacity={sp(f, 18 + i * 6)}>
            <text x={200 + i * 70} y={GROUND + 6 + (y as number) + (h as number) / 2 + 7} textAnchor="middle" fontFamily="BlackHanSans" fontSize={19} fill={i === 0 ? "#fff" : "#1d2b4f"} stroke={i === 0 ? "#000" : "#fff"} strokeWidth={4} paintOrder="stroke">{t}</text>
          </g>
        ))}
      </Zoom>
      <BigNum text={f < half ? "습하면 흡수" : "마르면 배출"} s={sp(f, f < half ? 24 : half)} y={60} color={f < half ? "#1f7ad6" : "#e8873a"} />
    </g>
  );
};
const Item4: React.FC<{ f: number; dur: number }> = ({ f, dur }) => (
  <g>
    <Hall shelves={1} />
    <g opacity={1 - lin(f, dur * 0.6, dur * 0.8)}>
      <path d="M600 360 H470" stroke={C.red} strokeWidth={10} markerEnd="" />
      <path d="M490 340 L465 360 L490 380" fill="none" stroke={C.red} strokeWidth={10} strokeLinecap="round" />
    </g>
    <BigNum text="원래 자리로!" s={sp(f, 10)} y={80} />
  </g>
);
const Item5: React.FC<{ f: number; dur: number }> = ({ f }) => (
  <g>
    <Hall />
    <g transform={`translate(300 70) scale(${sp(f, 8, 9)})`}>
      <circle r={62} fill="#fff" stroke="#c9a227" strokeWidth={8} />
      <text y={-6} textAnchor="middle" fontFamily="BlackHanSans" fontSize={28} fill="#1d2b4f">세계유산</text>
      <text y={30} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill={C.red}>1995</text>
    </g>
  </g>
);

const ART: Record<number, React.FC<{ f: number; dur: number }>> = { 1: Item1, 2: Item2, 3: Item3, 4: Item4, 5: Item5 };

const ItemScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const Art = ART[s.id!];
  return (
    <Stage dur={s.dur}>
      <ArtBox>
        <g style={{ scale: interpolate(f, [0, 12], [0.94, 1], { extrapolateRight: "clamp", easing: Easing.spring({ damping: 14 }) }), transformOrigin: "300px 300px" }}>
          <Art f={f} dur={s.dur} />
        </g>
      </ArtBox>
      <Keyword text={s.key!} />
      <Captions words={s.words} y={1290} />
    </Stage>
  );
};

const TwistScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const reveal = at(s, "1970년대", (s.revealSec ?? 4) * 30);
  const moldAt = at(s, "오히려", reveal + 40);
  const on = f >= reveal;
  const mold = f >= moldAt ? lin(f, moldAt, moldAt + 30) : 0;
  return (
    <Stage dur={s.dur} shake={f >= moldAt ? interpolate(f, [moldAt, moldAt + 10], [1, 0], { extrapolateRight: "clamp" }) : 0}>
      <ArtBox>
        <g style={{ scale: interpolate(f, [0, 12], [0.9, 1], { extrapolateRight: "clamp" }), transformOrigin: "300px 300px" }}>
          <Concrete mold={mold} f={f} />
        </g>
        {!on && <text x={300} y={150} textAnchor="middle" fontFamily="BlackHanSans" fontSize={130} fill="#fff" stroke="#2b3442" strokeWidth={10} paintOrder="stroke" opacity={sp(f, 10)}>?</text>}
        <Label x={300} y={200} text="최신 콘크리트 보관소" s={sp(f, 16)} dx={0} dy={-90} color="#1d2b4f" />
        <Label x={260} y={400} text="곰팡이!" s={sp(f, moldAt + 12)} dx={-140} dy={130} />
      </ArtBox>
      <div style={{ position: "absolute", top: 1165, width: 1010, display: "flex", justifyContent: "center", opacity: sp(f, moldAt) }}>
        <div style={{ fontFamily: TITLE, fontSize: 62, color: "#fff", background: C.red, padding: "6px 34px", borderRadius: 40, border: "5px solid #000", rotate: "-3deg" }}>오히려 망가졌다!</div>
      </div>
      <Captions words={s.words} y={1290} />
    </Stage>
  );
};

const CtaScene: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  return (
    <Stage dur={s.dur}>
      <ArtBox>
        <Hall />
        <Air f={f} o={0.8} />
        <g transform={`translate(420 90) scale(${sp(f, 6, 10)})`}>
          <path d="M-160 -60 h320 a30 30 0 0 1 30 30 v70 a30 30 0 0 1 -30 30 h-210 l-50 40 l10 -40 h-70 a30 30 0 0 1 -30 -30 v-70 a30 30 0 0 1 30 -30z" fill="#fff" stroke="#000" strokeWidth={6} />
          <text x={0} y={22} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.red}>놀랍지 않나요?</text>
        </g>
      </ArtBox>
      <div style={{ position: "absolute", top: 1170, width: 1010, display: "flex", justifyContent: "center", gap: 30 }}>
        {[["놀랍다", C.red, 4], ["알고 있었다", C.navy, 10]].map(([t, c, a]) => (
          <div key={t as string} style={{ fontFamily: TITLE, fontSize: 52, color: "#fff", background: c as string, padding: "6px 30px", borderRadius: 40, border: "4px solid #000", scale: sp(f, a as number, 10) }}>{t}</div>
        ))}
      </div>
      <Captions words={s.words} y={1290} />
    </Stage>
  );
};

const OutroScene: React.FC<{ s: Scene }> = ({ s }) => (
  <Stage dur={s.dur}>
    <Outro words={s.words} />
  </Stage>
);

export const Janggyeong: React.FC = () => (
  <AbsoluteFill style={{ background: "#eef8ff" }}>
    <LightBg />
    {SCENES.map((s, i) => (
      <Sequence key={i} from={s.from} durationInFrames={s.dur} layout="none">
        {s.kind === "hook" && <HookScene s={s} />}
        {s.kind === "item" && <ItemScene s={s} />}
        {s.kind === "twist" && <TwistScene s={s} />}
        {s.kind === "cta" && <CtaScene s={s} />}
        {s.kind === "outro" && <OutroScene s={s} />}
      </Sequence>
    ))}
    <TopTitle />
    <Header series="건축 미스터리" light />
    <Audio src={staticFile("janggyeong/mix.wav")} />
  </AbsoluteFill>
);
