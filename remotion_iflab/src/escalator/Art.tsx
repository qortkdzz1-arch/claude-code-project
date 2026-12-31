import { Easing, interpolate } from "remotion";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
export const sp = (f: number, at: number, damping = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping }) });
export const RED = "#e8473a";
const STEEL = "#c9d0d8", STEEL_D = "#8e98a3", YEL = "#ffcc00";

// ---------- perspective view looking up the escalator ----------
// x of the left/right step edge at depth t (0 = near/bottom, 1 = far/top)
const Y0 = 600, Y1 = 90;
const yAt = (t: number) => Y0 + (Y1 - Y0) * (1 - Math.pow(1 - t, 1.6));
const halfW = (t: number) => 210 - 150 * t;

export const Escalator: React.FC<{ f: number; brushHL?: number; lines?: number; feet?: number; noBrush?: boolean }> = ({ f, brushHL = 0, lines = 0, feet = 0, noBrush }) => {
  const steps = [];
  const N = 14, ph = (f * 0.02) % 1;
  for (let i = N; i >= 0; i--) {
    const t0 = (i - ph) / N, t1 = (i + 1 - ph) / N;
    if (t1 <= 0 || t0 >= 1) continue;
    const a = Math.max(0, t0), b = Math.min(1, t1);
    const ya = yAt(a), yb = yAt(b);
    const ha = halfW(a), hb = halfW(b);
    const riser = (yb - ya) * 0.35;
    steps.push(
      <g key={i}>
        <polygon points={`${300 - ha},${ya} ${300 + ha},${ya} ${300 + hb},${yb} ${300 - hb},${yb}`} fill="#5b636d" />
        <polygon points={`${300 - ha},${ya} ${300 + ha},${ya} ${300 + ha},${ya + riser * 0} ${300 - ha},${ya}`} fill="#3d434a" />
        {Array.from({ length: 9 }).map((_, k) => {
          const u = (k + 1) / 10;
          return <line key={k} x1={300 - ha + 2 * ha * u} y1={ya} x2={300 - hb + 2 * hb * u} y2={yb} stroke="#747d88" strokeWidth={1.5} />;
        })}
        <line x1={300 - ha} y1={ya} x2={300 + ha} y2={ya} stroke={YEL} strokeWidth={Math.max(2, 7 * (1 - a))} />
        {lines > 0 && (
          <g opacity={lines}>
            <line x1={300 - ha + 10 * (1 - a)} y1={ya} x2={300 - hb + 10 * (1 - b)} y2={yb} stroke={YEL} strokeWidth={8 * (1 - a) + 2} />
            <line x1={300 + ha - 10 * (1 - a)} y1={ya} x2={300 + hb - 10 * (1 - b)} y2={yb} stroke={YEL} strokeWidth={8 * (1 - a) + 2} />
          </g>
        )}
      </g>,
    );
  }
  const side = (s: number) => {
    const edge = (t: number) => 300 + s * halfW(t);
    const pts = (off: number) => Array.from({ length: 11 }).map((_, k) => { const t = k / 10; return `${edge(t) + s * off * (1 - 0.7 * t)},${yAt(t)}`; });
    return (
      <g key={s}>
        {/* skirt panel */}
        <polygon points={[...pts(0), ...pts(70).reverse()].join(" ")} fill={STEEL} stroke={STEEL_D} strokeWidth={2} transform="translate(0 0)" />
        {/* brush strip along the skirt */}
        {!noBrush && (
          <g>
            {brushHL > 0 && <polyline points={Array.from({ length: 11 }).map((_, k) => { const t = k / 10; return `${edge(t) - s * 8 * (1 - 0.7 * t)},${yAt(t) - 16 * (1 - 0.7 * t)}`; }).join(" ")} fill="none" stroke={RED} strokeWidth={26} strokeLinecap="round" opacity={0.35 * brushHL} />}
            {Array.from({ length: 60 }).map((_, k) => {
              const t = k / 60;
              const x = edge(t) + s * 2, y = yAt(t) - 16 * (1 - 0.7 * t);
              const len = 30 * (1 - 0.7 * t);
              return <line key={k} x1={x} y1={y} x2={x - s * len} y2={y + 4 * (1 - t)} stroke={brushHL > 0.5 ? "#b3261e" : "#1b1b1b"} strokeWidth={Math.max(2, 6 * (1 - t))} strokeLinecap="round" />;
            })}
          </g>
        )}
        {/* glass balustrade + handrail */}
        <polygon points={[...pts(70), ...pts(120).reverse()].join(" ")} fill="#bfe3f7" opacity={0.55} />
        <polyline points={pts(118).join(" ")} fill="none" stroke="#1b1b1b" strokeWidth={16} strokeLinecap="round" opacity={0.95} />
      </g>
    );
  };
  return (
    <g>
      <rect x={-60} y={Y0} width={720} height={80} fill="#d5d9de" />
      <polygon points={`${300 - 230},${Y0} ${300 + 230},${Y0} ${300 + 240},${Y0 + 30} ${300 - 240},${Y0 + 30}`} fill="#b7bdc4" />
      {steps}
      {side(-1)}
      {side(1)}
      {feet > 0 && (
        <g opacity={feet}>
          {[-60, 40].map((dx, i) => (
            <g key={i} transform={`translate(${300 + dx} 470)`}>
              <ellipse cx={10} cy={30} rx={32} ry={14} fill="rgba(0,0,0,0.2)" />
              <path d="M-14 26 Q-16 -10 6 -14 Q30 -16 32 20 Q34 34 8 34 Q-12 34 -14 26Z" fill={i ? "#ff7eb6" : "#ff7eb6"} stroke="#c2477f" strokeWidth={3} />
            </g>
          ))}
          <g transform="translate(300 380)">
            <text textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill="#2f9e44" stroke="#fff" strokeWidth={7} paintOrder="stroke">안쪽 OK</text>
          </g>
        </g>
      )}
    </g>
  );
};

// ---------- close-up cross-section (front view): step on the left, skirt wall on the right ----------
export const GAP = { x0: 440, x1: 452, top: 400 };
export const Section: React.FC<{ f: number; brush?: number; brushHL?: number; shoeX?: number; pull?: number; rub?: number; shoe?: number }> = ({ f, brush = 1, brushHL = 0, shoeX = 200, pull = 0, rub = 0, shoe = 1 }) => {
  const rx = rub > 0 ? Math.sin(f / 3) * 22 * rub : 0;
  const x = shoeX + rx;
  return (
    <g>
      <rect x={-60} y={0} width={720} height={620} fill="#eef2f6" />
      {/* step tread with cleats, moving */}
      <rect x={40} y={GAP.top} width={GAP.x0 - 40} height={40} fill="#5b636d" />
      {Array.from({ length: 20 }).map((_, i) => <rect key={i} x={46 + i * 20} y={GAP.top} width={10} height={40} fill="#6f7883" />)}
      <rect x={40} y={GAP.top - 6} width={GAP.x0 - 40} height={8} fill={YEL} />
      <rect x={40} y={GAP.top + 40} width={GAP.x0 - 40} height={160} fill="#444a51" />
      {/* the gap */}
      <rect x={GAP.x0} y={GAP.top - 6} width={GAP.x1 - GAP.x0} height={220} fill="#111" />
      {/* skirt wall */}
      <rect x={GAP.x1} y={120} width={110} height={500} fill={STEEL} stroke={STEEL_D} strokeWidth={3} />
      <rect x={GAP.x1 + 110} y={120} width={60} height={500} fill="#bfe3f7" opacity={0.6} />
      {/* brush */}
      {brush > 0 && (
        <g opacity={brush}>
          {Array.from({ length: 26 }).map((_, i) => {
            const push = Math.max(0, x + 72 - (GAP.x1 - 86));
            const bend = Math.min(30, push * 0.8);
            const y0 = 336 + i * 1.6;
            return <line key={i} x1={GAP.x1} y1={y0} x2={GAP.x1 - 86 + bend} y2={y0 + (i % 3) * 2 - 2 + bend * 0.3} stroke={brushHL > 0 ? (i % 2 ? RED : "#b3261e") : i % 2 ? "#1b1b1b" : "#3a3a3a"} strokeWidth={3.5} strokeLinecap="round" />;
          })}
          <rect x={GAP.x1 - 6} y={330} width={20} height={52} rx={5} fill="#2a2a2a" />
        </g>
      )}
      {/* rubber clog (front view) */}
      {shoe > 0 && (
        <g transform={`translate(${x} ${GAP.top - 6})`} opacity={shoe}>
          {pull > 0 && (
            <path d={`M${GAP.x0 - x - 6} -18 L${GAP.x1 - x} -18 L${GAP.x1 - x - 2} ${40 + 120 * pull} L${GAP.x0 - x + 2} ${40 + 120 * pull}Z`} fill="#ff7eb6" stroke="#c2477f" strokeWidth={2} />
          )}
          <path d="M-70 0 Q-74 -70 0 -80 Q70 -84 72 -10 L72 0Z" fill="#ff7eb6" stroke="#c2477f" strokeWidth={4} />
          {[-40, -12, 16, 44].map((hx) => <circle key={hx} cx={hx} cy={-46} r={7} fill="#e05596" />)}
          <rect x={-74} y={-8} width={148} height={10} rx={4} fill="#e05596" />
          <path d="M-60 -78 Q0 -120 60 -78" fill="none" stroke="#e05596" strokeWidth={9} />
        </g>
      )}
      {pull > 0.3 && (
        <circle cx={GAP.x0 + 6} cy={GAP.top + 10} r={40 + 10 * Math.sin(f / 3)} fill="none" stroke={RED} strokeWidth={6} opacity={0.8} />
      )}
    </g>
  );
};

export const MoveArrow: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <g transform={`translate(${x} ${y})`} opacity={0.9}>
    {[0, 1, 2].map((i) => {
      const o = ((f / 6 + i) % 3) / 3;
      return <path key={i} d={`M${-20 + i * 26} -18 L${0 + i * 26} 0 L${-20 + i * 26} 18`} fill="none" stroke="#1f7ad6" strokeWidth={8} strokeLinecap="round" opacity={1 - o * 0.7} />;
    })}
  </g>
);

export const XMark: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={44} fill={RED} stroke="#fff" strokeWidth={6} />
    <path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
  </g>
);

export const Shield: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -50 L40 -34 Q40 20 0 50 Q-40 20 -40 -34Z" fill="#2f9e44" stroke="#fff" strokeWidth={6} />
    <path d="M-16 0 L-4 13 L18 -12" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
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
