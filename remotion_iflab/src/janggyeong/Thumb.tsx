import { AbsoluteFill } from "remotion";
import { C, LightBg, Stroked, TITLE } from "../brand";
import { Air, Hall, Label } from "./Art";

const Art: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 600 600" style={{ fontFamily: "NotoSansKR", overflow: "visible" }}>
    <Hall hlWin={1} />
    <Air f={8} />
    <Label x={300} y={160} text="8만 장 · 500년" s={1} dx={0} dy={-60} />
  </svg>
);

export const JanggyeongThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  if (variant === "v") {
    return (
      <AbsoluteFill>
        <LightBg />
        <div style={{ position: "absolute", top: 210, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
          <Stroked color={C.white} stroke={12} style={{ fontSize: 92 }}>500년 동안 안 썩은</Stroked>
          <br />
          <Stroked color={C.yellow} stroke={16} style={{ fontSize: 130 }}>나무판의 비밀</Stroked>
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
        <Stroked color={C.white} stroke={10} style={{ fontSize: 60 }}>500년 동안 안 썩은</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 100 }}>나무판의</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={14} style={{ fontSize: 100 }}>비밀</Stroked>
      </div>
      <div style={{ position: "absolute", top: 60, left: 690 }}>
        <Art w={600} />
      </div>
    </AbsoluteFill>
  );
};
