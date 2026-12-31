import { AbsoluteFill } from "remotion";
import { C, LightBg, Stroked, TITLE } from "../brand";
import { COPPER, Statue } from "./Art";

const Pair: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.75} viewBox="0 0 800 600">
    <g transform="translate(-60 0)"><Statue age={0} shine={1} f={20} /></g>
    <g transform="translate(330 60) scale(0.9)"><Statue age={1} f={20} /></g>
  </svg>
);

export const LibertyThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  if (variant === "v") {
    return (
      <AbsoluteFill>
        <LightBg />
        <div style={{ position: "absolute", top: 220, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
          <Stroked color={C.white} stroke={12} style={{ fontSize: 96 }}>만약 자유의 여신상이</Stroked>
          <br />
          <Stroked color={COPPER} stroke={18} style={{ fontSize: 200 }}>이 색이라면?</Stroked>
        </div>
        <div style={{ position: "absolute", top: 720, left: 40 }}>
          <Pair w={1000} />
        </div>
        <div style={{ position: "absolute", top: 1560, width: 1080, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: TITLE, fontSize: 76, color: "#fff", background: C.red, padding: "14px 50px", borderRadius: 60, border: "6px solid #000" }}>
            반전 주의!
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <LightBg />
      <div style={{ position: "absolute", top: 80, left: 60, fontFamily: TITLE, lineHeight: 1.05 }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 76 }}>만약 자유의 여신상이</Stroked>
        <br />
        <Stroked color={COPPER} stroke={16} style={{ fontSize: 132 }}>이 색이라면?</Stroked>
      </div>
      <div style={{ position: "absolute", top: 520, left: 60, fontFamily: TITLE, fontSize: 64, color: "#fff", background: C.red, padding: "8px 36px", borderRadius: 50, border: "5px solid #000" }}>
        반전 주의!
      </div>
      <div style={{ position: "absolute", top: 230, left: 770 }}>
        <Pair w={500} />
      </div>
    </AbsoluteFill>
  );
};
