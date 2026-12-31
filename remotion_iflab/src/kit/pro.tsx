// "Pro" layer of the realism kit (option 2, free): image-based lighting from a real HDR sky,
// photo textures (grass, water normals), PBR facades with reflective windows, rooftop clutter,
// richer trees, and post-processing (ambient occlusion, bloom, tilt-shift, ACES tone mapping, vignette).
// Assets in public/kit come from the three.js examples (MIT; HDRIs are CC0 from Poly Haven).
import { useLayoutEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { Bloom, EffectComposer, N8AO, TiltShift2, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { continueRender, delayRender, random, staticFile } from "remotion";

type V3 = [number, number, number];

// ---------- image-based lighting ----------
export const HDREnvironment: React.FC<{ file?: string; intensity?: number; background?: boolean }> = ({ file = "kit/quarry_01_1k.hdr", intensity = 1, background = false }) => {
  const { gl, scene, invalidate } = useThree();
  const [handle] = useState(() => delayRender("hdr"));
  useLayoutEffect(() => {
    let alive = true;
    new RGBELoader().load(staticFile(file), (tex) => {
      if (!alive) return;
      const pmrem = new THREE.PMREMGenerator(gl);
      const env = pmrem.fromEquirectangular(tex).texture;
      scene.environment = env;
      scene.environmentIntensity = intensity;
      if (background) {
        tex.mapping = THREE.EquirectangularReflectionMapping;
        scene.background = tex;
      }
      pmrem.dispose();
      invalidate(); // redraw with the new environment before the frame is captured
      continueRender(handle);
    });
    return () => {
      alive = false;
    };
  }, [file, gl, scene, intensity, background, handle, invalidate]);
  return null;
};

// ---------- photo textures ----------
const useImageTexture = (file: string, repeat: number, srgb = true) => {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender(`tex ${file}`));
  useLayoutEffect(() => {
    new THREE.TextureLoader().load(staticFile(file), (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat, repeat);
      t.anisotropy = 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      setTex(t);
      continueRender(handle);
    });
  }, [file, repeat, srgb, handle]);
  return tex;
};
export const useGrass = (repeat = 30) => useImageTexture("kit/grasslight-big.jpg", repeat);
export const useWaterNormals = (repeat = 18) => useImageTexture("kit/waternormals.jpg", repeat, false);

// reflective water: photo normal map scrolled by frame + HDR reflections
export const ProWater: React.FC<{ p: V3; size: [number, number]; frame: number; normals: THREE.Texture | null; color?: string }> = ({ p, size, frame, normals, color = "#3d6273" }) => {
  if (normals) normals.offset.set(frame * 0.0006, frame * 0.0011);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={p} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.12} metalness={0.05} normalMap={normals} normalScale={new THREE.Vector2(0.6, 0.6)} envMapIntensity={1.3} />
    </mesh>
  );
};

// ---------- PBR facade: colour + roughness map so glass reflects the sky and walls stay matte ----------
export const useFacade = (floors: number, opts: { wall?: string; glass?: string; balcony?: boolean; seed?: number } = {}) =>
  useMemo(() => {
    const { wall = "#e8e4da", glass = "#5b6f7d", balcony = true, seed = 1 } = opts;
    const W = 256, H = 512, cols = 6, fh = H / floors, cw = W / cols;
    const mk = () => {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      return c;
    };
    const cc = mk(), rc = mk();
    const g = cc.getContext("2d")!, r = rc.getContext("2d")!;
    g.fillStyle = wall;
    g.fillRect(0, 0, W, H);
    r.fillStyle = "#e6e6e6"; // walls rough
    r.fillRect(0, 0, W, H);
    for (let f = 0; f < floors; f++) {
      if (balcony) {
        g.fillStyle = "rgba(0,0,0,0.10)";
        g.fillRect(0, f * fh + fh * 0.82, W, fh * 0.1);
        g.fillStyle = "rgba(255,255,255,0.25)";
        g.fillRect(0, f * fh + fh * 0.78, W, fh * 0.04);
      }
      for (let k = 0; k < cols; k++) {
        const lit = random(`lit${seed}-${f}-${k}`) > 0.9;
        g.fillStyle = lit ? "#d9c98f" : glass;
        g.fillRect(k * cw + cw * 0.14, f * fh + fh * 0.22, cw * 0.72, fh * 0.5);
        g.fillStyle = "rgba(255,255,255,0.18)";
        g.fillRect(k * cw + cw * 0.14, f * fh + fh * 0.22, cw * 0.72, fh * 0.08);
        r.fillStyle = "#262626"; // glass smooth
        r.fillRect(k * cw + cw * 0.14, f * fh + fh * 0.22, cw * 0.72, fh * 0.5);
      }
    }
    // weathering streaks
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(60,50,40,${0.03 + random(`st${seed}${i}`) * 0.05})`;
      g.fillRect(random(`sx${seed}${i}`) * W, 0, 2 + random(`sw${seed}${i}`) * 4, H * random(`sh${seed}${i}`));
    }
    const map = new THREE.CanvasTexture(cc);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const roughnessMap = new THREE.CanvasTexture(rc);
    return { map, roughnessMap };
  }, [floors, opts.wall, opts.glass, opts.balcony, opts.seed]);

// building with roof clutter (water tank, stair core, AC units)
export const ProBuilding: React.FC<{ p: V3; w: number; d: number; h: number; k?: number; facade: { map: THREE.Texture; roughnessMap: THREE.Texture }; seed?: number }> = ({ p, w, d, h, k = 1, facade, seed = 0 }) => {
  if (k <= 0.001) return null;
  const hh = h * k;
  return (
    <group position={p}>
      <mesh position={[0, hh / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, hh, d]} />
        <meshStandardMaterial map={facade.map} roughnessMap={facade.roughnessMap} roughness={1} metalness={0.05} envMapIntensity={1.1} />
      </mesh>
      {k > 0.98 && (
        <>
          <mesh position={[0, hh + 0.04, 0]} castShadow>
            <boxGeometry args={[w * 1.02, 0.08, d * 1.02]} />
            <meshStandardMaterial color="#8d8a84" roughness={0.9} />
          </mesh>
          <mesh position={[w * 0.25, hh + 0.2, 0]} castShadow>
            <boxGeometry args={[w * 0.22, 0.25, d * 0.5]} />
            <meshStandardMaterial color="#cfcac0" />
          </mesh>
          <mesh position={[-w * 0.25, hh + 0.16, d * 0.1]} castShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.18, 12]} />
            <meshStandardMaterial color="#5c7d96" metalness={0.3} roughness={0.4} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[-w * 0.35 + i * 0.12, hh + 0.1, -d * 0.25]} castShadow>
              <boxGeometry args={[0.08, 0.06, 0.08]} />
              <meshStandardMaterial color="#b9b6b0" />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
};

// tree: trunk + 3 overlapping canopy blobs with colour variation
export const ProTree: React.FC<{ p: V3; s?: number; seed?: string }> = ({ p, s = 1, seed = "t" }) => {
  const c = ["#3f5f2f", "#4b6b35", "#56763c", "#36552b"];
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.05, 0.5, 6]} />
        <meshStandardMaterial color="#5a4632" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[(random(`${seed}x${i}`) - 0.5) * 0.25, 0.55 + random(`${seed}y${i}`) * 0.15, (random(`${seed}z${i}`) - 0.5) * 0.25]} scale={0.22 + random(`${seed}s${i}`) * 0.1} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={c[Math.floor(random(`${seed}c${i}`) * 4)]} roughness={0.95} flatShading />
        </mesh>
      ))}
    </group>
  );
};

// ---------- post-processing ----------
// AO grounds objects, bloom catches sun glints on glass/water, tilt-shift gives the aerial-miniature depth,
// ACES tone mapping gives filmic highlights. Use with <ThreeCanvas flat ...> so tone mapping happens once.
export const ProPost: React.FC<{ ao?: boolean; tilt?: number }> = ({ ao = true, tilt = 0.12 }) => (
  <EffectComposer multisampling={4}>
    <>{ao && <N8AO aoRadius={1.2} intensity={2.2} distanceFalloff={1} quality="medium" />}</>
    <Bloom luminanceThreshold={0.92} intensity={0.35} mipmapBlur />
    <TiltShift2 blur={tilt} taper={0.6} start={[0.5, 0.0]} end={[0.5, 1.0]} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    <Vignette offset={0.3} darkness={0.45} />
  </EffectComposer>
);

// soft-edged sand / mud bar (radial alpha + noise) instead of a hard ellipse
export const useSoftPatch = (color = "#d8ccb0") =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, color);
    gr.addColorStop(0.65, color);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = "source-atop";
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(${random(`pc${i}`) > 0.5 ? "255,255,255" : "90,80,60"},${0.05 + random(`pa${i}`) * 0.08})`;
      g.beginPath();
      g.arc(random(`px${i}`) * 256, random(`py${i}`) * 256, 2 + random(`pr${i}`) * 8, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [color]);

// soft cloud layer high above the scene, drifting with the frame
export const Clouds: React.FC<{ frame: number; y?: number; size?: number; opacity?: number }> = ({ frame, y = 40, size = 500, opacity = 0.55 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    for (let i = 0; i < 160; i++) {
      const x = random(`cx${i}`) * 512, yy = random(`cy${i}`) * 512, r = 20 + random(`cr${i}`) * 60;
      const gr = g.createRadialGradient(x, yy, 0, x, yy, r);
      gr.addColorStop(0, "rgba(255,255,255,0.35)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(x - r, yy - r, r * 2, r * 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }, []);
  tex.offset.set(frame * 0.0003, frame * 0.0001);
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, y, -60]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} side={THREE.DoubleSide} fog={false} />
    </mesh>
  );
};
