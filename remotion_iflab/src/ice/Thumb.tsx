import { AbsoluteFill } from "remotion";
import { Blueprint, C, Stroked, TITLE } from "../brand";
import { SectionAir } from "./Art";

const Art: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 600 600">
    <SectionAir f={60} />
  </svg>
);

export const IceThumb: React.FC<{ variant: "v" | "h" }> = ({ variant }) => {
  if (variant === "v") {
    return (
      <AbsoluteFill>
        <Blueprint />
        <div style={{ position: "absolute", top: 230, width: 1080, textAlign: "center", fontFamily: TITLE, lineHeight: 1.05 }}>
          <Stroked color={C.white} stroke={12} style={{ fontSize: 104 }}>냉장고 없던 조선,</Stroked>
          <br />
          <Stroked color={C.white} stroke={12} style={{ fontSize: 104 }}>한여름에</Stroked>
          <br />
          <Stroked color={C.yellow} stroke={18} style={{ fontSize: 230 }}>얼음을?</Stroked>
        </div>
        <div style={{ position: "absolute", top: 860, left: 140 }}>
          <Art w={800} />
        </div>
        <div style={{ position: "absolute", top: 1640, width: 1080, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: TITLE, fontSize: 76, color: "#fff", background: C.red, padding: "14px 50px", borderRadius: 60, border: "6px solid #000" }}>
            비밀은 이 창고!
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Blueprint />
      <div style={{ position: "absolute", top: 70, left: 70, fontFamily: TITLE, lineHeight: 1.05 }}>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 80 }}>냉장고 없던 조선</Stroked>
        <br />
        <Stroked color={C.white} stroke={10} style={{ fontSize: 80 }}>한여름에</Stroked>
        <br />
        <Stroked color={C.yellow} stroke={16} style={{ fontSize: 190 }}>얼음을?</Stroked>
      </div>
      <div style={{ position: "absolute", top: 570, left: 70, fontFamily: TITLE, fontSize: 60, color: "#fff", background: C.red, padding: "8px 36px", borderRadius: 50, border: "5px solid #000" }}>
        비밀은 이 창고!
      </div>
      <div style={{ position: "absolute", top: 120, left: 700 }}>
        <Art w={540} />
      </div>
    </AbsoluteFill>
  );
};
