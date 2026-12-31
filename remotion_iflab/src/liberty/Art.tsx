import { Easing, interpolate, interpolateColors } from "remotion";
import { C } from "../brand";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const sp = (f: number, at: number, damping = 12) =>
  interpolate(f, [at, at + 14], [0, 1], { ...cl, easing: Easing.spring({ damping }) });
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);

export const COPPER = "#d98a4a";
export const GREEN = "#6cc3a8";
// copper -> brown -> dark -> verdigris green
export const ageColor = (p: number) => interpolateColors(p, [0, 0.35, 0.6, 1], [COPPER, "#8a5232", "#4a3d33", GREEN]);
export const ageShade = (p: number) => interpolateColors(p, [0, 0.35, 0.6, 1], ["#a65d28", "#5e3620", "#2e2620", "#3f9a80"]);
const GOLD = "#ffcc33";

// Simplified torch-bearing statue (original drawing), base at y=580, centered x=300
export const Statue: React.FC<{ age: number; shine?: number; f?: number; pedestal?: boolean }> = ({ age, shine = 0, f = 0, pedestal = true }) => {
  const c = ageColor(age), d = ageShade(age);
  const flame = 1 + Math.sin(f / 3) * 0.06;
  return (
    <g stroke="#000" strokeWidth={5} strokeLinejoin="round">
      {pedestal && (
        <g>
          <path d="M200 600 L215 500 L385 500 L400 600Z" fill="#e3d6bb" />
          <rect x={235} y={470} width={130} height={34} fill="#d2c3a3" />
          <line x1={230} y1={540} x2={370} y2={540} stroke="#b9a984" strokeWidth={4} />
        </g>
      )}
      {/* robe */}
      <path d="M255 250 C240 330 228 400 222 470 L378 470 C372 400 360 330 345 250Z" fill={c} />
      <path d="M270 280 C262 350 258 410 256 468 M300 285 C298 350 298 410 300 468 M330 280 C338 350 342 410 346 468" fill="none" stroke={d} strokeWidth={6} />
      {/* sash */}
      <path d="M258 262 C290 300 320 330 350 340" fill="none" stroke={d} strokeWidth={10} />
      {/* raised arm with torch */}
      <path d="M262 262 L238 170 L222 112 L240 106 L258 165 L285 255Z" fill={c} />
      <rect x={212} y={78} width={30} height={34} rx={6} fill={c} />
      <path d={`M227 78 C${210 - 4 * flame} 50 ${222} ${30 - 10 * flame} 227 ${16 - 8 * flame} C232 ${30 - 10 * flame} ${244 + 4 * flame} 50 227 78Z`} fill={GOLD} />
      {/* tablet arm */}
      <path d="M338 262 L352 320 L332 330Z" fill={c} />
      <rect x={330} y={300} width={52} height={78} rx={6} fill={c} transform="rotate(12 356 339)" />
      <line x1={340} y1={322} x2={372} y2={329} stroke={d} strokeWidth={4} />
      {/* head + crown */}
      <circle cx={300} cy={222} r={30} fill={c} />
      <path d="M268 210 L332 210" stroke={d} strokeWidth={8} />
      {[-75, -50, -25, 0, 25, 50, 75].map((a) => {
        const r = (a * Math.PI) / 180;
        return <path key={a} d={`M${300 + Math.sin(r) * 26} ${205 - Math.cos(r) * 14} L${300 + Math.sin(r) * 62} ${200 - Math.cos(r) * 46} L${300 + Math.sin(r) * 30 + 6} ${205 - Math.cos(r) * 16}Z`} fill={c} strokeWidth={4} />;
      })}
      {/* shine streaks when new copper */}
      {shine > 0 && (
        <g stroke="none" opacity={shine}>
          <path d="M262 300 L274 300 L262 440 L250 440Z" fill="#fff" opacity={0.55} />
          <path d="M282 300 L288 300 L280 440 L274 440Z" fill="#fff" opacity={0.4} />
          {[0, 1, 2, 3].map((i) => {
            const p = ((f + i * 11) % 44) / 44;
            const s = Math.sin(p * Math.PI) * 1.6;
            const [x, y] = [[200, 160], [380, 250], [230, 400], [370, 430]][i];
            return <path key={i} d="M0 -14 L3.5 -3.5 L14 0 L3.5 3.5 L0 14 L-3.5 3.5 L-14 0 L-3.5 -3.5Z" fill="#fff" stroke="#000" strokeWidth={1.5} transform={`translate(${x} ${y}) scale(${s})`} />;
          })}
        </g>
      )}
    </g>
  );
};

// ---------- 1. the skin is copper plates: magnifier ----------
export const Plates: React.FC<{ f: number }> = ({ f }) => {
  const z = sp(f, 10, 13);
  return (
    <g>
      <g transform="translate(-90 10) scale(0.95)">
        <Statue age={1} f={f} />
      </g>
      <line x1={250} y1={360} x2={390} y2={300} stroke="#000" strokeWidth={5} opacity={z} />
      <g transform={`translate(440 280) scale(${z})`}>
        <circle r={130} fill={COPPER} stroke="#000" strokeWidth={8} />
        <clipPath id="lens"><circle r={124} /></clipPath>
        <g clipPath="url(#lens)">
          {[-2, -1, 0, 1, 2].map((r) =>
            [-2, -1, 0, 1, 2].map((q) => {
              const x = q * 80 + (r % 2 ? 40 : 0), y = r * 60;
              return (
                <g key={`${r}${q}`}>
                  <rect x={x - 40} y={y - 30} width={80} height={60} fill={r % 2 ? "#cf7f40" : "#e39657"} stroke="#8a4f22" strokeWidth={3} />
                  {[-30, 0, 30].map((dx) => <circle key={dx} cx={x + dx} cy={y - 24} r={4} fill="#7a4520" />)}
                </g>
              );
            }),
          )}
          <path d="M-120 -60 L-60 -120" stroke="#fff" strokeWidth={14} opacity={0.5} strokeLinecap="round" />
        </g>
        <rect x={110} y={90} width={24} height={80} rx={10} fill="#444" stroke="#000" strokeWidth={5} transform="rotate(-45 122 130)" />
      </g>
    </g>
  );
};

// ---------- 2. thickness: sheet vs two coins ----------
export const Thickness: React.FC<{ f: number }> = ({ f }) => {
  const a = sp(f, 4), b = sp(f, 22);
  return (
    <g>
      {/* copper sheet edge-on, magnified */}
      <g transform={`translate(0 ${(1 - a) * 40})`} opacity={a}>
        <rect x={60} y={230} width={300} height={48} fill={COPPER} stroke="#000" strokeWidth={6} />
        <path d="M60 230 L120 170 L420 170 L360 230Z" fill="#e8a46b" stroke="#000" strokeWidth={6} />
        <path d="M360 230 L420 170 L420 218 L360 278Z" fill="#b8692f" stroke="#000" strokeWidth={6} />
        {/* dimension */}
        <g stroke={C.red} strokeWidth={6} fill="none">
          <line x1={40} y1={230} x2={40} y2={278} />
          <path d="M28 242 L40 230 L52 242 M28 266 L40 278 L52 266" />
        </g>
      </g>
      {/* two coins stacked */}
      <g transform={`translate(${interpolate(b, [0, 1], [560, 300])} 420)`} opacity={b}>
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(0 ${-i * 26})`}>
            <ellipse cx={0} cy={22} rx={90} ry={28} fill="#b9b9b9" stroke="#000" strokeWidth={5} />
            <rect x={-90} y={-4} width={180} height={26} fill="#b9b9b9" stroke="none" />
            <line x1={-90} y1={-4} x2={-90} y2={22} stroke="#000" strokeWidth={5} />
            <line x1={90} y1={-4} x2={90} y2={22} stroke="#000" strokeWidth={5} />
            <ellipse cx={0} cy={-4} rx={90} ry={28} fill="#d9d9d9" stroke="#000" strokeWidth={5} />
          </g>
        ))}
        <text x={0} y={-24} textAnchor="middle" fontSize={34} fontWeight={900} fill="#777">x2</text>
      </g>
      <text x={300} y={560} textAnchor="middle" fontSize={44} fontWeight={900} fill="#0e1b34" opacity={b}>≈ 같은 두께</text>
    </g>
  );
};

// ---------- 3. rain and sea wind age the copper ----------
export const Weather: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const p = interpolate(f, [8, dur - 15], [0, 1], { ...cl, easing: Easing.inOut(Easing.quad) });
  const year = Math.round(interpolate(p, [0, 1], [1886, 1906]));
  return (
    <g>
      {/* rain */}
      {Array.from({ length: 22 }).map((_, i) => {
        const x = (i * 53 + f * 3) % 640 - 20, y = (i * 97 + f * 18) % 620 - 20;
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 26} stroke="#3a8fd6" strokeWidth={5} strokeLinecap="round" opacity={0.7} />;
      })}
      {/* sea wind */}
      {[0, 1, 2].map((i) => {
        const q = ((f + i * 15) % 45) / 45;
        return <path key={i} d={`M${-40 + q * 300} ${150 + i * 110} q40 -24 80 0 t80 0`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={(1 - q) * 0.9} />;
      })}
      <g transform="translate(60 20) scale(0.9)">
        <Statue age={p} f={f} />
      </g>
      {/* year counter */}
      <g transform="translate(470 120)">
        <rect x={-100} y={-50} width={200} height={90} rx={20} fill="#fff" stroke="#000" strokeWidth={6} />
        <text x={0} y={22} textAnchor="middle" fontSize={56} fontWeight={900} fill="#0e1b34">{year}</text>
      </g>
      {/* color track */}
      <g transform="translate(400 230)">
        {[COPPER, "#8a5232", "#4a3d33", GREEN].map((col, i) => (
          <rect key={i} x={0} y={i * 62} width={140} height={54} rx={12} fill={col} stroke="#000" strokeWidth={5} opacity={p >= i / 3 - 0.02 ? 1 : 0.25} />
        ))}
        <path d={`M-30 ${27 + Math.min(3, p * 3) * 62} l22 -14 l0 28Z`} fill={C.red} stroke="#000" strokeWidth={4} />
      </g>
    </g>
  );
};

// ---------- 4. the green patina is armor ----------
export const Armor: React.FC<{ f: number }> = ({ f }) => {
  const shield = sp(f, 14, 11);
  return (
    <g>
      {/* cross-section: copper below, green layer on top */}
      <rect x={60} y={330} width={480} height={110} fill={COPPER} stroke="#000" strokeWidth={6} />
      <rect x={60} y={300} width={480} height={36 * shield} fill={GREEN} stroke="#000" strokeWidth={6} />
      <text x={300} y={400} textAnchor="middle" fontSize={44} fontWeight={900} fill="#5a2f12">구리</text>
      <text x={300} y={290} textAnchor="middle" fontSize={40} fontWeight={900} fill="#1f6b55" opacity={shield}>초록 녹</text>
      {/* drops bounce off the green layer */}
      {Array.from({ length: 6 }).map((_, i) => {
        const q = ((f + i * 9) % 36) / 36;
        const x = 100 + i * 80;
        const y = q < 0.6 ? 40 + (q / 0.6) * 220 : 260 - ((q - 0.6) / 0.4) * 80;
        const bx = q < 0.6 ? 0 : ((q - 0.6) / 0.4) * (i % 2 ? 40 : -40);
        return <path key={i} d="M0 0 C-12 18 -12 30 0 32 C12 30 12 18 0 0Z" fill="#3a8fd6" stroke="#000" strokeWidth={3} transform={`translate(${x + bx} ${y})`} opacity={shield > 0.5 ? 1 - Math.max(0, q - 0.8) * 5 : 0} />;
      })}
      {/* shield badge */}
      <g transform={`translate(300 520) scale(${shield})`}>
        <path d="M0 -60 L50 -40 L46 10 C40 40 20 55 0 65 C-20 55 -40 40 -46 10 L-50 -40Z" fill={GREEN} stroke="#000" strokeWidth={6} />
        <path d="M-20 0 L-4 16 L24 -14" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};
