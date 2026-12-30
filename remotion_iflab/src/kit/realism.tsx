// Realism kit: techniques learned from a photoreal AI "100-year timelapse" Short (2026-12-29).
// Locked drone camera at a 3/4 angle with horizon + mountains, haze, textured ground, rippling water,
// lots of micro-motion (traffic, boats), construction stages (pad -> crane + scaffold -> facade),
// and a film grade (slight desaturation, warm tint, vignette, grain). All motion is frame-driven.
import { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";

type V3 = [number, number, number];
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ---------- canvas helpers ----------
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = 1) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  return t;
};

// patchwork fields / dirt / sand: blotchy noise so big planes stop looking flat
export const useGroundTexture = (base: string, tones: string[], seed = 1, repeat = 6, furrows = false) =>
  useMemo(
    () =>
      canvasTex(
        512,
        512,
        (g) => {
          g.fillStyle = base;
          g.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 2600; i++) {
            const x = random(`gx${seed}-${i}`) * 512, y = random(`gy${seed}-${i}`) * 512;
            const r = 2 + random(`gr${seed}-${i}`) * 9;
            g.globalAlpha = 0.08 + random(`ga${seed}-${i}`) * 0.14;
            g.fillStyle = tones[i % tones.length];
            g.beginPath();
            g.ellipse(x, y, r, r * (0.4 + random(`ge${seed}-${i}`)), random(`gt${seed}-${i}`) * 3, 0, Math.PI * 2);
            g.fill();
          }
          // field furrows (fields only)
          g.globalAlpha = furrows ? 0.12 : 0;
          g.strokeStyle = "#000";
          for (let y = 0; y < 512; y += 9) {
            g.beginPath();
            g.moveTo(0, y);
            g.lineTo(512, y + 6);
            g.stroke();
          }
          g.globalAlpha = 1;
        },
        repeat,
      ),
    [base, tones.join(), seed, repeat, furrows],
  );

// ---------- sky dome + far mountains + haze ----------
export const Sky: React.FC<{ top?: string; horizon?: string; radius?: number }> = ({ top = "#9cc4e4", horizon = "#e8e4da", radius = 120 }) => {
  const tex = useMemo(
    () =>
      canvasTex(16, 256, (g) => {
        const gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, top);
        gr.addColorStop(0.48, horizon);
        gr.addColorStop(1, horizon);
        g.fillStyle = gr;
        g.fillRect(0, 0, 16, 256);
      }),
    [top, horizon],
  );
  return (
    <mesh>
      <sphereGeometry args={[radius, 32, 16]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
};

// a ring of soft low-poly ridges at the horizon; fog turns them blue-grey like the reference
export const Mountains: React.FC<{ radius?: number; height?: number; color?: string; seed?: number }> = ({ radius = 70, height = 9, color = "#6f7f6a", seed = 3 }) => {
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(radius, radius + 6, height, 160, 6, true);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(z, x);
      const top = (y + height / 2) / height;
      const n = Math.sin(a * 11 + seed) * 0.35 + Math.sin(a * 29 + seed * 2) * 0.3 + Math.sin(a * 67) * 0.2 + Math.sin(a * 5) * 0.25;
      p.setY(i, y + top * n * height * 0.8);
    }
    g.computeVertexNormals();
    return g;
  }, [radius, height, seed]);
  return (
    <mesh geometry={geo} position={[0, height / 2 - 1.5, 0]}>
      <meshStandardMaterial color={color} flatShading side={THREE.DoubleSide} roughness={1} />
    </mesh>
  );
};

// ---------- water with moving ripples ----------
export const useWaterTex = () =>
  useMemo(
    () =>
      canvasTex(
        256,
        256,
        (g) => {
          g.fillStyle = "#808080";
          g.fillRect(0, 0, 256, 256);
          for (let i = 0; i < 260; i++) {
            const x = random(`wx${i}`) * 256, y = random(`wy${i}`) * 256;
            g.strokeStyle = random(`wc${i}`) > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.25)";
            g.lineWidth = 1 + random(`wl${i}`) * 1.5;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + 8 + random(`ww${i}`) * 18, y + 1);
            g.stroke();
          }
        },
        10,
      ),
    [],
  );
export const Water: React.FC<{ p: V3; size: [number, number]; color?: string; frame: number; tex: THREE.Texture }> = ({ p, size, color = "#6f8fa0", frame, tex }) => {
  tex.offset.set(frame * 0.0009, frame * 0.0004);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={p} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.25} metalness={0.15} bumpMap={tex} bumpScale={0.6} />
    </mesh>
  );
};

// ---------- micro-motion ----------
// vehicles moving along a polyline road (looping), several colours
export const Traffic: React.FC<{ path: V3[]; count: number; speed?: number; on?: number; seed?: string; truck?: boolean }> = ({ path, count, speed = 0.004, on = 1, seed = "t", truck = false }) => {
  const frame = useCurrentFrame();
  const curve = useMemo(() => new THREE.CatmullRomCurve3(path.map((q) => new THREE.Vector3(...q))), [path]);
  if (on <= 0.01) return null;
  const colors = truck ? ["#e0a92a", "#d79a20", "#c98a1a"] : ["#f2f2f2", "#222", "#b33", "#3a5f8a", "#ddd", "#888"];
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const dir = i % 2 ? 1 : -1;
        const u = (((random(`${seed}u${i}`) + frame * speed * dir) % 1) + 1) % 1;
        const pt = curve.getPointAt(u), tg = curve.getTangentAt(u);
        const side = new THREE.Vector3(-tg.z, 0, tg.x).multiplyScalar(dir * 0.12);
        const yaw = Math.atan2(-tg.z, tg.x);
        const s = truck ? 0.22 : 0.16;
        return (
          <group key={i} position={[pt.x + side.x, pt.y + s * 0.35, pt.z + side.z]} rotation={[0, yaw, 0]} scale={on}>
            <mesh castShadow>
              <boxGeometry args={[s * 2.2, s * 0.7, s]} />
              <meshStandardMaterial color={colors[i % colors.length]} roughness={0.4} />
            </mesh>
            {truck && (
              <mesh position={[-s * 0.4, s * 0.5, 0]}>
                <boxGeometry args={[s * 1.2, s * 0.6, s * 0.95]} />
                <meshStandardMaterial color="#9a7a4a" />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
};

// boats drifting along a river line with a pale wake
export const Boats: React.FC<{ from: V3; to: V3; count: number; speed?: number; seed?: string }> = ({ from, to, count, speed = 0.0015, seed = "b" }) => {
  const frame = useCurrentFrame();
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const dir = i % 2 ? 1 : -1;
        const u = (((random(`${seed}${i}`) + frame * speed * dir) % 1) + 1) % 1;
        const p = a.clone().lerp(b, u);
        const off = (random(`${seed}o${i}`) - 0.5) * 3;
        return (
          <group key={i} position={[p.x, 0.06, p.z + off]} rotation={[0, yaw + (dir < 0 ? Math.PI : 0), 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.5, 0.1, 0.16]} />
              <meshStandardMaterial color={i % 3 ? "#f1f1ee" : "#7a4a2a"} />
            </mesh>
            <mesh position={[-0.55, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.7, 0.14]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

// ---------- construction stages ----------
// c: 0..0.25 dirt pad, 0.25..0.85 crane + scaffold rising, 0.85..1 finished facade revealed
export const Construction: React.FC<{ p: V3; w: number; d: number; h: number; c: number; facade: THREE.Texture | null; color?: string; crane?: boolean }> = ({ p, w, d, h, c, facade, color = "#e9e6de", crane = true }) => {
  if (c <= 0.001) return null;
  const pad = clamp01(c / 0.25);
  const rise = clamp01((c - 0.25) / 0.6);
  const done = clamp01((c - 0.85) / 0.15);
  const hh = Math.max(0.01, h * rise);
  return (
    <group position={p}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={pad}>
        <planeGeometry args={[w * 1.5, d * 1.6]} />
        <meshStandardMaterial color="#b49a6e" />
      </mesh>
      {rise > 0 && (
        <>
          {/* core */}
          <mesh position={[0, hh / 2, 0]} castShadow>
            <boxGeometry args={[w * 0.96, hh, d * 0.96]} />
            <meshStandardMaterial color={done > 0.5 ? color : "#bdb8ad"} map={done > 0.5 ? facade : null} roughness={0.75} />
          </mesh>
          {/* scaffold cage fades as the facade appears */}
          {done < 1 && (
            <mesh position={[0, hh / 2, 0]}>
              <boxGeometry args={[w * 1.04, hh, d * 1.04]} />
              <meshBasicMaterial color="#6b6f74" wireframe transparent opacity={0.7 * (1 - done)} />
            </mesh>
          )}
          {/* tower crane */}
          {crane && done < 1 && (
            <group position={[w * 0.7, 0, 0]} scale={1 - done}>
              <mesh position={[0, (h + 0.6) / 2, 0]}>
                <boxGeometry args={[0.06, h + 0.6, 0.06]} />
                <meshStandardMaterial color="#e0a92a" />
              </mesh>
              <mesh position={[-w * 0.25, h + 0.6, 0]}>
                <boxGeometry args={[w * 0.9, 0.05, 0.05]} />
                <meshStandardMaterial color="#e0a92a" />
              </mesh>
            </group>
          )}
        </>
      )}
    </group>
  );
};

// ---------- film grade overlay (HTML, over the canvas) ----------
// warm = 0 modern neutral .. 1 old warm/faded. Grain changes every frame.
export const FilmGrade: React.FC<{ warm?: number; children: React.ReactNode }> = ({ warm = 0.3, children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `saturate(${0.82 - warm * 0.25}) contrast(1.06) sepia(${warm * 0.35}) brightness(1.02)` }}>{children}</AbsoluteFill>
      {/* haze lift toward the top, like aerial perspective */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(235,230,215,0.22) 0%, rgba(235,230,215,0) 40%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)", pointerEvents: "none" }} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay", pointerEvents: "none" }}>
        <filter id={`grain${frame % 8}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 97} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${frame % 8})`} />
      </svg>
    </AbsoluteFill>
  );
};

// small elegant year label (reference style: thin, bottom-centre, soft shadow) — use instead of a huge counter
export const YearTag: React.FC<{ text: string; opacity: number; y?: number }> = ({ text, opacity, y = 1080 }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", opacity, fontFamily: "NotoSansKR", fontWeight: 500, fontSize: 92, letterSpacing: 4, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.8)" }}>
    {text}
  </div>
);
