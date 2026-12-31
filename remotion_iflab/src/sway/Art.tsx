import { Easing, interpolate } from "remotion";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
export const sp = (f: number, at: number, damping = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping }) });
export const RED = "#e8473a";
const NAVY = "#1d2b4f";
export const GROUND = 560;

export const Ground: React.FC<{ shake?: number }> = ({ shake = 0 }) => (
  <g transform={`translate(${shake} 0)`}>
    <rect x={-80} y={GROUND} width={760} height={120} fill="#cfd8c4" />
    <rect x={-80} y={GROUND} width={760} height={8} fill="#a9b79a" />
    {[60, 150, 450, 540].map((x, i) => (
      <rect key={i} x={x - 30} y={GROUND - 60 - (i % 2) * 40} width={60} height={60 + (i % 2) * 40} fill="#dfe6ee" stroke="#9aa6b3" strokeWidth={3} />
    ))}
  </g>
);

// Skyscraper made of floor bands. bend: top offset in px (curves like a reed: offset ∝ height²).
// rigid: stone look. cut: show the top floors cut open with the damper ball. ball: ball offset (px).
export const Tower: React.FC<{ bend?: number; rigid?: boolean; tilt?: number; cut?: number; ball?: number; ballK?: number; x?: number; s?: number }> = ({ bend = 0, rigid = false, tilt = 0, cut = 0, ball = 0, ballK = 1, x = 300, s = 1 }) => {
  const N = 30, H = 15, W = 120;
  const off = (i: number) => bend * Math.pow(i / N, 2);
  const bands = [];
  for (let i = 0; i < N; i++) {
    const y0 = GROUND - i * H, y1 = y0 - H;
    const a = off(i), b = off(i + 1);
    const w = W - (i > 24 ? (i - 24) * 4 : 0);
    const wn = W - (i + 1 > 24 ? (i + 1 - 24) * 4 : 0);
    const inside = cut > 0 && i >= 23 && i <= 27;
    const fill = rigid ? (i % 2 ? "#a6a09a" : "#b5afa8") : inside ? "#2b3442" : i % 2 ? "#6fb3e8" : "#8cc6f0";
    bands.push(
      <polygon key={i} points={`${x - w / 2 + a},${y0} ${x + w / 2 + a},${y0} ${x + wn / 2 + b},${y1} ${x - wn / 2 + b},${y1}`} fill={fill} stroke={rigid ? "#7d766f" : "#4b7fb0"} strokeWidth={1.5} opacity={inside ? 0.25 + 0.75 * (1 - cut) * 0 + 1 * cut : 1} />,
    );
    if (!rigid && !inside && i % 1 === 0)
      for (let k = 1; k < 4; k++) {
        const xx = x - w / 2 + (w * k) / 4;
        bands.push(<line key={`${i}-${k}`} x1={xx + a} y1={y0} x2={xx + b - (w - wn) * (k / 4 - 0.5)} y2={y1} stroke="#d9efff" strokeWidth={1.2} opacity={0.7} />);
      }
  }
  const top = off(N), ty = GROUND - N * H;
  // damper ball hanging from floor 27, centre of floors 23-26
  const hx = x + off(27.5), hy = GROUND - 27.5 * H;
  const bx = x + off(24.5) + Math.max(-38, Math.min(38, ball)), by = GROUND - 24 * H;
  return (
    <g transform={`rotate(${tilt} ${x} ${GROUND}) translate(${x} ${GROUND}) scale(${s}) translate(${-x} ${-GROUND})`}>
      {bands}
      <path d={`M${x - 36 + top} ${ty} L${x + 36 + top} ${ty} L${x + top} ${ty - 34}Z`} fill={rigid ? "#8f8881" : "#4b7fb0"} />
      <line x1={x + top} y1={ty - 34} x2={x + top * 1.05} y2={ty - 80} stroke={NAVY} strokeWidth={4} />
      {cut > 0 && (
        <g opacity={cut}>
          {[-14, 14].map((d) => <line key={d} x1={hx + d} y1={hy} x2={bx + d * 0.4} y2={by} stroke="#d6dde5" strokeWidth={3} />)}
          <circle cx={bx} cy={by} r={34 * ballK} fill="url(#gold)" stroke="#8a6a12" strokeWidth={3} />
          <defs>
            <radialGradient id="gold" cx="35%" cy="35%">
              <stop offset="0%" stopColor="#fff3b0" />
              <stop offset="45%" stopColor="#f2c230" />
              <stop offset="100%" stopColor="#a9810f" />
            </radialGradient>
          </defs>
        </g>
      )}
    </g>
  );
};

// position of the damper ball on screen (for labels)
export const ballPos = (bend: number, ball: number, x = 300) => ({ x: x + bend * Math.pow(24.5 / 30, 2) + ball, y: GROUND - 24 * 15 });

export const Wind: React.FC<{ f: number; o?: number; y0?: number }> = ({ f, o = 1, y0 = 90 }) => (
  <g opacity={o} stroke="#7aa7c7" strokeWidth={6} fill="none" strokeLinecap="round">
    {[0, 1, 2, 3].map((i) => {
      const x = ((f * 9 + i * 70) % 300) - 120;
      const y = y0 + i * 60;
      return <path key={i} d={`M${x} ${y} h90 q30 0 30 -22 q0 -18 -18 -18`} />;
    })}
  </g>
);

export const Crack: React.FC<{ x: number; y: number; p: number; flip?: boolean }> = ({ x, y, p, flip }) => {
  if (p <= 0) return null;
  const s = flip ? -1 : 1;
  const pts = [[0, 0], [14, -12], [8, -30], [26, -44], [22, -66], [40, -80]];
  const n = Math.max(2, Math.ceil(pts.length * p));
  const d = pts.slice(0, n).map(([dx, dy], i) => `${i ? "L" : "M"}${x + s * dx} ${y + dy}`).join(" ");
  return <path d={d} fill="none" stroke="#1b1b1b" strokeWidth={4} strokeLinejoin="round" />;
};

export const Reed: React.FC<{ f: number; x: number }> = ({ f, x }) => {
  const b = 30 * Math.sin(f / 9);
  return (
    <g stroke="#5c9a3c" strokeWidth={6} fill="none" strokeLinecap="round">
      {[-14, 0, 14].map((d, i) => (
        <path key={i} d={`M${x + d} ${GROUND} Q${x + d + b * 0.3} ${GROUND - 90} ${x + d + b} ${GROUND - 170 + i * 12}`} />
      ))}
      <ellipse cx={x + b} cy={GROUND - 176} rx={8} ry={20} fill="#a07a3e" stroke="none" transform={`rotate(${b * 0.6} ${x + b} ${GROUND - 176})`} />
    </g>
  );
};

export const Ruler: React.FC<{ x: number; y: number; w: number; label: string; o?: number }> = ({ x, y, w, label, o = 1 }) => (
  <g opacity={o}>
    <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke={RED} strokeWidth={5} />
    <line x1={x - w / 2} y1={y - 14} x2={x - w / 2} y2={y + 14} stroke={RED} strokeWidth={5} />
    <line x1={x + w / 2} y1={y - 14} x2={x + w / 2} y2={y + 14} stroke={RED} strokeWidth={5} />
    <text x={x} y={y - 22} textAnchor="middle" fontFamily="BlackHanSans" fontSize={38} fill={RED} stroke="#fff" strokeWidth={8} paintOrder="stroke">{label}</text>
  </g>
);

export const Label: React.FC<{ x: number; y: number; text: string; s: number; dx?: number; dy?: number; color?: string }> = ({ x, y, text, s, dx = 0, dy = -60, color = RED }) => {
  if (s <= 0) return null;
  const w = text.length * 28 + 36;
  return (
    <g opacity={Math.min(1, s * 1.5)}>
      <line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke={color} strokeWidth={4} />
      <circle cx={x} cy={y} r={8} fill={color} stroke="#fff" strokeWidth={3} />
      <g transform={`translate(${x + dx} ${y + dy - 26}) scale(${0.6 + 0.4 * s})`}>
        <rect x={-w / 2} y={-28} width={w} height={56} rx={12} fill={color} stroke="#fff" strokeWidth={4} />
        <text x={0} y={12} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill="#fff">{text}</text>
      </g>
    </g>
  );
};

export const Typhoon: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(${-f * 6})`} opacity={0.85}>
    {[0, 120, 240].map((a) => (
      <path key={a} d="M0 0 C30 -10 50 -40 40 -70" fill="none" stroke="#7aa7c7" strokeWidth={12} strokeLinecap="round" transform={`rotate(${a})`} />
    ))}
    <circle r={12} fill="#7aa7c7" />
  </g>
);
