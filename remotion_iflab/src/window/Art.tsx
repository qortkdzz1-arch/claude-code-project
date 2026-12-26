import { Easing, interpolate } from "remotion";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
export const sp = (f: number, at: number, damping = 12) => interpolate(f, [at, at + 12], [0, 1], { ...cl, easing: Easing.spring({ damping }) });
export const RED = "#e8473a";
const NAVY = "#1d2b4f";

// cabin wall panel behind a window
export const Wall: React.FC<{ x?: number; y?: number; w?: number; h?: number }> = ({ x = 40, y = 40, w = 520, h = 520 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={36} fill="#f4f1ea" stroke="#c9c2b3" strokeWidth={5} />
    <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} rx={28} fill="none" stroke="#e3ddd0" strokeWidth={3} />
  </g>
);

let uid = 0;
// An airplane window. r: corner radius (small = square, w/2 = oval). Sky + clouds move inside.
export const Win: React.FC<{ cx?: number; cy?: number; w?: number; h?: number; r: number; f: number; hole?: number }> = ({ cx = 300, cy = 300, w = 240, h = 330, r, f, hole = 0 }) => {
  const id = `w${uid++ % 1000}`;
  const x = cx - w / 2, y = cy - h / 2;
  const rr = Math.min(r, w / 2);
  return (
    <g>
      <rect x={x - 26} y={y - 26} width={w + 52} height={h + 52} rx={rr + 22} fill="#dfe3e9" stroke="#9aa3ad" strokeWidth={5} />
      <clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={rr} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={h} fill="#5fb4f2" />
        <rect x={x} y={y + h * 0.62} width={w} height={h * 0.38} fill="#a9dcfb" />
        {[0, 1, 2].map((i) => {
          const cxx = x + ((i * 130 + f * 1.6) % (w + 160)) - 80;
          const cyy = y + h * (0.25 + i * 0.22);
          return (
            <g key={i} fill="#fff" opacity={0.95}>
              <ellipse cx={cxx} cy={cyy} rx={42} ry={16} />
              <ellipse cx={cxx + 26} cy={cyy - 10} rx={26} ry={16} />
            </g>
          );
        })}
        {/* wing tip */}
        <path d={`M${x - 10} ${y + h * 0.8} L${x + w * 0.9} ${y + h * 0.7} L${x + w * 0.95} ${y + h * 0.74} L${x - 10} ${y + h * 0.92}Z`} fill="#e9edf2" stroke="#b8c0c8" strokeWidth={3} />
        <rect x={x} y={y} width={w} height={h} fill="url(#glare)" />
      </g>
      <defs>
        <linearGradient id="glare" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="40%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={rr} fill="none" stroke="#7d8792" strokeWidth={4} />
      {hole > 0 && (
        <g opacity={hole}>
          <circle cx={cx} cy={y + h - 34} r={7} fill="#2b3442" />
          <circle cx={cx} cy={y + h - 34} r={7 + 14 * hole} fill="none" stroke={RED} strokeWidth={4} opacity={0.6 + 0.4 * Math.sin(f / 4)} />
        </g>
      )}
    </g>
  );
};

// stress glow: at the 4 corners for a square window, an even ring for a round one
export const Stress: React.FC<{ cx?: number; cy?: number; w?: number; h?: number; round?: boolean; k: number; f: number }> = ({ cx = 300, cy = 300, w = 240, h = 330, round = false, k, f }) => {
  if (k <= 0) return null;
  const pulse = 0.75 + 0.25 * Math.sin(f / 4);
  return (
    <g opacity={k}>
      <defs>
        <radialGradient id="hot">
          <stop offset="0%" stopColor="#ff2d1f" stopOpacity={0.95} />
          <stop offset="45%" stopColor="#ff8a1f" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#ffd21f" stopOpacity={0} />
        </radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      {round ? (
        <rect x={cx - w / 2 - 22} y={cy - h / 2 - 22} width={w + 44} height={h + 44} rx={w / 2 + 22} fill="none" stroke="#7ad96b" strokeWidth={22} opacity={0.75} filter="url(#soft)" />
      ) : (
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => (
          <circle key={i} cx={cx + (sx * w) / 2} cy={cy + (sy * h) / 2} r={70 * pulse} fill="url(#hot)" />
        ))
      )}
    </g>
  );
};

// force arrows flowing around the window (they bunch into the corners when square)
export const Flow: React.FC<{ cx?: number; cy?: number; w?: number; h?: number; round?: boolean; f: number; o?: number }> = ({ cx = 300, cy = 300, w = 240, h = 330, round = false, f, o = 1 }) => (
  <g opacity={o} stroke={round ? "#2f9e44" : RED} strokeWidth={5} fill="none" strokeLinecap="round">
    {[-2, -1, 0, 1, 2].map((i) => {
      const off = (f * 3) % 40;
      const x = cx + i * (w / 4.2);
      const bend = round ? 30 : 6;
      const top = cy - h / 2 - 40, bot = cy + h / 2 + 40;
      const side = i === 0 ? 0 : Math.sign(i);
      const xe = side === 0 ? cx : cx + side * (w / 2 + 34);
      const d = Math.abs(i) <= 1
        ? `M${x} 20 L${x} ${top - bend} Q${xe} ${top} ${xe} ${cy} Q${xe} ${bot} ${x} ${bot + bend} L${x} 580`
        : `M${x} 20 L${x} 580`;
      return <path key={i} d={d} strokeDasharray="22 18" strokeDashoffset={-off} opacity={i === 0 ? 0 : 0.85} />;
    })}
  </g>
);

export const Crack: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => {
  if (p <= 0) return null;
  const pts = [[0, 0], [18, -14], [12, -34], [34, -50], [30, -78], [58, -96], [54, -126], [80, -150]];
  const n = Math.max(2, Math.ceil(pts.length * p));
  const d = pts.slice(0, n).map(([dx, dy], i) => `${i ? "L" : "M"}${x + dx} ${y + dy}`).join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#1b1b1b" strokeWidth={5} strokeLinejoin="round" />
      {p > 0.6 && <path d={`M${x + 12} ${y - 34} L${x - 14} ${y - 52} L${x - 10} ${y - 72}`} fill="none" stroke="#1b1b1b" strokeWidth={4} />}
    </g>
  );
};

// fuselage cross-section pressurised like a balloon
export const Fuselage: React.FC<{ f: number }> = ({ f }) => {
  const k = 1 + 0.05 * (0.5 + 0.5 * Math.sin(f / 7));
  return (
    <g>
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={`o${i}`} cx={40 + ((i * 97) % 520)} cy={40 + ((i * 61) % 520)} r={5} fill="#9fb3c8" opacity={0.6} />
      ))}
      <g transform={`translate(300 310) scale(${k})`}>
        <circle r={190} fill="#eaf4ff" stroke="#8d99a8" strokeWidth={16} />
        <rect x={-150} y={70} width={300} height={14} fill="#c9d2dd" />
        {[-110, -40, 40, 110].map((sx) => (
          <g key={sx}>
            <rect x={sx - 18} y={20} width={36} height={50} rx={8} fill="#4c7bd9" />
            <rect x={sx - 18} y={-20} width={14} height={60} rx={6} fill="#3b63b5" />
          </g>
        ))}
        {Array.from({ length: 34 }).map((_, i) => {
          const a = i * 2.39996 + f / 30, rr = 40 + ((i * 37) % 130);
          return <circle key={i} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr} r={6} fill="#1f7ad6" opacity={0.8} />;
        })}
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const r0 = 205, r1 = 245 + 8 * Math.sin(f / 5);
          return (
            <g key={i} stroke={RED} strokeWidth={9} strokeLinecap="round">
              <line x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} />
              <path d={`M${Math.cos(a - 0.08) * (r1 - 14)} ${Math.sin(a - 0.08) * (r1 - 14)} L${Math.cos(a) * r1} ${Math.sin(a) * r1} L${Math.cos(a + 0.08) * (r1 - 14)} ${Math.sin(a + 0.08) * (r1 - 14)}`} fill="none" />
            </g>
          );
        })}
      </g>
      <text x={300} y={40} textAnchor="middle" fontFamily="BlackHanSans" fontSize={40} fill={NAVY}>고도 약 10km · 바깥 공기 희박</text>
    </g>
  );
};

// a 1950s jet airliner with square windows (generic, not a detailed replica)
export const Comet: React.FC<{ o?: number; dark?: boolean; s?: number }> = ({ o = 1, dark = false, s = 1 }) => {
  const body = dark ? "#2b3442" : "#f6f7f9", line = dark ? "#2b3442" : "#7d8792";
  return (
    <g opacity={o} transform={`translate(300 320) scale(${s}) translate(-300 -320)`}>
      <path d="M150 360 L40 470 L95 470 L240 370Z" fill={dark ? body : "#d7dde4"} stroke={line} strokeWidth={4} />
      <path d="M60 300 Q30 300 30 320 Q30 340 60 340 H520 Q575 335 585 320 Q575 305 520 300Z" fill={body} stroke={line} strokeWidth={5} />
      <path d="M70 300 L35 220 L80 220 L130 300Z" fill={body} stroke={line} strokeWidth={4} />
      <path d="M260 330 L180 250 L235 250 L340 330Z" fill={dark ? body : "#e3e8ee"} stroke={line} strokeWidth={4} />
      {!dark && <path d="M60 322 H560" stroke="#c0392b" strokeWidth={6} />}
      {!dark && Array.from({ length: 11 }).map((_, i) => <rect key={i} x={150 + i * 34} y={306} width={16} height={13} fill="#5fb4f2" stroke="#2b3442" strokeWidth={2} />)}
    </g>
  );
};

// side view of the three panes, air passing through the little hole in the middle pane
export const Panes: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <g opacity={k}>
    {[["바깥 창", 160, 22, "#9ccfee"], ["가운데 창", 300, 14, "#bfe2f7"], ["안쪽 창", 440, 10, "#e1f1fb"]].map(([t, x, w, c], i) => (
      <g key={i}>
        <rect x={(x as number) - (w as number) / 2} y={110} width={w as number} height={380} rx={8} fill={c as string} stroke="#6b7c8f" strokeWidth={4} />
        <text x={x as number} y={540} textAnchor="middle" fontFamily="BlackHanSans" fontSize={34} fill={NAVY}>{t}</text>
      </g>
    ))}
    {/* hole in the middle pane */}
    <rect x={290} y={412} width={20} height={14} fill="#f4f1ea" />
    <circle cx={300} cy={419} r={24} fill="none" stroke={RED} strokeWidth={5} opacity={0.6 + 0.4 * Math.sin(f / 4)} />
    {/* air dots crossing the hole */}
    {Array.from({ length: 4 }).map((_, i) => {
      const t = ((f * 1.2 + i * 12) % 48) / 48;
      return <circle key={i} cx={220 + 160 * t} cy={419} r={6} fill="#1f7ad6" opacity={Math.sin(t * Math.PI)} />;
    })}
    {/* outside pressure arrows hit the outer pane */}
    {[180, 260, 340].map((y) => (
      <g key={y} stroke={RED} strokeWidth={8} strokeLinecap="round">
        <line x1={50} y1={y} x2={135} y2={y} />
        <path d={`M120 ${y - 12} L137 ${y} L120 ${y + 12}`} fill="none" />
      </g>
    ))}
    <text x={70} y={140} textAnchor="middle" fontFamily="BlackHanSans" fontSize={30} fill={RED}>밖</text>
    <text x={530} y={140} textAnchor="middle" fontFamily="BlackHanSans" fontSize={30} fill={NAVY}>기내</text>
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
