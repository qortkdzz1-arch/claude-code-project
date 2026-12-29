import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";

type V3 = [number, number, number];
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Map (top view, x east, z south): Han River main channel north of the island (z -13..-7),
// the island (z -7..3), 송파강 south channel (z 3..7) which is filled in and leaves two lakes.
export const LAKES: { x: number; z: number; rx: number; rz: number }[] = [
  { x: -3.1, z: 5.0, rx: 2.3, rz: 1.1 },
  { x: 2.9, z: 5.0, rx: 2.1, rz: 1.0 },
];
const TOWER: V3 = [2.3, 0, 2.7];
const STADIUM: V3 = [-6.2, 0, -2.6];

export type JState = {
  cam: { pos: V3; look: V3 };
  fields: number; // mulberry fields + village (1 = full)
  fill: number; // 0 = 송파강 full, 1 = filled (only lakes remain)
  apt: number; // 5-storey blocks rising
  high: number; // high-rise replacement (2017)
  stadium: number;
  tower: number;
  lakeGlow: number;
  islandGlow: number;
  bridges: number;
};

const Rig: React.FC<{ pos: V3; look: V3 }> = ({ pos, look }) => {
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
      fov={50}
      aspect={size.width / size.height}
      near={0.1}
      far={300}
      onUpdate={(c) => {
        c.lookAt(...look);
        c.updateProjectionMatrix();
      }}
    />
  );
};

const Box: React.FC<{ p: V3; s: V3; c: string; rough?: number; metal?: number; map?: THREE.Texture }> = ({ p, s, c, rough = 0.8, metal = 0, map }) => (
  <mesh position={p} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} map={map} />
  </mesh>
);

// window texture for apartment slabs
const aptTex = (floors: number, cols: number, wall: string) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = wall;
  g.fillRect(0, 0, 256, 256);
  const fh = 256 / floors, cw = 256 / cols;
  for (let f = 0; f < floors; f++)
    for (let k = 0; k < cols; k++) {
      g.fillStyle = (f * 7 + k * 3) % 11 === 0 ? "#ffe9a8" : "#5d7e9a";
      g.fillRect(k * cw + cw * 0.18, f * fh + fh * 0.25, cw * 0.64, fh * 0.45);
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

type Apt = { x: number; z: number; r: number; d: number };
const APTS: Apt[] = (() => {
  const out: Apt[] = [];
  let i = 0;
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 7; col++) {
      const x = -3.6 + col * 1.55 + (row % 2) * 0.35;
      const z = -5.6 + row * 1.45;
      if (Math.hypot(x - STADIUM[0], z - STADIUM[2]) < 3.2) continue;
      if (Math.hypot(x - TOWER[0], z - TOWER[2]) < 1.4) continue;
      out.push({ x, z, r: (i % 3) * 0.05, d: i++ });
    }
  return out;
})();

const FIELDS = (() => {
  const r = rng(5);
  const out: { x: number; z: number; s: number }[] = [];
  while (out.length < 140) {
    const x = -9 + r() * 18, z = -6.5 + r() * 9;
    out.push({ x, z, s: 0.18 + r() * 0.16 });
  }
  return out;
})();
const HOUSES: V3[] = [[-2, 0, -1], [-1.2, 0, -0.4], [0.6, 0, -1.6], [1.5, 0, -0.8], [3.2, 0, -2.2], [-4, 0, 0.6], [4.4, 0, 0.4]];

// lathe profile for the tapered tower
const towerProfile = (() => {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push(new THREE.Vector2(0.75 * (1 - t) ** 1.25 + 0.06, t * 11));
  }
  pts.push(new THREE.Vector2(0, 11.4));
  return pts;
})();

export const JamsilWorld: React.FC<{ st: JState }> = ({ st }) => {
  const frame = useCurrentFrame();
  const tex5 = useMemo(() => aptTex(5, 8, "#efe9dc"), []);
  const texHigh = useMemo(() => aptTex(25, 8, "#e4e8ec"), []);
  const water = "#4f8fc0";
  const ground = new THREE.Color("#7fa65a").lerp(new THREE.Color("#b9b6ad"), st.apt * 0.8);
  // 송파강 band shrinks from its edges toward the lakes' line
  const band = 4 * (1 - st.fill);
  const fillDirt = new THREE.Color("#a68a5e").lerp(new THREE.Color("#b9b6ad"), st.apt);
  const shimmer = Math.sin(frame * 0.08) * 0.03;
  return (
    <>
      <color attach="background" args={["#bcdcf2"]} />
      <fog attach="fog" args={["#bcdcf2", 35, 80]} />
      <Rig {...st.cam} />
      <hemisphereLight args={["#ffffff", "#6d7f5a", 0.85]} />
      <directionalLight
        position={[10, 18, 12]}
        intensity={2.1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-bias={-0.0004}
      />
      {/* land */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color={ground} />
      </mesh>
      {/* Han River main channel */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -10]} receiveShadow>
        <planeGeometry args={[140, 6.5]} />
        <meshStandardMaterial color={water} roughness={0.15 + shimmer} metalness={0.1} />
      </mesh>
      {/* filled land strip where 송파강 used to flow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 5]}>
        <planeGeometry args={[140, 4]} />
        <meshStandardMaterial color={fillDirt} />
      </mesh>
      {/* 송파강 (shrinks as it is filled) */}
      {band > 0.01 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 5]}>
          <planeGeometry args={[140, band]} />
          <meshStandardMaterial color={water} roughness={0.15 + shimmer} metalness={0.1} />
        </mesh>
      )}
      {/* the two lakes left behind (석촌호수) */}
      {LAKES.map((l, i) => (
        <group key={i} position={[l.x, 0.03, l.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[l.rx, l.rz, 1]}>
            <circleGeometry args={[1, 48]} />
            <meshStandardMaterial color={water} roughness={0.12} metalness={0.1} emissive="#7fd0ff" emissiveIntensity={st.lakeGlow * 0.5} />
          </mesh>
          {st.lakeGlow > 0 && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[l.rx, l.rz, 1]} position={[0, 0.01, 0]}>
              <ringGeometry args={[1.0, 1.12, 64]} />
              <meshBasicMaterial color="#ffd60a" transparent opacity={st.lakeGlow} />
            </mesh>
          )}
        </group>
      ))}
      {/* island outline in the hook: the two banks light up */}
      {st.islandGlow > 0 &&
        [-7, 3].map((z) => (
          <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, z]}>
            <planeGeometry args={[140, 0.14]} />
            <meshBasicMaterial color="#ffd60a" transparent opacity={st.islandGlow} />
          </mesh>
        ))}
      {/* bridges over the Han (1970s on) */}
      {st.bridges > 0 &&
        [-4.5, 5].map((x) => (
          <group key={x} position={[x, 0, -10]} scale={[1, 1, st.bridges]}>
            <Box p={[0, 0.25, 0]} s={[0.7, 0.12, 7]} c="#9a9ea4" />
            {[-2.4, 0, 2.4].map((z) => (
              <Box key={z} p={[0, 0.12, z]} s={[0.3, 0.25, 0.3]} c="#7d8187" />
            ))}
          </group>
        ))}

      {/* mulberry fields + small village */}
      {st.fields > 0.01 &&
        FIELDS.map((f, i) => (
          <mesh key={i} position={[f.x, f.s * st.fields, f.z]} scale={f.s * st.fields * 1.8} castShadow>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 3 ? "#356e2c" : "#4a8a37"} flatShading />
          </mesh>
        ))}
      {st.fields > 0.01 &&
        HOUSES.map((h, i) => (
          <group key={i} position={h} scale={st.fields}>
            <Box p={[0, 0.2, 0]} s={[0.7, 0.4, 0.5]} c="#d8c9a6" />
            <mesh position={[0, 0.55, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.6, 0.35, 4]} />
              <meshStandardMaterial color="#8a6a3a" />
            </mesh>
          </group>
        ))}

      {/* 1976 five-storey blocks, replaced by high-rises later */}
      {APTS.map((a, i) => {
        const k = Math.min(1, Math.max(0, st.apt * 1.6 - (a.d / APTS.length) * 0.6));
        const hk = Math.min(1, Math.max(0, st.high * 1.6 - (a.d / APTS.length) * 0.6));
        const h = 0.9 + hk * (2.4 + (a.d % 4) * 0.5);
        if (k <= 0.001) return null;
        return (
          <mesh key={i} position={[a.x, (h * k) / 2, a.z]} scale={[1, k, 1]} castShadow receiveShadow>
            <boxGeometry args={[1.25, h, 0.55]} />
            <meshStandardMaterial map={hk > 0.5 ? texHigh : tex5} roughness={0.7} />
          </mesh>
        );
      })}

      {/* Olympic stadium (1984) */}
      {st.stadium > 0.01 && (
        <group position={STADIUM} scale={[1, st.stadium, 1]}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[2.1, 1.8, 0.9, 48, 1, true]} />
            <meshStandardMaterial color="#f1f1ee" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.0, 0.12, 8, 64]} />
            <meshStandardMaterial color="#dedcd6" />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.75, 48]} />
            <meshStandardMaterial color="#c6553c" />
          </mesh>
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.62, 1]}>
            <circleGeometry args={[1.25, 48]} />
            <meshStandardMaterial color="#4f9a3c" />
          </mesh>
        </group>
      )}

      {/* 555 m tower (2017) */}
      {st.tower > 0.01 && (
        <group position={TOWER} scale={[1, st.tower, 1]}>
          <mesh castShadow>
            <latheGeometry args={[towerProfile, 32]} />
            <meshStandardMaterial color="#e3ebf2" metalness={0.12} roughness={0.3} emissive="#9fb8cc" emissiveIntensity={0.15} />
          </mesh>
          {[0.25, 0.5, 0.75].map((t) => (
            <mesh key={t} position={[0, t * 11, 0]}>
              <cylinderGeometry args={[0.75 * (1 - t) ** 1.25 + 0.075, 0.75 * (1 - t) ** 1.25 + 0.075, 0.05, 32]} />
              <meshStandardMaterial color="#8fa4b8" />
            </mesh>
          ))}
        </group>
      )}
    </>
  );
};
