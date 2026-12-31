import { AbsoluteFill } from "remotion";
import { C, LightBg, Stroked, TITLE } from "../brand";
import { Crack, Label, Stress, Wall, Win } from "./Art";

const Art: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 600 600" style={{ fontFamily: "NotoSansKR", overflow: "visible" }}>
    <Wall />
    <Win r={4} f={40} />
    <Stress k={1} f={0} />
    <Crack x={420} y={135} p={1} />
  </svg>
);

export const WindowThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  if (variant === "v") {
    return (
      <AbsoluteFill>
        <LightBg />
        <div style={{ position: "absolute", top: 210, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
          <Stroked color={C.white} stroke={12} style={{ fontSize: 92 }}>만약 비행기 창문이</Stroked>
          <br />
          <Stroked color={C.yellow} stroke={16} style={{ fontSize: 150 }}>네모라면?</Stroked>
        </div>
        <div style={{ position: "absolute", top: 640, left: 90 }}>
          <Art w={900} />
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <LightBg />
      <div style={{ position: "absolute", top: 90, left: 60, fontFamily: TITLE, lineHeight: 1.05 }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 64 }}>만약 비행기 창문이</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 120 }}>네모라면?</Stroked>
      </div>
      <div style={{ position: "absolute", top: 60, left: 690 }}>
        <Art w={600} />
      </div>
    </AbsoluteFill>
  );
};
