import { AbsoluteFill } from "remotion";
import { C, LightBg, Stroked, TITLE } from "../brand";
import { Ground, Ruler, Sun, Tower } from "./Art";

const Art: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 600 600" style={{ fontFamily: "NotoSansKR", overflow: "visible" }}>
    <Sun x={90} y={110} r={50} f={10} />
    <Ground />
    <Tower x={290} s={0.9} stretch={1.07} heat={0.5} />
    <Ruler x={470} top={30} bottom={590} mark={590 - 600 * 0.9 * 1.07} label="+15cm" />
  </svg>
);

export const EiffelThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  if (variant === "v") {
    return (
      <AbsoluteFill>
        <LightBg />
        <div style={{ position: "absolute", top: 210, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
          <Stroked color={C.white} stroke={12} style={{ fontSize: 100 }}>만약 에펠탑이</Stroked>
          <br />
          <Stroked color={C.yellow} stroke={16} style={{ fontSize: 130 }}>여름마다</Stroked>
          <br />
          <Stroked color={C.yellow} stroke={16} style={{ fontSize: 130 }}>키가 큰다면?</Stroked>
        </div>
        <div style={{ position: "absolute", top: 760, left: 120 }}>
          <Art w={840} />
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <LightBg />
      <div style={{ position: "absolute", top: 90, left: 60, fontFamily: TITLE, lineHeight: 1.05 }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 80 }}>만약 에펠탑이</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 108 }}>여름마다</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 108 }}>키가 큰다면?</Stroked>
      </div>
      <div style={{ position: "absolute", top: 60, left: 690 }}>
        <Art w={600} />
      </div>
    </AbsoluteFill>
  );
};
