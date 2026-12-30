import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, Stroked, TITLE } from "./brand";
import { Word } from "./Captions";

// Standard outro for every Short: "화면 두 번 톡톡" (double tap + heart), then 좋아요 / 구독 / 알림 설정
// buttons popping in as each word is spoken. Needs a "tap" scene followed by an "outro" scene.
type OScene = { from: number; dur: number; words: Word[] };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const wordAt = (s: OScene, prefix: string) => {
  const w = s.words.find((x) => x.text.startsWith(prefix));
  return s.from + Math.round(((w?.startMs ?? 0) / 1000) * 30);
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

export const TapOutro: React.FC<{ tap: OScene; out: OScene }> = ({ tap: TAPS, out: OUT }) => {
  const frame = useCurrentFrame();
  const TAP = wordAt(TAPS, "톡톡");
  const LIKE = wordAt(OUT, "좋아요");
  const SUB = wordAt(OUT, "구독");
  const BELL = wordAt(OUT, "알림");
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

