import { Easing, interpolate } from "remotion";
import { C } from "../brand";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const sp = (f: number, at: number, damping = 12) =>
  interpolate(f, [at, at + 14], [0, 1], { ...cl, easing: Easing.spring({ damping }) });
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);

const IRON = "#8b5a3c";
const IRON_D = "#5a3624";
const IRON_L = "#b07a55";

// half-width of the tower at height h (0 = ground, 560 = tip), concave like the real profile
const hw = (h: number) => {
  if (h >= 560) return 0;
  const t = h / 560;
  return 6 + 224 * Math.pow(1 - t, 2.6);
};

let uid = 0;
// Lattice iron tower drawn around its base center (0,0); grows upward to y=-560.
export const Tower: React.FC<{ x?: number; y?: number; s?: number; stretch?: number; tilt?: number; heat?: number }> = ({
  x = 300, y = 590, s = 1, stretch = 1, tilt = 0, heat = 0,
}) => {
  const id = `tw${uid++ % 1000}`;
  const pts: string[] = [];
  for (let h = 0; h <= 560; h += 10) pts.push(`${-hw(h)},${-h}`);
  for (let h = 560; h >= 0; h -= 10) pts.push(`${hw(h)},${-h}`);
  const outline = pts.join(" ");
  // platforms
  const plat = (h: number, extra: number, th: number) => (
    <rect x={-hw(h) - extra} y={-h - th} width={(hw(h) + extra) * 2} height={th} fill={IRON_D} stroke="#000" strokeWidth={4} />
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s} ${s * stretch})`}>
      <defs>
        <pattern id={`${id}p`} width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={22} height={22} fill={IRON_L} opacity={0.25} />
          <path d="M0 0 L0 22 M0 0 L22 0" stroke={IRON} strokeWidth={4} />
        </pattern>
        <mask id={`${id}m`}>
          <polygon points={outline} fill="#fff" />
          {/* base arch and the open gap between legs */}
          <path d="M-150 2 Q0 -230 150 2Z" fill="#000" />
          <path d="M-70 -140 Q0 -250 70 -140Z" fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <polygon points={outline} fill={`url(#${id}p)`} />
        {/* leg edges */}
        <polygon points={outline} fill="none" stroke={IRON_D} strokeWidth={10} />
        {/* horizontal bands */}
        {[60, 120, 200, 260, 340, 400, 460].map((h) => (
          <line key={h} x1={-hw(h)} y1={-h} x2={hw(h)} y2={-h} stroke={IRON_D} strokeWidth={4} />
        ))}
        {/* heat glow */}
        <polygon points={outline} fill={C.red} opacity={heat * 0.35} />
      </g>
      <path d="M-150 2 Q0 -230 150 2" fill="none" stroke="#000" strokeWidth={5} />
      <polygon points={outline} fill="none" stroke="#000" strokeWidth={4} mask={`url(#${id}m)`} />
      {plat(170, 18, 16)}
      {plat(330, 12, 13)}
      {plat(500, 6, 10)}
      {/* antenna */}
      <rect x={-3} y={-600} width={6} height={44} fill={IRON_D} stroke="#000" strokeWidth={2} />
      <circle cx={0} cy={-602} r={6} fill={C.red} stroke="#000" strokeWidth={2} />
    </g>
  );
};

export const Sun: React.FC<{ x: number; y: number; r?: number; f: number }> = ({ x, y, r = 54, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * 1.9} fill="#ffd54a" opacity={0.25} />
    <g transform={`rotate(${f * 1.2})`}>
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-r - 12} x2={0} y2={-r - 36} stroke={C.orange} strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 30})`} />
      ))}
    </g>
    <circle r={r} fill="#ffb02e" stroke="#000" strokeWidth={5} />
  </g>
);

export const Thermo: React.FC<{ x: number; y: number; v: number; s?: number }> = ({ x, y, v, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-18} y={0} width={36} height={230} rx={18} fill="#fff" stroke="#000" strokeWidth={5} />
    <rect x={-9} y={220 - v * 190} width={18} height={v * 190 + 10} fill={v > 0.5 ? C.red : "#3a8fd6"} />
    <circle cx={0} cy={250} r={30} fill={v > 0.5 ? C.red : "#3a8fd6"} stroke="#000" strokeWidth={5} />
  </g>
);

// Simple Paris ground: grass strip + river band
export const Ground: React.FC = () => (
  <g>
    <rect x={-100} y={585} width={800} height={60} fill="#8fd18a" stroke="#000" strokeWidth={4} />
    <path d="M-100 600 C100 590 300 615 700 598" fill="none" stroke="#5aa95a" strokeWidth={6} />
  </g>
);

// ---------- 1. 7,300 tons of iron ----------
export const Weight: React.FC<{ f: number }> = ({ f }) => {
  const n = Math.round(interpolate(f, [6, 40], [0, 7300], { ...cl, easing: Easing.out(Easing.cubic) }));
  return (
    <g>
      <Ground />
      <Tower x={210} s={0.95} />
      {/* stacked iron beams */}
      <g transform="translate(470 470)" opacity={sp(f, 4)}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${(i % 2) * 14 - 7} ${-i * 34})`}>
            <rect x={-95} y={0} width={190} height={28} fill="#7d8790" stroke="#000" strokeWidth={4} />
            <rect x={-95} y={10} width={190} height={8} fill="#5f6a73" />
          </g>
        ))}
      </g>
      <g transform="translate(470 300)">
        <rect x={-110} y={-52} width={220} height={92} rx={20} fill="#fff" stroke="#000" strokeWidth={6} />
        <text x={0} y={16} textAnchor="middle" fontSize={50} fontWeight={900} fill="#0e1b34">{n.toLocaleString()}t</text>
      </g>
    </g>
  );
};

// ---------- 2. iron grows when heated ----------
export const Expand: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const heat = interpolate(f, [10, dur - 20], [0, 1], { ...cl, easing: Easing.inOut(Easing.quad) });
  const len = 360 + heat * 70;
  return (
    <g>
      {/* bar */}
      <rect x={90} y={230} width={len} height={60} rx={8} fill={`rgb(${125 + heat * 110},${135 - heat * 60},${144 - heat * 100})`} stroke="#000" strokeWidth={6} />
      {/* atoms jiggling inside */}
      {Array.from({ length: 10 }).map((_, i) => {
        const j = Math.sin(f * (0.6 + heat) + i * 1.7) * (2 + heat * 7);
        return <circle key={i} cx={110 + i * (len - 40) / 9} cy={260 + j} r={9} fill="#fff" opacity={0.7} />;
      })}
      {/* original length marker */}
      <line x1={450} y1={200} x2={450} y2={320} stroke="#0e1b34" strokeWidth={5} strokeDasharray="10 8" />
      {/* growth arrow */}
      <g opacity={lin(f, 25, 35)}>
        <line x1={455} y1={340} x2={90 + len} y2={340} stroke={C.red} strokeWidth={8} />
        <path d={`M${80 + len} 328 L${94 + len} 340 L${80 + len} 352`} fill="none" stroke={C.red} strokeWidth={8} strokeLinejoin="round" />
      </g>
      {/* flames */}
      {[150, 260, 370].map((x, i) => {
        const fl = 1 + Math.sin(f / 2.5 + i) * 0.15;
        return (
          <path key={x} d={`M${x} 420 C${x - 34} ${380} ${x - 10} ${350 - 30 * fl} ${x} ${330 - 30 * fl} C${x + 10} ${350 - 30 * fl} ${x + 34} 380 ${x} 420Z`}
            fill={C.orange} stroke="#000" strokeWidth={4} opacity={0.3 + heat * 0.7} />
        );
      })}
      <Thermo x={530} y={360} v={0.2 + heat * 0.75} s={0.75} />
    </g>
  );
};

// ---------- ruler next to a tower ----------
export const Ruler: React.FC<{ x: number; top: number; bottom: number; mark?: number; label?: string; o?: number }> = ({ x, top, bottom, mark, label, o = 1 }) => (
  <g opacity={o}>
    <line x1={x} y1={top} x2={x} y2={bottom} stroke="#0e1b34" strokeWidth={5} />
    {Array.from({ length: 12 }).map((_, i) => {
      const y = bottom - ((bottom - top) * i) / 11;
      return <line key={i} x1={x} y1={y} x2={x + (i % 2 ? 14 : 26)} y2={y} stroke="#0e1b34" strokeWidth={4} />;
    })}
    {mark !== undefined && (
      <g>
        <line x1={x - 40} y1={mark} x2={x + 40} y2={mark} stroke={C.red} strokeWidth={6} />
        {label && <text x={x - 48} y={mark + 14} textAnchor="end" fontFamily="NotoSansKR" fontSize={40} fontWeight={900} fill={C.red} stroke="#fff" strokeWidth={8} paintOrder="stroke">{label}</text>}
      </g>
    )}
  </g>
);

// ---------- 3. winter: shrinks back ----------
export const Winter: React.FC<{ f: number }> = ({ f }) => {
  const k = interpolate(f, [10, 45], [1.07, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const tipY = 590 - 600 * 0.9 * k;
  return (
    <g>
      {Array.from({ length: 24 }).map((_, i) => (
        <circle key={i} cx={(i * 83 + f * (1 + (i % 3) * 0.6)) % 620 - 10} cy={(i * 47 + f * 3) % 600} r={5 + (i % 3) * 2} fill="#fff" stroke="#9cc8e8" strokeWidth={2} />
      ))}
      <Ground />
      <rect x={-100} y={580} width={800} height={14} fill="#fff" />
      <Tower x={280} s={0.9} stretch={k} />
      <Ruler x={470} top={40} bottom={590} mark={tipY} />
      <Thermo x={70} y={70} v={0.15} s={0.8} />
    </g>
  );
};

// ---------- 4. sun side grows: the tip leans away ----------
export const Lean: React.FC<{ f: number }> = ({ f }) => {
  const t = interpolate(f, [12, 60], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const tilt = t * 4; // exaggerated for visibility
  return (
    <g>
      <Sun x={70} y={110} r={46} f={f} />
      {/* rays hitting the left side */}
      {[0, 1, 2].map((i) => {
        const q = ((f + i * 10) % 30) / 30;
        return <line key={i} x1={110 + q * 100} y1={150 + i * 70 + q * 60} x2={140 + q * 100} y2={168 + i * 70 + q * 60} stroke={C.orange} strokeWidth={7} strokeLinecap="round" opacity={1 - q} />;
      })}
      <Ground />
      {/* ghost of the upright tower */}
      <g opacity={0.25}><Tower x={330} s={0.9} /></g>
      <Tower x={330} s={0.9} tilt={tilt} />
      {/* arc arrow at the tip */}
      <g opacity={lin(f, 40, 50)}>
        <path d="M330 30 Q370 20 400 46" fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" />
        <path d="M386 34 L402 48 L382 54" fill="none" stroke={C.red} strokeWidth={8} strokeLinejoin="round" />
      </g>
    </g>
  );
};
