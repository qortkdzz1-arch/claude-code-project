import { Easing, interpolate } from "remotion";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
export const sp = (f: number, at: number, damping = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping }) });
export const RED = "#e8473a";
const NAVY = "#1d2b4f";
const WOOD = "#9a6a3c", WOOD_D = "#6e4826", PLASTER = "#f3ead8";
export const GROUND = 470;

// one carved woodblock (front view), mold: 0..1 green spots
export const Block: React.FC<{ x: number; y: number; w?: number; h?: number; mold?: number }> = ({ x, y, w = 34, h = 16, mold = 0 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={2} fill="#c79a5e" stroke={WOOD_D} strokeWidth={1.5} />
    <rect x={x - 3} y={y} width={4} height={h} fill={WOOD_D} />
    <rect x={x + w - 1} y={y} width={4} height={h} fill={WOOD_D} />
    {mold > 0 && [[0.3, 0.4, 5], [0.7, 0.6, 4], [0.5, 0.3, 3]].map(([a, b, r], i) => <circle key={i} cx={x + w * a} cy={y + h * b} r={r * mold} fill="#5f9e3c" opacity={0.85} />)}
  </g>
);

// shelves full of woodblocks between x0..x1, y0..y1
export const Shelves: React.FC<{ x0: number; x1: number; y0: number; y1: number; tiers?: number; mold?: number; reveal?: number }> = ({ x0, x1, y0, y1, tiers = 5, mold = 0, reveal = 1 }) => {
  const th = (y1 - y0) / tiers;
  const cols = Math.floor((x1 - x0 - 10) / 40);
  const out = [];
  let n = 0;
  const total = tiers * cols;
  for (let t = 0; t < tiers; t++) {
    const y = y1 - (t + 1) * th;
    out.push(<rect key={`s${t}`} x={x0} y={y + th - 4} width={x1 - x0} height={4} fill={WOOD_D} />);
    for (let c = 0; c < cols; c++) {
      n++;
      if (n / total > reveal) continue;
      out.push(<Block key={`${t}-${c}`} x={x0 + 8 + c * 40} y={y + th - 22} mold={mold} />);
    }
  }
  return (
    <g>
      <rect x={x0 - 6} y={y0} width={6} height={y1 - y0} fill={WOOD_D} />
      <rect x={x1} y={y0} width={6} height={y1 - y0} fill={WOOD_D} />
      {out}
    </g>
  );
};

// window with vertical lattice bars (살창)
const Sal: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#fff8e6" stroke={WOOD_D} strokeWidth={3} />
    {Array.from({ length: Math.floor(h / 9) }).map((_, i) => <rect key={i} x={x} y={y + 4 + i * 9} width={w} height={4} fill={WOOD} />)}
  </g>
);

// cross-section of the hall: front (south) wall on the left, back (north) wall on the right
export const Hall: React.FC<{ hlWin?: number; floor?: number; cutFloor?: number; mold?: number; shelves?: number }> = ({ hlWin = 0, floor = 0, cutFloor = 0, mold = 0, shelves = 1 }) => (
  <g>
    {/* ground and the floor layers under the hall */}
    <rect x={-60} y={GROUND} width={720} height={200} fill="#cdb68e" />
    <g opacity={cutFloor}>
      {[["#2b2b2b", "숯", 0, 22], ["#d9d6cb", "석회", 22, 20], ["#ffffff", "소금", 42, 16], ["#a8774a", "찰흙", 58, 30]].map(([c, , y, h], i) => (
        <rect key={i} x={90} y={GROUND + 6 + (y as number)} width={420} height={h as number} fill={c as string} stroke="#8a7458" strokeWidth={1} />
      ))}
      {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={100 + i * 26} cy={GROUND + 56} r={2.2} fill="#c9d6e0" />)}
    </g>
    {/* stone base */}
    <rect x={80} y={GROUND - 14} width={440} height={14} fill="#b8b2a6" stroke="#8d877b" strokeWidth={2} />
    {/* walls */}
    <rect x={100} y={250} width={26} height={206} fill={PLASTER} stroke={WOOD_D} strokeWidth={3} />
    <rect x={474} y={250} width={26} height={206} fill={PLASTER} stroke={WOOD_D} strokeWidth={3} />
    {/* windows: front = small top / big bottom, back = big top / small bottom */}
    <Sal x={100} y={268} w={26} h={30} />
    <Sal x={100} y={360} w={26} h={86} />
    <Sal x={474} y={262} w={26} h={86} />
    <Sal x={474} y={414} w={26} h={30} />
    {hlWin > 0 && (
      <g fill="none" stroke={RED} strokeWidth={5} opacity={hlWin}>
        <rect x={94} y={354} width={38} height={98} rx={6} />
        <rect x={468} y={256} width={38} height={98} rx={6} />
      </g>
    )}
    {/* posts and beams */}
    <rect x={126} y={240} width={348} height={14} fill={WOOD} />
    {[200, 300, 400].map((x) => <rect key={x} x={x - 6} y={240} width={12} height={216} fill={WOOD} opacity={0.35} />)}
    <g opacity={shelves}><Shelves x0={160} x1={440} y0={270} y1={452} /></g>
    {mold > 0 && <g />}
    {/* roof */}
    <path d="M20 262 Q60 250 110 236 L300 128 L490 236 Q540 250 580 262 L560 274 Q520 262 480 252 L300 150 L120 252 Q80 262 40 274Z" fill="#5d6670" stroke="#3a4048" strokeWidth={3} />
    {Array.from({ length: 14 }).map((_, i) => {
      const t = (i + 1) / 15, x = 40 + 520 * t;
      const y = x < 300 ? 262 - (x - 40) * 0.5 : 262 - (560 - x) * 0.5;
      return <line key={i} x1={x} y1={Math.max(140, y)} x2={x} y2={Math.max(150, y) + 10} stroke="#3a4048" strokeWidth={2} />;
    })}
    <rect x={292} y={118} width={16} height={14} fill="#3a4048" />
    <g opacity={floor} />
  </g>
);

// air path: in through the big low front window, around the stacks, out the big high back window
export const Air: React.FC<{ f: number; o?: number }> = ({ f, o = 1 }) => {
  const d = "M20 410 L120 405 Q200 440 300 440 Q420 440 440 360 Q450 300 500 300 L590 290";
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke="#5aaef0" strokeWidth={14} strokeLinecap="round" opacity={0.25} />
      <path d={d} fill="none" stroke="#1f7ad6" strokeWidth={6} strokeLinecap="round" strokeDasharray="20 16" strokeDashoffset={-f * 4} />
      <path d="M570 278 L594 290 L572 304" fill="none" stroke="#1f7ad6" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// humidity drops sinking into / rising out of the floor
export const Drops: React.FC<{ f: number; up?: boolean; o?: number }> = ({ f, up = false, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: 8 }).map((_, i) => {
      const t = ((f * 1.4 + i * 9) % 50) / 50;
      const y = up ? GROUND + 40 - t * 120 : GROUND - 80 + t * 120;
      return <path key={i} d={`M${130 + i * 46} ${y - 9} q7 10 0 15 q-7 -5 0 -15z`} fill="#5aaef0" opacity={Math.sin(t * Math.PI)} />;
    })}
  </g>
);

// modern concrete storehouse with air conditioner
export const Concrete: React.FC<{ mold: number; f: number }> = ({ mold, f }) => (
  <g>
    <rect x={-60} y={GROUND} width={720} height={200} fill="#c8ccd2" />
    <rect x={90} y={200} width={420} height={270} fill="#b9bec5" stroke="#7d848d" strokeWidth={5} />
    <rect x={110} y={220} width={380} height={236} fill="#e7eaee" />
    <rect x={80} y={188} width={440} height={16} fill="#9aa1aa" />
    {/* AC unit */}
    <g transform="translate(400 232)">
      <rect width={80} height={30} rx={6} fill="#fff" stroke="#7d848d" strokeWidth={3} />
      {[0, 1, 2].map((i) => <line key={i} x1={10} y1={22 + i * 0} x2={70} y2={22} stroke="#9aa1aa" strokeWidth={2} />)}
      {[0, 1, 2].map((i) => <path key={`a${i}`} d={`M${15 + i * 25} 36 q5 ${8 + (f % 10)} 0 16`} stroke="#9ad0f5" strokeWidth={3} fill="none" />)}
    </g>
    <Shelves x0={150} x1={450} y0={280} y1={452} tiers={4} mold={mold} />
    {mold > 0.3 && Array.from({ length: 10 }).map((_, i) => (
      <circle key={i} cx={130 + ((i * 47) % 340)} cy={232 + ((i * 31) % 40)} r={6 + 8 * mold} fill="#7fae5a" opacity={0.25 * mold} />
    ))}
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

export const BigNum: React.FC<{ text: string; s: number; y?: number; color?: string }> = ({ text, s, y = 60, color = RED }) => (
  <text x={300} y={y} textAnchor="middle" fontFamily="BlackHanSans" fontSize={80} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={s} transform={`translate(300 ${y}) scale(${0.7 + 0.3 * s}) translate(-300 ${-y})`}>{text}</text>
);

export { NAVY };
