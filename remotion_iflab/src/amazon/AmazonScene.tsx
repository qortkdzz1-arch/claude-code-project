import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { interpolate, useCurrentFrame } from "remotion";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// seeded random so every render frame sees the same forest
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// river path across the forest (x, z)
const RIVER = new THREE.CatmullRomCurve3(
  [[-12, -11], [-7, -8], [-8, -4], [-4, -2], [-1.5, -5], [1.5, -2.5], [3, 1], [2, 5]].map(([x, z]) => new THREE.Vector3(x, 0.03, z)),
);
const riverPts = RIVER.getSpacedPoints(200);
const distToRiver = (x: number, z: number) => Math.min(...riverPts.map((p) => Math.hypot(p.x - x, p.z - z)));

type Tree = { x: number; z: number; s: number; h: number; c: THREE.Color; id: number };
const TREES: Tree[] = (() => {
  const r = rng(7);
  const out: Tree[] = [];
  const greens = ["#2f7d32", "#3e8e3a", "#25672b", "#4a9a3f", "#1f5e2a", "#5aa646"];
  while (out.length < 720) {
    const x = -13 + r() * 18;
    const z = -14 + r() * 19;
    if (distToRiver(x, z) < 0.9) continue;
    out.push({ x, z, s: 0.55 + r() * 0.6, h: 0.5 + r() * 0.8, c: new THREE.Color(greens[Math.floor(r() * greens.length)]), id: out.length });
  }
  return out;
})();

// flying river: rises over the forest and flows east to the farms
const SKY = new THREE.CatmullRomCurve3([new THREE.Vector3(-6, 2, -5), new THREE.Vector3(-2, 4.5, -4), new THREE.Vector3(4, 5.2, -3), new THREE.Vector3(9, 4.6, -2), new THREE.Vector3(11, 4.2, -1.5)]);
const O2T = TREES.filter((t) => t.z < -5);
const CHIMNEY = new THREE.Vector3(13.5, 3.2, -8);

export type AState = {
  cam: { pos: V3; look: V3 };
  forest: number[]; // per-tree scale 0..1 computed from mode
  dry: number; // 0 lush .. 1 savanna colours
  vapor: number; // vapor columns opacity
  sky: number; // flying river visibility
  rain: number;
  o2: number;
  co2: number;
  cup: number; // coffee cup pop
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

const Forest: React.FC<{ scales: number[]; dry: number }> = ({ scales, dry }) => {
  const canopy = useRef<THREE.InstancedMesh>(null);
  const trunk = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const olive = useMemo(() => new THREE.Color("#a39a4a"), []);
  const col = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    if (!canopy.current || !trunk.current) return;
    TREES.forEach((t, i) => {
      const s = Math.max(0.0001, scales[i]);
      tmp.position.set(t.x, (0.5 + t.h) * s, t.z);
      tmp.scale.set(t.s * s, t.s * 0.85 * s, t.s * s);
      tmp.rotation.set(0, t.id, 0);
      tmp.updateMatrix();
      canopy.current!.setMatrixAt(i, tmp.matrix);
      col.copy(t.c).lerp(olive, dry * (0.6 + (t.id % 5) * 0.08));
      canopy.current!.setColorAt(i, col);
      tmp.position.set(t.x, (0.5 + t.h) * 0.5 * s, t.z);
      tmp.scale.set(s, (0.5 + t.h) * s, s);
      tmp.updateMatrix();
      trunk.current!.setMatrixAt(i, tmp.matrix);
    });
    canopy.current.instanceMatrix.needsUpdate = true;
    if (canopy.current.instanceColor) canopy.current.instanceColor.needsUpdate = true;
    trunk.current.instanceMatrix.needsUpdate = true;
  }, [scales, dry, tmp, olive, col]);
  return (
    <>
      <instancedMesh ref={canopy} args={[undefined, undefined, TREES.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial flatShading roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={trunk} args={[undefined, undefined, TREES.length]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 1, 6]} />
        <meshStandardMaterial color="#6b4a2f" />
      </instancedMesh>
    </>
  );
};

// many small spheres placed per frame
const Particles: React.FC<{ pts: (V3 | null)[]; color: string; size: number; opacity: number; emissive?: boolean }> = ({ pts, color, size, opacity, emissive }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    if (!ref.current) return;
    pts.forEach((p, i) => {
      if (p) {
        tmp.position.set(...p);
        tmp.scale.setScalar(size);
      } else {
        tmp.position.set(0, -50, 0);
        tmp.scale.setScalar(0.0001);
      }
      tmp.updateMatrix();
      ref.current!.setMatrixAt(i, tmp.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [pts, size, tmp]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]}>
      <sphereGeometry args={[1, 10, 8]} />
      <meshStandardMaterial color={color} transparent opacity={opacity} depthWrite={false} emissive={emissive ? color : "#000"} emissiveIntensity={emissive ? 0.5 : 0} />
    </instancedMesh>
  );
};

const Farm: React.FC<{ frame: number; cup: number }> = ({ frame, cup }) => {
  const bushes = useMemo(() => {
    const out: V3[] = [];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 9; c++) out.push([7 + c * 0.85, 0.35, -6 + r * 1.1]);
    return out;
  }, []);
  return (
    <group>
      {/* tilled field */}
      <mesh position={[10.4, 0.02, -2.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.5, 8.5]} />
        <meshStandardMaterial color="#9a6b3e" />
      </mesh>
      {bushes.map((p, i) => (
        <group key={i} position={p}>
          <mesh castShadow>
            <icosahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial color={i % 3 ? "#2e6b2a" : "#3a7d33"} flatShading />
          </mesh>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[Math.cos(k * 2 + i) * 0.3, 0.05 + k * 0.08, Math.sin(k * 2 + i) * 0.3]}>
              <sphereGeometry args={[0.06, 8, 6]} />
              <meshStandardMaterial color="#c8202a" />
            </mesh>
          ))}
        </group>
      ))}
      {/* giant coffee cup */}
      {cup > 0 && (
        <group position={[10.4, 0.05, 0.6]} scale={cup * 1.3} rotation={[0, -0.4, 0]}>
          <mesh castShadow position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.62, 0.48, 1.2, 40, 1, true]} />
            <meshStandardMaterial color="#fbfbf7" roughness={0.25} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.48, 0.48, 0.04, 40]} />
            <meshStandardMaterial color="#f0f0ea" />
          </mesh>
          <mesh position={[0, 1.08, 0]}>
            <cylinderGeometry args={[0.6, 0.6, 0.03, 40]} />
            <meshStandardMaterial color="#4a2a14" roughness={0.2} />
          </mesh>
          <mesh position={[0.66, 0.62, 0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.22, 0.06, 10, 24]} />
            <meshStandardMaterial color="#fbfbf7" roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.5, 1.0, 40]} />
            <meshStandardMaterial color="#f4f1ea" side={THREE.DoubleSide} />
          </mesh>
          {[0, 1, 2].map((i) => {
            const k = (frame * 0.02 + i / 3) % 1;
            return (
              <mesh key={i} position={[(i - 1) * 0.2, 1.2 + k * 1.1, 0]} scale={0.14 + k * 0.2}>
                <sphereGeometry args={[1, 10, 8]} />
                <meshStandardMaterial color="#fff" transparent opacity={0.4 * (1 - k)} depthWrite={false} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

const Factory: React.FC = () => (
  <group position={[13.5, 0, -8]}>
    <mesh position={[-1.2, 0.8, 0]} castShadow>
      <boxGeometry args={[2.4, 1.6, 1.6]} />
      <meshStandardMaterial color="#8d8f94" />
    </mesh>
    <mesh position={[0, 1.6, 0]} castShadow>
      <cylinderGeometry args={[0.25, 0.32, 3.2, 12]} />
      <meshStandardMaterial color="#b5534a" />
    </mesh>
  </group>
);

export const AmazonWorld: React.FC<{ st: AState }> = ({ st }) => {
  const frame = useCurrentFrame();
  const sky = new THREE.Color("#a9d4f2").lerp(new THREE.Color("#e8d6a8"), st.dry * 0.7);
  const ground = new THREE.Color("#3f6b2e").lerp(new THREE.Color("#c2a467"), st.dry);
  const riverMat = new THREE.Color("#6a9fc4").lerp(new THREE.Color("#6e5a3e"), st.dry * 0.9);

  // vapor columns rising from the canopy
  const vap = useMemo(() => TREES.filter((_, i) => i % 6 === 0).slice(0, 110), []);
  const vaporPts: (V3 | null)[] = vap.map((t, i) => {
    if (st.vapor <= 0) return null;
    const k = (frame * 0.012 + (i * 0.37) % 1) % 1;
    return [t.x + Math.sin(frame * 0.03 + i) * 0.15, 1.6 + k * 3.2, t.z];
  });
  // flying river flow
  const skyPts: (V3 | null)[] = Array.from({ length: 140 }, (_, i) => {
    if (st.sky <= 0) return null;
    const u = (frame * 0.006 + i / 140) % 1;
    const p = SKY.getPointAt(u);
    const r = rng(i + 3);
    return [p.x + (r() - 0.5) * 1.2, p.y + (r() - 0.5) * 0.6, p.z + (r() - 0.5) * 1.6];
  });
  // rain over the farm
  const rainPts: (V3 | null)[] = Array.from({ length: 90 }, (_, i) => {
    if (st.rain <= 0) return null;
    const r = rng(i + 11);
    const k = (frame * 0.05 + r()) % 1;
    return [7 + r() * 7, 4 - k * 4, -6 + r() * 7];
  });
  // oxygen: bubbles rise from the canopy then sink back into the forest
  const o2Pts: (V3 | null)[] = Array.from({ length: 80 }, (_, i) => {
    if (st.o2 <= 0) return null;
    const t = O2T[i % O2T.length];
    const k = (frame * 0.014 + (i * 0.61) % 1) % 1;
    const y = 1.6 + Math.sin(k * Math.PI) * 2.6;
    return [t.x + (k - 0.5) * 1.5, y, t.z];
  });
  // carbon: smoke from the factory drawn into the canopy
  const co2Pts: (V3 | null)[] = Array.from({ length: 70 }, (_, i) => {
    if (st.co2 <= 0) return null;
    const t = TREES[(i * 13) % TREES.length];
    const k = (frame * 0.01 + (i * 0.43) % 1) % 1;
    const a = CHIMNEY, b = new THREE.Vector3(t.x, 1.8, t.z);
    const p = a.clone().lerp(b, k);
    p.y += Math.sin(k * Math.PI) * 2.5;
    return [p.x, p.y, p.z];
  });
  const cloudOn = Math.max(st.rain, st.sky * 0.6);

  return (
    <>
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 30, 70]} />
      <Rig {...st.cam} />
      <hemisphereLight args={["#ffffff", ground, 0.85]} />
      <directionalLight
        position={[8, 16, 10]}
        intensity={2.1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0004}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color={ground} />
      </mesh>
      <mesh scale={[1, 0.06, 1]}>
        <tubeGeometry args={[RIVER, 200, 0.6, 8, false]} />
        <meshStandardMaterial color={riverMat} roughness={0.15} metalness={0.1} />
      </mesh>
      <Forest scales={st.forest} dry={st.dry} />
      <Farm frame={frame} cup={st.cup} />
      <Factory />
      {/* flying river ribbon */}
      {st.sky > 0 && (
        <mesh>
          <tubeGeometry args={[SKY, 80, 0.9, 12, false]} />
          <meshStandardMaterial color="#7fc8ff" transparent opacity={0.28 * st.sky} depthWrite={false} emissive="#7fc8ff" emissiveIntensity={0.3} />
        </mesh>
      )}
      {cloudOn > 0 &&
        [[9, 4.4, -3], [11, 4.6, -2], [10, 4.2, -4.5], [12.3, 4.3, -3.5]].map((p, i) => (
          <mesh key={i} position={p as V3} scale={[1.6 * cloudOn, 0.7 * cloudOn, 1.2 * cloudOn]}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color="#f4f7fb" roughness={1} />
          </mesh>
        ))}
      <Particles pts={vaporPts} color="#dff1ff" size={0.14} opacity={0.75 * st.vapor} />
      <Particles pts={skyPts} color="#bfe6ff" size={0.16} opacity={0.85 * st.sky} emissive />
      <Particles pts={rainPts} color="#8fc8ff" size={0.06} opacity={0.9 * st.rain} />
      <Particles pts={o2Pts} color="#7fe0ff" size={0.12} opacity={0.8 * st.o2} emissive />
      <Particles pts={co2Pts} color="#4a4a4f" size={0.22} opacity={0.8 * st.co2} />
    </>
  );
};

// per-tree scale for a "vanish" sweep (west to east) at progress k (0 = full forest, 1 = gone)
export const sweepScales = (k: number) => TREES.map((t) => interpolate(k * 1.35 - (t.x + 13) / 18 * 0.35, [0, 0.3], [1, 0], clamp));
// savanna: every 4th tree goes first, then the rest thin out
export const savannaScales = (k: number) =>
  TREES.map((t) => (t.id % 4 === 0 ? interpolate(k, [0, 0.35], [1, 0], clamp) : interpolate(k, [0.3, 1], [1, 0.45 + (t.id % 7) * 0.05], clamp)));
export const fullScales = (k = 1) => TREES.map((t) => interpolate(k, [0, 1], [0, 1], clamp) * (0.85 + (t.id % 3) * 0.05 + 0.1));
