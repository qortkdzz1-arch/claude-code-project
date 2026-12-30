import { AbsoluteFill, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { BODY, Stroked, TITLE } from "../brand";
import { FilmGrade } from "../kit/realism";
import { BState, BusanWorld } from "./BusanScene";

// Thumbnail: 1910 brick station (left, warm) | 2004 glass station (right), "부산역, 원래 여기 아니었다?" + "진짜!" + teaser
type V3 = [number, number, number];
const st = (old: boolean, cam: { pos: V3; look: V3 }): BState => ({
  cam,
  era: old ? 1 : 4,
  oldStation: old ? 1 : 0,
  fire: 0,
  burnt: 0,
  newStation: old ? 0 : 1,
  glass: old ? 0 : 1,
  town: old ? 1 : 0,
  mid: old ? 0 : 1,
  high: old ? 0 : 1,
  hillside: old ? 0 : 1,
  cranes: old ? 0 : 1,
  train: { kind: old ? 0 : 2, z: old ? 0 : -8 },
});

export const BusanThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  const { width: w, height: h } = useVideoConfig();
  const v = variant === "v";
  const camOld = { pos: [-8, 6, 4] as V3, look: [-2.5, 0.6, -7] as V3 };
  const camNew = { pos: [-15, 7.5, -10] as V3, look: [-4, 1.3, -16.5] as V3 };
  const a = v ? 0.6 : 0.56, b = v ? 0.4 : 0.44;
  const left = `polygon(0 0, ${a * 100}% 0, ${b * 100}% 100%, 0 100%)`;
  const right = `polygon(${a * 100}% 0, 100% 0, 100% 100%, ${b * 100}% 100%)`;
  const S = v ? 1 : 0.62;
  const chip = (t: string, bg: string, side: "l" | "r") => (
    <div style={{ position: "absolute", [side === "l" ? "left" : "right"]: 40 * S + 10, top: v ? 1180 : 600, fontFamily: BODY, fontWeight: 900, fontSize: 54 * S, color: "#fff", background: bg, padding: "6px 22px", borderRadius: 16 }}>{t}</div>
  );
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ clipPath: left }}>
        <FilmGrade warm={0.85}>
          <ThreeCanvas width={w} height={h} shadows flat gl={{ antialias: false, preserveDrawingBuffer: true }}>
            <BusanWorld st={st(true, camOld)} />
          </ThreeCanvas>
        </FilmGrade>
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: right }}>
        <FilmGrade warm={0.1}>
          <ThreeCanvas width={w} height={h} shadows flat gl={{ antialias: false, preserveDrawingBuffer: true }}>
            <BusanWorld st={st(false, camNew)} />
          </ThreeCanvas>
        </FilmGrade>
      </AbsoluteFill>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <line x1={a * w} y1={0} x2={b * w} y2={h} stroke="#000" strokeWidth={22 * S} />
        <line x1={a * w} y1={0} x2={b * w} y2={h} stroke="#fff" strokeWidth={10 * S} />
      </svg>
      <AbsoluteFill style={{ background: v ? "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 36%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.6) 100%)" : "linear-gradient(90deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0) 58%)" }} />
      {chip("1910", "#8a4a35", "l")}
      {chip("지금", "#1f9a4a", "r")}
      {v ? (
        <>
          <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 200, lineHeight: 1.05 }}>
            <Stroked color="#ffd60a" stroke={16}>부산역,</Stroked>
          </div>
          <div style={{ position: "absolute", top: 390, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 120, lineHeight: 1.1 }}>
            <Stroked color="#ffffff" stroke={12}>원래 여기 아니었다?</Stroked>
          </div>
          <Stamp x={600} y={560} size={0.9} />
          <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ fontFamily: TITLE, fontSize: 88, color: "#fff", background: "#c8321e", padding: "14px 40px", borderRadius: 24, boxShadow: "0 10px 0 rgba(0,0,0,0.45)", rotate: "-2deg" }}>불타 버린 첫 역사</div>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", top: 50, left: 50, fontFamily: TITLE, fontSize: 150, lineHeight: 1.05 }}>
            <Stroked color="#ffd60a" stroke={12}>부산역,</Stroked>
          </div>
          <div style={{ position: "absolute", top: 210, left: 50, fontFamily: TITLE, fontSize: 84, lineHeight: 1.1 }}>
            <Stroked color="#ffffff" stroke={9}>원래 여기 아니었다?</Stroked>
          </div>
          <Stamp x={560} y={300} size={0.62} />
          <div style={{ position: "absolute", top: 420, left: 50, fontFamily: TITLE, fontSize: 58, color: "#fff", background: "#c8321e", padding: "10px 28px", borderRadius: 18, boxShadow: "0 8px 0 rgba(0,0,0,0.45)", rotate: "-2deg" }}>불타 버린 첫 역사</div>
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
