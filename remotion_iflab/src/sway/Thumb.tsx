import { AbsoluteFill } from "remotion";
import { C, LightBg, Stroked, TITLE } from "../brand";
import { Ground, Label, Tower } from "./Art";

const Art: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 600 600" style={{ fontFamily: "NotoSansKR", overflow: "visible" }}>
    <Ground />
    <Tower bend={45} cut={1} ball={-38} />
    <Label x={300} y={200} text="660톤 쇠공" s={1} dx={160} dy={180} />
  </svg>
);

export const SwayThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  if (variant === "v") {
    return (
      <AbsoluteFill>
        <LightBg />
        <div style={{ position: "absolute", top: 210, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
          <Stroked color={C.white} stroke={12} style={{ fontSize: 100 }}>튼튼한 빌딩은</Stroked>
          <br />
          <Stroked color={C.yellow} stroke={16} style={{ fontSize: 140 }}>안 흔들린다?</Stroked>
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
        <Stroked color={C.white} stroke={10} style={{ fontSize: 76 }}>튼튼한 빌딩은</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 104 }}>안 흔들린다?</Stroked>
        <br />
        <Stroked color={C.red} stroke={14} style={{ fontSize: 96 }}>정반대!</Stroked>
      </div>
      <div style={{ position: "absolute", top: 60, left: 690 }}>
        <Art w={600} />
      </div>
    </AbsoluteFill>
  );
};
