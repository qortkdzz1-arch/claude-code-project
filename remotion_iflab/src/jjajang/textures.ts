import * as THREE from "three";

// Canvas textures for signs, windows and the menu board. Fonts must already be loaded.
const tex = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export type SignStyle = { bg: string; fg: string; sub: string; border?: string; glow?: boolean };

export const signTexture = (main: string, sub: string, s: SignStyle) => {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = s.bg;
  g.fillRect(0, 0, 1024, 256);
  if (s.border) {
    g.strokeStyle = s.border;
    g.lineWidth = 18;
    g.strokeRect(9, 9, 1006, 238);
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (s.glow) {
    g.shadowColor = s.fg;
    g.shadowBlur = 28;
  }
  g.fillStyle = s.fg;
  g.font = "150px BlackHanSans";
  g.fillText(main, 600, 136);
  g.shadowBlur = 0;
  g.fillStyle = s.sub;
  g.font = "900 54px NotoSansKR";
  g.fillText(sub, 170, 132);
  return tex(c);
};

// Building facade: rows of windows, some lit.
export const windowTexture = (wall: string, glass: string, cols: number, rows: number, seed: number, modern = false) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = wall;
  g.fillRect(0, 0, 256, 512);
  let r = seed;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const cw = 256 / cols, rh = 512 / rows;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      if (modern) {
        g.fillStyle = rnd() > 0.5 ? glass : "#9fc4e0";
        g.fillRect(x * cw + 2, y * rh + 2, cw - 4, rh - 4);
      } else {
        g.fillStyle = rnd() > 0.8 ? "#ffe9a8" : glass;
        g.fillRect(x * cw + cw * 0.2, y * rh + rh * 0.25, cw * 0.6, rh * 0.5);
        g.fillStyle = "rgba(0,0,0,0.15)";
        g.fillRect(x * cw + cw * 0.2, y * rh + rh * 0.75, cw * 0.6, 4);
      }
    }
  return tex(c);
};

export const menuTexture = (price: string, bg: string, fg: string, title = "차림표", items = ["짜장면", "짬뽕", "탕수육"]) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 384);
  g.fillStyle = fg;
  g.textAlign = "center";
  g.font = "900 44px NotoSansKR";
  g.fillText(title, 128, 64);
  g.font = "700 34px NotoSansKR";
  items.forEach((m, i) => g.fillText(m, 128, 150 + i * 80));
  g.font = "900 30px NotoSansKR";
  g.fillText(price, 128, 186);
  return tex(c);
};

// delivery-app screen: generic, no real brand
export const appTexture = () => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, 256, 512);
  g.fillStyle = "#ff7a3c";
  g.fillRect(0, 0, 256, 70);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.font = "900 34px NotoSansKR";
  g.fillText("배달 주문", 128, 48);
  g.fillStyle = "#2e1a0c";
  g.beginPath();
  g.arc(128, 190, 70, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#2c5aa8";
  g.lineWidth = 10;
  g.stroke();
  g.fillStyle = "#222";
  g.font = "900 38px NotoSansKR";
  g.fillText("짜장면", 128, 310);
  g.font = "700 30px NotoSansKR";
  g.fillText("4,500원", 128, 352);
  g.fillStyle = "#ff7a3c";
  g.fillRect(28, 400, 200, 70);
  g.fillStyle = "#fff";
  g.font = "900 34px NotoSansKR";
  g.fillText("주문하기", 128, 447);
  return tex(c);
};

// generic ramen packet front (no real brand)
export const packetTexture = (bg: string, fg: string, year: string) => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 360;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 360);
  g.fillStyle = "rgba(255,255,255,0.18)";
  g.fillRect(0, 250, 256, 110);
  g.fillStyle = "#f6c64a";
  g.beginPath();
  g.ellipse(128, 300, 80, 34, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = fg;
  g.textAlign = "center";
  g.font = "120px BlackHanSans";
  g.fillText("라면", 128, 170);
  g.font = "900 34px NotoSansKR";
  g.fillText(year, 128, 225);
  return tex(c);
};
