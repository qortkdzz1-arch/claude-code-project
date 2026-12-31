import { AbsoluteFill, useVideoConfig } from "remotion";
import { BODY, Stroked, TITLE } from "../brand";
import { Bg, Figure } from "./Attract";

// Thumbnail: man silhouette with four arrows (키 / 어깨 / 피지컬 / 얼굴), "1순위는?", teaser
// tag box position (x, y), arrow start (lx, ly) and target on the body (tx, ty)
const tags = (v: boolean) =>
  v
    ? [
        { t: "얼굴", c: "#ff6fa8", x: 740, y: 560, lx: 740, ly: 600, tx: 610, ty: 660 },
        { t: "어깨", c: "#ffb347", x: 90, y: 700, lx: 250, ly: 740, tx: 410, ty: 775 },
        { t: "피지컬", c: "#7ee081", x: 760, y: 900, lx: 760, ly: 940, tx: 600, ty: 930 },
        { t: "키", c: "#5ad2ff", x: 120, y: 1240, lx: 230, ly: 1280, tx: 470, ty: 1330 },
      ]
    : [
        { t: "얼굴", c: "#ff6fa8", x: 1110, y: 90, lx: 1110, ly: 120, tx: 1040, ty: 122 },
        { t: "어깨", c: "#ffb347", x: 740, y: 400, lx: 820, ly: 400, tx: 905, ty: 200 },
        { t: "피지컬", c: "#7ee081", x: 1100, y: 290, lx: 1100, ly: 320, tx: 1040, ty: 305 },
        { t: "키", c: "#5ad2ff", x: 760, y: 560, lx: 840, ly: 585, tx: 975, ty: 600 },
      ];
export const AttractThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  const { width: w, height: h } = useVideoConfig();
  const v = variant === "v";
  return (
    <AbsoluteFill>
      <Bg />
      <Figure x={v ? 540 : 1000} base={v ? 1480 : 700} h={v ? 900 : 640} shoulder={1.2} color="#5ad2ff" />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {tags(v).map((g) => (
          <line key={g.t} x1={g.lx} y1={g.ly} x2={g.tx} y2={g.ty} stroke={g.c} strokeWidth={v ? 8 : 5} />
        ))}
      </svg>
      {tags(v).map((g) => (
        <div key={g.t} style={{ position: "absolute", left: g.x, top: g.y, fontFamily: TITLE, fontSize: v ? 72 : 48, color: "#111", background: g.c, padding: v ? "6px 26px" : "4px 18px", borderRadius: 18 }}>{g.t}</div>
      ))}
      {v ? (
        <>
          <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 100 }}>
            <Stroked color="#ffffff" stroke={10}>여자가 남자 볼 때</Stroked>
          </div>
          <div style={{ position: "absolute", top: 290, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 200 }}>
            <Stroked color="#ffd60a" stroke={16}>1순위는?</Stroked>
          </div>
          <div style={{ position: "absolute", top: 1560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ fontFamily: TITLE, fontSize: 84, color: "#fff", background: "#e3202a", padding: "12px 40px", borderRadius: 24, rotate: "-2deg", boxShadow: "0 10px 0 rgba(0,0,0,0.45)" }}>연구 결과는 의외</div>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", top: 60, left: 50, fontFamily: TITLE, fontSize: 64 }}>
            <Stroked color="#ffffff" stroke={8}>여자가 남자 볼 때</Stroked>
          </div>
          <div style={{ position: "absolute", top: 150, left: 44, fontFamily: TITLE, fontSize: 130 }}>
            <Stroked color="#ffd60a" stroke={12}>1순위는?</Stroked>
          </div>
          <div style={{ position: "absolute", top: 340, left: 50, fontFamily: TITLE, fontSize: 56, color: "#fff", background: "#e3202a", padding: "8px 26px", borderRadius: 18, rotate: "-2deg" }}>연구 결과는 의외</div>
          <div style={{ position: "absolute", top: 640, left: 50, fontFamily: BODY, fontWeight: 700, fontSize: 22, color: "rgba(255,255,255,0.6)" }}> </div>
        </>
      )}
    </AbsoluteFill>
  );
};
