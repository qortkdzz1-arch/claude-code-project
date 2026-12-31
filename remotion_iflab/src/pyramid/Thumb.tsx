import { AbsoluteFill } from "remotion";
import { C, LightBg, Stroked, TITLE } from "../brand";
import { Ground, Label, Section, VOID } from "./Art";

const Art: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 600 600" style={{ fontFamily: "NotoSansKR", overflow: "visible" }}>
    <Ground />
    <Section voidOn={1} f={8} hl={[1, 0, 0]} />
    <Label x={(VOID.x1 + VOID.x2) / 2} y={(VOID.y1 + VOID.y2) / 2} text="정체불명 빈 공간" s={1} dx={-40} dy={-200} />
  </svg>
);

export const PyramidThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  if (variant === "v") {
    return (
      <AbsoluteFill>
        <LightBg />
        <div style={{ position: "absolute", top: 210, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
          <Stroked color={C.white} stroke={12} style={{ fontSize: 100 }}>만약 피라미드를</Stroked>
          <br />
          <Stroked color={C.yellow} stroke={16} style={{ fontSize: 140 }}>반으로 자르면?</Stroked>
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
        <Stroked color={C.white} stroke={10} style={{ fontSize: 80 }}>만약 피라미드를</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 112 }}>반으로</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 112 }}>자르면?</Stroked>
      </div>
      <div style={{ position: "absolute", top: 60, left: 690 }}>
        <Art w={600} />
      </div>
    </AbsoluteFill>
  );
};
