// A small 3D city-map renderer in SVG: tilted axonometric camera, white block buildings,
// a stream channel down the middle, an elevated highway, the Han river and a pump house.
// Everything is a pure function of the frame (no state), so it renders in parallel.

export const ROT = (20 * Math.PI) / 180;
const CA = Math.cos(ROT), SA = Math.sin(ROT);
export const U = 40, K = 0.62, H = 0.85;

export type Cam = { tx: number; ty: number; zoom: number };
export const SCREEN_W = 1080, SCREEN_H = 1920, CX = 540, CY = 900;

const raw = (x: number, y: number, z: number): [number, number] => [(x * CA - y * SA) * U, (x * SA + y * CA) * U * K - z * U * H];
export const proj = (x: number, y: number, z: number, c: Cam): [number, number] => {
  const [px, py] = raw(x, y, z), [ox, oy] = raw(c.tx, c.ty, 0);
  return [(px - ox) * c.zoom + CX, (py - oy) * c.zoom + CY];
};
const depth = (x: number, y: number) => x * SA + y * CA;
const pts = (c: Cam, p: [number, number, number][]) => p.map(([x, y, z]) => proj(x, y, z, c).map((v) => v.toFixed(1)).join(",")).join(" ");

// deterministic pseudo-random
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export type WorldState = {
  covered: number; // 0..1 concrete slab + highway present
  slabAlpha: number; // slab opacity (to peek at the stream below)
  removal: number; // 0..1 highway segments taken away from north to south
  water: number; // 0..1 water level in the stream
  fill: number; // 0..1 how far the pumped water has reached (from y=-30 down to y=30)
  flow: number; // animation phase for pipe/flow dashes
  pumpOn: number; // 0..1 pump highlight
  f: number;
};

type Box = { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number; top: string; fy: string; fx: string; floors?: boolean; o?: number; lift?: number };

const Y0 = -30, Y1 = 30; // stream extent
const RIVER_Y = -36;

const CITY: Box[] = (() => {
  const out: Box[] = [];
  let i = 0;
  for (const side of [-1, 1]) {
    for (let gx = 0; gx < 5; gx++) {
      for (let gy = -16; gy < 16; gy++) {
        i++;
        if (rnd(i * 3.1) < 0.12) continue; // little plazas
        const w = 1.5 + rnd(i) * 0.5, d = 1.4 + rnd(i * 1.7) * 0.5;
        const xa = 3.6 + gx * 2.3;
        const x0 = side > 0 ? xa : -xa - w;
        const y0 = gy * 2.1 + (gx % 2) * 0.4;
        const tall = rnd(i * 5.3) < 0.18;
        const h = tall ? 3.5 + rnd(i * 2.2) * 3.5 : 0.6 + rnd(i * 2.9) * 1.8;
        out.push({ x0, x1: x0 + w, y0, y1: y0 + d, z0: 0, z1: h, top: "#ffffff", fy: "#e2e7ee", fx: "#c9d2dd", floors: h > 2.5 });
      }
    }
  }
  return out;
})();

const TREES = Array.from({ length: 46 }).map((_, i) => ({ x: (i % 2 ? 1 : -1) * (1.75 + rnd(i) * 0.3), y: Y0 + 1 + i * 1.28, r: 0.32 + rnd(i * 4) * 0.12 }));

const boxFaces = (b: Box, c: Cam, key: string) => {
  const lift = b.lift ?? 0;
  const z0 = b.z0 + lift, z1 = b.z1 + lift;
  const top = pts(c, [[b.x0, b.y0, z1], [b.x1, b.y0, z1], [b.x1, b.y1, z1], [b.x0, b.y1, z1]]);
  const fy = pts(c, [[b.x0, b.y1, z0], [b.x1, b.y1, z0], [b.x1, b.y1, z1], [b.x0, b.y1, z1]]);
  const fx = pts(c, [[b.x1, b.y0, z0], [b.x1, b.y1, z0], [b.x1, b.y1, z1], [b.x1, b.y0, z1]]);
  const sw = Math.max(0.6, 1.4 * c.zoom);
  const floors: React.ReactNode[] = [];
  if (b.floors && c.zoom > 0.8) {
    for (let z = z0 + 0.35; z < z1 - 0.1; z += 0.35) {
      const [a1, a2] = [proj(b.x0, b.y1, z, c), proj(b.x1, b.y1, z, c)];
      floors.push(<line key={z} x1={a1[0]} y1={a1[1]} x2={a2[0]} y2={a2[1]} stroke="#b9c3cf" strokeWidth={sw * 0.7} />);
    }
  }
  return (
    <g key={key} opacity={b.o ?? 1}>
      <polygon points={fx} fill={b.fx} stroke="#8d99a8" strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={fy} fill={b.fy} stroke="#8d99a8" strokeWidth={sw} strokeLinejoin="round" />
      {floors}
      <polygon points={top} fill={b.top} stroke="#8d99a8" strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
};

const quad = (c: Cam, x0: number, x1: number, y0: number, y1: number, z: number) => pts(c, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]);

export const World: React.FC<{ cam: Cam; s: WorldState }> = ({ cam: c, s }) => {
  const objs: { d: number; node: React.ReactNode }[] = [];
  CITY.forEach((b, i) => objs.push({ d: depth(b.x1, b.y1), node: boxFaces(b, c, `c${i}`) }));

  // elevated highway: deck segments on pillars, removed north->south during "removal"
  const SEG = 2;
  const nSeg = (Y1 - Y0) / SEG;
  if (s.covered > 0) {
    for (let k = 0; k < nSeg; k++) {
      const y0 = Y0 + k * SEG;
      const gone = Math.min(1, Math.max(0, s.removal * (nSeg + 4) - k));
      if (gone >= 1) continue;
      const o = s.covered * (1 - gone);
      const lift = gone * 2.5;
      objs.push({ d: depth(2.4, y0 + SEG), node: boxFaces({ x0: -2.4, x1: 2.4, y0, y1: y0 + SEG, z0: 1.25, z1: 1.5, top: "#9aa3ad", fy: "#7d8792", fx: "#6c7682", o, lift }, c, `h${k}`) });
      if (k % 2 === 0) {
        for (const px of [-1.5, 1.2]) {
          objs.push({ d: depth(px + 0.3, y0 + 1.3), node: boxFaces({ x0: px, x1: px + 0.3, y0: y0 + 1, y1: y0 + 1.3, z0: 0, z1: 1.25, top: "#b8c0c8", fy: "#9aa3ad", fx: "#87909b", o, lift: lift * 0.3 }, c, `p${k}${px}`) });
        }
      }
      // cars
      if (o > 0.5) {
        for (let n = 0; n < 2; n++) {
          const cy = y0 + ((s.f * 0.06 + k * 0.7 + n) % SEG);
          const lane = n ? 0.9 : -1.3;
          objs.push({ d: depth(lane + 0.5, cy + 0.8) + 0.01, node: boxFaces({ x0: lane, x1: lane + 0.5, y0: cy, y1: cy + 0.8, z0: 1.5, z1: 1.75, top: n ? "#ff6b5b" : "#4c9be8", fy: n ? "#d9534f" : "#3a7fc4", fx: n ? "#b94440" : "#2f69a3", o, lift }, c, `car${k}${n}`) });
        }
      }
    }
  }
  // trees along the walkways
  TREES.forEach((t, i) => {
    const [x, y] = proj(t.x, t.y, 0.45, c);
    const [bx, by] = proj(t.x, t.y, 0, c);
    objs.push({
      d: depth(t.x, t.y),
      node: (
        <g key={`t${i}`}>
          <line x1={bx} y1={by} x2={x} y2={y} stroke="#7a5a3a" strokeWidth={3 * c.zoom} />
          <circle cx={x} cy={y} r={t.r * U * c.zoom * 0.7} fill="#7cc576" stroke="#4f9a4b" strokeWidth={1.2 * c.zoom} />
        </g>
      ),
    });
  });
  // pump house at the river end
  objs.push({ d: depth(1.6, Y0 - 2), node: boxFaces({ x0: 0.6, x1: 2.6, y0: Y0 - 3.6, y1: Y0 - 2, z0: 0, z1: 1.2, top: s.pumpOn > 0.5 ? "#ffe2dc" : "#ffffff", fy: "#e2e7ee", fx: "#c9d2dd" }, c, "pump") });
  objs.sort((a, b) => a.d - b.d);

  // stream channel
  const bedZ = -0.45;
  const lvl = bedZ + 0.05 + 0.3 * s.water;
  const fillTo = Y0 + s.fill * (Y1 - Y0);
  const waterY1 = Math.min(Y1, fillTo);

  // pipe from river to stream head (dashes move when pumping)
  const pipe = [proj(1.6, RIVER_Y + 2, 0.15, c), proj(1.6, Y0 - 2, 0.15, c), proj(1.6, Y0 + 0.5, 0.15, c), proj(0.3, Y0 + 0.5, 0.15, c)];
  const pipeD = `M${pipe.map((p) => p.join(" ")).join(" L")}`;

  return (
    <g>
      {/* ground */}
      <polygon points={quad(c, -16, 16, RIVER_Y - 8, 36, 0)} fill="#eef1f4" />
      {/* Han river */}
      <polygon points={quad(c, -16, 16, RIVER_Y - 8, RIVER_Y + 1.5, -0.2)} fill="#4f9fe0" />
      <polygon points={quad(c, -16, 16, RIVER_Y + 1.5, RIVER_Y + 2.2, 0)} fill="#cfe3c4" />
      {/* roads beside the stream */}
      <polygon points={quad(c, -3.3, -2.2, Y0 - 4, Y1 + 4, 0)} fill="#cfd5dc" />
      <polygon points={quad(c, 2.2, 3.3, Y0 - 4, Y1 + 4, 0)} fill="#cfd5dc" />
      {/* cross streets */}
      {Array.from({ length: 8 }).map((_, i) => {
        const y = Y0 + 3 + i * 7.6;
        return <polygon key={i} points={quad(c, -16, 16, y, y + 0.7, 0)} fill="#d8dde3" />;
      })}
      {/* walkways */}
      <polygon points={quad(c, -2.2, -1.1, Y0, Y1, 0)} fill="#e9e1cf" />
      <polygon points={quad(c, 1.1, 2.2, Y0, Y1, 0)} fill="#e9e1cf" />
      {/* channel walls + dry bed */}
      <polygon points={pts(c, [[-1.1, Y0, 0], [-1.1, Y1, 0], [-1.1, Y1, bedZ], [-1.1, Y0, bedZ]])} fill="#b7ab92" />
      <polygon points={quad(c, -1.1, 1.1, Y0, Y1, bedZ)} fill="#d9c9a3" />
      {Array.from({ length: 14 }).map((_, i) => {
        const [x, y] = proj(-0.6 + rnd(i) * 1.2, Y0 + 2 + i * 4.1, bedZ, c);
        return <ellipse key={i} cx={x} cy={y} rx={9 * c.zoom} ry={5 * c.zoom} fill="#bfae86" />;
      })}
      {/* water */}
      {s.water > 0.02 && waterY1 > Y0 && (
        <g>
          <polygon points={quad(c, -1.1, 1.1, Y0, waterY1, lvl)} fill="#5aaef0" opacity={0.92} />
          {Array.from({ length: 10 }).map((_, i) => {
            const yy = Y0 + ((i * 6 + s.f * 0.12) % (Y1 - Y0));
            if (yy > waterY1 - 0.5) return null;
            const [a, b] = [proj(-0.5, yy, lvl, c), proj(0.3, yy + 0.4, lvl, c)];
            return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#d8f0ff" strokeWidth={3 * c.zoom} strokeLinecap="round" />;
          })}
        </g>
      )}
      {/* concrete slab covering the stream (the past) */}
      {s.covered > 0 && (
        <g opacity={s.covered * s.slabAlpha}>
          {Array.from({ length: nSeg }).map((_, k) => {
            const gone = Math.min(1, Math.max(0, s.removal * (nSeg + 4) - k));
            if (gone >= 1) return null;
            const y0 = Y0 + k * SEG;
            return <polygon key={k} points={quad(c, -2.2, 2.2, y0, y0 + SEG, 0.02)} fill="#a9b1ba" stroke="#8d96a0" strokeWidth={c.zoom} opacity={1 - gone} />;
          })}
        </g>
      )}
      {/* pipe */}
      <path d={pipeD} fill="none" stroke="#5b6b7c" strokeWidth={9 * c.zoom} strokeLinejoin="round" />
      <path d={pipeD} fill="none" stroke="#5aaef0" strokeWidth={5 * c.zoom} strokeLinejoin="round" strokeDasharray={`${14 * c.zoom} ${12 * c.zoom}`} strokeDashoffset={-s.flow * 2 * c.zoom} opacity={s.pumpOn} />
      {objs.map((o) => o.node)}
    </g>
  );
};
