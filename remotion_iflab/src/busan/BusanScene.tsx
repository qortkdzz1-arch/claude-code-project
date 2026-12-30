import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { interpolate, random, useCurrentFrame } from "remotion";
import { Boats, Construction, Mountains, Sky, Traffic, useGroundTexture } from "../kit/realism";
import { Clouds, HDREnvironment, ProBuilding, ProPost, ProTree, ProWater, useFacade, useGrass, useWaterNormals } from "../kit/pro";

// Map: rail tracks run along z (x ≈ 0..3) into the distance; harbour water on the right (x > 6);
// city and hills on the left. 1910 station near the camera (중앙동), 1969/2004 station further up (초량).
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OLD: V3 = [-3.2, 0, -9];
const NEW: V3 = [-3.6, 0, -16];

export type BState = {
  cam: { pos: V3; look: V3 };
  era: number; // 0 1908, 1 1910, 2 1953, 3 1969, 4 2004
  oldStation: number; // 0..1 built
  fire: number; // 0..1 intensity
  burnt: number; // 0..1 charred/collapsed
  newStation: number; // 1969 block
  glass: number; // 2004 glass station
  town: number; // low houses
  mid: number; // 1960s mid-rise
  high: number; // 2000s high-rise
  hillside: number; // houses on the slopes (post-war)
  cranes: number;
  train: { kind: number; z: number };
};

const Rig: React.FC<{ pos: V3; look: V3 }> = ({ pos, look }) => {
  const ref = useRef<THREE.PerspectiveCamera>(null);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    if (ref.current) set({ camera: ref.current });
  }, [set]);
  return <perspectiveCamera ref={ref} position={pos} fov={42} aspect={size.width / size.height} near={0.1} far={600} onUpdate={(c) => { c.lookAt(...look); c.updateProjectionMatrix(); }} />;
};

const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// red brick with white stone bands and arched windows (1910 station)
const useBrick = () =>
  useMemo(
    () =>
      tex(512, 256, (g) => {
        g.fillStyle = "#9c4a35";
        g.fillRect(0, 0, 512, 256);
        g.strokeStyle = "rgba(230,210,190,0.25)";
        for (let y = 0; y < 256; y += 6) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(512, y);
          g.stroke();
        }
        g.fillStyle = "#e9e0cf";
        g.fillRect(0, 118, 512, 10);
        g.fillRect(0, 0, 512, 8);
        g.fillRect(0, 246, 512, 10);
        for (let row = 0; row < 2; row++)
          for (let k = 0; k < 12; k++) {
            const x = 14 + k * 42, y = row ? 150 : 30;
            g.fillStyle = "#e9e0cf";
            g.beginPath();
            g.roundRect(x - 3, y - 3, 26, 70, [13, 13, 0, 0]);
            g.fill();
            g.fillStyle = "#3d4a52";
            g.beginPath();
            g.roundRect(x, y, 20, 64, [10, 10, 0, 0]);
            g.fill();
          }
      }),
    [],
  );

// 1969 concrete station: horizontal window band
const useConcrete = () =>
  useMemo(
    () =>
      tex(512, 128, (g) => {
        g.fillStyle = "#d9d6cf";
        g.fillRect(0, 0, 512, 128);
        g.fillStyle = "#4e5d66";
        g.fillRect(0, 40, 512, 46);
        g.fillStyle = "#c8c4bb";
        for (let x = 0; x < 512; x += 32) g.fillRect(x, 40, 4, 46);
        g.fillStyle = "rgba(0,0,0,0.12)";
        g.fillRect(0, 118, 512, 10);
      }),
    [],
  );

// 2004 glass curtain wall (from the user's photo): dark glass, light mullion grid, warm interior lights
const useCurtain = () =>
  useMemo(() => {
    const map = tex(1024, 256, (g) => {
      g.fillStyle = "#2c3a44";
      g.fillRect(0, 0, 1024, 256);
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(255,220,160,${0.08 + random(`ci${i}`) * 0.18})`;
        g.fillRect(random(`cx${i}`) * 1024, 60 + random(`cy${i}`) * 150, 30 + random(`cw${i}`) * 60, 20);
      }
      g.strokeStyle = "#b9c3c9";
      g.lineWidth = 3;
      for (let x = 0; x <= 1024; x += 32) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, 256);
        g.stroke();
      }
      for (let y = 0; y <= 256; y += 42) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(1024, y);
        g.stroke();
      }
    });
    const rough = tex(16, 16, (g) => {
      g.fillStyle = "#202020";
      g.fillRect(0, 0, 16, 16);
    });
    return { map, rough };
  }, []);

const useSign = () =>
  useMemo(
    () =>
      tex(512, 160, (g) => {
        g.clearRect(0, 0, 512, 160);
        g.fillStyle = "#ffffff";
        g.textAlign = "center";
        g.font = "900 92px NotoSansKR";
        g.fillText("부산역", 256, 92);
        g.font = "700 34px NotoSansKR";
        g.fillText("Busan Station  釜山驛", 256, 142);
      }),
    [],
  );

const Box: React.FC<{ p: V3; s: V3; c?: string; map?: THREE.Texture | null; rough?: number; metal?: number; emissive?: string; ei?: number; r?: V3 }> = ({ p, s, c = "#fff", map = null, rough = 0.85, metal = 0, emissive, ei = 0, r }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} map={map} roughness={rough} metalness={metal} emissive={emissive ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

// 1910 red-brick station: two-storey wings, taller centre pavilion with a copper dome, corner domes
const OldStation: React.FC<{ k: number; burnt: number; brick: THREE.Texture }> = ({ k, burnt, brick }) => {
  if (k <= 0.001) return null;
  const char = new THREE.Color("#ffffff").lerp(new THREE.Color("#2a2522"), burnt);
  const sy = k * (1 - burnt * 0.7);
  const copper = new THREE.Color("#5f8f7c").lerp(new THREE.Color("#1d1b1a"), burnt);
  return (
    <group position={OLD} scale={[1, Math.max(0.01, sy), 1]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[5, 1.1, 1.5]} />
        <meshStandardMaterial map={brick} color={char} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.85, 0.05]} castShadow>
        <boxGeometry args={[1.3, 1.7, 1.7]} />
        <meshStandardMaterial map={brick} color={char} roughness={0.9} />
      </mesh>
      {burnt < 0.9 && (
        <mesh position={[0, 1.85, 0.05]} scale={[1, 0.8, 1]} castShadow>
          <sphereGeometry args={[0.55, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={copper} roughness={0.5} metalness={0.3} />
        </mesh>
      )}
      {[-2.3, 2.3].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.7, 0]} castShadow>
            <boxGeometry args={[0.7, 1.4, 1.6]} />
            <meshStandardMaterial map={brick} color={char} roughness={0.9} />
          </mesh>
          {burnt < 0.9 && (
            <mesh position={[x, 1.48, 0]} castShadow>
              <sphereGeometry args={[0.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color={copper} roughness={0.5} metalness={0.3} />
            </mesh>
          )}
        </group>
      ))}
      <mesh position={[0, 1.12, 0]}>
        <boxGeometry args={[5.05, 0.06, 1.55]} />
        <meshStandardMaterial color={char.clone().multiplyScalar(0.8)} />
      </mesh>
    </group>
  );
};

// flames + smoke around the old station (frame-driven)
const Fire: React.FC<{ k: number }> = ({ k }) => {
  const frame = useCurrentFrame();
  if (k <= 0.01) return null;
  return (
    <group position={OLD}>
      {Array.from({ length: 46 }, (_, i) => {
        const u = (frame * 0.05 + random(`f${i}`)) % 1;
        const x = (random(`fx${i}`) - 0.5) * 1.6, z = (random(`fz${i}`) - 0.5) * 4.6;
        const s = (0.18 + random(`fs${i}`) * 0.2) * (1 - u) * k;
        const col = u < 0.3 ? "#fff1a8" : u < 0.6 ? "#ff9a2e" : "#e2431b";
        return (
          <mesh key={`f${i}`} position={[x, 0.4 + u * 1.8, z]} scale={s}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshBasicMaterial color={col} transparent opacity={0.9 * (1 - u)} toneMapped={false} />
          </mesh>
        );
      })}
      {Array.from({ length: 26 }, (_, i) => {
        const u = (frame * 0.012 + random(`s${i}`)) % 1;
        const x = (random(`sx${i}`) - 0.5) * 1.5 + u * 3, z = (random(`sz${i}`) - 0.5) * 4;
        return (
          <mesh key={`s${i}`} position={[x, 1.5 + u * 9, z - u * 2]} scale={(0.5 + u * 2.2) * k}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshStandardMaterial color="#3b3633" transparent opacity={0.55 * (1 - u)} depthWrite={false} />
          </mesh>
        );
      })}
      <pointLight position={[0, 1.2, 0]} color="#ff8a3a" intensity={30 * k} distance={12} />
    </group>
  );
};

const NewStation69: React.FC<{ k: number; t: THREE.Texture }> = ({ k, t }) =>
  k <= 0.001 ? null : (
    <group position={NEW} scale={[1.2, 1.2 * k, 1.2]}>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 1.2, 6.5]} />
        <meshStandardMaterial map={t} roughness={0.8} />
      </mesh>
      <Box p={[0, 1.24, 0]} s={[2.1, 0.08, 6.6]} c="#bdb9b0" />
      <Box p={[-1.4, 0.02, 0]} s={[1.6, 0.04, 6]} c="#8f8c86" />
    </group>
  );

// 2004 glass station modelled on the user's photo: glass box, mullion grid, green-lit roof band, sign, lit canopy
const GlassStation: React.FC<{ k: number; curtain: { map: THREE.Texture; rough: THREE.Texture }; sign: THREE.Texture; frame: number }> = ({ k, curtain, sign, frame }) => {
  if (k <= 0.001) return null;
  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.05);
  return (
    <group position={[NEW[0] - 0.2, 0, NEW[2]]} scale={[1.4, 1.4 * k, 1.4]}>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 2.0, 8.2]} />
        <meshStandardMaterial map={curtain.map} roughnessMap={curtain.rough} roughness={1} metalness={0.4} envMapIntensity={1.4} />
      </mesh>
      {/* roof slab + green light band under the eave */}
      <Box p={[0, 2.06, 0]} s={[2.8, 0.12, 8.4]} c="#d7dadc" metal={0.3} rough={0.4} />
      <Box p={[-1.41, 1.92, 0]} s={[0.04, 0.12, 8.3]} c="#3dff5a" emissive="#3dff5a" ei={2.2 * pulse} />
      {/* sign on the west facade */}
      <mesh position={[-1.32, 1.35, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[3.6, 1.12]} />
        <meshBasicMaterial map={sign} transparent toneMapped={false} />
      </mesh>
      {/* entrance canopy with light strips */}
      <Box p={[-1.75, 0.55, 0]} s={[0.9, 0.06, 6.5]} c="#3a3f44" metal={0.4} rough={0.4} />
      {[-2.4, -0.8, 0.8, 2.4].map((z) => (
        <Box key={z} p={[-1.75, 0.51, z]} s={[0.5, 0.02, 0.06]} c="#ffffff" emissive="#ffffff" ei={1.6} />
      ))}
      <Box p={[-2.3, 0.02, 0]} s={[2.2, 0.04, 8]} c="#9a978f" />
    </group>
  );
};

// trains: 0 steam, 1 diesel, 2 KTX
const Train: React.FC<{ kind: number; z: number; x?: number }> = ({ kind, z, x = 0.9 }) => {
  const frame = useCurrentFrame();
  const cars = kind === 2 ? 8 : 6;
  const colors = [["#1d1d1f", "#6b3b2a"], ["#2d4f8a", "#c9ccd0"], ["#f2f3f5", "#f2f3f5"]][kind];
  return (
    <group position={[x, 0, z]}>
      {Array.from({ length: cars }, (_, i) => (
        <group key={i} position={[0, 0, i * 1.25]}>
          <Box p={[0, 0.32, 0]} s={[0.42, 0.42, 1.15]} c={i === 0 ? colors[0] : colors[1]} rough={kind === 2 ? 0.3 : 0.7} metal={kind === 2 ? 0.2 : 0} />
          {kind === 2 && <Box p={[0.215, 0.36, 0]} s={[0.01, 0.06, 1.15]} c="#2a64c9" />}
          {kind === 2 && i === 0 && (
            <mesh position={[0, 0.3, -0.7]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.21, 0.5, 0.2]}>
              <sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#f2f3f5" roughness={0.3} />
            </mesh>
          )}
        </group>
      ))}
      {kind === 0 &&
        Array.from({ length: 8 }, (_, i) => {
          const u = (frame * 0.03 + i / 8) % 1;
          return (
            <mesh key={i} position={[0.1 * Math.sin(i), 0.7 + u * 1.6, -0.3 + u * 2.4]} scale={0.12 + u * 0.4}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshStandardMaterial color="#e7e3dc" transparent opacity={0.6 * (1 - u)} depthWrite={false} />
            </mesh>
          );
        })}
    </group>
  );
};

// gantry container crane (Busan port)
const PortCrane: React.FC<{ p: V3; k: number }> = ({ p, k }) =>
  k <= 0.01 ? null : (
    <group position={p} scale={[1, k, 1]}>
      {[-0.5, 0.5].map((z) => [-0.6, 0.6].map((x) => <Box key={`${x}${z}`} p={[x, 1.1, z]} s={[0.08, 2.2, 0.08]} c="#c8312a" />))}
      <Box p={[0, 2.25, 0]} s={[1.4, 0.18, 1.2]} c="#e9e9e6" />
      <Box p={[1.6, 2.4, 0]} s={[4.0, 0.1, 0.25]} c="#c8312a" />
      <Box p={[-0.2, 2.6, 0]} s={[0.5, 0.3, 0.5]} c="#e9e9e6" />
    </group>
  );

// hill with houses scattered on its slope (산복도로 settlements grow after the war)
const Hill: React.FC<{ p: V3; r: number; h: number; houses: number; grass: THREE.Texture | null; seed: string }> = ({ p, r, h, houses, grass, seed }) => {
  const N = 70;
  return (
    <group position={p}>
      <mesh scale={[r, h, r * 0.8]} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial map={grass} color="#8f9c6e" roughness={1} />
      </mesh>
      {Array.from({ length: Math.floor(N * houses) }, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2, rr = 0.35 + random(`${seed}r${i}`) * 0.55;
        const x = Math.cos(a) * rr * r, z = Math.sin(a) * rr * r * 0.8;
        const y = h * Math.sqrt(Math.max(0, 1 - rr * rr)) ;
        const cols = ["#e9e2d0", "#9fb7c9", "#d8b9a0", "#c9d1c2", "#e0c98c"];
        return <Box key={i} p={[x, y + 0.08, z]} s={[0.32, 0.2, 0.26]} c={cols[i % 5]} r={[0, a, 0]} />;
      })}
    </group>
  );
};

const BLOCKS = (() => {
  const out: { x: number; z: number; d: number }[] = [];
  let i = 0;
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 3; c++) {
      const x = -7.6 - c * 1.9, z = 8 - r * 3.2;
      if (Math.abs(z - NEW[2]) < 6) continue; // plaza in front of the station
      out.push({ x, z, d: i++ });
    }
  return out;
})();

export const BusanWorld: React.FC<{ st: BState }> = ({ st }) => {
  const frame = useCurrentFrame();
  const normals = useWaterNormals(30);
  const grass = useGrass(40);
  const brick = useBrick();
  const concrete = useConcrete();
  const curtain = useCurtain();
  const sign = useSign();
  const oldGround = useGroundTexture("#a8957a", ["#9a8668", "#b9a789", "#8c7a5f"], 11, 8);
  const cityGround = useGroundTexture("#a3a19b", ["#94928c", "#b4b1aa", "#8a8882"], 12, 10);
  const fMid = useFacade(6, { wall: "#e4dfd3", seed: 3 });
  const fHigh = useFacade(24, { wall: "#dfe1e0", glass: "#465f6f", seed: 4 });
  const ground = st.era >= 3 ? cityGround : oldGround;
  return (
    <>
      <fog attach="fog" args={["#d6d9d5", 45, 300]} />
      <Rig {...st.cam} />
      <HDREnvironment file="kit/quarry_01_1k.hdr" intensity={0.85} />
      <ProPost />
      <Sky top="#7fa8cc" horizon="#dfe2dc" radius={420} />
      <Clouds frame={frame} y={60} />
      <Mountains radius={200} height={16} color="#55665a" seed={8} />
      <hemisphereLight args={["#fdf8ee", "#6b6a5c", 0.3]} />
      <directionalLight position={[-16, 20, 10]} intensity={2.2} color="#fff3dc" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-bias={-0.0004} />
      {/* land (left) and harbour water (right) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-60, 0, -100]} receiveShadow>
        <planeGeometry args={[132, 400]} />
        <meshStandardMaterial map={ground} roughness={1} />
      </mesh>
      <ProWater p={[56, 0.02, -100]} size={[100, 400]} frame={frame} normals={normals} color="#45697a" />
      {/* quay wall */}
      <Box p={[6.05, 0.12, -100]} s={[0.25, 0.3, 400]} c="#8f8a80" />
      {/* rail corridor: ballast + rails */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.8, 0.02, -100]} receiveShadow>
        <planeGeometry args={[4.2, 400]} />
        <meshStandardMaterial color="#7d756b" roughness={1} />
      </mesh>
      {[0.6, 1.2, 2.0, 2.6].map((x) => (
        <mesh key={x} position={[x, 0.06, -100]}>
          <boxGeometry args={[0.04, 0.05, 400]} />
          <meshStandardMaterial color="#b7b3ab" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* piers + ships */}
      {[4, -12, -30, -50, -72].map((z, i) => (
        <group key={z}>
          <Box p={[9.5, 0.15, z]} s={[7, 0.3, 1.6]} c="#9a958b" />
          <group position={[10, 0.1, z + (i % 2 ? 2.1 : -2.1)]}>
            <Box p={[0, 0.25, 0]} s={[4.2, 0.5, 1.0]} c={i % 2 ? "#2f3d4f" : "#7b2f2a"} rough={0.6} />
            <Box p={[-1.2, 0.7, 0]} s={[1.0, 0.5, 0.8]} c="#ecebe6" />
          </group>
        </group>
      ))}
      <Boats from={[20, 0, 30]} to={[20, 0, -200]} count={8} seed="hb" />
      <Boats from={[32, 0, 30]} to={[32, 0, -200]} count={6} seed="hb2" speed={0.001} />
      {[-40, -55, -70, -85].map((z) => (
        <PortCrane key={z} p={[7.2, 0, z]} k={st.cranes} />
      ))}
      {/* hills behind the city */}
      <Hill p={[-18, 0, -38]} r={11} h={7} houses={st.hillside} grass={grass} seed="h1" />
      <Hill p={[-22, 0, -75]} r={16} h={10} houses={st.hillside} grass={grass} seed="h2" />
      <Hill p={[-16, 0, -10]} r={8} h={5} houses={st.hillside} grass={grass} seed="h3" />
      {/* city blocks: low houses -> mid-rise -> high-rise */}
      {BLOCKS.map((b) => {
        const nearOld = Math.hypot(b.x - OLD[0], b.z - OLD[2]) < 2.5;
        const k = b.d / BLOCKS.length;
        const low = interpolate(st.town, [k * 0.5, k * 0.5 + 0.5], [0, 1], clamp);
        const m = interpolate(st.mid, [k * 0.5, k * 0.5 + 0.5], [0, 1], clamp);
        const hi = interpolate(st.high, [k * 0.5, k * 0.5 + 0.5], [0, 1], clamp);
        if (nearOld) return null;
        if (hi > 0) {
          const c = 0.25 + hi * 0.75, h = 2.6 + (b.d % 4) * 0.7;
          return c >= 0.999 ? <ProBuilding key={b.d} p={[b.x, 0, b.z]} w={1.4} d={1.1} h={h} facade={fHigh} seed={b.d} /> : <Construction key={b.d} p={[b.x, 0, b.z]} w={1.4} d={1.1} h={h} c={c} facade={fHigh.map} crane={b.d % 5 === 0} />;
        }
        if (m > 0) {
          const c = m, h = 1.1;
          return c >= 0.999 ? <ProBuilding key={b.d} p={[b.x, 0, b.z]} w={1.4} d={1.1} h={h} facade={fMid} seed={b.d} /> : <Construction key={b.d} p={[b.x, 0, b.z]} w={1.4} d={1.1} h={h} c={c} facade={fMid.map} crane={false} />;
        }
        if (low > 0)
          return (
            <group key={b.d} position={[b.x, 0, b.z]} scale={[1, low, 1]}>
              <Box p={[0, 0.2, 0]} s={[1.1, 0.4, 0.8]} c="#d9cdb6" />
              <mesh position={[0, 0.52, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.1, 1, 0.8]} castShadow>
                <coneGeometry args={[0.8, 0.3, 4]} />
                <meshStandardMaterial color="#4d4b4a" />
              </mesh>
            </group>
          );
        return null;
      })}
      {/* street trees + road once the city is modern */}
      {st.era >= 3 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-5.2, 0.03, -100]}>
          <planeGeometry args={[0.9, 400]} />
          <meshStandardMaterial color="#47474a" roughness={0.9} />
        </mesh>
      )}
      {st.era >= 3 && <Traffic path={[[-5.2, 0.04, 14], [-5.2, 0.04, -120]]} count={18} speed={0.002} seed="rd" />}
      {st.era >= 4 && Array.from({ length: 16 }, (_, i) => <ProTree key={i} p={[-4.6, 0.03, 10 - i * 4]} s={1.1} seed={`bt${i}`} />)}
      {/* stations */}
      <OldStation k={st.oldStation} burnt={st.burnt} brick={brick} />
      <Fire k={st.fire} />
      <NewStation69 k={st.newStation * (1 - st.glass)} t={concrete} />
      <GlassStation k={st.glass} curtain={curtain} sign={sign} frame={frame} />
      <Train kind={st.train.kind} z={st.train.z} />
      <Train kind={st.train.kind} z={-st.train.z - 60} x={2.3} />
    </>
  );
};
