import { AbsoluteFill, Img, staticFile } from "remotion";
import { TITLE } from "../brand";

type Variant = "circle" | "compare" | "number";
type Orient = "h" | "v";
const Big: React.FC<{ children: React.ReactNode; color: string; size: number }> = ({ children, color, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 1.0, color, WebkitTextStroke: `${size * 0.16}px #000`, paintOrder: "stroke fill", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))", whiteSpace: "nowrap" }}>{children}</div>
);
// crop the 1080x1920 plate around the site (y ≈ 750..1400)
const Plate: React.FC<{ src: string; w: number; h: number; focusY?: number; zoom?: number }> = ({ src, w, h, focusY = 1050, zoom = 1 }) => {
  const scale = Math.max(w / 1080, h / 1920) * zoom;
  const iw = 1080 * scale, ih = 1920 * scale;
  return (
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", width: iw, height: ih, left: (w - iw) / 2, top: Math.min(0, Math.max(h - ih, h / 2 - focusY * scale)) }} />
    </div>
  );
};
const Stamp: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <div style={{ fontFamily: TITLE, fontSize: size, color: "#ff2a1a", border: `${size * 0.1}px solid #ff2a1a`, borderRadius: size * 0.2, padding: `0 ${size * 0.3}px`, rotate: "-8deg", background: "rgba(255,255,255,0.85)" }}>{text}</div>
);
const Split: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", display: "flex", gap: 8 }}>
        <Plate src="ddp/plate_old.png" w={636} h={720} zoom={1.9} focusY={1060} />
        <Plate src="ddp/plate_new.png" w={636} h={720} zoom={1.9} focusY={1060} />
      </div>
      <div style={{ position: "absolute", top: 24, width: "100%", display: "flex", justifyContent: "center" }}><Big color="#ffd400" size={104}>DDP 자리, 원래는?</Big></div>
      <div style={{ position: "absolute", bottom: 40, left: 40 }}><Big color="#fff" size={80}>1985</Big></div>
      <div style={{ position: "absolute", bottom: 40, right: 40 }}><Big color="#fff" size={80}>지금</Big></div>
      <div style={{ position: "absolute", top: 330, left: 590, fontSize: 120 }}>➡️</div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 440, display: "flex", flexDirection: "column", gap: 10 }}>
        <Plate src="ddp/plate_old.png" w={1080} h={730} zoom={1.25} focusY={1060} />
        <Plate src="ddp/plate_new.png" w={1080} h={730} zoom={1.25} focusY={1060} />
      </div>
      <div style={{ position: "absolute", top: 100, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>동대문 DDP 자리</Big>
        <div style={{ height: 14 }} />
        <Big color="#ffd400" size={150}>원래는?</Big>
      </div>
      <div style={{ position: "absolute", top: 1080, left: 40 }}><Big color="#fff" size={90}>1985</Big></div>
      <div style={{ position: "absolute", top: 1820, left: 40 }}><Big color="#fff" size={90}>지금</Big></div>
    </AbsoluteFill>
  );
const DigT: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <Plate src="ddp/plate_dig.png" w={1280} h={720} zoom={1.25} focusY={1000} />
      <div style={{ position: "absolute", top: 40, left: 50 }}>
        <Big color="#fff" size={96}>운동장 땅속에서</Big>
        <div style={{ height: 16 }} />
        <Big color="#ffd400" size={120}>나온 것은?</Big>
      </div>
      <div style={{ position: "absolute", bottom: 60, right: 60 }}><Stamp text="충격 발굴" size={90} /></div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 520 }}><Plate src="ddp/plate_dig.png" w={1080} h={1400} zoom={1.4} focusY={1060} /></div>
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>운동장 땅속에서</Big>
        <div style={{ height: 20 }} />
        <Big color="#ffd400" size={150}>나온 것은?</Big>
      </div>
      <div style={{ position: "absolute", top: 1500, width: "100%", display: "flex", justifyContent: "center" }}><Stamp text="충격 발굴" size={120} /></div>
    </AbsoluteFill>
  );
const Years: React.FC<{ o: Orient }> = ({ o }) =>
  o === "h" ? (
    <AbsoluteFill style={{ background: "#111" }}>
      <Plate src="ddp/plate_new.png" w={1280} h={720} zoom={1.25} focusY={1000} />
      <div style={{ position: "absolute", top: 50, left: 50 }}>
        <Big color="#fff" size={90}>82년 운동장이</Big>
        <div style={{ height: 16 }} />
        <Big color="#ff2a1a" size={130}>사라졌다</Big>
      </div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{ background: "#111" }}>
      <div style={{ position: "absolute", top: 520 }}><Plate src="ddp/plate_new.png" w={1080} h={1400} zoom={1.4} focusY={1060} /></div>
      <div style={{ position: "absolute", top: 140, width: "100%", textAlign: "center" }}>
        <Big color="#fff" size={120}>82년 운동장이</Big>
        <div style={{ height: 20 }} />
        <Big color="#ff2a1a" size={170}>사라졌다</Big>
      </div>
    </AbsoluteFill>
  );
export const DdpThumbPro: React.FC<{ variant: Variant; o: Orient }> = ({ variant, o }) =>
  variant === "circle" ? <Split o={o} /> : variant === "compare" ? <DigT o={o} /> : <Years o={o} />;
