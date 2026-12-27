import { Easing, interpolate } from "remotion";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
export const sp = (f: number, at: number, damping = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping }) });
export const RED = "#e8473a";
const WOOD = "#9a6a3c", WOOD_D = "#6e4826", PLASTER = "#f3ead8";

// Hanok cross-section. South (front) is on the left.
export const FLOOR = 440, GROUND = 470;
export const POST = { x: 250, top: 290 }; // front post: base (250,440), top (250,290)
export const BACK = 490;
// eave tip: the line post-base → eave tip makes 30° with the post
export const TIP = { x: POST.x - (FLOOR - 285) * Math.tan((30 * Math.PI) / 180), y: 285 };
const D2R = Math.PI / 180;

// sunlight entering under the eave for sun altitude a (deg); returns how far the lit floor reaches
export const litEnd = (a: number) => {
  const t = Math.tan(a * D2R);
  const xe = TIP.x + (FLOOR - TIP.y) / t; // where the ray grazing the eave tip lands
  const xl = POST.x + (FLOOR - (POST.top + 10)) / t; // ray grazing the lintel
  return Math.min(xe, xl, BACK);
};

export const Hanok: React.FC<{ s?: number; x?: number; y?: number; dry?: number; open?: boolean }> = ({ s = 1, x = 0, y = 0, open = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={GROUND} width={760} height={140} fill="#d8c7a3" />
    {/* stone platform (기단) */}
    <rect x={215} y={FLOOR} width={310} height={GROUND - FLOOR} fill="#c4bdb0" stroke="#8d877b" strokeWidth={3} />
    {[0, 1, 2].map((i) => <line key={i} x1={215 + i * 103} y1={FLOOR} x2={215 + i * 103} y2={GROUND} stroke="#8d877b" strokeWidth={2} />)}
    {/* room */}
    <rect x={POST.x} y={POST.top} width={BACK - POST.x} height={FLOOR - POST.top} fill={PLASTER} />
    <rect x={POST.x} y={FLOOR - 12} width={BACK - POST.x} height={12} fill="#d9b887" />
    {/* back wall with a small window */}
    <rect x={BACK - 14} y={POST.top} width={14} height={FLOOR - POST.top} fill="#e6dcc6" stroke={WOOD_D} strokeWidth={2} />
    {/* front door frame (open) */}
    {!open && <rect x={POST.x} y={POST.top + 10} width={14} height={FLOOR - POST.top - 10} fill="#efe3c6" stroke={WOOD_D} strokeWidth={2} />}
    {/* posts and beam */}
    <rect x={POST.x - 8} y={POST.top} width={16} height={FLOOR - POST.top} fill={WOOD} stroke={WOOD_D} strokeWidth={2} />
    <rect x={BACK - 8} y={POST.top} width={16} height={FLOOR - POST.top} fill={WOOD} stroke={WOOD_D} strokeWidth={2} />
    <rect x={POST.x - 10} y={POST.top - 10} width={BACK - POST.x + 20} height={14} fill={WOOD_D} />
    {/* roof with curved, lifted eaves */}
    <path d={`M${TIP.x - 6} ${TIP.y - 8} Q${TIP.x + 60} ${TIP.y - 6} ${POST.x + 20} ${POST.top - 38} L370 160 L${BACK - 20} ${POST.top - 38} Q${2 * 370 - TIP.x - 60} ${TIP.y - 6} ${2 * 370 - TIP.x + 6} ${TIP.y - 8} L${2 * 370 - TIP.x + 4} ${TIP.y + 4} Q${2 * 370 - TIP.x - 60} ${TIP.y + 2} ${BACK} ${POST.top - 14} L370 186 L${POST.x} ${POST.top - 14} Q${TIP.x + 60} ${TIP.y + 2} ${TIP.x - 4} ${TIP.y + 4}Z`} fill="#4d5560" stroke="#2f343b" strokeWidth={3} strokeLinejoin="round" />
    {Array.from({ length: 16 }).map((_, i) => {
      const t = (i + 0.5) / 16;
      const xa = TIP.x + (2 * 370 - 2 * TIP.x) * t;
      const ya = xa < 370 ? 186 + ((370 - xa) / (370 - TIP.x)) * (TIP.y - 186) : 186 + ((xa - 370) / (370 - TIP.x)) * (TIP.y - 186);
      return <line key={i} x1={xa} y1={ya - 22} x2={xa} y2={ya - 6} stroke="#2f343b" strokeWidth={2} opacity={0.6} />;
    })}
    <rect x={330} y={150} width={80} height={14} rx={4} fill="#2f343b" />
    {/* rafter ends under the eave */}
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={TIP.x + 14 + i * 20} cy={TIP.y + 4 - i * 3} r={4} fill={WOOD} />)}
  </g>
);

// sun at altitude a (deg) seen from the post base, plus parallel rays and the lit floor patch
export const Sun: React.FC<{ a: number; f: number; rays?: number; label?: string; showArc?: boolean }> = ({ a, f, rays = 1, label, showArc = true }) => {
  const R = 210;
  const sx = POST.x - R * Math.cos(a * D2R), sy = FLOOR - R * Math.sin(a * D2R);
  const dx = Math.cos(a * D2R), dy = Math.sin(a * D2R);
  const end = litEnd(a);
  const lit = end > POST.x + 2;
  const t = Math.tan(a * D2R);
  const xe = TIP.x + (FLOOR - TIP.y) / t;
  // beam polygon: rays below the eave-tip ray
  const far = 700;
  const beam = `${TIP.x - dx * far},${TIP.y - dy * far} ${TIP.x},${TIP.y} ${Math.min(xe, lit ? end : xe)},${FLOOR} ${-200},${FLOOR} ${-200 - dx * far},${FLOOR - dy * far}`;
  const gx = xe - 70 / t, gy = FLOOR - 70; // a point on the grazing ray for the angle arc
  return (
    <g>
      <clipPath id="vbClip"><rect x={-60} y={-20} width={760} height={640} /></clipPath>
      <g opacity={rays} clipPath="url(#vbClip)">
        <clipPath id={`beam${Math.round(a)}`}><polygon points={beam} /></clipPath>
        <polygon points={beam} fill="#ffd84a" opacity={0.28} />
        <g clipPath={`url(#beam${Math.round(a)})`}>
          {Array.from({ length: 9 }).map((_, i) => {
            const off = i * 34 - ((f * 2) % 34);
            const ox = -dy * off, oy = dx * off;
            return <line key={i} x1={xe + ox - dx * 900} y1={FLOOR + oy - dy * 900} x2={xe + ox + dx * 200} y2={FLOOR + oy + dy * 200} stroke="#f2b705" strokeWidth={4} opacity={0.7} />;
          })}
        </g>
        <line x1={TIP.x - dx * far} y1={TIP.y - dy * far} x2={xe} y2={FLOOR} stroke="#e6a400" strokeWidth={3} strokeDasharray="10 8" />
        {lit && <rect x={POST.x + 8} y={FLOOR - 14} width={end - POST.x - 8} height={6} fill="#ffcf3a" />}
        {showArc && xe > -40 && (
          <g>
            <path d={`M${xe - 70} ${FLOOR} A70 70 0 0 1 ${gx} ${gy + (70 - 70 * Math.sin(a * D2R)) * 0}`} fill="none" stroke={RED} strokeWidth={4} />
          </g>
        )}
      </g>
      <g transform={`translate(${sx} ${sy})`}>
        <circle r={42} fill="#ffd84a" stroke="#f2a705" strokeWidth={4} />
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={0} y1={-52} x2={0} y2={-66} stroke="#f2a705" strokeWidth={5} strokeLinecap="round" transform={`rotate(${i * 36 + f})`} />
        ))}
        {label && <text y={12} textAnchor="middle" fontFamily="BlackHanSans" fontSize={30} fill="#7a4b00">{label}</text>}
      </g>
    </g>
  );
};

export const Protractor: React.FC<{ s: number }> = ({ s }) => {
  if (s <= 0) return null;
  const r = 90;
  const ex = POST.x - r * Math.sin(30 * D2R * s), ey = FLOOR - r * Math.cos(30 * D2R * s);
  return (
    <g>
      <line x1={POST.x} y1={FLOOR} x2={POST.x + (TIP.x - POST.x) * s} y2={FLOOR + (TIP.y - FLOOR) * s} stroke={RED} strokeWidth={5} strokeDasharray="12 8" />
      <line x1={POST.x} y1={FLOOR} x2={POST.x} y2={FLOOR - 150} stroke="#1d2b4f" strokeWidth={4} strokeDasharray="8 8" opacity={0.6} />
      <path d={`M${POST.x} ${FLOOR - r} A${r} ${r} 0 0 0 ${ex} ${ey}`} fill="none" stroke={RED} strokeWidth={6} />
      <circle cx={TIP.x} cy={TIP.y} r={9 * s} fill={RED} stroke="#fff" strokeWidth={3} />
      <circle cx={POST.x} cy={FLOOR} r={9} fill={RED} stroke="#fff" strokeWidth={3} />
    </g>
  );
};

export const Rain: React.FC<{ f: number }> = ({ f }) => (
  <g stroke="#5aaef0" strokeWidth={4} strokeLinecap="round">
    {Array.from({ length: 40 }).map((_, i) => {
      const x0 = -40 + ((i * 37) % 700);
      const y = ((f * 14 + i * 53) % 520) - 40;
      // stop drops that would hit the roof
      const roofY = x0 > TIP.x && x0 < 2 * 370 - TIP.x ? (x0 < 370 ? 186 + ((370 - x0) / (370 - TIP.x)) * (TIP.y - 186) : 186 + ((x0 - 370) / (370 - TIP.x)) * (TIP.y - 186)) - 14 : GROUND;
      if (y > roofY) return null;
      return <line key={i} x1={x0} y1={y} x2={x0 - 6} y2={y + 22} opacity={0.8} />;
    })}
    {Array.from({ length: 6 }).map((_, i) => {
      const t = ((f * 1.5 + i * 10) % 30) / 30;
      return <circle key={`d${i}`} cx={TIP.x - 4 + (i % 2) * 2} cy={TIP.y + 10 + t * (GROUND - TIP.y - 10)} r={4} fill="#5aaef0" stroke="none" />;
    })}
  </g>
);

export const Check: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={30} fill="#2f9e44" stroke="#fff" strokeWidth={5} />
    <path d="M-13 0 L-3 11 L15 -10" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

// yard (left), house (middle), back garden trees (right): hot air rises, cool breeze passes through the hall
export const Courtyard: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <g>
    <rect x={-80} y={470} width={760} height={140} fill="#e9dcb8" />
    <rect x={-80} y={470} width={260} height={10} fill="#f6ecd0" />
    <text x={70} y={530} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill="#8a6d3b">마당</text>
    <text x={520} y={530} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill="#2f6b2f">뒤뜰</text>
    {/* trees behind */}
    {[470, 540, 590].map((x, i) => (
      <g key={i}>
        <rect x={x - 6} y={380 - i * 10} width={12} height={90 + i * 10} fill={WOOD_D} />
        <circle cx={x} cy={360 - i * 14} r={46 - i * 4} fill="#6dbb5f" stroke="#4f9a4b" strokeWidth={3} />
      </g>
    ))}
    {/* small house with open hall */}
    <g transform="translate(205 0)">
      <rect x={20} y={410} width={200} height={14} fill="#c4bdb0" />
      <rect x={30} y={330} width={10} height={80} fill={WOOD} />
      <rect x={200} y={330} width={10} height={80} fill={WOOD} />
      <path d="M-30 336 Q20 332 60 310 L120 270 L180 310 Q220 332 270 336 L268 346 Q220 342 180 322 L120 288 L60 322 Q20 342 -28 346Z" fill="#4d5560" stroke="#2f343b" strokeWidth={3} />
      <text x={120} y={400} textAnchor="middle" fontFamily="BlackHanSans" fontSize={24} fill="#6e4826">대청마루</text>
    </g>
    {/* hot air rising from the yard */}
    <g opacity={k}>
      {[20, 80, 140].map((x, i) => {
        const y = 450 - ((f * 2 + i * 25) % 90);
        return (
          <g key={i} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round">
            <path d={`M${x} ${y + 60} q-12 -15 0 -30 q12 -15 0 -30`} />
            <path d={`M${x - 12} ${y + 4} L${x} ${y - 12} L${x + 12} ${y + 4}`} />
          </g>
        );
      })}
      {/* cool breeze from the back garden through the hall to the yard */}
      <path d="M600 400 Q500 395 420 385 Q330 378 240 382 Q170 386 120 420" fill="none" stroke="#1f7ad6" strokeWidth={8} strokeLinecap="round" strokeDasharray="24 16" strokeDashoffset={f * 4} />
      <path d="M140 400 L116 424 L148 430" fill="none" stroke="#1f7ad6" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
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

export const BigNum: React.FC<{ text: string; s: number; y?: number; x?: number; color?: string; size?: number }> = ({ text, s, y = 60, x = 300, color = RED, size = 80 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="BlackHanSans" fontSize={size} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={s}>{text}</text>
);
