import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { C, Header, Stroked, TITLE } from "../brand";
import { Captions, Word } from "../Captions";
import { TapOutro } from "../TapOutro";
import timeline from "../../public/omakase/timeline.json";

// user's own omakase photos (kept out of git), Ken Burns + dissolves; fine dining as a drawn scene;
// standard tap outro, then a New Year greeting
type Scene = { kind: string; id?: number; from: number; dur: number; words: Word[] };
const SC = timeline.scenes as Scene[];
const S = (k: string, id?: number) => SC.find((s) => s.kind === k && (id === undefined || s.id === id))!;
const HOOK = S("hook"), I1 = S("item", 1), I2 = S("item", 2), I3 = S("item", 3), TW = S("twist"), CTA = S("cta"), TAP = S("tap"), OUT = S("outro"), NY = S("newyear");
const W = (s: Scene, p: string, fb: number) => {
  const w = s.words.find((x) => x.text.startsWith(p));
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const Wn = (s: Scene, p: string, n: number, fb: number) => {
  const w = s.words.filter((x) => x.text.startsWith(p))[n];
  return s.from + (w ? Math.round((w.startMs / 1000) * 30) : fb);
};
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
const sp = (f: number, at: number, d = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping: d }) });
const GOLD = "#e8c46a", RED = "#e8321f", NAVY = "#1d2b4f";
const photo = (n: number) => staticFile(`omakase/photos/p${n}.jpg`);

// full-bleed photo with slow push and drift (photos are 3:4, so they cover 9:16 by height)
const Photo: React.FC<{ n: number; g: number; a: number; b: number; from?: [number, number, number]; to?: [number, number, number]; blur?: number; dim?: number }> = ({ n, g, a, b, from = [1.0, 0, 0], to = [1.12, 0, -30], blur = 0, dim = 0.15 }) => {
  const t = lin(g, a, b);
  const s = from[0] + (to[0] - from[0]) * t, x = from[1] + (to[1] - from[1]) * t, y = from[2] + (to[2] - from[2]) * t;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={photo(n)} style={{ position: "absolute", height: 1920, width: 1440, left: -180 + x, top: y, scale: s, filter: blur ? `blur(${blur}px)` : undefined }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${0.55 + dim}) 0%, rgba(0,0,0,${dim}) 30%, rgba(0,0,0,${dim}) 60%, rgba(0,0,0,${0.5 + dim}) 100%)` }} />
    </AbsoluteFill>
  );
};
const Chip: React.FC<{ title: string; sub?: string; s: number; color?: string; top?: number }> = ({ title, sub, s, color = "rgba(20,24,28,0.82)", top = 520 }) =>
  s <= 0 ? null : (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: Math.min(1, s * 1.5) }}>
      <div style={{ scale: 0.7 + 0.3 * s, fontFamily: TITLE, fontSize: 64, color: "#fff", background: color, padding: "8px 34px", borderRadius: 18, border: "4px solid rgba(255,255,255,0.85)" }}>{title}</div>
      {sub && <div style={{ fontFamily: TITLE, fontSize: 38, color: "#fff", background: "rgba(0,0,0,0.55)", padding: "6px 22px", borderRadius: 14 }}>{sub}</div>}
    </div>
  );

// ---------- shots ----------
const pNo = W(HOOK, "아닙니다", 83);
const Hook: React.FC<{ g: number }> = ({ g }) => (
  <AbsoluteFill>
    <Photo n={6} g={g} a={0} b={HOOK.dur} from={[1.25, 0, -60]} to={[1.05, 0, 0]} />
    {g >= pNo && (
      <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ scale: 1.6 - 0.6 * sp(g, pNo, 8), rotate: "-10deg", fontFamily: TITLE, fontSize: 130, color: RED, border: `12px solid ${RED}`, borderRadius: 26, padding: "0 40px", background: "rgba(255,255,255,0.9)", opacity: sp(g, pNo) }}>다르다!</div>
      </div>
    )}
  </AbsoluteFill>
);
const pOma = W(I1, "일본어로", 22), pSeason = W(I1, "제철", 104);
const Shot1: React.FC<{ g: number }> = ({ g }) => (
  <AbsoluteFill>
    <Photo n={7} g={g} a={I1.from} b={pSeason} from={[1.05, 0, 0]} to={[1.2, -40, -60]} />
    <Chip title="오마카세 (お任せ) = 맡긴다" sub="메뉴판 대신 셰프가 코스를 정함" s={sp(g, pOma)} />
  </AbsoluteFill>
);
const Shot1b: React.FC<{ g: number }> = ({ g }) => (
  <AbsoluteFill>
    <Photo n={8} g={g} a={pSeason - 10} b={I2.from} from={[1.0, 0, 0]} to={[1.15, 20, -40]} />
    <Chip title="그날의 제철 재료" sub="같은 집이라도 날마다 구성이 바뀜" s={sp(g, pSeason)} color="rgba(47,138,110,0.88)" />
  </AbsoluteFill>
);
const pGive = W(I2, "쥐어", 54), pEat = Wn(I2, "바로", 1, 79), pRice = W(I2, "밥", 124);
const Shot2: React.FC<{ g: number }> = ({ g }) => (
  <AbsoluteFill>
    <Photo n={4} g={g} a={I2.from} b={pEat} from={[1.1, 0, -40]} to={[1.25, 0, -100]} />
    <Chip title="카운터에서 한 점씩" sub="셰프가 손님 앞에서 바로 쥐어 줌 (니기리)" s={sp(g, pGive)} />
  </AbsoluteFill>
);
const Shot2b: React.FC<{ g: number }> = ({ g }) => (
  <AbsoluteFill>
    <Photo n={3} g={g} a={pEat - 10} b={pRice} from={[1.05, 0, 0]} to={[1.2, -30, -50]} />
    <Chip title="받자마자 바로 먹기" sub="시간이 지나면 밥과 생선 온도가 달라짐" s={sp(g, pEat)} color="rgba(200,45,30,0.88)" />
  </AbsoluteFill>
);
const Shot2c: React.FC<{ g: number }> = ({ g }) => (
  <AbsoluteFill>
    <Photo n={5} g={g} a={pRice - 10} b={I3.from} from={[1.0, 0, 0]} to={[1.15, 30, -40]} />
    <Chip title="🍚 밥 온도까지 맛의 일부" sub="샤리(초밥 밥)는 사람 체온 가까이" s={sp(g, pRice)} color="rgba(47,138,110,0.88)" />
  </AbsoluteFill>
);
// fine dining: drawn plated dish, wine glass, server's hand — no photo of it
const pFD = W(I3, "고급", 24), pCourse = W(I3, "미리", 85), pServer = W(I3, "서버가", 136), pWine = W(I3, "와인", 166);
const FineDining: React.FC<{ g: number }> = ({ g }) => {
  const plateIn = sp(g, pServer - 6, 14);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, #2b2a30, #0f0f12 75%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {/* tablecloth */}
        <ellipse cx={540} cy={1180} rx={620} ry={260} fill="#f2efe8" opacity={0.95} />
        {/* menu card with course list */}
        <g transform={`translate(230 ${930 - 30 * (1 - sp(g, pCourse))})`} opacity={sp(g, pCourse)}>
          <rect x={-120} y={-170} width={240} height={340} rx={10} fill="#fffdf6" stroke={GOLD} strokeWidth={4} />
          <text y={-120} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill={NAVY}>COURSE</text>
          {["아뮤즈 부쉬", "전채", "생선", "고기", "디저트"].map((t, i) => <text key={i} y={-60 + i * 50} textAnchor="middle" fontFamily="BlackHanSans" fontSize={30} fill="#4a4a4a">{i + 1}. {t}</text>)}
        </g>
        {/* plate slides in from the right with the server's arm */}
        <g transform={`translate(${620 + 500 * (1 - plateIn)} 1120)`}>
          <ellipse rx={230} ry={90} fill="#ffffff" stroke="#d8d4ca" strokeWidth={6} />
          <ellipse rx={150} ry={56} fill="none" stroke="#ece8de" strokeWidth={4} />
          <ellipse cx={-10} cy={-14} rx={70} ry={30} fill="#9a5a3a" />
          <ellipse cx={-10} cy={-30} rx={50} ry={16} fill="#5f8d4b" />
          {[[-110, 10], [-80, 30], [80, 20], [110, -5], [60, 40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={i % 2 ? "#b8322a" : "#e8c46a"} />)}
          <path d="M210 -20 L520 -80 L540 -30 L230 30Z" fill="#1b1b1f" />
          <path d="M520 -80 L600 -90 L610 -20 L540 -30Z" fill="#f4c9a3" />
        </g>
        {/* wine glass pours */}
        <g transform="translate(880 1010)" opacity={sp(g, pWine)}>
          <path d="M-60 -160 Q-70 -40 0 0 Q70 -40 60 -160Z" fill="rgba(255,255,255,0.18)" stroke="#e9e6df" strokeWidth={5} />
          <path d={`M-58 ${-160 + 120 * (1 - lin(g, pWine, pWine + 20))} Q-64 -40 0 0 Q64 -40 58 ${-160 + 120 * (1 - lin(g, pWine, pWine + 20))}Z`} fill="#7a1630" opacity={0.85} />
          <rect x={-5} y={0} width={10} height={150} fill="#e9e6df" />
          <ellipse cy={150} rx={60} ry={14} fill="#e9e6df" />
        </g>
      </svg>
      <Chip title="파인다이닝 = 고급 레스토랑 전반" sub="한식·양식·일식 등 장르는 상관없음" s={sp(g, pFD)} color="rgba(120,90,30,0.9)" />
      <div style={{ position: "absolute", top: 1420, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
        {[["📋 정해진 코스", pCourse], ["🤵 서버가 서빙", pServer], ["🍷 와인 페어링", pWine]].map(([t, at], i) => (
          <div key={i} style={{ scale: sp(g, at as number), fontFamily: TITLE, fontSize: 36, color: "#fff", background: "rgba(255,255,255,0.12)", border: "3px solid rgba(255,255,255,0.6)", padding: "8px 18px", borderRadius: 14 }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
const pOpp = W(TW, "반대말일까요", 16), pNoTw = W(TW, "아니요", 47), pWay = W(TW, "주문", 95), pGrade = W(TW, "식당", 145), pBoth = W(TW, "고급", 186);
const Twist: React.FC<{ g: number }> = ({ g }) => {
  const merge = interpolate(g, [pBoth - 6, pBoth + 20], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const lx = 540 - 200 + 80 * merge, rx = 540 + 200 - 80 * merge;
  return (
    <AbsoluteFill>
      <Photo n={1} g={g} a={TW.from} b={CTA.from} from={[1.1, 0, -20]} to={[1.2, 0, -60]} blur={18} dim={0.45} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g opacity={sp(g, pWay)}><circle cx={lx} cy={1000} r={260} fill="rgba(47,138,110,0.55)" stroke="#fff" strokeWidth={6} /></g>
        <g opacity={sp(g, pGrade)}><circle cx={rx} cy={1000} r={260} fill="rgba(200,150,40,0.5)" stroke="#fff" strokeWidth={6} /></g>
      </svg>
      {g < pNoTw && <div style={{ position: "absolute", top: 920, width: "100%", textAlign: "center", opacity: sp(g, pOpp) }}><Stroked color={C.white} stroke={10} style={{ fontFamily: TITLE, fontSize: 120 }}>반대말?</Stroked></div>}
      <div style={{ position: "absolute", top: 900, left: lx - 230, width: 300, textAlign: "center", fontFamily: TITLE, fontSize: 52, color: "#fff", opacity: sp(g, pWay) * (1 - 0.6 * merge), lineHeight: 1.15 }}>오마카세<br /><span style={{ fontSize: 40 }}>= 주문 방식</span></div>
      <div style={{ position: "absolute", top: 900, left: rx - 70, width: 300, textAlign: "center", fontFamily: TITLE, fontSize: 52, color: "#fff", opacity: sp(g, pGrade) * (1 - 0.6 * merge), lineHeight: 1.15 }}>파인다이닝<br /><span style={{ fontSize: 40 }}>= 식당 등급</span></div>
      <div style={{ position: "absolute", top: 960, width: "100%", display: "flex", justifyContent: "center", opacity: sp(g, pBoth) }}>
        <div style={{ fontFamily: TITLE, fontSize: 54, color: "#1b1b1f", background: GOLD, padding: "8px 26px", borderRadius: 16, border: "4px solid #fff" }}>고급 오마카세 = 둘 다!</div>
      </div>
      <Chip title="반대말 아님!" s={sp(g, pNoTw)} color="rgba(200,45,30,0.9)" />
    </AbsoluteFill>
  );
};
const Poll: React.FC<{ g: number }> = ({ g }) => {
  const card = (n: number | null, label: string, color: string, i: number) => {
    const k = sp(g, CTA.from + 4 + i * 6, 11);
    return (
      <div style={{ scale: 0.6 + 0.4 * k, opacity: k, width: 430, height: 620, borderRadius: 36, overflow: "hidden", border: `8px solid ${color}`, position: "relative", background: "#1b1b1f", boxShadow: "0 12px 0 rgba(0,0,0,0.4)" }}>
        {n ? <Img src={photo(n)} style={{ width: 465, height: 620, objectFit: "cover", marginLeft: -18 }} /> : (
          <svg width={430} height={620}>
            <rect width={430} height={620} fill="#24232a" />
            <ellipse cx={215} cy={360} rx={170} ry={70} fill="#fff" stroke="#d8d4ca" strokeWidth={5} />
            <ellipse cx={205} cy={348} rx={60} ry={24} fill="#9a5a3a" />
            <ellipse cx={205} cy={334} rx={42} ry={12} fill="#5f8d4b" />
            {[[120, 370], [300, 365], [270, 395]].map(([x, y], j) => <circle key={j} cx={x} cy={y} r={7} fill={j % 2 ? "#b8322a" : "#e8c46a"} />)}
            <path d="M330 180 Q322 250 350 270 Q378 250 370 180Z" fill="#7a1630" stroke="#e9e6df" strokeWidth={4} />
            <rect x={347} y={270} width={6} height={60} fill="#e9e6df" />
          </svg>
        )}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "14px 0", textAlign: "center", fontFamily: TITLE, fontSize: 58, color: "#fff", background: color }}>{label}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #2b2a30, #0f0f12 75%)" }}>
      <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", lineHeight: 1.1, opacity: sp(g, CTA.from + 2) }}>
        <Stroked color={C.white} stroke={10} style={{ fontFamily: TITLE, fontSize: 76 }}>시청자분들은</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={11} style={{ fontFamily: TITLE, fontSize: 88 }}>어느 쪽이 더 좋아요?</Stroked>
      </div>
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 }}>
        {card(6, "🍣 오마카세", "#2f8a6e", 0)}
        {card(null, "🍷 파인다이닝", "#b07a1e", 1)}
      </div>
      <div style={{ position: "absolute", top: 600 + 330 - 70, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: sp(g, CTA.from + 14) }}>
        <div style={{ fontFamily: TITLE, fontSize: 80, color: "#fff", background: RED, borderRadius: 999, width: 140, height: 140, display: "flex", alignItems: "center", justifyContent: "center", border: "6px solid #fff" }}>VS</div>
      </div>
      <div style={{ position: "absolute", top: 1230, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 52, color: "#fff", opacity: sp(g, W(CTA, "선호하세요", 44)) }}>💬 댓글로 골라 주세요!</div>
    </AbsoluteFill>
  );
};
const End: React.FC<{ g: number }> = ({ g }) => <Photo n={2} g={g} a={TAP.from} b={NY.from} from={[1.05, 0, 0]} to={[1.15, 0, -40]} blur={10} dim={0.4} />;
const NewYear: React.FC<{ g: number }> = ({ g }) => {
  const k = sp(g, W(NY, "새해", 32), 9);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #3a0d12, #12060a 75%)" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {Array.from({ length: 70 }).map((_, i) => {
          const a = (i * 137.5 * Math.PI) / 180, t = ((g - NY.from) * 0.012 + (i % 10) / 10) % 1;
          const r = 80 + t * 520;
          return <circle key={i} cx={540 + Math.cos(a) * r} cy={760 + Math.sin(a) * r * 0.8} r={4 + (i % 4)} fill={i % 3 ? GOLD : "#ff6b6b"} opacity={(1 - t) * lin(g, NY.from, NY.from + 10)} />;
        })}
      </svg>
      <div style={{ position: "absolute", top: 640, width: "100%", textAlign: "center", scale: 0.7 + 0.3 * k, opacity: k, lineHeight: 1.1 }}>
        <div style={{ fontSize: 150 }}>🎍</div>
        <Stroked color={GOLD} stroke={12} style={{ fontFamily: TITLE, fontSize: 130 }}>새해 복</Stroked>
        <br />
        <Stroked color={C.white} stroke={12} style={{ fontFamily: TITLE, fontSize: 120 }}>많이 받으세요</Stroked>
      </div>
    </AbsoluteFill>
  );
};

type Shot = { from: number; to: number; el: (g: number) => React.ReactNode };
const shots: Shot[] = [
  { from: 0, to: I1.from, el: (g) => <Hook g={g} /> },
  { from: I1.from, to: pSeason - 6, el: (g) => <Shot1 g={g} /> },
  { from: pSeason - 6, to: I2.from, el: (g) => <Shot1b g={g} /> },
  { from: I2.from, to: pEat - 6, el: (g) => <Shot2 g={g} /> },
  { from: pEat - 6, to: pRice - 6, el: (g) => <Shot2b g={g} /> },
  { from: pRice - 6, to: I3.from, el: (g) => <Shot2c g={g} /> },
  { from: I3.from, to: TW.from, el: (g) => <FineDining g={g} /> },
  { from: TW.from, to: CTA.from, el: (g) => <Twist g={g} /> },
  { from: CTA.from, to: TAP.from, el: (g) => <Poll g={g} /> },
  { from: TAP.from, to: NY.from, el: (g) => <End g={g} /> },
  { from: NY.from, to: NY.from + NY.dur, el: (g) => <NewYear g={g} /> },
];
const OV = 10;
const ShotView: React.FC<{ shot: Shot; first: boolean }> = ({ shot, first }) => {
  const f = useCurrentFrame();
  const local = f - (first ? 0 : OV);
  const g = shot.from + local;
  const k = first ? 1 : interpolate(f, [0, OV], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: k }}>{shot.el(g)}</AbsoluteFill>;
};
const Title: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= CTA.from) return null;
  const big = f < HOOK.dur;
  return (
    <div style={{ position: "absolute", top: 190, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.08 }}>
      <Stroked color={C.white} stroke={big ? 12 : 9} style={{ fontSize: big ? 104 : 60 }}>오마카세</Stroked>
      <Stroked color={C.yellow} stroke={big ? 12 : 9} style={{ fontSize: big ? 104 : 60 }}> vs </Stroked>
      <br />
      <Stroked color={C.white} stroke={big ? 12 : 9} style={{ fontSize: big ? 104 : 60 }}>파인다이닝</Stroked>
    </div>
  );
};
const CaptionLayer: React.FC = () => {
  const f = useCurrentFrame();
  const s = SC.find((x) => f >= x.from && f < x.from + x.dur);
  if (!s || s.kind === "outro" || s.kind === "newyear" || s.kind === "cta") return null;
  return (
    <Sequence from={s.from} durationInFrames={s.dur} layout="none">
      <Captions words={s.words} y={1300} />
    </Sequence>
  );
};

export const Omakase: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {shots.map((s, i) => (
      <Sequence key={i} from={i === 0 ? 0 : s.from - OV} durationInFrames={s.to - s.from + (i === 0 ? 0 : OV) + OV} layout="none">
        <ShotView shot={s} first={i === 0} />
      </Sequence>
    ))}
    <Title />
    <CaptionLayer />
    <TapOutroWindow />
    <Header series="잡학" />
    <Audio src={staticFile("omakase/mix.wav")} />
  </AbsoluteFill>
);
// tap outro only during the tap + outro scenes (not over the New Year card)
const TapOutroWindow: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= NY.from) return null;
  return <TapOutro tap={TAP} out={OUT} />;
};
