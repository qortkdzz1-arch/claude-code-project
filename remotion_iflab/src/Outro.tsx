import { Easing, interpolate, useCurrentFrame } from "remotion";
import { C, Stroked, TITLE } from "./brand";
import { Captions, Word } from "./Captions";

const sp = (f: number, at: number, damping = 12) =>
  interpolate(f, [at, at + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.spring({ damping }) });

// Like / subscribe / bell ending: each button is "clicked" when the narrator says it
export const Outro: React.FC<{ words: Word[] }> = ({ words }) => {
  const f = useCurrentFrame();
  const at = (prefix: string, fallback: number) => {
    const w = words.find((x) => x.text.startsWith(prefix));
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
    <>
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
      <Captions words={words} y={990} />
    </>
  );
};
