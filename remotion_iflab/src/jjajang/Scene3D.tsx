import { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { appTexture, menuTexture, packetTexture, signTexture, SignStyle, windowTexture } from "./textures";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.45, 0, 0.2, 1);

// ---------- eras ----------
export type Era = {
  sky: string;
  ground: string;
  walk: string;
  wall: string;
  awning: string;
  sign: SignStyle;
  side: { wall: string; glass: string; h: number; cols: number; rows: number; modern: boolean }[];
  people: string[];
  car: string;
  menu: string;
};

export const ERAS: Era[] = [
  {
    sky: "#f2d9ab", ground: "#8d8a80", walk: "#c9b99a", wall: "#efe4cc", awning: "#b8432f",
    sign: { bg: "#f6efe0", fg: "#c4261d", sub: "#2b4f9a", border: "#2b4f9a" },
    side: [
      { wall: "#a5573c", glass: "#4a5a66", h: 3.6, cols: 3, rows: 2, modern: false },
      { wall: "#b9a488", glass: "#4a5a66", h: 3.0, cols: 3, rows: 2, modern: false },
      { wall: "#8f4c36", glass: "#4a5a66", h: 4.4, cols: 4, rows: 3, modern: false },
    ],
    people: ["#5b4a3a", "#3c4a5e", "#7a6a50", "#2e2e2e", "#6b3d2e"], car: "#d8cfb8", menu: "100원",
  },
  {
    sky: "#bcdcf2", ground: "#77797c", walk: "#c7c1b5", wall: "#f3f0ea", awning: "#d8262c",
    sign: { bg: "#d8262c", fg: "#ffe14d", sub: "#ffffff" },
    side: [
      { wall: "#d6c7ad", glass: "#3f6f95", h: 6.0, cols: 4, rows: 5, modern: false },
      { wall: "#c9ccd1", glass: "#3f6f95", h: 4.8, cols: 4, rows: 4, modern: false },
      { wall: "#e3d2b4", glass: "#3f6f95", h: 7.5, cols: 5, rows: 6, modern: false },
    ],
    people: ["#2f5d9a", "#c23b3b", "#333333", "#e0a83b", "#4b8a5a"], car: "#2a2a2e", menu: "2,742원",
  },
  {
    sky: "#a9d4f2", ground: "#6c6f73", walk: "#d2d0cc", wall: "#2c2c30", awning: "#2c2c30",
    sign: { bg: "#151517", fg: "#e2b04a", sub: "#e2b04a" },
    side: [
      { wall: "#8aa3b8", glass: "#2f5f86", h: 9.0, cols: 5, rows: 9, modern: true },
      { wall: "#d9dde2", glass: "#4b7ea6", h: 7.0, cols: 4, rows: 7, modern: true },
      { wall: "#9cb1c2", glass: "#2f5f86", h: 11, cols: 6, rows: 11, modern: true },
    ],
    people: ["#1f1f1f", "#f0f0f0", "#3a5f8a", "#a33", "#7a7a7a"], car: "#f2f2f2", menu: "4,500원",
  },
  {
    sky: "#cfe6f7", ground: "#5f6266", walk: "#dcdcdc", wall: "#f7f7f5", awning: "#f7f7f5",
    sign: { bg: "#ffffff", fg: "#e0242b", sub: "#111111", glow: true },
    side: [
      { wall: "#7fa7c6", glass: "#3c79a8", h: 13, cols: 6, rows: 14, modern: true },
      { wall: "#e7ecf0", glass: "#5d93bd", h: 9.5, cols: 5, rows: 10, modern: true },
      { wall: "#6f97b8", glass: "#3c79a8", h: 15, cols: 6, rows: 16, modern: true },
    ],
    people: ["#e9e4da", "#1e1e1e", "#9fb7cf", "#d77", "#5a6a4a"], car: "#3d4b5c", menu: "7,577원",
  },
];

// ramen: 1963, 1970, 1981, 2023 (shop sign text set per theme)
export const RAMEN_ERAS: Era[] = [
  { ...ERAS[0], menu: "10원" },
  {
    ...ERAS[0], sky: "#e9dcc0", wall: "#e6e9ee", awning: "#2b4f9a",
    sign: { bg: "#2b4f9a", fg: "#ffffff", sub: "#ffe14d" },
    side: [
      { wall: "#9a5a40", glass: "#4a5a66", h: 4.4, cols: 3, rows: 3, modern: false },
      { wall: "#c4b294", glass: "#4a5a66", h: 3.6, cols: 3, rows: 2, modern: false },
      { wall: "#8b5a44", glass: "#4a5a66", h: 5.4, cols: 4, rows: 4, modern: false },
    ],
    people: ["#4a4a5e", "#7a5a40", "#2e2e2e", "#8a3a3a", "#3a5a4a"], menu: "20원",
  },
  { ...ERAS[1], sign: { bg: "#1f7a3a", fg: "#ffffff", sub: "#ffe14d" }, awning: "#1f7a3a", menu: "100원" },
  { ...ERAS[3], sign: { bg: "#ffffff", fg: "#1f6feb", sub: "#e0242b", glow: true }, menu: "910원" },
];
const THEMES = {
  jjajang: { eras: ERAS, main: ["홍반점", "홍반점", "홍반점", "홍반점"], sub: ["중화요리", "중화요리", "중화요리", "중화요리"], board: "차림표", items: ["짜장면", "짬뽕", "탕수육"] },
  ramen: { eras: RAMEN_ERAS, main: ["행복상회", "행복슈퍼", "행복슈퍼", "행복24"], sub: ["식료품", "연쇄점", "식료품", "편의점"], board: "가격표", items: ["라면", "사이다", "과자"] },
};
export type Theme = keyof typeof THEMES;

// ---------- primitives ----------
const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; rough?: number; metal?: number; map?: THREE.Texture; emissive?: string }> = ({ p, s, c, r, rough = 0.85, metal = 0, map, emissive }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} map={map} emissive={emissive ?? "#000"} emissiveMap={emissive ? map : undefined} emissiveIntensity={emissive ? 0.6 : 0} />
  </mesh>
);
const Cyl: React.FC<{ p: V3; rt: number; rb?: number; h: number; c: string; r?: V3; seg?: number; metal?: number; rough?: number }> = ({ p, rt, rb, h, c, r, seg = 24, metal = 0, rough = 0.7 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <cylinderGeometry args={[rt, rb ?? rt, h, seg]} />
    <meshStandardMaterial color={c} metalness={metal} roughness={rough} />
  </mesh>
);

// ---------- camera driven by frame ----------
const Rig: React.FC<{ pos: V3; look: V3; fov: number }> = ({ pos, look, fov }) => {
  const ref = useRef<THREE.PerspectiveCamera>(null);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    if (ref.current) set({ camera: ref.current });
  }, [set]);
  return (
    <perspectiveCamera
      ref={ref}
      position={pos}
      fov={fov}
      aspect={size.width / size.height}
      near={0.1}
      far={200}
      onUpdate={(c) => {
        c.lookAt(...look);
        c.updateProjectionMatrix();
      }}
    />
  );
};

// ---------- the bowl ----------
const bowlProfile = (() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push(new THREE.Vector2(0.18 + 0.42 * Math.sin((t * Math.PI) / 2), 0.32 * (1 - Math.cos((t * Math.PI) / 2))));
  }
  pts.push(new THREE.Vector2(0.62, 0.34));
  pts.push(new THREE.Vector2(0.58, 0.34));
  for (let i = 12; i >= 0; i--) {
    const t = i / 12;
    pts.push(new THREE.Vector2(0.15 + 0.41 * Math.sin((t * Math.PI) / 2), 0.04 + 0.28 * (1 - Math.cos((t * Math.PI) / 2))));
  }
  return pts;
})();

const Bowl: React.FC<{ y: number; squash: number; spin: number }> = ({ y, squash, spin }) => {
  const cukes = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ a: i * 0.7, r: 0.08 + (i % 3) * 0.06 })), []);
  return (
    <group position={[0, y, 0]} scale={[1 + squash, 1 - squash, 1 + squash]} rotation={[0, spin, 0]}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[bowlProfile, 48]} />
        <meshStandardMaterial color="#fbfbf7" roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.6, 0.018, 8, 64]} />
        <meshStandardMaterial color="#2c5aa8" />
      </mesh>
      {/* noodles */}
      <Cyl p={[0, 0.25, 0]} rt={0.55} rb={0.4} h={0.1} c="#f0cf86" rough={0.6} seg={40} />
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, i * 0.4]}>
          <torusGeometry args={[0.2 + i * 0.03, 0.018, 6, 40, Math.PI * 1.3]} />
          <meshStandardMaterial color="#f3d796" roughness={0.6} />
        </mesh>
      ))}
      {/* black bean sauce */}
      <mesh position={[0.03, 0.31, 0]} scale={[1, 0.32, 1]} castShadow>
        <sphereGeometry args={[0.34, 28, 16]} />
        <meshStandardMaterial color="#2e1a0c" roughness={0.28} metalness={0.05} />
      </mesh>
      {[[-0.1, 0.12], [0.14, -0.05], [0.05, 0.16], [-0.12, -0.12]].map(([x, z], i) => (
        <Box key={i} p={[x, 0.42, z]} s={[0.07, 0.05, 0.07]} c={i % 2 ? "#5c3a1f" : "#e8dcc0"} r={[0, i, 0]} />
      ))}
      {/* cucumber */}
      {cukes.map((k, i) => (
        <Box key={i} p={[Math.cos(k.a) * k.r, 0.43, Math.sin(k.a) * k.r]} s={[0.16, 0.015, 0.025]} c="#6fae3c" r={[0, k.a, 0]} />
      ))}
    </group>
  );
};

const Table: React.FC<{ era: number }> = ({ era }) => {
  const top = ["#b23a2a", "#c8202a", "#3a3a3e", "#e8e4dc"][era];
  return (
    <group>
      <Cyl p={[0, 0.72, 0]} rt={1.05} h={0.06} c={top} seg={40} rough={0.5} />
      <Cyl p={[0, 0.36, 0]} rt={0.07} h={0.7} c="#555" metal={0.6} />
      <Cyl p={[0, 0.02, 0]} rt={0.45} h={0.04} c="#555" metal={0.6} />
      {/* danmuji plate + chopsticks */}
      <Cyl p={[0.72, 0.77, 0.25]} rt={0.2} rb={0.16} h={0.04} c="#ffffff" rough={0.3} />
      {[0, 1, 2].map((i) => (
        <Cyl key={i} p={[0.66 + i * 0.07, 0.8, 0.22 + (i % 2) * 0.08]} rt={0.06} h={0.02} c="#f4d43a" />
      ))}
      <Cyl p={[-0.75, 0.77, 0.3]} rt={0.012} h={0.75} c="#c89a5a" r={[Math.PI / 2, 0, 0.15]} seg={6} />
      <Cyl p={[-0.69, 0.77, 0.3]} rt={0.012} h={0.75} c="#c89a5a" r={[Math.PI / 2, 0, 0.1]} seg={6} />
    </group>
  );
};

// ---------- street ----------
const Person: React.FC<{ x: number; z: number; c: string; step: number; dir: number }> = ({ x, z, c, step, dir }) => {
  const sw = Math.sin(step) * 0.5;
  return (
    <group position={[x, 0, z]} rotation={[0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
      <Box p={[0, 1.15, 0]} s={[0.36, 0.55, 0.22]} c={c} />
      <mesh position={[0, 1.6, 0]} castShadow>
        <sphereGeometry args={[0.15, 12, 10]} />
        <meshStandardMaterial color="#f1c9a0" />
      </mesh>
      <Box p={[0, 1.72, -0.02]} s={[0.3, 0.1, 0.3]} c="#1d1d1d" />
      <group position={[-0.09, 0.85, 0]} rotation={[sw, 0, 0]}>
        <Box p={[0, -0.42, 0]} s={[0.13, 0.85, 0.15]} c="#2d3442" />
      </group>
      <group position={[0.09, 0.85, 0]} rotation={[-sw, 0, 0]}>
        <Box p={[0, -0.42, 0]} s={[0.13, 0.85, 0.15]} c="#2d3442" />
      </group>
    </group>
  );
};

const Car: React.FC<{ x: number; c: string; era: number }> = ({ x, c, era }) => {
  const long = era === 0 ? 3.4 : 3.9;
  const cab = era >= 2 ? 0.55 : 0.6;
  return (
    <group position={[x, 0, 3.6]}>
      <Box p={[0, 0.55, 0]} s={[long, 0.55, 1.6]} c={c} rough={0.35} />
      <Box p={[-0.15, 1.05, 0]} s={[long * 0.5, cab, 1.45]} c={era >= 2 ? "#2b3b4d" : c} rough={0.3} />
      <Box p={[-0.15, 1.05, 0]} s={[long * 0.52, cab * 0.7, 1.47]} c="#9fc3dd" rough={0.1} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <Cyl key={`${sx}${sz}`} p={[sx * long * 0.32, 0.3, sz * 0.8]} rt={0.3} h={0.2} c="#151515" r={[Math.PI / 2, 0, 0]} />),
      )}
    </group>
  );
};

// rider sitting on a bike or motorcycle
const Rider: React.FC<{ c: string; x: number; y: number; helmet: boolean }> = ({ c, x, y, helmet }) => (
  <group position={[x, y, 0]}>
    <Box p={[0, 0.3, 0]} s={[0.24, 0.5, 0.34]} c={c} r={[0, 0, -0.25]} />
    <mesh position={[0.08, 0.68, 0]} castShadow>
      <sphereGeometry args={[0.14, 12, 10]} />
      <meshStandardMaterial color={helmet ? "#f3f3f3" : "#f1c9a0"} roughness={helmet ? 0.3 : 0.8} />
    </mesh>
    {!helmet && <Box p={[0.06, 0.79, 0]} s={[0.26, 0.08, 0.28]} c="#1d1d1d" />}
    <Box p={[0.2, 0.05, 0.12]} s={[0.45, 0.12, 0.12]} c="#2d3442" />
    <Box p={[0.2, 0.05, -0.12]} s={[0.45, 0.12, 0.12]} c="#2d3442" />
    <Box p={[0.28, 0.4, 0]} s={[0.4, 0.08, 0.36]} c={c} r={[0, 0, -0.5]} />
  </group>
);

// delivery robot (sidewalk robot: six wheels, cargo box, flag)
const Robot: React.FC<{ wheel: number; lid: number }> = ({ wheel, lid }) => (
  <group>
    <Box p={[0, 0.45, 0]} s={[0.9, 0.55, 0.62]} c="#f4f5f7" rough={0.35} />
    <Box p={[0, 0.2, 0]} s={[0.92, 0.12, 0.64]} c="#2b2f36" />
    <group position={[-0.45, 0.73, 0]} rotation={[0, 0, lid]}>
      <Box p={[0.45, 0.02, 0]} s={[0.9, 0.05, 0.62]} c="#39c5a8" rough={0.4} />
    </group>
    <Box p={[0.46, 0.5, 0]} s={[0.02, 0.16, 0.44]} c="#111" />
    {[-0.12, 0.12].map((z) => (
      <mesh key={z} position={[0.475, 0.5, z]}>
        <boxGeometry args={[0.01, 0.05, 0.1]} />
        <meshStandardMaterial color="#6ff" emissive="#6ff" emissiveIntensity={1.5} />
      </mesh>
    ))}
    {[-0.32, 0, 0.32].map((x) =>
      [-0.34, 0.34].map((z) => <Cyl key={`${x}${z}`} p={[x, 0.13, z]} rt={0.13} h={0.08} c="#151515" r={[Math.PI / 2, wheel, 0]} seg={12} />),
    )}
    <Cyl p={[-0.35, 1.05, 0.22]} rt={0.008} h={0.7} c="#888" seg={6} />
    <Box p={[-0.27, 1.32, 0.22]} s={[0.16, 0.11, 0.01]} c="#ff5a3c" />
  </group>
);

// delivery vehicle, one per era; drives in (x offset) and parks by the shop
const Delivery: React.FC<{ era: number; drive: number; frame: number }> = ({ era, drive, frame }) => {
  const box = (c: string, p: V3) => <Box p={p} s={[0.5, 0.42, 0.42]} c={c} rough={era <= 1 ? 0.25 : 0.6} metal={era <= 1 ? 0.6 : 0} />;
  const x = interpolate(drive, [0, 1], [-6.5, -1.45]);
  const rot = interpolate(drive, [0.75, 1], [0, 0.4], clamp);
  const moving = drive > 0 && drive < 1;
  const bob = moving ? Math.sin(frame * 1.3) * 0.015 : 0;
  if (era === 3)
    return (
      <group position={[x - 0.1, bob, -1.05]} rotation={[0, rot * 0.6, 0]}>
        <Robot wheel={frame * 0.4 * (moving ? 1 : 0)} lid={interpolate(drive, [0.98, 1], [0, 0.7], clamp)} />
      </group>
    );
  const rider = drive > 0;
  if (era === 0)
    return (
      <group position={[x, bob, -2.0]} rotation={[0, rot, 0]}>
        {[-0.55, 0.55].map((x) => (
          <mesh key={x} position={[x, 0.36, 0]}>
            <torusGeometry args={[0.34, 0.03, 8, 24]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        ))}
        <Box p={[0, 0.62, 0]} s={[1.1, 0.05, 0.05]} c="#2a2a2a" r={[0, 0, 0.1]} />
        <Box p={[0.45, 0.85, 0]} s={[0.05, 0.5, 0.05]} c="#2a2a2a" />
        <Box p={[0.45, 1.1, 0]} s={[0.05, 0.05, 0.5]} c="#2a2a2a" />
        {box("#c9ccd0", [-0.5, 0.95, 0])}
        {rider && <Rider c="#f2efe6" x={-0.05} y={0.72} helmet={false} />}
      </group>
    );
  const color = ["", "#c62828", "#f2f2f2"][era];
  const boxC = ["", "#c9ccd0", "#d0d3d6"][era];
  return (
    <group position={[x, bob, -2.0]} rotation={[0, rot, 0]}>
      {[-0.5, 0.5].map((x) => (
        <Cyl key={x} p={[x, 0.26, 0]} rt={0.25} h={0.14} c="#151515" r={[Math.PI / 2, 0, 0]} />
      ))}
      <Box p={[0, 0.5, 0]} s={[1.0, 0.3, 0.32]} c={color} rough={0.35} />
      <Box p={[0.45, 0.8, 0]} s={[0.12, 0.6, 0.12]} c={color} r={[0, 0, -0.3]} />
      <Box p={[0.55, 1.1, 0]} s={[0.05, 0.05, 0.6]} c="#222" />
      {box(boxC, [-0.4, 0.92, 0])}
      {rider && <Rider c={era === 1 ? "#2f5d9a" : "#222"} x={0.0} y={0.62} helmet />}
    </group>
  );
};

// floating phone with a delivery-app screen (2014 era)
const Phone: React.FC<{ s: number; map: THREE.Texture; frame: number }> = ({ s, map, frame }) => (
  <group position={[1.1, 1.75 + Math.sin(frame * 0.08) * 0.04, 0.5]} scale={s * 0.8} rotation={[0, -0.3, -0.06]}>
    <Box p={[0, 0, 0]} s={[0.62, 1.2, 0.06]} c="#111" rough={0.3} />
    <mesh position={[0, 0, 0.032]}>
      <planeGeometry args={[0.56, 1.12]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  </group>
);

const Building: React.FC<{ x: number; z: number; w: number; d: number; h: number; map: THREE.Texture; rise: number }> = ({ x, z, w, d, h, map, rise }) => (
  <group position={[x, 0, z]} scale={[1, Math.max(0.001, rise), 1]}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial map={map} roughness={0.8} />
    </mesh>
    <Box p={[0, h + 0.08, 0]} s={[w + 0.1, 0.16, d + 0.1]} c="#5b5b5b" />
  </group>
);

const Tree: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.7, 0]} rt={0.08} rb={0.11} h={1.4} c="#6b4a2f" seg={8} />
    <mesh position={[0, 1.8, 0]} castShadow>
      <icosahedronGeometry args={[0.7, 0]} />
      <meshStandardMaterial color="#5f9c48" flatShading />
    </mesh>
  </group>
);

// ---------- ramen props ----------
// yellow aluminium pot with noodles, broth, egg and spring onion
const Pot: React.FC<{ y: number; squash: number; spin: number; frame: number }> = ({ y, squash, spin, frame }) => (
  <group position={[0, y, 0]} scale={[1 + squash, 1 - squash, 1 + squash]} rotation={[0, spin, 0]}>
    <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.55, 0.5, 0.4, 40, 1, true]} />
      <meshStandardMaterial color="#e3b347" metalness={0.55} roughness={0.32} side={THREE.DoubleSide} />
    </mesh>
    <Cyl p={[0, 0.01, 0]} rt={0.5} h={0.02} c="#c99a36" metal={0.5} rough={0.35} seg={40} />
    <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.55, 0.02, 8, 48]} />
      <meshStandardMaterial color="#f0c860" metalness={0.6} roughness={0.3} />
    </mesh>
    {[-1, 1].map((sx) => (
      <mesh key={sx} position={[sx * 0.62, 0.33, 0]} rotation={[0, 0, sx * 0.2]}>
        <torusGeometry args={[0.08, 0.02, 6, 16, Math.PI]} />
        <meshStandardMaterial color="#e3b347" metalness={0.55} roughness={0.32} />
      </mesh>
    ))}
    {/* broth */}
    <Cyl p={[0, 0.3, 0]} rt={0.53} h={0.04} c="#c8502a" rough={0.25} seg={40} />
    {/* curly noodles */}
    {Array.from({ length: 12 }).map((_, i) => (
      <mesh key={i} position={[Math.cos(i * 2.4) * 0.15, 0.34, Math.sin(i * 2.4) * 0.15]} rotation={[Math.PI / 2 + Math.sin(i) * 0.2, 0, i * 0.7]}>
        <torusGeometry args={[0.1 + (i % 4) * 0.05, 0.016, 6, 24, Math.PI * 1.5]} />
        <meshStandardMaterial color="#f2cf78" roughness={0.55} />
      </mesh>
    ))}
    {/* egg */}
    <mesh position={[0.18, 0.345, 0.1]} scale={[1, 0.25, 1]}>
      <sphereGeometry args={[0.15, 20, 12]} />
      <meshStandardMaterial color="#fbfbf5" roughness={0.4} />
    </mesh>
    <mesh position={[0.18, 0.38, 0.1]} scale={[1, 0.5, 1]}>
      <sphereGeometry args={[0.065, 16, 10]} />
      <meshStandardMaterial color="#f5b82e" roughness={0.3} />
    </mesh>
    {Array.from({ length: 8 }).map((_, i) => (
      <Cyl key={i} p={[-0.2 + Math.cos(i * 1.7) * 0.12, 0.37, -0.05 + Math.sin(i * 1.7) * 0.12]} rt={0.025} h={0.02} c="#5fa83a" seg={8} />
    ))}
    {/* steam, frame driven */}
    {[0, 1, 2].map((i) => {
      const k = ((frame * 0.02 + i / 3) % 1);
      return (
        <mesh key={i} position={[(i - 1) * 0.18, 0.5 + k * 0.9, Math.sin(frame * 0.05 + i) * 0.05]} scale={0.12 + k * 0.18}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.35 * (1 - k)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

// ramen packet standing beside the pot, pops in at each era
const Packet: React.FC<{ map: THREE.Texture; since: number }> = ({ map, since }) => {
  const s = interpolate(since, [0, 10], [0.3, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
  return (
    <group position={[-0.78, 0.4 * s, -0.3]} rotation={[0, 0.45, 0]} scale={s}>
      <mesh castShadow>
        <boxGeometry args={[0.55, 0.78, 0.1]} />
        <meshStandardMaterial attach="material-0" color="#c8202a" />
        <meshStandardMaterial attach="material-1" color="#c8202a" />
        <meshStandardMaterial attach="material-2" color="#c8202a" />
        <meshStandardMaterial attach="material-3" color="#c8202a" />
        <meshStandardMaterial attach="material-4" map={map} roughness={0.4} />
        <meshStandardMaterial attach="material-5" color="#c8202a" />
      </mesh>
    </group>
  );
};

// 1960s city bus, two-tone, drives in from the right and stops
const Bus: React.FC<{ x: number; frame: number; moving: boolean }> = ({ x, frame, moving }) => {
  const bob = moving ? Math.sin(frame * 1.1) * 0.02 : 0;
  return (
    <group position={[x, bob, 3.4]}>
      <Box p={[0, 1.15, 0]} s={[4.2, 1.4, 1.9]} c="#e9e2c8" rough={0.5} />
      <Box p={[0, 0.55, 0]} s={[4.22, 0.4, 1.92]} c="#2b5fa8" rough={0.5} />
      <Box p={[0, 1.95, 0]} s={[4.0, 0.25, 1.8]} c="#2b5fa8" rough={0.5} />
      {/* windows */}
      {Array.from({ length: 5 }).map((_, i) => (
        <Box key={i} p={[-1.6 + i * 0.75, 1.35, 0.96]} s={[0.6, 0.55, 0.02]} c="#8fb6d1" rough={0.1} />
      ))}
      <Box p={[-2.11, 1.3, 0]} s={[0.02, 0.7, 1.5]} c="#8fb6d1" rough={0.1} />
      {/* rounded nose */}
      <Box p={[-2.35, 0.75, 0]} s={[0.5, 0.8, 1.8]} c="#2b5fa8" rough={0.5} />
      {[-0.6, 0.6].map((z) => (
        <mesh key={z} position={[-2.61, 0.8, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.03, 16]} />
          <meshStandardMaterial color="#fff6c0" emissive="#fff6c0" emissiveIntensity={0.6} />
        </mesh>
      ))}
      {[-1.4, 1.4].map((wx) =>
        [-0.95, 0.95].map((wz) => <Cyl key={`${wx}${wz}`} p={[wx, 0.38, wz]} rt={0.38} h={0.25} c="#151515" r={[Math.PI / 2, 0, 0]} />),
      )}
    </group>
  );
};

// ---------- textures loaded after fonts ----------
const useTextures = (theme: Theme) => {
  const [t, setT] = useState<null | { signs: THREE.Texture[]; windows: THREE.Texture[][]; menus: THREE.Texture[]; app: THREE.Texture; packets: THREE.Texture[] }>(null);
  const TH = THEMES[theme];
  const [handle] = useState(() => delayRender("textures"));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load("150px BlackHanSans"), document.fonts.load("900 54px NotoSansKR"), document.fonts.load("700 34px NotoSansKR")]).then(() => {
      setT({
        signs: TH.eras.map((e, i) => signTexture(TH.main[i], TH.sub[i], e.sign)),
        windows: TH.eras.map((e, ei) => e.side.map((s, i) => windowTexture(s.wall, s.glass, s.cols, s.rows, ei * 10 + i + 3, s.modern))),
        menus: TH.eras.map((e, i) => menuTexture(e.menu, theme === "jjajang" && i === 2 ? "#1b1b1d" : "#fbf6ea", theme === "jjajang" && i === 2 ? "#e2b04a" : "#222", TH.board, TH.items)),
        app: appTexture(),
        packets: [["#d9362b", "#fff", "1963"], ["#e0582a", "#fff", "1970"], ["#c8202a", "#ffe14d", "1981"], ["#e23b2e", "#fff", "2023"]].map(([b, f, y]) => packetTexture(b, f, y)),
      });
      continueRender(handle);
    });
  }, [handle, theme]);
  return t;
};

// ---------- whole scene ----------
export type SceneState = {
  era: number; // current era index
  eraT: number; // frame the current era started
  cam: { pos: V3; look: V3; fov: number };
  bowlY: number;
  squash: number;
  coins: number;
  shake: number;
  drive: number; // 0 = off screen left, 1 = parked
  phone: number; // app phone pop scale
  bus?: number; // ramen twist: 0 = off screen right, 1 = stopped
};

export const Street: React.FC<{ st: SceneState; theme?: Theme }> = ({ st, theme = "jjajang" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = useTextures(theme);
  if (!T) return null;
  const e = THEMES[theme].eras[st.era];
  const since = frame - st.eraT;
  // new era rises out of the ground
  const rise = interpolate(since, [0, 14], [0.05, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const pop = interpolate(since, [0, 10], [0.6, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const t = frame / fps;
  const sidePos: { x: number; z: number; w: number }[] = [
    { x: -6.6, z: -4.5, w: 5.8 },
    { x: 6.6, z: -4.5, w: 5.8 },
    { x: -1.5, z: -11, w: 7 },
  ];
  const shopH = [3.4, 3.6, 3.8, 4.0][st.era];
  return (
    <>
      <color attach="background" args={[e.sky]} />
      <fog attach="fog" args={[e.sky, 22, 60]} />
      <Rig {...st.cam} pos={[st.cam.pos[0] + st.shake * Math.sin(frame * 2.1) * 0.06, st.cam.pos[1] + st.shake * Math.cos(frame * 2.7) * 0.05, st.cam.pos[2]]} />
      <hemisphereLight args={["#ffffff", e.ground, 0.9]} />
      <directionalLight
        position={[6, 12, 8]}
        intensity={2.0}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
      />
      {/* ground: sidewalk, curb, road with lane marks */}
      <Box p={[0, -0.05, -1]} s={[60, 0.1, 6]} c={e.walk} />
      <Box p={[0, 0.0, 2.05]} s={[60, 0.12, 0.25]} c="#bdbdbd" />
      <Box p={[0, -0.08, 6]} s={[60, 0.1, 8]} c={e.ground} />
      {[-0.06, 0.06].map((dz) => (
        <Box key={dz} p={[0, -0.02, 5.4 + dz]} s={[60, 0.01, 0.07]} c={st.era === 0 ? "#e8e2c8" : "#f2c230"} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <Box key={i} p={[-22 + i * 4, -0.02, 3.6]} s={[1.8, 0.01, 0.1]} c="#efefef" />
      ))}
      <Box p={[0, -0.05, -16]} s={[80, 0.1, 20]} c={e.walk} />

      {/* the shop */}
      <group position={[0, 0, -3.2]} scale={[1, pop, 1]}>
        <Box p={[0, shopH / 2, -0.5]} s={[6.4, shopH, 1]} c={e.wall} />
        <Box p={[0, shopH - 0.75, 0.05]} s={[5.6, 1.3, 0.12]} c={e.sign.bg} map={T.signs[st.era]} emissive={e.sign.glow ? "#ffffff" : undefined} rough={0.5} />
        {/* awning */}
        <Box p={[0, shopH - 1.65, 0.55]} s={[5.8, 0.08, 1.2]} c={e.awning} r={[0.25, 0, 0]} />
        {/* door + windows */}
        <Box p={[1.6, 1.05, 0.02]} s={[1.1, 2.1, 0.06]} c={st.era >= 2 ? "#8fb6d1" : "#7a5236"} rough={st.era >= 2 ? 0.1 : 0.8} />
        <Box p={[-1.2, 1.2, 0.02]} s={[2.4, 1.5, 0.06]} c="#9cc3dc" rough={0.1} />
        <Box p={[-1.2, 1.2, 0.06]} s={[0.4, 0.55, 0.02]} c="#fff" map={T.menus[st.era]} />
        {st.era === 0 && <Box p={[2.9, 1.3, 0.3]} s={[0.12, 2.6, 0.12]} c="#6b4a2f" />}
      </group>

      {/* neighbours rise per era */}
      {sidePos.map((s, i) => (
        <Building key={`${st.era}-${i}`} x={s.x} z={s.z} w={s.w} d={4} h={e.side[i].h} map={T.windows[st.era][i]} rise={rise} />
      ))}
      {st.era === 0 && (
        <>
          <Cyl p={[3.6, 2.5, 1.7]} rt={0.09} h={5} c="#6b4a2f" seg={6} />
          <Box p={[3.6, 4.6, 1.7]} s={[0.06, 0.06, 1.6]} c="#3a2a1e" />
        </>
      )}
      {st.era === 3 && (
        <>
          <Tree p={[-3.8, 0, 1.3]} s={1.2} />
          <Tree p={[3.8, 0, 1.3]} s={1.2} />
        </>
      )}
      {st.era >= 1 && <Cyl p={[3.6, 1.8, 1.7]} rt={0.07} h={3.6} c="#9a9a9a" metal={0.5} seg={8} />}

      {theme === "jjajang" && <Delivery era={st.era} drive={st.drive} frame={frame} />}
      {theme === "jjajang" && st.era === 2 && st.phone > 0 && <Phone s={st.phone} map={T.app} frame={frame} />}
      {theme === "ramen" && (st.bus ?? 0) > 0 && <Bus x={interpolate(st.bus!, [0, 1], [12, -3.0])} frame={frame} moving={st.bus! < 1} />}

      {/* passers-by */}
      {e.people.map((c, i) => {
        const dir = i % 2 ? 1 : -1;
        const sp = 0.9 + (i % 3) * 0.15;
        const x = ((((t * sp * dir + i * 5.3) % 22) + 22) % 22) - 11;
        return <Person key={i} x={x} z={i % 2 ? -2.3 : -2.75} c={c} step={t * 7 + i} dir={dir} />;
      })}
      {/* a car crossing every few seconds */}
      {!(theme === "ramen" && (st.bus ?? 0) > 0 && st.era === 0) && <Car x={((t * 6 + 30) % 40) - 20} c={e.car} era={st.era} />}

      {/* hero: table + bowl + coin tower */}
      <group position={[0, 0, -0.4]}>
        <Table era={st.era} />
        <group position={[0, 0.75, 0]}>
          {theme === "jjajang" ? (
            <Bowl y={st.bowlY} squash={st.squash} spin={frame * 0.004} />
          ) : (
            <>
              <Pot y={st.bowlY} squash={st.squash} spin={frame * 0.004} frame={frame} />
              <Packet map={T.packets[st.era]} since={since} />
            </>
          )}
        </group>
        {Array.from({ length: st.coins }).map((_, i) =>
          theme === "jjajang" ? (
            <Cyl key={i} p={[1.5, 0.02 + i * 0.034, 0.6]} rt={0.22} h={0.03} c={i % 2 ? "#e3e6ea" : "#c4c8ce"} metal={0.35} rough={0.35} r={[0, i, 0]} seg={24} />
          ) : (
            <Cyl key={i} p={[1.5, 0.02 + i * 0.026, 0.6]} rt={0.2} h={0.022} c={i % 2 ? "#d08a52" : "#b8723e"} metal={0.4} rough={0.35} r={[0, i, 0]} seg={24} />
          ),
        )}
      </group>
    </>
  );
};
