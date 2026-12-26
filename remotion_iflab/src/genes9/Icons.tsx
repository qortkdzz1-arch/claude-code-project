import { Easing, interpolate } from "remotion";
import { C } from "../brand";

// All icons draw in a 600x600 box centred on (300,300). `f` is the scene-relative frame.
export const sp = (f: number, from: number, dur = 18, damping = 13) =>
  interpolate(f, [from, from + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.spring({ damping }),
  });
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const SKIN = "#ffd9bd";
const INK = "#1b1530";

const Face: React.FC<{ cx: number; cy: number; r: number; children?: React.ReactNode; eyes?: "open" | "shut" }> = ({ cx, cy, r, children, eyes = "open" }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={SKIN} stroke={INK} strokeWidth={6} />
    <path d={`M${cx - r} ${cy - r * 0.15} Q${cx - r * 0.9} ${cy - r * 1.15} ${cx} ${cy - r * 1.02} Q${cx + r * 0.9} ${cy - r * 1.15} ${cx + r} ${cy - r * 0.15} Q${cx + r * 0.5} ${cy - r * 0.6} ${cx} ${cy - r * 0.62} Q${cx - r * 0.5} ${cy - r * 0.6} ${cx - r} ${cy - r * 0.15}Z`} fill="#3c2c28" />
    {eyes === "open" ? (
      <>
        <circle cx={cx - r * 0.35} cy={cy} r={r * 0.09} fill={INK} />
        <circle cx={cx + r * 0.35} cy={cy} r={r * 0.09} fill={INK} />
      </>
    ) : (
      <>
        <path d={`M${cx - r * 0.5} ${cy} l${r * 0.25} ${r * 0.08} l${-r * 0.25} ${r * 0.08}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={`M${cx + r * 0.5} ${cy} l${-r * 0.25} ${r * 0.08} l${r * 0.25} ${r * 0.08}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      </>
    )}
    {children}
  </g>
);

export const Flush: React.FC<{ f: number }> = ({ f }) => {
  const red = lin(f, 15, 60);
  const tilt = 25 * sp(f, 0, 20) - 10 * Math.sin(f / 8);
  return (
    <g>
      <Face cx={250} cy={320} r={170}>
        <ellipse cx={170} cy={390} rx={55} ry={34} fill="#ff4d4d" opacity={0.15 + 0.75 * red} />
        <ellipse cx={330} cy={390} rx={55} ry={34} fill="#ff4d4d" opacity={0.15 + 0.75 * red} />
        <path d="M205 430 Q250 455 295 430" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      </Face>
      <g transform={`translate(470 420) rotate(${tilt})`}>
        <rect x={-35} y={-150} width={70} height={190} rx={18} fill="#3fae6a" stroke={INK} strokeWidth={5} />
        <rect x={-18} y={-205} width={36} height={60} rx={8} fill="#3fae6a" stroke={INK} strokeWidth={5} />
        <rect x={-35} y={-90} width={70} height={60} fill="#e8fff0" />
      </g>
    </g>
  );
};

export const Earwax: React.FC<{ f: number }> = ({ f }) => {
  const a = sp(f, 6), b = sp(f, 16);
  const ear = (x: number) => (
    <path d={`M${x} 170 C${x + 120} 150 ${x + 150} 280 ${x + 90} 350 C${x + 60} 390 ${x + 80} 440 ${x + 30} 450 C${x - 20} 455 ${x - 30} 400 ${x - 10} 380`} fill={SKIN} stroke={INK} strokeWidth={6} />
  );
  return (
    <g>
      {ear(110)}
      {ear(360)}
      <g transform={`translate(160 470) scale(${a})`}>
        {[[-30, 0], [0, -14], [26, 6], [-6, 18]].map(([x, y], i) => (
          <polygon key={i} points={`${x},${y - 12} ${x + 14},${y} ${x + 2},${y + 12} ${x - 12},${y + 2}`} fill="#e9d6a8" stroke={INK} strokeWidth={3} />
        ))}
      </g>
      <path transform={`translate(410 470) scale(${b})`} d="M0 -38 C22 -10 30 6 30 18 A30 30 0 0 1 -30 18 C-30 6 -22 -10 0 -38Z" fill="#c98a2c" stroke={INK} strokeWidth={4} />
      <text x={160} y={560} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.white} opacity={a}>마른 귀지</text>
      <text x={410} y={560} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.white} opacity={b}>촉촉 귀지</text>
    </g>
  );
};

export const Cilantro: React.FC<{ f: number }> = ({ f }) => {
  const leaf = (x: number, y: number, s: number, r: number) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0 C-40 -20 -60 -70 -30 -100 C-10 -80 10 -80 30 -100 C60 -70 40 -20 0 0Z" fill="#4cbf5a" stroke={INK} strokeWidth={5} />
      <path d="M0 0 L0 -80" stroke="#2c8a3a" strokeWidth={5} />
    </g>
  );
  return (
    <g>
      <path d="M300 520 C290 430 280 360 300 260" stroke="#2c8a3a" strokeWidth={10} fill="none" />
      {leaf(300, 270, 1.4 * sp(f, 0), -10)}
      {leaf(250, 360, 1.1 * sp(f, 5), -50)}
      {leaf(345, 330, 1.1 * sp(f, 9), 45)}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = ((f + i * 14) % 80) / 80;
        const x = 140 + i * 65 + Math.sin(f / 10 + i) * 14;
        return <circle key={i} cx={x} cy={470 - p * 380} r={16 + (i % 3) * 8} fill="rgba(200,235,255,0.25)" stroke="#dff4ff" strokeWidth={4} opacity={1 - p} />;
      })}
    </g>
  );
};

export const Sneeze: React.FC<{ f: number }> = ({ f }) => {
  const burst = sp(f, 24, 14, 9);
  return (
    <g>
      <g transform={`translate(150 170) rotate(${f * 1.5})`}>
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={-8} y={-130} width={16} height={40} rx={8} fill={C.yellow} transform={`rotate(${i * 30})`} />
        ))}
        <circle r={80} fill={C.yellow} stroke={INK} strokeWidth={5} />
      </g>
      <Face cx={360} cy={380} r={150} eyes="shut">
        <ellipse cx={360} cy={455} rx={34} ry={26} fill={INK} />
      </Face>
      <g transform={`translate(360 560) scale(${burst})`} opacity={burst}>
        <text textAnchor="middle" fontSize={92} fontWeight={900} fill={C.white} stroke={INK} strokeWidth={10} paintOrder="stroke">에취!</text>
      </g>
    </g>
  );
};

export const Chrono: React.FC<{ f: number }> = ({ f }) => {
  const rot = interpolate(f, [0, 60], [0, 180], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <g>
      <g transform={`translate(300 300) rotate(${rot})`}>
        <path d="M0 -210 A210 210 0 0 1 0 210Z" fill={C.yellow} stroke={INK} strokeWidth={6} />
        <path d="M0 -210 A210 210 0 0 0 0 210Z" fill="#2a3f7a" stroke={INK} strokeWidth={6} />
        <circle cx={-110} cy={-40} r={50} fill="#f3f0d0" />
        <circle cx={-88} cy={-52} r={44} fill="#2a3f7a" />
        <circle cx={110} cy={0} r={60} fill="#ffb02e" />
      </g>
      <circle cx={300} cy={300} r={150} fill="#fff" stroke={INK} strokeWidth={6} opacity={0.95} />
      <line x1={300} y1={300} x2={300 + 90 * Math.sin(f / 6)} y2={300 - 90 * Math.cos(f / 6)} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <line x1={300} y1={300} x2={300 + 60 * Math.sin(f / 40)} y2={300 - 60 * Math.cos(f / 40)} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
      <circle cx={300} cy={300} r={12} fill={INK} />
    </g>
  );
};

export const Bitter: React.FC<{ f: number }> = ({ f }) => {
  const w = sp(f, 12);
  return (
    <g>
      <path d="M170 220 C170 120 430 120 430 220 L430 330 C430 480 170 480 170 330Z" fill="#ff8fa3" stroke={INK} strokeWidth={6} />
      <path d="M300 190 L300 400" stroke="#d95f78" strokeWidth={6} />
      {[[230, 260], [370, 260], [250, 340], [350, 340], [300, 440], [230, 410], [370, 410]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={12} fill={i < 4 ? "#7bd88f" : "#ffc2cf"} stroke={INK} strokeWidth={3} />
      ))}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${120 + i * 180} 110 q20 -25 40 0 t40 0`} stroke="#7bd88f" strokeWidth={9} fill="none" strokeLinecap="round" opacity={w} transform={`translate(0 ${-10 * Math.sin(f / 6 + i)})`} />
      ))}
      <text x={300} y={560} textAnchor="middle" fontSize={64} fontWeight={900} fill="#7bd88f" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={w}>
        써!
      </text>
    </g>
  );
};

export const Curly: React.FC<{ f: number }> = ({ f }) => {
  const draw = lin(f, 0, 40);
  return (
    <g>
      <circle cx={300} cy={340} r={150} fill={SKIN} stroke={INK} strokeWidth={6} />
      <circle cx={250} cy={360} r={13} fill={INK} />
      <circle cx={350} cy={360} r={13} fill={INK} />
      <path d="M260 420 Q300 445 340 420" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {Array.from({ length: 11 }).map((_, i) => {
        const a = Math.PI + (i / 10) * Math.PI;
        const x = 300 + 170 * Math.cos(a), y = 320 + 170 * Math.sin(a);
        return (
          <path
            key={i}
            d={`M${x} ${y} m-34 0 a34 34 0 1 1 68 0 a28 28 0 1 1 -56 0 a22 22 0 1 1 44 0`}
            fill="none"
            stroke="#3c2c28"
            strokeWidth={18}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
        );
      })}
    </g>
  );
};

export const Height: React.FC<{ f: number }> = ({ f }) => {
  const g = sp(f, 4, 30, 16);
  const bar = (x: number, h: number, c: string, label: string, d: number) => (
    <g>
      <rect x={x - 45} y={520 - h * sp(f, d, 26, 16)} width={90} height={h * sp(f, d, 26, 16)} rx={14} fill={c} stroke={INK} strokeWidth={5} />
      <text x={x} y={570} textAnchor="middle" fontSize={40} fontWeight={900} fill={C.white}>{label}</text>
    </g>
  );
  const arc = 0.8 * g;
  const a0 = Math.PI, a1 = Math.PI + Math.PI * arc;
  return (
    <g>
      {bar(110, 330, "#5ad2ff", "아빠", 0)}
      {bar(230, 290, "#ff8fb8", "엄마", 4)}
      {bar(350, 315, C.yellow, "나", 10)}
      <g transform="translate(490 300)">
        <path d="M-90 0 A90 90 0 0 1 90 0" stroke="#2a3f7a" strokeWidth={28} fill="none" />
        <path d={`M${90 * Math.cos(a0)} ${90 * Math.sin(a0)} A90 90 0 0 1 ${90 * Math.cos(a1)} ${90 * Math.sin(a1)}`} stroke={C.orange} strokeWidth={28} fill="none" />
        <text y={-10} textAnchor="middle" fontSize={54} fontWeight={900} fill={C.white}>{Math.round(80 * g)}%</text>
      </g>
    </g>
  );
};

const Drop: React.FC<{ x: number; y: number; s: number; label: string; color: string }> = ({ x, y, s, label, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -95 C45 -40 70 0 70 30 A70 70 0 0 1 -70 30 C-70 0 -45 -40 0 -95Z" fill={color} stroke={INK} strokeWidth={6} />
    <text y={52} textAnchor="middle" fontSize={64} fontWeight={900} fill="#fff">{label}</text>
  </g>
);

export const Blood: React.FC<{ f: number }> = ({ f }) => {
  const kids = ["AB", "A", "B", "O"];
  const k = kids[Math.floor(Math.max(0, f - 24) / 10) % 4];
  return (
    <g>
      <Drop x={150} y={210} s={sp(f, 0)} label="A" color="#e8324a" />
      <Drop x={450} y={210} s={sp(f, 6)} label="B" color="#e8324a" />
      <path d="M190 300 L290 390 M410 300 L310 390" stroke={C.white} strokeWidth={8} strokeLinecap="round" opacity={sp(f, 14)} />
      <Drop x={300} y={470} s={sp(f, 20) * 1.05} label={k} color="#b81d33" />
    </g>
  );
};

export const TongueRoll: React.FC<{ f: number; reveal: number }> = ({ f, reveal }) => {
  const x = sp(f, reveal, 14, 9);
  return (
    <g>
      <Face cx={170} cy={300} r={120}>
        <path d="M140 365 Q170 400 200 365 Q205 395 170 410 Q135 395 140 365Z" fill="#ff8fa3" stroke={INK} strokeWidth={5} />
      </Face>
      <Face cx={430} cy={300} r={120}>
        <path d="M395 370 Q430 380 465 370 Q462 405 430 410 Q398 405 395 370Z" fill="#ff8fa3" stroke={INK} strokeWidth={5} />
      </Face>
      <text x={300} y={500} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.white}>일란성 쌍둥이</text>
      <g transform={`translate(300 300) scale(${0.4 + 0.6 * x}) rotate(-8)`} opacity={x}>
        <rect x={-250} y={-80} width={500} height={160} rx={30} fill="rgba(255,255,255,0.95)" stroke={C.red} strokeWidth={14} />
        <text y={34} textAnchor="middle" fontSize={88} fontWeight={900} fill={C.red}>유전 공식 X</text>
      </g>
    </g>
  );
};

export const ICONS: Record<number, React.FC<{ f: number }>> = {
  1: Flush,
  2: Earwax,
  3: Cilantro,
  4: Sneeze,
  5: Chrono,
  6: Bitter,
  7: Curly,
  8: Height,
  9: Blood,
};
