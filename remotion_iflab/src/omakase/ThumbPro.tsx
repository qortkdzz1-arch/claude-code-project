import { AbsoluteFill, Img, staticFile } from "remotion";
import { TITLE } from "../brand";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
const P: React.FC<{ n: number; w: number; h: number; y?: number; s?: number }> = ({ n, w, h, y = 0.5, s = 1 }) => {
  const scale = Math.max(w / 1659, h / 2212) * s, iw = 1659 * scale, ih = 2212 * scale;
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative" }}>
      <Img src={staticFile(`omakase/photos/p${n}.jpg`)} style={{ position: "absolute", width: iw, height: ih, left: (w - iw) / 2, top: Math.min(0, Math.max(h - ih, h * 0.5 - ih * y)) }} />
    </div>
  );
};
const Stamp: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, color: "#ff2a1a", border: `${size * 0.1}px solid #ff2a1a`, borderRadius: size * 0.2, padding: `0 ${size * 0.3}px`, rotate: "-8deg", background: "rgba(255,255,255,0.9)" }}>{text}</div>
);
const A: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#000" }}>
      <P n={6} w={1280} h={720} y={0.45} s={1.0} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 55%, rgba(0,0,0,0) 75%)" }} />
      <div style={{ position: "absolute", left: 50, top: 110 }}>
        <Big color="#fff" size={110}>오마카세</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={80}>vs 파인다이닝</Big>
      </div>
      <div style={{ position: "absolute", left: 70, bottom: 90 }}><Stamp text="차이는?" size={90} /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#000" }}>
      <P n={6} w={1080} h={1920} y={0.5} s={1.0} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.2) 70%, rgba(0,0,0,0.7) 100%)" }} />
      <div style={{ position: "absolute", top: 180, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={150}>오마카세</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={110}>vs 파인다이닝</Big>
      </div>
      <div style={{ position: "absolute", top: 1500, width: "100%", display: "flex", justifyContent: "center" }}><Stamp text="차이는?" size={130} /></div>
    </AbsoluteFill>
  );
const B: React.FC<{ o: Orient }> = ({ o }) => {
  const lab = (t: string, c: string, fs: number) => <div style={{ fontFamily: TITLE, fontSize: fs, color: "#fff", background: c, padding: "2px 22px", borderRadius: 14, border: "5px solid #000", display: "inline-block" }}>{t}</div>;
  return o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", display: "flex", gap: 8 }}><P n={4} w={636} h={720} y={0.42} /><P n={7} w={636} h={720} y={0.45} /></div>
      <div style={{ position: "absolute", top: 24, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={96}>같은 말 아님!</Big></div>
      <div style={{ position: "absolute", bottom: 40, left: 40 }}>{lab("맡기면 오마카세", "#2f8a6e", 54)}</div>
      <div style={{ position: "absolute", bottom: 40, right: 40 }}>{lab("등급은 파인다이닝", "#b07a1e", 54)}</div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 440, display: "flex", flexDirection: "column", gap: 10 }}><P n={4} w={1080} h={730} y={0.42} /><P n={7} w={1080} h={730} y={0.45} /></div>
      <div style={{ position: "absolute", top: 110, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={110}>오마카세 vs</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={130}>파인다이닝</Big>
      </div>
      <div style={{ position: "absolute", top: 1080, left: 40 }}>{lab("맡기면 오마카세", "#2f8a6e", 64)}</div>
      <div style={{ position: "absolute", top: 1820, left: 40 }}>{lab("등급은 파인다이닝", "#b07a1e", 64)}</div>
    </AbsoluteFill>
  );
};
const N: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#000" }}>
      <P n={3} w={1280} h={720} y={0.48} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 60%, rgba(0,0,0,0) 80%)" }} />
      <div style={{ position: "absolute", left: 50, top: 140 }}>
        <Big color="#fff" size={100}>오마카세 뜻,</Big>
        <div style={{ height: 20 }} />
        <Big color="#ff2a1a" size={130}>알고 먹자</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#000" }}>
      <P n={3} w={1080} h={1920} y={0.5} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 40%)" }} />
      <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={130}>오마카세 뜻,</Big>
        <div style={{ height: 24 }} />
        <Big color="#ff2a1a" size={170}>알고 먹자</Big>
      </div>
    </AbsoluteFill>
  );
export const OmakaseThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <A o={o} /> : variant === "compare" ? <B o={o} /> : <N o={o} />;
