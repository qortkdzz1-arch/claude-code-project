import { AbsoluteFill } from "remotion";
import { Stroked, TITLE } from "../brand";
import { Bg } from "../attract/Attract";

// Thumbnail: crossed-out "3" calendar page, "새해 결심 작심삼일?" + "아님!" + teaser
export const ResolutionThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  const v = variant === "v";
  const S = v ? 1 : 0.62;
  const page = (
    <div style={{ position: "absolute", left: v ? 250 : 760, top: v ? 620 : 150, width: 580 * S, height: 640 * S, borderRadius: 34 * S, background: "#fff", boxShadow: "0 20px 40px rgba(0,0,0,0.45)", overflow: "hidden", rotate: "-4deg" }}>
      <div style={{ height: 170 * S, background: "#ff5a4a", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITLE, fontSize: 90 * S, color: "#fff" }}>2027 · 1월</div>
      <div style={{ textAlign: "center", fontFamily: TITLE, fontSize: 340 * S, color: "#222", lineHeight: 1.3 }}>3</div>
      <svg width={580 * S} height={640 * S} style={{ position: "absolute", inset: 0 }}>
        <line x1={60 * S} y1={220 * S} x2={520 * S} y2={600 * S} stroke="#ff5a4a" strokeWidth={40 * S} strokeLinecap="round" />
        <line x1={520 * S} y1={220 * S} x2={60 * S} y2={600 * S} stroke="#ff5a4a" strokeWidth={40 * S} strokeLinecap="round" />
      </svg>
    </div>
  );
  const stamp = (x: number, y: number, s: number) => (
    <div style={{ position: "absolute", left: x, top: y, rotate: "-12deg", scale: s, transformOrigin: "0 0" }}>
      <div style={{ fontFamily: TITLE, fontSize: 150, color: "#fff", background: "#e3202a", padding: "4px 36px 10px", borderRadius: 22, border: "10px solid #fff", boxShadow: "0 12px 0 rgba(0,0,0,0.45)", lineHeight: 1.1 }}>아님!</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Bg />
      {page}
      {v ? (
        <>
          <div style={{ position: "absolute", top: 160, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 130 }}>
            <Stroked color="#ffffff" stroke={12}>새해 결심</Stroked>
          </div>
          <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", fontFamily: TITLE, fontSize: 190 }}>
            <Stroked color="#ffd60a" stroke={16}>작심삼일?</Stroked>
          </div>
          {stamp(620, 1120, 1)}
          <div style={{ position: "absolute", top: 1420, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ fontFamily: TITLE, fontSize: 86, color: "#111", background: "#7ee081", padding: "14px 40px", borderRadius: 24, boxShadow: "0 10px 0 rgba(0,0,0,0.45)", rotate: "-2deg" }}>지키는 사람의 비결</div>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", top: 60, left: 50, fontFamily: TITLE, fontSize: 90 }}>
            <Stroked color="#ffffff" stroke={9}>새해 결심</Stroked>
          </div>
          <div style={{ position: "absolute", top: 170, left: 44, fontFamily: TITLE, fontSize: 140 }}>
            <Stroked color="#ffd60a" stroke={12}>작심삼일?</Stroked>
          </div>
          {stamp(500, 330, 0.6)}
          <div style={{ position: "absolute", top: 440, left: 50, fontFamily: TITLE, fontSize: 58, color: "#111", background: "#7ee081", padding: "10px 28px", borderRadius: 18, rotate: "-2deg", boxShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>지키는 사람의 비결</div>
        </>
      )}
    </AbsoluteFill>
  );
};
