import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { BODY, Stroked, TITLE } from "../brand";
import { JamsilWorld, JState } from "./JamsilScene";

// Thumbnail: 조선 island (left) | today (right), "잠실이 섬이었다?" + "진짜!" stamp + "석촌호수의 정체는?" teaser
type V3 = [number, number, number];
const st = (old: boolean, cam: { pos: V3; look: V3 }): JState => ({
  cam,
  fields: old ? 1 : 0,
  fill: old ? 0 : 1,
  apt: old ? 0 : 1,
  high: old ? 0 : 1,
  stadium: old ? 0 : 1,
  tower: old ? 0 : 1,
  lakeGlow: old ? 0 : 0.9,
  islandGlow: old ? 1 : 0,
  bridges: old ? 0 : 1,
});

export const JamsilThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  const { width: w, height: h } = useVideoConfig();
  const v = variant === "v";
  const cam = v ? { pos: [1, 14, 16] as V3, look: [1, 2.5, -1] as V3 } : { pos: [1, 10, 15] as V3, look: [1, 2.5, -1] as V3 };
  const a = v ? 0.6 : 0.56, b = v ? 0.4 : 0.44;
  const left = `polygon(0 0, ${a * 100}% 0, ${b * 100}% 100%, 0 100%)`;
  const right = `polygon(${a * 100}% 0, 100% 0, 100% 100%, ${b * 100}% 100%)`;
  const S = v ? 1 : 0.62;
  const chip = (t: string, bg: string, side: "l" | "r") => (
    <div style={{ position: "absolute", [side === "l" ? "left" : "right"]: 40 * S + 10, top: v ? 820 : 560, fontFamily: BODY, fontWeight: 900, fontSize: 54 * S, color: "#fff", background: bg, padding: "6px 22px", borderRadius: 16 }}>{t}</div>
  );
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ clipPath: left }}>
        <ThreeCanvas width={w} height={h} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <JamsilWorld st={st(true, cam)} />
        </ThreeCanvas>
        <AbsoluteFill style={{ background: "rgba(150,110,40,0.22)", mixBlendMode: "multiply" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: right }}>
        <ThreeCanvas width={w} height={h} shadows gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <JamsilWorld st={st(false, cam)} />
        </ThreeCanvas>
      </AbsoluteFill>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <line x1={a * w} y1={0} x2={b * w} y2={h} stroke="#000" strokeWidth={22 * S} />
        <line x1={a * w} y1={0} x2={b * w} y2={h} stroke="#fff" strokeWidth={10 * S} />
      </svg>
      <AbsoluteFill style={{ background: v ? "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 36%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.6) 100%)" : "linear-gradient(90deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 58%)" }} />
      {chip("조선", "#8a6a3a", "l")}
      {chip("지금", "#1f6feb", "r")}
      {v ? (
        <>
          <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 200, lineHeight: 1.05 }}>
            <Stroked color="#ffd60a" stroke={16}>잠실이</Stroked>
          </div>
          <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 170, lineHeight: 1.05 }}>
            <Stroked color="#ffffff" stroke={14}>섬이었다?</Stroked>
          </div>
          <Stamp x={610} y={600} size={1} />
          <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ fontFamily: TITLE, fontSize: 92, color: "#111", background: "#ffd60a", padding: "14px 40px", borderRadius: 24, boxShadow: "0 10px 0 rgba(0,0,0,0.45)", rotate: "-2deg" }}>석촌호수의 정체는?</div>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", top: 50, left: 50, fontFamily: TITLE, fontSize: 150, lineHeight: 1.05 }}>
            <Stroked color="#ffd60a" stroke={12}>잠실이</Stroked>
          </div>
          <div style={{ position: "absolute", top: 200, left: 50, fontFamily: TITLE, fontSize: 124, lineHeight: 1.05 }}>
            <Stroked color="#ffffff" stroke={11}>섬이었다?</Stroked>
          </div>
          <Stamp x={540} y={250} size={0.7} />
          <div style={{ position: "absolute", top: 420, left: 50, fontFamily: TITLE, fontSize: 60, color: "#111", background: "#ffd60a", padding: "10px 28px", borderRadius: 18, boxShadow: "0 8px 0 rgba(0,0,0,0.45)", rotate: "-2deg" }}>석촌호수의 정체는?</div>
        </>
      )}
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <div style={{ position: "absolute", left: x, top: y, rotate: "-12deg", scale: size, transformOrigin: "0 0" }}>
    <div style={{ fontFamily: TITLE, fontSize: 150, color: "#fff", background: "#e3202a", padding: "4px 36px 10px", borderRadius: 22, border: "10px solid #fff", boxShadow: "0 12px 0 rgba(0,0,0,0.45)", lineHeight: 1.1 }}>진짜!</div>
  </div>
);
