import * as THREE from 'three';
import { ORBIT_PARTS } from '../data/glazes.js';

export function createCeramicTexture() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  ctx.fillStyle = '#f6f4ef';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const alpha = 0.015 + Math.sin(y * 0.25) * 0.01;
    ctx.fillStyle = `rgba(30, 26, 20, ${alpha})`;
    ctx.fillRect(0, y, size, 1);
  }

  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 1900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 1.4;
    const dark = rand() > 0.22;
    ctx.fillStyle = dark
      ? `rgba(42, 34, 26, ${0.06 + rand() * 0.16})`
      : `rgba(255, 252, 245, ${0.05 + rand() * 0.08})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');
  rctx.fillStyle = '#9a9a9a';
  rctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 3) {
    const v = Math.floor(135 + Math.sin(y * 0.31) * 18);
    rctx.fillStyle = `rgb(${v},${v},${v})`;
    rctx.fillRect(0, y, size, 2);
  }
  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(100 + rand() * 90);
    rctx.fillStyle = `rgb(${v},${v},${v})`;
    rctx.fillRect(x, y, 2, 2);
  }
  const bumpMap = new THREE.CanvasTexture(roughCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  return { map, bumpMap };
}

export function createSteelMeshTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#d4d6d1';
  ctx.fillRect(0, 0, size, size);

  const step = 8;
  ctx.fillStyle = '#383b36';
  for (let y = 0; y < size; y += step) {
    const offset = (y / step) % 2 === 0 ? 0 : step / 2;
    for (let x = 0; x < size; x += step) {
      ctx.beginPath();
      ctx.arc((x + offset) % size, y, 1.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 7);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createOrbitRingTexture() {
  const w = 4096;
  const h = 410;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const count = ORBIT_PARTS.length;
  const slotW = w / count;
  ctx.textBaseline = 'middle';

  for (let i = 0; i < count; i++) {
    const item = ORBIT_PARTS[i];
    const cx = slotW * i + slotW * 0.5;

    ctx.font = '800 132px "Inter Display", "Inter", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    const mainMetrics = ctx.measureText(item.name);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(item.name, cx, h * 0.58);

    ctx.font = '400 28px "Kaisei Tokumin", "Hiragino Mincho ProN", serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    const leftEdge = cx - mainMetrics.width * 0.5;
    ctx.fillText(item.jp, leftEdge + 2, h * 0.25);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createHeroWordTexture(word = 'SHIZUKU') {
  const w = 4096;
  const h = 680;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let fontSize = 620;
  ctx.font = `800 ${fontSize}px "Inter Display", "Inter", -apple-system, sans-serif`;
  const measured = ctx.measureText(word).width;
  fontSize = Math.floor(fontSize * ((w * 0.992) / measured));
  ctx.font = `800 ${fontSize}px "Inter Display", "Inter", -apple-system, sans-serif`;
  ctx.fillText(word, w / 2, h * 0.52);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return { texture: tex, aspect: w / h };
}

export function createSteamTexture() {
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 64;
  sCanvas.height = 64;
  const sCtx = sCanvas.getContext('2d');
  const grad = sCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,0.75)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(sCanvas);
}

export function buildStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#2a2e27');

  const panelGeo = new THREE.PlaneGeometry(8, 8);
  const softTop = new THREE.Mesh(
    panelGeo,
    new THREE.MeshBasicMaterial({ color: '#f4efe6', side: THREE.DoubleSide })
  );
  softTop.position.set(0, 6, 1.5);
  softTop.rotation.x = Math.PI / 2;
  envScene.add(softTop);

  const keyWall = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 7),
    new THREE.MeshBasicMaterial({ color: '#fff8ee', side: THREE.DoubleSide })
  );
  keyWall.position.set(5.5, 2.2, 3.5);
  keyWall.lookAt(0, 0, 0);
  envScene.add(keyWall);

  const coolRim = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 6),
    new THREE.MeshBasicMaterial({ color: '#c4cfba', side: THREE.DoubleSide })
  );
  coolRim.position.set(-5.5, 1.5, -3.0);
  coolRim.lookAt(0, 0, 0);
  envScene.add(coolRim);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}
