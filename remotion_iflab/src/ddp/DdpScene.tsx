import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { interpolate, random, useCurrentFrame } from "remotion";
import { Construction, Mountains, Sky, Traffic, useGroundTexture } from "../kit/realism";
import { Clouds, HDREnvironment, ProBuilding, ProPost, ProTree, useFacade, useGrass } from "../kit/pro";

// Map: the camera looks north-south along a long avenue (x ≈ 6) toward Namsan on the horizon.
// The Seoul city wall runs along z at x ≈ -6 and crosses a stream with the two-arch water gate (이간수문) at GATE.
// The stadium / dig / DDP site sits at SITE, in the lower middle of the frame.
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const SITE: V3 = [0, 0, -20];
const WALL_X = -3.9;
const GATE_Z = -20;

export type DState = {
  cam: { pos: V3; look: V3 };
  era: number; // 0 1920, 1 1925, 2 1985, 3 2008, 4 2014
  houses: number; // old low houses
  stadium: number; // 0..1 built
  lights: number; // floodlight towers
  demolish: number; // 0..1 stadium removed
  dig: number; // excavation pit
  reveal: number; // wall + gate glow when found
  ddp: number; // 0..1 DDP rising
  park: number; // restored wall / park
  mid: number; // mid-rise city
  high: number; // high-rise city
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

const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
};

// granite wall blocks
const useStone = () =>
  useMemo(
    () =>
      tex(256, 128, (g) => {
        g.fillStyle = "#b9b2a3";
        g.fillRect(0, 0, 256, 128);
        for (let r = 0; r < 4; r++)
          for (let k = 0; k < 6; k++) {
            const x = k * 44 + (r % 2) * 22, y = r * 32;
            const v = 150 + Math.floor(random(`st${r}${k}`) * 50);
            g.fillStyle = `rgb(${v + 20},${v + 14},${v})`;
            g.fillRect(x + 2, y + 2, 40, 28);
          }
      }, [6, 1]),
    [],
  );
// silver DDP panels: aluminium cladding with soft seams
const usePanels = () =>
  useMemo(
    () =>
      tex(512, 256, (g) => {
        g.fillStyle = "#c9ced3";
        g.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 300; i++) {
          const v = 185 + Math.floor(random(`pn${i}`) * 40);
          g.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
          g.fillRect((i % 30) * 17, Math.floor(i / 30) * 26, 16, 25);
        }
      }, [4, 2]),
    [],
  );
// running track + infield
const useTrack = () =>
  useMemo(
    () =>
      tex(512, 256, (g) => {
        g.fillStyle = "#b5563d";
        g.fillRect(0, 0, 512, 256);
        g.fillStyle = "#5f8d4b";
        g.beginPath();
        g.roundRect(70, 50, 372, 156, 78);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.7)";
        g.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          g.beginPath();
          g.roundRect(20 + i * 10, 10 + i * 8, 472 - i * 20, 236 - i * 16, 110 - i * 6);
          g.stroke();
        }
        g.strokeStyle = "rgba(255,255,255,0.6)";
        g.strokeRect(140, 85, 232, 86);
      }),
    [],
  );

const Box: React.FC<{ p: V3; s: V3; c?: string; map?: THREE.Texture | null; rough?: number; metal?: number; emissive?: string; ei?: number; r?: V3 }> = ({ p, s, c = "#fff", map = null, rough = 0.85, metal = 0, emissive, ei = 0, r }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} map={map} roughness={rough} metalness={metal} emissive={emissive ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

// Seoul city wall: runs along z, broken where the stream passes under the two-arch gate
const CityWall: React.FC<{ stone: THREE.Texture; buried: number; glow: number; park: number }> = ({ stone, buried, glow, park }) => {
  const segs: [number, number][] = [[14, GATE_Z + 1.4], [GATE_Z - 1.4, -120]];
  const h = 0.9 * (1 - buried * 0.85);
  const em = glow > 0 ? "#ffd27a" : "#000";
  return (
    <group>
      {segs.map(([z1, z2], i) => (
        <mesh key={i} position={[WALL_X, h / 2, (z1 + z2) / 2]} castShadow receiveShadow>
          <boxGeometry args={[0.7, Math.max(0.05, h), Math.abs(z1 - z2)]} />
          <meshStandardMaterial map={stone} color="#b9b4aa" roughness={0.95} emissive={em} emissiveIntensity={glow * 0.35} />
        </mesh>
      ))}
      {/* crenellation strip on top */}
      {buried < 0.5 && segs.map(([z1, z2], i) => (
        <mesh key={`c${i}`} position={[WALL_X, h + 0.08, (z1 + z2) / 2]} castShadow>
          <boxGeometry args={[0.5, 0.16, Math.abs(z1 - z2)]} />
          <meshStandardMaterial color="#a39b8b" roughness={0.95} />
        </mesh>
      ))}
      {/* 이간수문: two arched openings over the stream */}
      <group position={[WALL_X, 0, GATE_Z]}>
        <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.9, Math.max(0.05, h), 2.8]} />
          <meshStandardMaterial map={stone} color="#ffffff" roughness={0.95} emissive={em} emissiveIntensity={glow * 0.6} />
        </mesh>
        {[-0.62, 0.62].map((z) => (
          <mesh key={z} position={[0.46, Math.max(0.02, h * 0.28), z]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[Math.max(0.05, h * 0.42), 20, 0, Math.PI]} />
            <meshStandardMaterial color="#1f2426" roughness={1} />
          </mesh>
        ))}
        {glow > 0 && <pointLight position={[1.2, 1.2, 0]} color="#ffcf6a" intensity={18 * glow} distance={7} />}
      </group>
      {park > 0 && Array.from({ length: 10 }, (_, i) => <ProTree key={i} p={[WALL_X + 1.2 + (i % 2) * 0.8, 0.02, GATE_Z + 6 - i * 1.3]} s={0.75 * park} seed={`pk${i}`} />)}
    </group>
  );
};

// oval stadium: track on the ground + ring of stands rising
const Stadium: React.FC<{ k: number; lights: number; demolish: number; track: THREE.Texture }> = ({ k, lights, demolish, track }) => {
  const frame = useCurrentFrame();
  const s = k * (1 - demolish);
  if (s <= 0.005) return null;
  const N = 28;
  return (
    <group position={SITE} scale={1.35}>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.03, 0]} receiveShadow>
        <planeGeometry args={[7.4, 3.8]} />
        <meshStandardMaterial map={track} roughness={1} transparent opacity={s} />
      </mesh>
      {Array.from({ length: N }, (_, i) => {
        const a = (i / N) * Math.PI * 2;
        const x = Math.cos(a) * 2.35, z = Math.sin(a) * 4.3;
        const h = 0.9 * s;
        return (
          <mesh key={i} position={[x, h / 2, z]} rotation={[0, -Math.atan2(z / 4.3, x / 2.35) , 0]} castShadow receiveShadow>
            <boxGeometry args={[0.7, h, 1.05]} />
            <meshStandardMaterial color={i % 2 ? "#cfc9bc" : "#c3bdb0"} roughness={0.9} />
          </mesh>
        );
      })}
      {/* crowd specks on the stands */}
      {s > 0.8 && Array.from({ length: 120 }, (_, i) => {
        const a = random(`cw${i}`) * Math.PI * 2, rr = 0.92 + random(`cr${i}`) * 0.12;
        const cols = ["#d94a3a", "#3b6fd8", "#f2c94c", "#ffffff", "#2b2b2b"];
        return <Box key={i} p={[Math.cos(a) * 2.35 * rr, 0.95 + 0.03 * Math.sin(frame / 3 + i), Math.sin(a) * 4.3 * rr]} s={[0.07, 0.07, 0.07]} c={cols[i % 5]} />;
      })}
      {/* floodlight towers */}
      {lights > 0 && [[-2.6, -4.6], [2.6, -4.6], [-2.6, 4.6], [2.6, 4.6]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} scale={[1, lights * (1 - demolish), 1]}>
          <Box p={[0, 1.2, 0]} s={[0.08, 2.4, 0.08]} c="#8d96a1" metal={0.5} rough={0.4} />
          <Box p={[0, 2.45, 0]} s={[0.5, 0.25, 0.1]} c="#f4f4f0" emissive="#fff6d6" ei={0.8} />
        </group>
      ))}
    </group>
  );
};

// excavation pit with trucks and an excavator
const Dig: React.FC<{ k: number }> = ({ k }) => {
  const frame = useCurrentFrame();
  if (k <= 0.01) return null;
  return (
    <group position={SITE}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.6, 0.035, 0]} receiveShadow>
        <planeGeometry args={[7.5 * k, 11]} />
        <meshStandardMaterial color="#8a6e4f" roughness={1} />
      </mesh>
      {Array.from({ length: 26 }, (_, i) => <Box key={i} p={[-4 + random(`dr${i}`) * 5, 0.06, -4 + random(`dz${i}`) * 8]} s={[0.2, 0.1, 0.16]} c="#a39b8b" />)}
      {/* excavator */}
      <group position={[0.8, 0, 1.5]} scale={k}>
        <Box p={[0, 0.2, 0]} s={[0.6, 0.3, 0.9]} c="#f2b134" />
        <Box p={[0, 0.45, -0.1]} s={[0.4, 0.3, 0.4]} c="#f2b134" />
        <group position={[0, 0.5, -0.4]} rotation={[0.6 + 0.25 * Math.sin(frame / 8), 0, 0]}>
          <Box p={[0, 0, -0.5]} s={[0.08, 0.08, 1.0]} c="#d99a1e" />
        </group>
      </group>
      {[-2.5, 3.5].map((z, i) => (
        <group key={z} position={[1.6 + 0.3 * Math.sin(frame / 20 + i), 0, z]} scale={k}>
          <Box p={[0, 0.2, 0]} s={[0.4, 0.3, 0.8]} c="#e8e5dc" />
          <Box p={[0, 0.25, 0.5]} s={[0.36, 0.28, 0.25]} c="#3b6fd8" />
        </group>
      ))}
    </group>
  );
};

// DDP: long silver curved body (flattened capsule) with a soft wavy roof, grows from the ground
const DDP: React.FC<{ k: number; panels: THREE.Texture }> = ({ k, panels }) => {
  if (k <= 0.005) return null;
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 64, 32);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const wave = 1 + 0.18 * Math.sin(z * 3.2) * (y > 0 ? 1 : 0);
      pos.setXYZ(i, x * (1 + 0.15 * Math.sin(z * 2.1)), Math.max(-0.05, y) * wave, z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={[SITE[0] + 0.9, 0, SITE[2]]} scale={[3.1, 1.4 * k, 6.6]} rotation={[0, 0.15, 0]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial map={panels} color="#ffffff" roughness={0.35} metalness={0.75} envMapIntensity={1.3} />
      </mesh>
    </group>
  );
};

const BLOCKS = (() => {
  const out: { x: number; z: number; d: number }[] = [];
  let i = 0;
  for (let r = 0; r < 16; r++)
    for (let c = 0; c < 4; c++) {
      const z = 8 - r * 3.0;
      out.push({ x: 8.2 + c * 1.8, z, d: i++ });
      const xl = -6.2 - c * 1.8;
      if (Math.abs(z - GATE_Z) > 1.6) out.push({ x: xl, z, d: i++ });
      if (c < 2 && z < SITE[2] - 7.5) out.push({ x: -1.6 + c * 2.6, z, d: i++ }); // only behind the site, never between camera and site
    }
  return out;
})();

export const DdpWorld: React.FC<{ st: DState }> = ({ st }) => {
  const frame = useCurrentFrame();
  const grass = useGrass(40);
  const stone = useStone();
  const panels = usePanels();
  const track = useTrack();
  const oldGround = useGroundTexture("#8a785e", ["#7d6c54", "#97856a", "#6f6049"], 21, 8);
  const cityGround = useGroundTexture("#7d7b76", ["#706e6a", "#8a8883", "#66645f"], 22, 10);
  const fMid = useFacade(6, { wall: "#e4dfd3", seed: 5 });
  const fHigh = useFacade(20, { wall: "#dfe1e0", glass: "#465f6f", seed: 6 });
  const ground = st.era >= 2 ? cityGround : oldGround;
  return (
    <>
      <fog attach="fog" args={["#d6d9d5", 45, 300]} />
      <Rig {...st.cam} />
      <HDREnvironment file="kit/quarry_01_1k.hdr" intensity={0.85} />
      <ProPost />
      <Sky top="#7fa8cc" horizon="#dfe2dc" radius={420} />
      <Clouds frame={frame} y={60} />
      <Mountains radius={200} height={18} color="#55665a" seed={11} />
      {/* Namsan-like hill on the horizon behind the avenue */}
      <mesh position={[2, 0, -150]} scale={[40, 18, 20]}>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#5c6e5e" roughness={1} />
      </mesh>
      <hemisphereLight args={["#fdf8ee", "#6b6a5c", 0.3]} />
      <directionalLight position={[-16, 20, 10]} intensity={2.2} color="#fff3dc" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -100]} receiveShadow>
        <planeGeometry args={[240, 400]} />
        <meshStandardMaterial map={ground} roughness={1} />
      </mesh>
      {/* green field around the site in early eras */}
      {st.era <= 1 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.015, -20]} receiveShadow>
          <planeGeometry args={[7.5, 15]} />
          <meshStandardMaterial map={grass} color="#a6b07c" roughness={1} />
        </mesh>
      )}
      {/* stream flowing east-west under the gate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-30, 0.02, GATE_Z]}>
        <planeGeometry args={[60, 1.2]} />
        <meshStandardMaterial color="#5f8696" roughness={0.3} metalness={0.2} />
      </mesh>
      {/* avenue on the right */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[6, 0.03, -100]}>
        <planeGeometry args={[st.era >= 2 ? 2.2 : 1.0, 400]} />
        <meshStandardMaterial color={st.era >= 2 ? "#47474a" : "#8f8270"} roughness={0.9} />
      </mesh>
      <Traffic path={[[5.6, 0.04, 16], [5.6, 0.04, -140]]} count={st.era >= 2 ? 22 : 6} speed={st.era >= 2 ? 0.0022 : 0.0012} seed="ra" />
      <Traffic path={[[6.4, 0.04, -140], [6.4, 0.04, 16]]} count={st.era >= 2 ? 22 : 0} speed={0.0022} seed="rb" />
      {/* old houses / city blocks */}
      {BLOCKS.map((b) => {
        const k = b.d / BLOCKS.length;
        const low = interpolate(st.houses, [k * 0.5, k * 0.5 + 0.5], [0, 1], clamp);
        const m = interpolate(st.mid, [k * 0.5, k * 0.5 + 0.5], [0, 1], clamp);
        const hi = interpolate(st.high, [k * 0.5, k * 0.5 + 0.5], [0, 1], clamp);
        if (hi > 0) {
          const c = 0.25 + hi * 0.75, h = 2.4 + (b.d % 4) * 0.8;
          return c >= 0.999 ? <ProBuilding key={b.d} p={[b.x, 0, b.z]} w={1.4} d={1.2} h={h} facade={fHigh} seed={b.d} /> : <Construction key={b.d} p={[b.x, 0, b.z]} w={1.4} d={1.2} h={h} c={c} facade={fHigh.map} crane={b.d % 5 === 0} />;
        }
        if (m > 0) {
          const h = 1.0 + (b.d % 3) * 0.2;
          return m >= 0.999 ? <ProBuilding key={b.d} p={[b.x, 0, b.z]} w={1.4} d={1.2} h={h} facade={fMid} seed={b.d} /> : <Construction key={b.d} p={[b.x, 0, b.z]} w={1.4} d={1.2} h={h} c={m} facade={fMid.map} crane={false} />;
        }
        if (low > 0)
          return (
            <group key={b.d} position={[b.x, 0, b.z]} scale={[1, low, 1]}>
              <Box p={[0, 0.18, 0]} s={[1.1, 0.36, 0.8]} c="#d9cdb6" />
              <mesh position={[0, 0.48, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.1, 1, 0.8]} castShadow>
                <coneGeometry args={[0.8, 0.28, 4]} />
                <meshStandardMaterial color="#4d4b4a" />
              </mesh>
            </group>
          );
        return null;
      })}
      <CityWall stone={stone} buried={st.era === 1 || st.era === 2 ? 0.6 : 0} glow={st.reveal} park={st.park} />
      <Stadium k={st.stadium} lights={st.lights} demolish={st.demolish} track={track} />
      <Dig k={st.dig} />
      <DDP k={st.ddp} panels={panels} />
      {st.park > 0 && Array.from({ length: 12 }, (_, i) => <ProTree key={`t${i}`} p={[4.6, 0.02, 4 - i * 3.2]} s={0.9 * st.park} seed={`av${i}`} />)}
    </>
  );
};
