import { AbsoluteFill } from "remotion";
import { C, LightBg, Stroked, TITLE } from "../brand";
import { Hanok, Protractor, Sun } from "./Art";

const Art: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 600 600" style={{ fontFamily: "NotoSansKR", overflow: "visible" }}>
    <g transform="translate(-40 0)">
    <Hanok />
    <Sun a={76} f={4} rays={0.9} label="여름" showArc={false} />
    <Sun a={29} f={4} label="겨울" showArc={false} />
    <Protractor s={1} />
    </g>
  </svg>
);

export const CheomaThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  if (variant === "v") {
    return (
      <AbsoluteFill>
        <LightBg />
        <div style={{ position: "absolute", top: 210, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
          <Stroked color={C.white} stroke={12} style={{ fontSize: 104 }}>한옥 처마가</Stroked>
          <br />
          <Stroked color={C.yellow} stroke={16} style={{ fontSize: 130 }}>긴 진짜 이유</Stroked>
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
        <Stroked color={C.white} stroke={10} style={{ fontSize: 76 }}>한옥 처마가</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 100 }}>긴 진짜</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 100 }}>이유</Stroked>
      </div>
      <div style={{ position: "absolute", top: 60, left: 690 }}>
        <Art w={600} />
      </div>
    </AbsoluteFill>
  );
};
