import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Blueprint, C, Header, Stroked, TITLE } from "./brand";
import { Captions, Word } from "./Captions";
import words from "../public/hook_words.json";

const W = words as Word[];
const at = (text: string) => (W.find((w) => w.text.includes(text))!.startMs / 1000) * 30;

const spring = (frame: number, from: number, dur = 30) =>
  interpolate(frame, [from, from + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping: 14 }),
  });

// Leaning Tower of Pisa, drawn upright; rotated around its base.
const Pisa: React.FC<{ x: number; base: number; h: number; w: number; angle: number }> = ({ x, base, h, w, angle }) => {
  const tiers = 7;
  return (
    <g transform={`translate(${x} ${base}) rotate(${angle})`}>
      <rect x={-w / 2 + w * 0.12} y={-h} width={w * 0.76} height={h * 0.1} fill={C.stone} stroke="#786e5a" strokeWidth={3} />
      <rect x={-w / 2} y={-h * 0.92} width={w} height={h * 0.92} rx={6} fill={C.stone} stroke="#786e5a" strokeWidth={3} />
      {Array.from({ length: tiers }).map((_, i) => {
        const ty = -h * 0.92 + (i * h * 0.92) / tiers;
        const th = (h * 0.92) / tiers;
        return (
          <g key={i}>
            <line x1={-w / 2} x2={w / 2} y1={ty} y2={ty} stroke={C.stoneDark} strokeWidth={4} />
            {Array.from({ length: 5 }).map((__, k) => {
              const ax = -w / 2 + (w * (k + 0.5)) / 5;
              return <rect key={k} x={ax - w * 0.032} y={ty + th * 0.25} width={w * 0.064} height={th * 0.62} rx={w * 0.032} fill={C.stoneDark} />;
            })}
          </g>
        );
      })}
      <ellipse cx={0} cy={0} rx={w * 0.65} ry={10} fill="#000" opacity={0.25} />
    </g>
  );
};

// Capital Gate: a curved tower whose lean grows with height; `lean` 0..1 animates it.
const cgPath = (x: number, base: number, h: number, w: number, lean: number) => {
  const off = (u: number) => (u < 0.25 ? 0 : lean * 0.268 * h * Math.pow((u - 0.25) / 0.75, 1.25));
  const half = (u: number) => w * (0.5 + 0.12 * Math.sin(Math.PI * u));
  const n = 40;
  const L: string[] = [];
  const R: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const y = base - u * h;
    L.push(`${x + off(u) - half(u)},${y}`);
    R.unshift(`${x + off(u) + half(u)},${y}`);
  }
  return `M${L.join(" L")} L${R.join(" L")} Z`;
};

const CapitalGate: React.FC<{ x: number; base: number; h: number; w: number; lean: number }> = (p) => {
  const d = cgPath(p.x, p.base, p.h, p.w, p.lean);
  return (
    <g>
      <defs>
        <clipPath id="cg">
          <path d={d} />
        </clipPath>
        <pattern id="diagrid" width={70} height={110} patternUnits="userSpaceOnUse" patternTransform={`skewX(${-p.lean * 14})`}>
          <path d="M0 0 L35 55 L70 0 M0 110 L35 55 L70 110" fill="none" stroke="#d2ecff" strokeWidth={3.5} />
        </pattern>
        <linearGradient id="glass" x1="0" x2="1">
          <stop offset="0" stopColor="#2f78b8" />
          <stop offset="0.55" stopColor={C.glass} />
          <stop offset="1" stopColor="#7cc4f0" />
        </linearGradient>
      </defs>
      <path d={d} fill="url(#glass)" />
      <rect x={0} y={0} width={1080} height={1920} fill="url(#diagrid)" clipPath="url(#cg)" opacity={0.9} />
      <path d={d} fill="none" stroke={C.white} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={p.x} cy={p.base} rx={p.w * 0.9} ry={12} fill="#000" opacity={0.25} />
    </g>
  );
};

const Arc: React.FC<{ x: number; base: number; r: number; angle: number; color: string }> = ({ x, base, r, angle, color }) => {
  const a = (angle * Math.PI) / 180;
  const ex = x + r * Math.sin(a);
  const ey = base - r * Math.cos(a);
  return (
    <g stroke={color} fill="none" strokeLinecap="round">
      <line x1={x} y1={base} x2={x} y2={base - r * 1.15} strokeWidth={4} strokeDasharray="12 10" />
      <line x1={x} y1={base} x2={x + r * 1.15 * Math.sin(a)} y2={base - r * 1.15 * Math.cos(a)} strokeWidth={5} />
      <path d={`M${x} ${base - r} A${r} ${r} 0 0 1 ${ex} ${ey}`} strokeWidth={10} />
    </g>
  );
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tilt = spring(frame, 0.15 * fps, 1.1 * fps);
  const stampAt = at("절대");
  const stamp = spring(frame, stampAt, 0.45 * fps);
  const deg = Math.round(interpolate(frame, [0.2 * fps, 1.4 * fps], [0, 18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const base = 1540;
  return (
    <AbsoluteFill
      style={{
        scale: interpolate(frame, [0, 192], [1, 1.03]),
      }}
    >
      <Blueprint />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={60} x2={940} y1={base} y2={base} stroke={C.white} strokeWidth={5} />
        <Pisa x={270} base={base} h={600} w={170} angle={4 * tilt} />
        <CapitalGate x={690} base={base} h={820} w={160} lean={tilt} />
        <Arc x={270} base={base} r={190} angle={4 * tilt} color={C.yellow} />
        <Arc x={690} base={base} r={270} angle={18 * tilt} color={C.red} />
      </svg>
      <Header series="건축 미스터리" />
      {/* big keyword (≈ y 640): numbers, not the caption words */}
      <div style={{ position: "absolute", top: 300, width: 940, textAlign: "center", fontFamily: TITLE }}>
        <Stroked color={C.yellow} stroke={10} style={{ fontSize: 150 }}>4°</Stroked>
        <Stroked color={C.white} stroke={10} style={{ fontSize: 90, margin: "0 30px" }}>vs</Stroked>
        <Stroked color={C.red} stroke={10} style={{ fontSize: 190 }}>{deg}°</Stroked>
      </div>
      <div
        style={{
          position: "absolute",
          top: 560,
          left: 520,
          fontFamily: TITLE,
          fontSize: 92,
          color: C.red,
          background: "rgba(255,255,255,0.95)",
          border: `12px solid ${C.red}`,
          borderRadius: 28,
          padding: "8px 30px",
          rotate: "-8deg",
          opacity: stamp > 0 ? 1 : 0,
          scale: interpolate(frame, [stampAt, stampAt + 0.45 * fps], [2.2, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 12 }),
          }),
        }}
      >
        안 무너짐?!
      </div>
      <Captions words={W} y={990} />
      <Audio src={staticFile("hook.mp3")} />
    </AbsoluteFill>
  );
};
