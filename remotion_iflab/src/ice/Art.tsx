import { Easing, interpolate } from "remotion";
import { C } from "../brand";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const sp = (f: number, at: number, damping = 12) =>
  interpolate(f, [at, at + 14], [0, 1], { ...cl, easing: Easing.spring({ damping }) });
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);

export const ICE = "#bfefff";
const SOIL = "#6b4a2b";
const SOIL2 = "#8a6238";
const GRASS = "#4caf50";
const STONE = "#b9b2a4";
const STONE_D = "#7d776c";
const STRAW = "#e8c25a";

// One ice block, isometric-ish cube
export const IceBlock: React.FC<{ x: number; y: number; s?: number; o?: number; melt?: number }> = ({ x, y, s = 1, o = 1, melt = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-50 -20 L0 -45 L50 -20 L0 5Z" fill="#e6fbff" stroke="#000" strokeWidth={4} />
    <path d={`M-50 -20 L0 5 L0 ${60 - melt * 20} L-50 ${35 - melt * 20}Z`} fill={ICE} stroke="#000" strokeWidth={4} />
    <path d={`M50 -20 L0 5 L0 ${60 - melt * 20} L50 ${35 - melt * 20}Z`} fill="#8fd8f2" stroke="#000" strokeWidth={4} />
    <path d="M-38 -10 L-20 -2" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
  </g>
);

export const Sun: React.FC<{ x: number; y: number; r?: number; f: number; hot?: boolean }> = ({ x, y, r = 60, f, hot }) => (
  <g transform={`translate(${x} ${y}) rotate(${f * 1.2})`}>
    {Array.from({ length: 10 }).map((_, i) => (
      <line key={i} x1={0} y1={-r - 14} x2={0} y2={-r - 40} stroke={hot ? C.red : C.orange} strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 36})`} />
    ))}
    <circle r={r} fill={hot ? "#ff6a3a" : C.orange} stroke="#000" strokeWidth={5} />
  </g>
);

// ---------- 1. cutting ice on the frozen Han river ----------
export const Harvest: React.FC<{ f: number }> = ({ f }) => {
  const saw = Math.sin(f / 3) * 40;
  const lift = interpolate(f, [55, 85], [0, -150], { ...cl, easing: Easing.out(Easing.cubic) });
  return (
    <g>
      {/* snowflakes */}
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={(i * 97 + f * (1 + (i % 3))) % 600} cy={(i * 53 + f * 2.2) % 230} r={4 + (i % 3)} fill="#fff" opacity={0.8} />
      ))}
      <rect x={0} y={250} width={600} height={350} fill="#2b6ea8" />
      <rect x={0} y={250} width={600} height={70} fill="#e6fbff" stroke="#000" strokeWidth={4} />
      <path d="M60 285 L140 270 M380 300 L470 280 M200 305 L260 296" stroke="#7fc3e0" strokeWidth={4} />
      {/* thickness arrow */}
      <g transform="translate(540 250)" opacity={sp(f, 20)}>
        <line x1={0} y1={0} x2={0} y2={70} stroke={C.yellow} strokeWidth={6} />
        <path d="M-14 12 L0 0 L14 12 M-14 58 L0 70 L14 58" fill="none" stroke={C.yellow} strokeWidth={6} />
      </g>
      {/* hole + block */}
      <rect x={230} y={250} width={140} height={70} fill="#13456f" stroke="#000" strokeWidth={4} />
      <g transform={`translate(300 ${285 + lift})`}>
        <rect x={-62} y={-32} width={124} height={64} fill={ICE} stroke="#000" strokeWidth={5} rx={6} />
        <path d="M-45 -18 L-15 -18" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </g>
      {/* saw */}
      <g transform={`translate(${170 + saw} 220) rotate(-20)`} opacity={1 - lin(f, 50, 58)}>
        <rect x={-10} y={-8} width={170} height={26} fill="#d8d8d8" stroke="#000" strokeWidth={4} />
        <path d={Array.from({ length: 11 }).map((_, i) => `M${i * 15} 18 l7 12 l8 -12`).join(" ")} fill="#d8d8d8" stroke="#000" strokeWidth={3} />
        <rect x={-60} y={-14} width={56} height={38} rx={10} fill={SOIL2} stroke="#000" strokeWidth={4} />
      </g>
    </g>
  );
};

// ---------- 2. outside of the stone ice house ----------
export const Exterior: React.FC<{ f: number }> = ({ f }) => {
  const rise = sp(f, 0, 14);
  return (
    <g transform={`translate(0 ${(1 - rise) * 80})`} opacity={rise}>
      <rect x={0} y={470} width={600} height={130} fill="#3d7a3f" />
      <path d="M40 480 C80 200 520 200 560 480Z" fill={GRASS} stroke="#000" strokeWidth={5} />
      {/* vents */}
      {[200, 300, 400].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 1 ? 262 : 280})`} opacity={sp(f, 18 + i * 6)}>
          <rect x={-22} y={-40} width={44} height={44} fill={STONE} stroke="#000" strokeWidth={4} />
          <rect x={-34} y={-54} width={68} height={16} fill={STONE_D} stroke="#000" strokeWidth={4} />
        </g>
      ))}
      {/* entrance: stone arch */}
      <path d="M220 480 L220 400 A80 80 0 0 1 380 400 L380 480Z" fill={STONE} stroke="#000" strokeWidth={5} />
      <path d="M250 480 L250 405 A50 50 0 0 1 350 405 L350 480Z" fill="#1b1b1b" stroke="#000" strokeWidth={4} />
      {[-60, -30, 0, 30, 60].map((a) => (
        <line key={a} x1={300 + Math.sin((a * Math.PI) / 180) * 50} y1={405 - Math.cos((a * Math.PI) / 180) * 50}
          x2={300 + Math.sin((a * Math.PI) / 180) * 80} y2={400 - Math.cos((a * Math.PI) / 180) * 80} stroke="#000" strokeWidth={4} />
      ))}
      {/* cold breath out of the door */}
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 20) % 60) / 60;
        return <circle key={i} cx={300 + p * 60} cy={460 - p * 30} r={10 + p * 22} fill="#dff6ff" opacity={0.7 * (1 - p)} />;
      })}
    </g>
  );
};

// ---------- 3 & 4. cross-section of the ice house ----------
const Chamber: React.FC<{ f: number; children?: React.ReactNode; roofIn?: number }> = ({ children, roofIn = 1 }) => (
  <g>
    {/* ground */}
    <rect x={0} y={300} width={600} height={300} fill={SOIL} />
    <line x1={0} y1={300} x2={600} y2={300} stroke="#000" strokeWidth={5} />
    {/* roof mound: soil + grass, drops in */}
    <g transform={`translate(0 ${(1 - roofIn) * -260})`} opacity={roofIn}>
      <path d="M60 300 C90 90 510 90 540 300Z" fill={SOIL2} stroke="#000" strokeWidth={5} />
      <path d="M60 300 C90 90 510 90 540 300 L520 300 C490 115 110 115 80 300Z" fill={GRASS} stroke="#000" strokeWidth={4} />
    </g>
    {/* stone chamber: half under the ground */}
    <path d="M130 470 L130 300 A170 140 0 0 1 470 300 L470 470Z" fill="#2a2e38" stroke={STONE} strokeWidth={18} />
    {[0.2, 0.4, 0.6, 0.8].map((t) => (
      <line key={t} x1={130 + t * 340} y1={300 - Math.sin(Math.PI * t) * 136} x2={130 + t * 340} y2={300 - Math.sin(Math.PI * t) * 136 + 14} stroke={STONE_D} strokeWidth={8} />
    ))}
    {/* sloped floor + drain */}
    <path d="M139 455 L461 475" stroke={STONE_D} strokeWidth={8} />
    {children}
  </g>
);

export const SectionDig: React.FC<{ f: number }> = ({ f }) => {
  const heat = Array.from({ length: 4 });
  return (
    <g>
      <Chamber f={f} roofIn={sp(f, 30, 14)}>
        {[[220, 420], [300, 425], [380, 430], [260, 360], [340, 365]].map(([x, y], i) => (
          <IceBlock key={i} x={x} y={y - 20} s={0.7} o={sp(f, 4 + i * 4)} />
        ))}
      </Chamber>
      <Sun x={520} y={60} r={36} f={f} />
      {/* sun heat bounces off the mound */}
      {heat.map((_, i) => {
        const p = ((f + i * 12) % 48) / 48;
        const x = 470 - p * 120 - i * 30, y = 90 + p * 70;
        return <path key={i} d={`M${x} ${y} l-16 10`} stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={(1 - p) * lin(f, 34, 40)} />;
      })}
      {/* ground label line */}
      <g opacity={sp(f, 12)}>
        <path d="M20 300 L110 300" stroke={C.yellow} strokeWidth={6} strokeDasharray="12 10" />
      </g>
    </g>
  );
};

export const SectionAir: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <Chamber f={f}>
      {/* vent through the roof */}
      <rect x={285} y={95} width={30} height={80} fill="#2a2e38" stroke="#000" strokeWidth={4} />
      <rect x={270} y={80} width={60} height={18} fill={STONE_D} stroke="#000" strokeWidth={4} />
      {/* ice stacked with straw between */}
      {[[220, 420], [300, 425], [380, 430], [260, 360], [340, 365]].map(([x, y], i) => (
        <g key={i}>
          <IceBlock x={x} y={y - 20} s={0.7} />
          {Array.from({ length: 5 }).map((_, k) => (
            <line key={k} x1={x - 38 + k * 18} y1={y + 22} x2={x - 30 + k * 18} y2={y + 4}
              stroke={STRAW} strokeWidth={5} strokeLinecap="round" opacity={lin(f, 40 + i * 3, 48 + i * 3)} />
          ))}
        </g>
      ))}
      {/* warm air rises and leaves */}
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 16) % 48) / 48;
        const y = 300 - p * 260;
        const x = 300 + Math.sin(p * 6 + i) * (y > 175 ? 50 : 6);
        return (
          <g key={i} opacity={Math.min(1, (1 - p) * 2)}>
            <path d={`M${x} ${y} l0 -34 M${x - 14} ${y - 20} L${x} ${y - 36} L${x + 14} ${y - 20}`} fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
      {/* cold air stays low */}
      {[0, 1].map((i) => {
        const p = ((f + i * 24) % 48) / 48;
        return <path key={i} d={`M${170 + p * 260} 448 q20 -12 40 0`} fill="none" stroke={C.cyan} strokeWidth={7} strokeLinecap="round" opacity={1 - p} />;
      })}
    </Chamber>
  </g>
);

// ---------- 5. summer: still ice, the king hands it out ----------
export const Summer: React.FC<{ f: number }> = ({ f }) => {
  const temp = interpolate(f, [0, 40], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const ticket = sp(f, 50, 11);
  return (
    <g>
      <Sun x={110} y={110} r={55} f={f} hot />
      {/* thermometer */}
      <g transform="translate(520 60)">
        <rect x={-18} y={0} width={36} height={260} rx={18} fill="#fff" stroke="#000" strokeWidth={5} />
        <rect x={-9} y={250 - temp * 210} width={18} height={temp * 210 + 10} fill={C.red} />
        <circle cx={0} cy={280} r={32} fill={C.red} stroke="#000" strokeWidth={5} />
      </g>
      <IceBlock x={280} y={300} s={2.1} />
      {/* sparkle: still frozen */}
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 14) % 42) / 42;
        return <path key={i} d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" fill="#fff" transform={`translate(${200 + i * 80} ${220 + (i % 2) * 70}) scale(${Math.sin(p * Math.PI) * 1.4})`} />;
      })}
      {/* ice ticket (빙표) */}
      <g transform={`translate(${interpolate(ticket, [0, 1], [700, 300])} 500) rotate(${(1 - ticket) * 25 - 6})`}>
        <rect x={-150} y={-55} width={300} height={110} rx={10} fill="#f4e3bd" stroke="#000" strokeWidth={5} />
        <text x={-40} y={22} textAnchor="middle" fontSize={64} fontWeight={900} fill="#3a2410">氷票</text>
        <rect x={60} y={-34} width={68} height={68} rx={8} fill="none" stroke={C.red} strokeWidth={6} />
        <text x={94} y={14} textAnchor="middle" fontSize={40} fontWeight={900} fill={C.red}>王</text>
      </g>
    </g>
  );
};

// ---------- twist: Han river map with 동빙고 / 서빙고 ----------
export const RiverMap: React.FC<{ f: number; reveal: number }> = ({ f, reveal }) => {
  const on = sp(f, reveal, 10);
  const pin = (x: number, y: number, label: string, at: number, hi: boolean) => (
    <g transform={`translate(${x} ${y}) scale(${sp(f, at, 9)})`}>
      <path d="M0 0 C-30 -40 -30 -80 0 -80 C30 -80 30 -40 0 0Z" fill={hi ? C.yellow : C.cyan} stroke="#000" strokeWidth={5} />
      <circle cx={0} cy={-52} r={11} fill="#000" />
      <text x={0} y={46} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff" stroke="#000" strokeWidth={9} paintOrder="stroke">{label}</text>
    </g>
  );
  return (
    <g>
      <path d="M-20 360 C120 300 220 420 340 360 S520 280 620 330 L620 420 C520 370 440 470 340 450 S120 390 -20 450Z" fill="#2b6ea8" stroke="#000" strokeWidth={5} />
      <text x={470} y={410} fontSize={34} fontWeight={900} fill="#bfe3ff">한강</text>
      {pin(190, 335, "서빙고", 6, f >= reveal)}
      {pin(430, 300, "동빙고", 14, false)}
      {/* station sign pops on reveal */}
      <g transform={`translate(300 130) scale(${on * 0.9})`} opacity={on}>
        <rect x={-210} y={-70} width={420} height={140} rx={70} fill="#fff" stroke="#000" strokeWidth={7} />
        <circle cx={-140} cy={0} r={44} fill="#77c4a3" stroke="#000" strokeWidth={5} />
        <text x={-140} y={16} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">역</text>
        <text x={50} y={22} textAnchor="middle" fontSize={68} fontWeight={900} fill="#111">서빙고</text>
      </g>
    </g>
  );
};
