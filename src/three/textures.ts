import * as THREE from 'three';
import { SignKind } from '../game/types';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 3600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 139) % 256;
    const shade =
      i % 4 === 0 ? '#475569' : i % 4 === 1 ? '#1e293b' : i % 4 === 2 ? '#3b4a61' : '#2b3648';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 8, 512, 6);
  ctx.fillRect(0, 242, 512, 6);

  ctx.fillStyle = '#fde047';
  for (let x = 16; x < 512; x += 64) {
    ctx.fillRect(x, 124, 36, 8);
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 10, 1);
}

export function createAsphaltBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = (i * 67) % 256;
    const y = (i * 131) % 256;
    ctx.fillStyle = i % 2 === 0 ? '#b8b8b8' : '#4a4a4a';
    ctx.fillRect(x, y, 2, 2);
  }
  return finalizeDataTexture(canvas, maxAnisotropy, 18, 2);
}

export function createSidewalkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#e7e2d8';
  ctx.fillRect(0, 0, 256, 256);

  const step = 64;
  // Subtle per-paver tonal variation
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const shade = (row + col) % 2 === 0 ? 'rgba(255,255,255,0.18)' : 'rgba(148,163,184,0.12)';
      ctx.fillStyle = shade;
      ctx.fillRect(col * step + 2, row * step + 2, step - 4, step - 4);
    }
  }

  ctx.strokeStyle = '#b6beca';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 256; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  for (let i = 0; i < 800; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(148,163,184,0.22)' : 'rgba(255,255,255,0.25)';
    ctx.fillRect(x, y, 2, 2);
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 6, 6);
}

export function createSidewalkBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(0, 0, 256, 256);

  const step = 64;
  ctx.strokeStyle = '#383838';
  ctx.lineWidth = 4;
  for (let x = 0; x <= 256; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  for (let i = 0; i < 700; i++) {
    const x = (i * 47) % 256;
    const y = (i * 89) % 256;
    ctx.fillStyle = i % 2 === 0 ? '#dedede' : '#9c9c9c';
    ctx.fillRect(x, y, 2, 2);
  }

  return finalizeDataTexture(canvas, maxAnisotropy, 6, 6);
}

export function createGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#65b741';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1200; i++) {
    const x = (i * 61) % 256;
    const y = (i * 113) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#74c652' : i % 3 === 1 ? '#53a334' : '#4d9831';
    ctx.fillRect(x, y, 3, 5);
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 20, 20);
}

export function createWallStuccoMaps(
  baseHex: string,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const [colorCanvas, cctx] = makeCanvas(256, 256);
  cctx.fillStyle = baseHex;
  cctx.fillRect(0, 0, 256, 256);

  // Subtle architectural horizontal plaster bands & fine mineral stipple
  for (let y = 0; y < 256; y += 64) {
    cctx.fillStyle = 'rgba(15, 23, 42, 0.055)';
    cctx.fillRect(0, y, 256, 3);
    cctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    cctx.fillRect(0, y + 3, 256, 2);
  }
  for (let i = 0; i < 1800; i++) {
    const x = (i * 59) % 256;
    const y = (i * 107) % 256;
    cctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.05)';
    cctx.fillRect(x, y, 3, 2);
  }

  const [bumpCanvas, bctx] = makeCanvas(256, 256);
  bctx.fillStyle = '#9a9a9a';
  bctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    bctx.fillStyle = '#525252';
    bctx.fillRect(0, y, 256, 3);
  }
  for (let i = 0; i < 2400; i++) {
    const x = (i * 43) % 256;
    const y = (i * 83) % 256;
    bctx.fillStyle = i % 2 === 0 ? '#bcbcbc' : '#787878';
    bctx.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeColorTexture(colorCanvas, maxAnisotropy, 1, 1),
    bumpMap: finalizeDataTexture(bumpCanvas, maxAnisotropy, 1, 1),
  };
}

export function createStonePlinthMaps(
  stoneHex: string,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const [colorCanvas, cctx] = makeCanvas(256, 256);
  const [bumpCanvas, bctx] = makeCanvas(256, 256);

  cctx.fillStyle = stoneHex;
  cctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#b4b4b4';
  bctx.fillRect(0, 0, 256, 256);

  const rowH = 32;
  const colW = 64;
  for (let row = 0; row < 8; row++) {
    const offset = (row % 2) * (colW / 2);
    for (let x = -colW; x < 256 + colW; x += colW) {
      const bx = x + offset;
      const by = row * rowH;
      const tone = ((row * 3 + x) % 5) * 0.025;
      cctx.fillStyle = row % 2 === 0 ? `rgba(255,255,255,${0.04 + tone})` : `rgba(15,23,42,${0.03 + tone})`;
      cctx.fillRect(bx + 2, by + 2, colW - 4, rowH - 4);

      cctx.strokeStyle = 'rgba(71, 85, 105, 0.34)';
      cctx.lineWidth = 3;
      cctx.strokeRect(bx, by, colW, rowH);

      bctx.strokeStyle = '#303030';
      bctx.lineWidth = 4;
      bctx.strokeRect(bx, by, colW, rowH);
    }
  }

  for (let i = 0; i < 900; i++) {
    const x = (i * 71) % 256;
    const y = (i * 119) % 256;
    bctx.fillStyle = i % 2 === 0 ? '#d2d2d2' : '#969696';
    bctx.fillRect(x, y, 2, 2);
  }

  return {
    map: finalizeColorTexture(colorCanvas, maxAnisotropy, 2, 1),
    bumpMap: finalizeDataTexture(bumpCanvas, maxAnisotropy, 2, 1),
  };
}

export function createRoofTileMaps(
  tileHex: string,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const [colorCanvas, cctx] = makeCanvas(256, 256);
  const [bumpCanvas, bctx] = makeCanvas(256, 256);

  cctx.fillStyle = tileHex;
  cctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 32) {
    cctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    cctx.fillRect(0, y + 26, 256, 6);
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, y + 26, 256, 6);
    for (let x = 0; x < 256; x += 32) {
      cctx.fillStyle = 'rgba(255,255,255,0.1)';
      cctx.fillRect(x + 4, y + 4, 18, 20);
      bctx.fillStyle = '#d4d4d4';
      bctx.fillRect(x + 4, y + 4, 20, 20);
    }
  }

  return {
    map: finalizeColorTexture(colorCanvas, maxAnisotropy, 2, 2),
    bumpMap: finalizeDataTexture(bumpCanvas, maxAnisotropy, 2, 2),
  };
}

export function createFabricWeaveBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const alt = ((x + y) / 4) % 2 === 0;
      ctx.fillStyle = alt ? '#b8b8b8' : '#585858';
      ctx.fillRect(x, y, 3, 2);
      ctx.fillStyle = alt ? '#666666' : '#a8a8a8';
      ctx.fillRect(x + 1, y + 2, 2, 2);
    }
  }
  return finalizeDataTexture(canvas, maxAnisotropy, 4, 4);
}

export function createWoodGrainBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#909090';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? '#505050' : '#ababab';
    ctx.fillRect(0, y, 128, 2);
  }
  for (let i = 0; i < 220; i++) {
    const x = (i * 37) % 128;
    const y = (i * 53) % 128;
    ctx.fillStyle = '#6c6c6c';
    ctx.fillRect(x, y, 18, 1);
  }
  return finalizeDataTexture(canvas, maxAnisotropy, 2, 2);
}

export function createBikeLaneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 512);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, 256, 512);

  // White edge borders
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(6, 0, 8, 512);
  ctx.fillRect(242, 0, 8, 512);

  // Center bicycle emblem
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(88, 280, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(168, 280, 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(88, 280);
  ctx.lineTo(124, 224);
  ctx.lineTo(168, 280);
  ctx.moveTo(124, 224);
  ctx.lineTo(156, 212);
  ctx.stroke();

  // Up arrow
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(128, 86);
  ctx.lineTo(166, 146);
  ctx.lineTo(142, 146);
  ctx.lineTo(142, 186);
  ctx.lineTo(114, 186);
  ctx.lineTo(114, 146);
  ctx.lineTo(90, 146);
  ctx.closePath();
  ctx.fill();

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 3);
}

export function createSidewalkArrowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);

  ctx.fillStyle = '#0284c7';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(64, 14);
  ctx.lineTo(110, 68);
  ctx.lineTo(82, 68);
  ctx.lineTo(82, 114);
  ctx.lineTo(46, 114);
  ctx.lineTo(46, 68);
  ctx.lineTo(18, 68);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createPedestrianSignalTexture(
  kind: 'green' | 'red',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 128, 128);

  const color = kind === 'green' ? '#4ade80' : '#f87171';
  const glow = kind === 'green' ? 'rgba(34, 197, 94, 0.45)' : 'rgba(239, 68, 68, 0.45)';

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'green') {
    ctx.beginPath();
    ctx.arc(64, 30, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(64, 42);
    ctx.lineTo(62, 72);
    ctx.moveTo(62, 72);
    ctx.lineTo(42, 102);
    ctx.moveTo(62, 72);
    ctx.lineTo(86, 102);
    ctx.moveTo(42, 58);
    ctx.lineTo(64, 50);
    ctx.lineTo(86, 62);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(64, 30, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(64, 42);
    ctx.lineTo(64, 74);
    ctx.moveTo(54, 74);
    ctx.lineTo(54, 104);
    ctx.moveTo(74, 74);
    ctx.lineTo(74, 104);
    ctx.moveTo(44, 52);
    ctx.lineTo(44, 76);
    ctx.moveTo(84, 52);
    ctx.lineTo(84, 76);
    ctx.moveTo(44, 52);
    ctx.lineTo(84, 52);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createBuildingFacadeTexture(
  baseHex: string,
  windowFrameHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 4);
  }

  const cols = 3;
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = 26 + c * 74;
      const wy = 24 + r * 74;
      ctx.fillStyle = windowFrameHex;
      ctx.fillRect(wx - 4, wy - 4, 52, 56);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(wx, wy, 44, 48);
    }
  }

  return finalizeColorTexture(canvas, maxAnisotropy, 1, 1);
}

export function createShopSignTexture(
  titleHe: string,
  subtitleHe: string,
  bgHex: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = accentHex;
  ctx.fillRect(20, 20, 12, 88);
  ctx.fillRect(480, 20, 12, 88);

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px Rubik, Arial, sans-serif';
  ctx.fillText(titleHe, 256, 48);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 24px Rubik, Arial, sans-serif';
  ctx.fillText(subtitleHe, 256, 92);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createRoadSignTexture(
  kind: SignKind,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  if (kind === 'stop') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = 128 + Math.cos(a) * 116;
      const py = 128 + Math.sin(a) * 116;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const px = 128 + Math.cos(a) * 104;
      const py = 128 + Math.sin(a) * 104;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.direction = 'rtl';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px Rubik, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('עצור', 128, 130);
  } else if (kind === 'crosswalk') {
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(10, 10, 236, 236);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, 220, 220);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(128, 42);
    ctx.lineTo(214, 206);
    ctx.lineTo(42, 206);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(74 + i * 30, 180, 18, 14);
    }
    ctx.beginPath();
    ctx.arc(128, 108, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(128, 120);
    ctx.lineTo(128, 154);
    ctx.moveTo(128, 152);
    ctx.lineTo(108, 178);
    ctx.moveTo(128, 152);
    ctx.lineTo(148, 178);
    ctx.moveTo(110, 136);
    ctx.lineTo(146, 132);
    ctx.stroke();
  } else if (kind === 'school') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(128, 16);
    ctx.lineTo(240, 224);
    ctx.lineTo(16, 224);
    ctx.closePath();
    ctx.fill();

    ctx.lineWidth = 20;
    ctx.strokeStyle = '#dc2626';
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(108, 128, 12, 0, Math.PI * 2);
    ctx.arc(150, 138, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(98, 142, 20, 44);
    ctx.fillRect(142, 150, 16, 36);
  } else if (kind === 'no_pedestrians') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#dc2626';
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(128, 76, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(118, 96, 20, 52);
    ctx.fillRect(112, 148, 12, 36);
    ctx.fillRect(132, 148, 12, 36);

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(54, 54);
    ctx.lineTo(202, 202);
    ctx.stroke();
  } else if (kind === 'roundabout') {
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // 3 curved white arrows circulating counter-clockwise
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    const radius = 58;
    for (let i = 0; i < 3; i++) {
      const startAngle = (i * Math.PI * 2) / 3 + 0.25;
      const endAngle = ((i + 1) * Math.PI * 2) / 3 - 0.35;
      ctx.beginPath();
      ctx.arc(128, 128, radius, startAngle, endAngle);
      ctx.stroke();

      // Arrowhead pointing CCW (tangential direction at endAngle for standard canvas Y-down CCW)
      const tipAngle = endAngle + 0.16;
      const ax = 128 + Math.cos(endAngle) * radius;
      const ay = 128 + Math.sin(endAngle) * radius;
      const tx = 128 + Math.cos(tipAngle) * radius;
      const ty = 128 + Math.sin(tipAngle) * radius;
      const nx = Math.cos(endAngle);
      const ny = Math.sin(endAngle);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(ax - nx * 16, ay - ny * 16);
      ctx.lineTo(ax + nx * 16, ay + ny * 16);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(82, 154, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(174, 154, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(82, 154);
    ctx.lineTo(124, 110);
    ctx.lineTo(174, 154);
    ctx.moveTo(124, 110);
    ctx.lineTo(156, 102);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createBusStopSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(14, 14, 228, 228);

  // Bus icon
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(62, 54, 132, 92);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(74, 68, 50, 38);
  ctx.fillRect(132, 68, 50, 38);
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(82, 132, 9, 0, Math.PI * 2);
  ctx.arc(174, 132, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(76, 146, 20, 12);
  ctx.fillRect(160, 146, 20, 12);

  ctx.direction = 'rtl';
  ctx.fillStyle = '#fef08a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px Rubik, Arial, sans-serif';
  ctx.fillText('תַּחֲנָה', 128, 198);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createBannerTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  borderHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.direction = 'rtl';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px Rubik, Arial, sans-serif';
  ctx.fillText(title, 256, 60);
  ctx.font = 'bold 30px Rubik, Arial, sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.fillText(subtitle, 256, 116);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createSafetyPosterTexture(
  titleHe: string,
  tipHe: string,
  accentCss: string,
  iconKind: 'crosswalk' | 'peek' | 'helmet' | 'vest' | 'bus' | 'roundabout',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);

  // Clean poster card background
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(0, 0, 512, 320);

  // Colored header strip
  ctx.fillStyle = accentCss;
  ctx.fillRect(0, 0, 512, 86);

  // Outer poster frame
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 310);

  // Header text
  ctx.direction = 'rtl';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px Rubik, Arial, sans-serif';
  ctx.fillText(titleHe, 256, 44);

  // Illustrated badge on left side
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(92, 198, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = accentCss;
  ctx.stroke();

  if (iconKind === 'helmet') {
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.arc(92, 206, 40, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(54, 204, 76, 10);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(72, 214);
    ctx.lineTo(92, 240);
    ctx.lineTo(112, 214);
    ctx.stroke();
  } else if (iconKind === 'vest') {
    ctx.fillStyle = '#a3e635';
    ctx.fillRect(62, 160, 60, 74);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(62, 184, 60, 10);
    ctx.fillRect(62, 208, 60, 10);
  } else if (iconKind === 'bus') {
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(52, 168, 80, 52);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(60, 176, 28, 22);
    ctx.fillRect(94, 176, 30, 22);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(46, 232, 92, 9);
  } else if (iconKind === 'roundabout') {
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(92, 198, 34, 0.3, Math.PI * 1.75);
    ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(92, 198, 14, 0, Math.PI * 2);
    ctx.fill();
  } else if (iconKind === 'peek') {
    ctx.fillStyle = '#f97316';
    ctx.fillRect(48, 174, 48, 44);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(116, 178, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(108, 190, 16, 34);
  } else {
    // crosswalk
    ctx.fillStyle = '#334155';
    ctx.fillRect(46, 174, 92, 52);
    ctx.fillStyle = '#ffffff';
    for (let sx = 54; sx < 130; sx += 20) {
      ctx.fillRect(sx, 182, 11, 36);
    }
  }

  // Tip text on right side
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px Rubik, Arial, sans-serif';
  ctx.textAlign = 'right';
  const words = tipHe.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (candidate.length > 18 && line) {
      lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  const startY = lines.length <= 2 ? 178 : 158;
  lines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillText(ln, 484, startY + idx * 42);
  });

  // Footer stripe
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(10, 286, 492, 24);
  ctx.fillStyle = '#fde047';
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px Rubik, Arial, sans-serif';
  ctx.fillText('שׁוֹמְרִים עַל הַחַיִּים בַּדֶּרֶךְ ★ מִשְׁמֶרֶת הַזֶּה״ב', 256, 298);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}
