import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { BODY, Stroked, TITLE } from "../brand";
import { AmazonWorld, AState, fullScales, sweepScales } from "./AmazonScene";

// Thumbnail: before/after split (lush forest | scorched land), a myth to bust ("숨 못 쉰다?" + "아님!" stamp)
// and a hidden-answer teaser. Large text, few elements, high contrast.
type V3 = [number, number, number];
const base = (lush: boolean, cam: { pos: V3; look: V3 }): AState => ({
  cam,
  forest: lush ? fullScales() : sweepScales(1),
  dry: lush ? 0 : 1,
  vapor: 0,
  sky: 0,
  rain: 0,
  o2: 0,
  co2: 0,
  cup: 0,
});

const Half: React.FC<{ lush: boolean; clip: string; w: number; h: number; cam: { pos: V3; look: V3 } }> = ({ lush, clip, w, h, cam }) => (
  <AbsoluteFill style={{ clipPath: clip }}>
    <ThreeCanvas width={w} height={h} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <AmazonWorld st={base(lush, cam)} />
    </ThreeCanvas>
    {!lush && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(120,40,0,0.25), rgba(60,20,0,0.35))", mixBlendMode: "multiply" }} />}
  </AbsoluteFill>
);

export const AmazonThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  const { width: w, height: h } = useVideoConfig();
  const v = variant === "v";
  const cam = v ? { pos: [-2, 9, 10] as V3, look: [-3, 0.5, -4] as V3 } : { pos: [-2, 7, 9] as V3, look: [-3, 0.8, -4] as V3 };
  // diagonal split line (from top-right-ish to bottom-left-ish)
  const a = v ? [0.62, 0] : [0.58, 0];
  const b = v ? [0.38, 1] : [0.42, 1];
  const left = `polygon(0 0, ${a[0] * 100}% 0, ${b[0] * 100}% 100%, 0 100%)`;
  const right = `polygon(${a[0] * 100}% 0, 100% 0, 100% 100%, ${b[0] * 100}% 100%)`;
  // zig-zag crack along the split
  const n = 14;
  const crack = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const x = (a[0] + (b[0] - a[0]) * t) * w + (i % 2 ? 18 : -18) * (v ? 1 : 0.7);
    return `${x},${t * h}`;
  }).join(" ");
  const S = v ? 1 : 0.5;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Half lush clip={left} w={w} h={h} cam={cam} />
      <Half lush={false} clip={right} w={w} h={h} cam={cam} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <polyline points={crack} fill="none" stroke="#000" strokeWidth={22 * S + 4} strokeLinejoin="round" />
        <polyline points={crack} fill="none" stroke="#fff" strokeWidth={10 * S + 2} strokeLinejoin="round" />
      </svg>
      {/* vignette for text contrast */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ background: v ? "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)" : "linear-gradient(90deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 55%)" }} />

      {/* labels on each half */}
      <div style={{ position: "absolute", left: v ? 50 : 40, top: v ? 860 : 560, fontFamily: BODY, fontWeight: 900, fontSize: 52 * (v ? 1 : 0.7), color: "#fff", background: "#1f7a3a", padding: "6px 22px", borderRadius: 16 }}>지금</div>
      <div style={{ position: "absolute", right: v ? 50 : 40, top: v ? 860 : 560, fontFamily: BODY, fontWeight: 900, fontSize: 52 * (v ? 1 : 0.7), color: "#fff", background: "#b5452a", padding: "6px 22px", borderRadius: 16 }}>사라지면?</div>

      {v ? (
        <>
          <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 120, lineHeight: 1.1 }}>
            <Stroked color="#ffffff" stroke={12}>아마존이 사라지면</Stroked>
          </div>
          <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 210, lineHeight: 1.05 }}>
            <Stroked color="#ffd60a" stroke={16}>숨 못 쉰다?</Stroked>
          </div>
          <Stamp x={640} y={560} size={1} />
          <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ fontFamily: TITLE, fontSize: 92, color: "#111", background: "#ffd60a", padding: "14px 40px", borderRadius: 24, boxShadow: "0 10px 0 rgba(0,0,0,0.45)", rotate: "-2deg" }}>
              진짜 문제는 따로 있다
            </div>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", top: 60, left: 50, fontFamily: TITLE, fontSize: 74, lineHeight: 1.1 }}>
            <Stroked color="#ffffff" stroke={8}>아마존이 사라지면</Stroked>
          </div>
          <div style={{ position: "absolute", top: 150, left: 44, fontFamily: TITLE, fontSize: 150, lineHeight: 1.05 }}>
            <Stroked color="#ffd60a" stroke={12}>숨 못 쉰다?</Stroked>
          </div>
          <Stamp x={560} y={300} size={0.7} />
          <div style={{ position: "absolute", top: 420, left: 50, fontFamily: TITLE, fontSize: 58, color: "#111", background: "#ffd60a", padding: "10px 28px", borderRadius: 18, boxShadow: "0 8px 0 rgba(0,0,0,0.45)", rotate: "-2deg" }}>
            진짜 문제는 따로 있다
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// red rubber-stamp "아님!"
const Stamp: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <div style={{ position: "absolute", left: x, top: y, rotate: "-14deg", scale: size, transformOrigin: "0 0" }}>
    <div style={{ fontFamily: TITLE, fontSize: 150, color: "#fff", background: "#e3202a", padding: "4px 36px 10px", borderRadius: 22, border: "10px solid #fff", boxShadow: "0 12px 0 rgba(0,0,0,0.45)", lineHeight: 1.1 }}>아님!</div>
  </div>
);
