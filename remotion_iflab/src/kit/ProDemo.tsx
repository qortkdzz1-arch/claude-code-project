import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Boats, Construction, FilmGrade, Mountains, Sky, Traffic, useGroundTexture, YearTag } from "./realism";
import { Clouds, HDREnvironment, ProBuilding, ProPost, ProTree, ProWater, useFacade, useGrass, useSoftPatch, useWaterNormals } from "./pro";

// 8 s continuous timelapse demo of the realism kit (잠실-like island): fields -> landfill -> apartments -> towers.
type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const YEARS = [
  { f: 0, y: "1960" },
  { f: 60, y: "1971" },
  { f: 120, y: "1976" },
  { f: 175, y: "1988" },
  { f: 215, y: "2017" },
];

const Rig: React.FC<{ pos: V3; look: V3 }> = ({ pos, look }) => {
  const ref = useRef<THREE.PerspectiveCamera>(null);
  const set = useThree((s) => s.set);
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    if (ref.current) set({ camera: ref.current });
  }, [set]);
  return <perspectiveCamera ref={ref} position={pos} fov={42} aspect={size.width / size.height} near={0.1} far={400} onUpdate={(c) => { c.lookAt(...look); c.updateProjectionMatrix(); }} />;
};

const facadeTex = (floors: number) => {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e9e6de";
  g.fillRect(0, 0, 128, 256);
  const fh = 256 / floors;
  for (let f = 0; f < floors; f++)
    for (let k = 0; k < 6; k++) {
      g.fillStyle = (f + k) % 7 === 0 ? "#cfc6a8" : "#6d808e";
      g.fillRect(k * 21 + 4, f * fh + fh * 0.3, 13, fh * 0.42);
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// island runs along z toward the horizon; water on both sides (reference composition: look along the river)
const ISLAND = { x0: -4.6, x1: 4.6, zFar: -26, zTip: 7 };
const BLOCKS = (() => {
  const out: { x: number; z: number; d: number }[] = [];
  let i = 0;
  for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) out.push({ x: -2.9 + c * 1.95 + (r % 2) * 0.3, z: 4.2 - r * 2.1, d: i++ });
  return out;
})();

const World: React.FC<{ t: number }> = ({ t }) => {
  const frame = useCurrentFrame();
  const fields = useGroundTexture("#7d8a55", ["#6a7a45", "#9a9a62", "#5f6e3c", "#a8a070"], 2, 3, true);
  const dirt = useGroundTexture("#b8a07a", ["#a88e66", "#c9b38c", "#9c8460"], 4, 4);
  const urban = useGroundTexture("#a9a7a0", ["#9a9891", "#b8b5ad", "#8e8c86"], 6, 5);
  const fieldsFar = useGroundTexture("#76865a", ["#68784c", "#8c9466", "#5c6a42", "#9c9a6c"], 9, 30, true);
  const normals = useWaterNormals(24);
  const sand = useSoftPatch();
  const grass = useGrass(70);
  const fac5 = useMemo(() => facadeTex(5), []);
  const facHi = useMemo(() => facadeTex(22), []);
  const pbr5 = useFacade(5, { wall: "#e6e1d5", seed: 1 });
  const pbrHi = useFacade(22, { wall: "#dedfdc", glass: "#4b6474", seed: 2 });
  const landfill = interpolate(t, [0.2, 0.3, 0.55, 0.65], [0, 1, 1, 0], clamp);
  const build5 = interpolate(t, [0.4, 0.68], [0, 1], clamp);
  const city = interpolate(t, [0.6, 0.72], [0, 1], clamp);
  const hi = interpolate(t, [0.76, 0.97], [0, 1], clamp);
  const tower = interpolate(t, [0.84, 1.0], [0, 1], clamp);
  const ground = t < 0.22 ? fields : t < 0.6 ? dirt : urban;
  const bank = interpolate(t, [0.15, 0.35], [0, 1], clamp);
  const push = interpolate(frame, [0, 240], [0, 1]);
  const pos: V3 = [-3 + push * 0.5, 13.5 - push * 0.6, 25 - push * 2];
  const look: V3 = [0.5, 0.5, -24];
  const len = ISLAND.zTip - ISLAND.zFar, midZ = (ISLAND.zTip + ISLAND.zFar) / 2, wid = ISLAND.x1 - ISLAND.x0;
  return (
    <>
      <fog attach="fog" args={["#cfd3cf", 45, 260]} />
      <Rig pos={pos} look={look} />
      <Mountains radius={150} height={9} color="#55665a" seed={5} />
      <HDREnvironment file="kit/quarry_01_1k.hdr" intensity={0.85} />
      <Sky top="#7fa8cc" horizon="#dfe2dc" radius={300} />
      <Clouds frame={frame} />
      <ProPost />
      <hemisphereLight args={["#fdf8ee", "#6b6a5c", 0.3]} />
      <directionalLight position={[-14, 16, 6]} intensity={2.2} color="#fff3dc" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial map={grass ?? fieldsFar} color="#b7b48a" roughness={1} />
      </mesh>
      <ProWater p={[0, 0.02, -60]} size={[26, 160]} frame={frame} normals={normals} color="#4c7181" />
      {[[-10.5, -40, 1.4, 7], [11, -60, 1.6, 9], [-10, -85, 1.3, 8]].map(([x, z, rx, rz], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.025, z]} scale={[rx, rz, 1]}>
          <planeGeometry args={[2, 2]} />
          <meshStandardMaterial map={sand} transparent depthWrite={false} roughness={1} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, midZ]} receiveShadow>
        <planeGeometry args={[wid, len]} />
        <meshStandardMaterial map={ground} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.031, ISLAND.zTip]} receiveShadow>
        <circleGeometry args={[wid / 2, 48, Math.PI, Math.PI]} />
        <meshStandardMaterial map={ground} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.031, ISLAND.zFar]} receiveShadow>
        <circleGeometry args={[wid / 2, 48, 0, Math.PI]} />
        <meshStandardMaterial map={ground} roughness={1} />
      </mesh>
      {bank > 0 &&
        [ISLAND.x0, ISLAND.x1].map((x) => (
          <mesh key={x} position={[x, 0.14, midZ]} scale={[1, 1, bank]}>
            <boxGeometry args={[0.45, 0.28, len]} />
            <meshStandardMaterial color="#9c968a" roughness={1} />
          </mesh>
        ))}
      {bank > 0 && (
        <mesh position={[0, 0.14, ISLAND.zTip]} rotation={[Math.PI / 2, 0, 0]} scale={[bank, bank, 1]}>
          <torusGeometry args={[wid / 2, 0.22, 6, 40, Math.PI]} />
          <meshStandardMaterial color="#9c968a" roughness={1} />
        </mesh>
      )}
      {city > 0 &&
        [-1, 1].map((x) => (
          <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x * 1.0, 0.04, midZ]} scale={[1, city, 1]}>
            <planeGeometry args={[0.5, len]} />
            <meshStandardMaterial color="#4a4a4c" roughness={0.9} />
          </mesh>
        ))}
      {city > 0 && (
        <mesh position={[-9, 0.35, -8]} scale={[city, 1, 1]}>
          <boxGeometry args={[9, 0.14, 0.6]} />
          <meshStandardMaterial color="#9a9ea4" />
        </mesh>
      )}
      <Boats from={[-7.5, 0, 20]} to={[-7.5, 0, -80]} count={6} seed="bl" />
      <Boats from={[8, 0, 20]} to={[8, 0, -80]} count={6} seed="br" />
      <Traffic path={[[-3, 0.04, 5], [2, 0.04, 0], [-2, 0.04, -6], [3, 0.04, -12]]} count={12} truck on={landfill} seed="trk" speed={0.006} />
      {[-1, 1].map((x, i) => (
        <Traffic key={x} path={[[x, 0.04, 7], [x, 0.04, -25]]} count={10} on={city} seed={`r${i}`} speed={0.0025} />
      ))}
      {city > 0.5 &&
        Array.from({ length: 30 }, (_, i) => (
          <ProTree key={`st${i}`} p={[(i % 2 ? 1.45 : -1.45), 0.03, 6 - Math.floor(i / 2) * 2.1]} s={0.9 * city} seed={`st${i}`} />
        ))}
      {t < 0.3 &&
        Array.from({ length: 70 }, (_, i) => {
          const x = -4 + (i % 7) * 1.3, z = 5 - Math.floor(i / 7) * 2.6;
          return (
            <ProTree key={i} p={[x, 0.03, z]} s={1.3 * (1 - interpolate(t, [0.2, 0.3], [0, 1], clamp))} seed={`o${i}`} />
          );
        })}
      {BLOCKS.map((b) => {
        const k = b.d / BLOCKS.length;
        const c5 = interpolate(build5, [k * 0.6, k * 0.6 + 0.4], [0, 1], clamp);
        const cH = interpolate(hi, [k * 0.5, k * 0.5 + 0.5], [0, 1], clamp);
        const tall = cH > 0;
        const h = tall ? 2.4 + (b.d % 4) * 0.6 : 0.85;
        const c = tall ? 0.25 + cH * 0.75 : c5;
        if (c >= 0.999) return <ProBuilding key={b.d} p={[b.x, 0.03, b.z]} w={1.2} d={0.7} h={h} facade={tall ? pbrHi : pbr5} seed={b.d} />;
        return <Construction key={b.d} p={[b.x, 0.03, b.z]} w={1.2} d={0.7} h={h} c={c} facade={tall ? facHi : fac5} crane={b.d % 5 === 0} />;
      })}
      {tower > 0 && (
        <group position={[2.6, 0.03, -3]} scale={[1, tower, 1]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.15, 0.7, 9, 24]} />
            <meshStandardMaterial color="#d9e2ea" metalness={0.15} roughness={0.3} />
          </mesh>
        </group>
      )}
    </>
  );
};

export const ProDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const t = interpolate(frame, [10, durationInFrames - 10], [0, 1], clamp);
  let cur = YEARS[0];
  YEARS.forEach((y) => { if (frame >= y.f) cur = y; });
  const yo = interpolate(frame - cur.f, [0, 8], [0, 1], clamp);
  const warm = interpolate(t, [0, 0.7, 1], [0.9, 0.45, 0.15]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <FilmGrade warm={warm}>
        <ThreeCanvas width={width} height={height} shadows flat gl={{ antialias: false, preserveDrawingBuffer: true }}>
          <World t={t} />
        </ThreeCanvas>
      </FilmGrade>
      <YearTag text={cur.y} opacity={yo} />
    </AbsoluteFill>
  );
};
