import { Easing, interpolate } from "remotion";

// Great Pyramid side view / cross-section in a 600x600 viewBox.
// Proportions follow the real pyramid (146 m tall, 230 m base): 1 m ≈ 2.81 px.
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
export const sp = (f: number, at: number, damping = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping }) });

export const BASE = 500, APEX = 90, L = 30, R = 570, MID = 300;
const TRI = `${MID},${APEX} ${R},${BASE} ${L},${BASE}`;
const faceX = (y: number) => L + ((BASE - y) / (BASE - APEX)) * (MID - L);

const RED = "#e8473a";
const DARK = "#3b2a1a";

// chambers and passages (real layout, simplified)
const ENTR: [number, number] = [faceX(452), 452];
export const PASS = {
  descending: `M${ENTR[0]} ${ENTR[1]} L250 ${452 + (250 - ENTR[0]) * 0.5}`,
  ascending: `M120 ${452 + (120 - ENTR[0]) * 0.5} L210 436`,
  gallery: "M210 436 L286 398",
  queenPass: "M210 436 L288 436",
  kingPass: "M286 398 L292 378",
};
export const VOID = { x1: 204, y1: 412, x2: 284, y2: 372 }; // "Big Void" (ScanPyramids, 2017), ~30 m

export const Ground: React.FC = () => (
  <g>
    <path d="M-60 500 H660 V640 H-60Z" fill="#ecd29a" />
    <path d="M-60 500 Q90 486 200 500 T460 498 T660 500" fill="none" stroke="#d9b877" strokeWidth={3} />
  </g>
);

const Rows: React.FC<{ stroke: string; step?: number }> = ({ stroke, step = 16 }) => (
  <g stroke={stroke} strokeWidth={1.6}>
    {Array.from({ length: Math.ceil((BASE - APEX) / step) }).map((_, i) => {
      const y = BASE - i * step;
      const x0 = faceX(y), x1 = 2 * MID - x0;
      const joints = [];
      for (let x = x0 + ((i % 2) * 14) + 10; x < x1 - 6; x += 28) joints.push(<line key={x} x1={x} y1={y} x2={x} y2={y - step} />);
      return (
        <g key={i}>
          <line x1={x0} y1={y} x2={x1} y2={y} />
          {joints}
        </g>
      );
    })}
  </g>
);

// Outside view. reveal: 0..1 rows built from the bottom up. split: halves pulled apart.
export const Pyramid: React.FC<{ reveal?: number; split?: number; o?: number }> = ({ reveal = 1, split = 0, o = 1 }) => {
  const top = BASE - (BASE - APEX) * reveal;
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * split * 70} ${split * 10}) rotate(${side * split * 6} ${MID} ${BASE})`} opacity={o}>
      <clipPath id={`ph${side}`}>
        <rect x={side < 0 ? -100 : MID} y={top} width={400} height={600} />
      </clipPath>
      <g clipPath={`url(#ph${side})`}>
        <polygon points={TRI} fill={side < 0 ? "#f3dca6" : "#dcb877"} />
        <Rows stroke={side < 0 ? "#d8bb80" : "#c29d5c"} />
        <polygon points={TRI} fill="none" stroke="#9c7a43" strokeWidth={4} strokeLinejoin="round" />
      </g>
    </g>
  );
  return (
    <g>
      {half(-1)}
      {half(1)}
    </g>
  );
};

// Inside (cut face). hl: which rooms are highlighted, 0..1 each. faint: how dim the rooms are drawn.
export const Section: React.FC<{ hl?: [number, number, number]; faint?: number; draw?: number; voidOn?: number; f?: number }> = ({ hl = [0, 0, 0], faint = 1, draw = 1, voidOn = 0, f = 0 }) => {
  const dash = (len: number) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - draw) });
  const room = (on: number, el: React.ReactNode, k: string) => (
    <g key={k} opacity={faint}>
      {on > 0 && <g opacity={on} filter="url(#glow)">{el}</g>}
      {el}
    </g>
  );
  const glowA = 0.55 + 0.45 * Math.sin(f / 5);
  return (
    <g>
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <pattern id="cutStone" width="28" height="16" patternUnits="userSpaceOnUse">
          <rect width="28" height="16" fill="#e4c48a" />
          <path d="M0 16 H28 M14 0 V8 M0 8 H28 M0 8 V16 M28 8 V16" stroke="#cfa964" strokeWidth={1.4} fill="none" />
        </pattern>
      </defs>
      <polygon points={TRI} fill="url(#cutStone)" stroke="#9c7a43" strokeWidth={4} strokeLinejoin="round" />
      {/* passages */}
      <g fill="none" stroke={DARK} strokeLinecap="round" opacity={faint}>
        <path d={PASS.descending} strokeWidth={5} style={dash(240)} />
        <path d={PASS.ascending} strokeWidth={5} style={dash(110)} />
        <path d={PASS.gallery} strokeWidth={10} style={dash(90)} />
        <path d={PASS.queenPass} strokeWidth={4} style={dash(80)} />
        <path d={PASS.kingPass} strokeWidth={4} style={dash(30)} />
      </g>
      {/* rooms: 1 king's chamber (with relieving chambers), 2 queen's chamber, 3 subterranean chamber */}
      {room(hl[0], <g fill={hl[0] > 0 ? "#ffcf4a" : DARK}>
        <rect x={290} y={364} width={34} height={15} />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={290} y={356 - i * 7} width={34} height={3.5} />)}
        <path d="M288 322 L307 308 L326 322Z" />
      </g>, "k")}
      {room(hl[1], <path d="M288 440 H316 V428 L302 419 L288 428Z" fill={hl[1] > 0 ? "#ffcf4a" : DARK} />, "q")}
      {room(hl[2], <rect x={240} y={541} width={52} height={15} fill={hl[2] > 0 ? "#ffcf4a" : DARK} />, "s")}
      {/* the void */}
      {voidOn > 0 && (
        <g opacity={voidOn}>
          <line x1={VOID.x1} y1={VOID.y1} x2={VOID.x2} y2={VOID.y2} stroke="#5ad1ff" strokeWidth={26} strokeLinecap="round" opacity={0.5 * glowA} filter="url(#glow)" />
          <line x1={VOID.x1} y1={VOID.y1} x2={VOID.x2} y2={VOID.y2} stroke="#bff0ff" strokeWidth={12} strokeLinecap="round" />
          <line x1={VOID.x1} y1={VOID.y1} x2={VOID.x2} y2={VOID.y2} stroke="#1f7ad6" strokeWidth={12} strokeLinecap="round" strokeDasharray="6 8" opacity={0.8} />
        </g>
      )}
    </g>
  );
};

export const CutLine: React.FC<{ p: number }> = ({ p }) => {
  if (p <= 0) return null;
  const y = APEX - 40 + (BASE - APEX + 80) * p;
  return (
    <g>
      <line x1={MID} y1={APEX - 40} x2={MID} y2={y} stroke={RED} strokeWidth={6} strokeDasharray="16 10" />
      {p < 1 && (
        <g transform={`translate(${MID} ${y}) rotate(${p * 1440})`}>
          <circle r={26} fill="#cfd6de" stroke="#4b5563" strokeWidth={4} />
          {Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d="M0 -26 L6 -34 L10 -24Z" fill="#4b5563" transform={`rotate(${i * 30})`} />
          ))}
          <circle r={6} fill="#4b5563" />
        </g>
      )}
    </g>
  );
};

export const Label: React.FC<{ x: number; y: number; text: string; s: number; dx?: number; dy?: number; color?: string }> = ({ x, y, text, s, dx = 0, dy = -60, color = RED }) => {
  if (s <= 0) return null;
  const w = text.length * 26 + 34;
  return (
    <g opacity={Math.min(1, s * 1.5)}>
      <line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke={color} strokeWidth={4} />
      <circle cx={x} cy={y} r={7} fill={color} stroke="#fff" strokeWidth={3} />
      <g transform={`translate(${x + dx} ${y + dy - 24}) scale(${0.6 + 0.4 * s})`}>
        <rect x={-w / 2} y={-26} width={w} height={52} rx={10} fill={color} stroke="#fff" strokeWidth={4} />
        <text x={0} y={11} textAnchor="middle" fontFamily="BlackHanSans" fontSize={32} fill="#fff">{text}</text>
      </g>
    </g>
  );
};

// cosmic-ray muons falling through the pyramid toward a detector in the queen's chamber
export const Muons: React.FC<{ f: number; o?: number }> = ({ f, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: 22 }).map((_, i) => {
      const t = ((f * 1.3 + i * 37) % 70) / 70;
      const sx = 120 + ((i * 53) % 360);
      const x = sx + (302 - sx) * t, y = -40 + (430 - -40) * t;
      return (
        <g key={i}>
          <line x1={x - (302 - sx) * 0.08} y1={y - 40} x2={x} y2={y} stroke="#7c5cff" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
          <circle cx={x} cy={y} r={4} fill="#7c5cff" />
        </g>
      );
    })}
    <rect x={292} y={430} width={22} height={9} fill="#1f7ad6" stroke="#fff" strokeWidth={2} />
  </g>
);

export const Mystery: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {[[-30, -40, 0], [60, -55, 9], [20, -85, 18]].map(([dx, dy, d], i) => {
      const s = sp(f, d as number, 9);
      const bob = Math.sin((f + i * 10) / 8) * 4;
      return (
        <text key={i} x={244 + (dx as number)} y={392 + (dy as number) + bob} textAnchor="middle" fontFamily="BlackHanSans" fontSize={44 - i * 6} fill="#1f7ad6" stroke="#fff" strokeWidth={5} paintOrder="stroke" opacity={s}>?</text>
      );
    })}
  </g>
);
