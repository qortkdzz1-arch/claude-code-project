import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { Stroked, TITLE } from "../brand";

// Thumbnail: tuna | uni split, "오마카세 = 고급 식당?" + "아님!" stamp + teaser
export const OmakaseThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  const { width: w, height: h } = useVideoConfig();
  const v = variant === "v";
  const a = v ? 0.62 : 0.58, b = v ? 0.38 : 0.42;
  const img = (name: string, clip: string, pos: string) => (
    <AbsoluteFill style={{ clipPath: clip }}>
      <Img src={staticFile(`omakase/${name}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: "contrast(1.08) saturate(1.15)" }} />
    </AbsoluteFill>
  );
  const S = v ? 1 : 0.6;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {img("tuna", `polygon(0 0, ${a * 100}% 0, ${b * 100}% 100%, 0 100%)`, v ? "30% 50%" : "50% 60%")}
      {img("uni", `polygon(${a * 100}% 0, 100% 0, 100% 100%, ${b * 100}% 100%)`, v ? "60% 50%" : "50% 55%")}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <line x1={a * w} y1={0} x2={b * w} y2={h} stroke="#000" strokeWidth={22 * S} />
        <line x1={a * w} y1={0} x2={b * w} y2={h} stroke="#fff" strokeWidth={10 * S} />
      </svg>
      <AbsoluteFill style={{ background: v ? "linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.65) 100%)" : "linear-gradient(90deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 60%)" }} />
      {v ? (
        <>
          <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 170, lineHeight: 1.05 }}>
            <Stroked color="#ffffff" stroke={14}>오마카세 =</Stroked>
          </div>
          <div style={{ position: "absolute", top: 360, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 190, lineHeight: 1.05 }}>
            <Stroked color="#ffd60a" stroke={16}>고급 식당?</Stroked>
          </div>
          <Stamp x={600} y={590} size={1} />
          <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ fontFamily: TITLE, fontSize: 90, color: "#111", background: "#ffd60a", padding: "14px 40px", borderRadius: 24, boxShadow: "0 10px 0 rgba(0,0,0,0.45)", rotate: "-2deg" }}>진짜 뜻은 따로 있다</div>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", top: 50, left: 50, fontFamily: TITLE, fontSize: 120, lineHeight: 1.05 }}>
            <Stroked color="#ffffff" stroke={10}>오마카세 =</Stroked>
          </div>
          <div style={{ position: "absolute", top: 185, left: 46, fontFamily: TITLE, fontSize: 140, lineHeight: 1.05 }}>
            <Stroked color="#ffd60a" stroke={12}>고급 식당?</Stroked>
          </div>
          <Stamp x={560} y={290} size={0.62} />
          <div style={{ position: "absolute", top: 430, left: 50, fontFamily: TITLE, fontSize: 58, color: "#111", background: "#ffd60a", padding: "10px 28px", borderRadius: 18, boxShadow: "0 8px 0 rgba(0,0,0,0.45)", rotate: "-2deg" }}>진짜 뜻은 따로 있다</div>
        </>
      )}
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => (
  <div style={{ position: "absolute", left: x, top: y, rotate: "-12deg", scale: size, transformOrigin: "0 0" }}>
    <div style={{ fontFamily: TITLE, fontSize: 150, color: "#fff", background: "#e3202a", padding: "4px 36px 10px", borderRadius: 22, border: "10px solid #fff", boxShadow: "0 12px 0 rgba(0,0,0,0.45)", lineHeight: 1.1 }}>아님!</div>
  </div>
);
