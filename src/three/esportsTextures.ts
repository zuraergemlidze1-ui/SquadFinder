import * as THREE from 'three';

export function createArenaFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Deep obsidian-navy base
  ctx.fillStyle = '#070D1E';
  ctx.fillRect(0, 0, size, size);

  // Subtle brushed metal grain lines
  ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
  for (let i = 0; i < size; i += 4) {
    ctx.fillRect(0, i, size, 1);
  }

  // Primary tile grid (4x4 per repeat)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.lineWidth = 2;
  const step = size / 4;
  for (let x = 0; x <= size; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = 0; y <= size; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Secondary inner micro-grid
  ctx.strokeStyle = 'rgba(124, 58, 237, 0.14)';
  ctx.lineWidth = 1;
  const subStep = step / 2;
  for (let x = subStep; x < size; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  for (let y = subStep; y < size; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  // Corner intersection nodes
  ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
  for (let x = 0; x <= size; x += step) {
    for (let y = 0; y <= size; y += step) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(22, 22);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(2, 6, 20, 0.8)');
  grad.addColorStop(0.55, 'rgba(2, 6, 20, 0.35)');
  grad.addColorStop(1, 'rgba(2, 6, 20, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createPortalVortexTexture(
  primaryHex: string,
  secondaryHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Core radial glow
  const coreGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, cx * 0.96);
  coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  coreGrad.addColorStop(0.28, primaryHex);
  coreGrad.addColorStop(0.68, secondaryHex);
  coreGrad.addColorStop(1, 'rgba(5, 9, 20, 0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, cx * 0.96, 0, Math.PI * 2);
  ctx.fill();

  // Geometric energy spiral arms
  ctx.save();
  ctx.translate(cx, cy);
  for (let arm = 0; arm < 6; arm++) {
    ctx.rotate((Math.PI * 2) / 6);
    ctx.beginPath();
    ctx.strokeStyle =
      arm % 2 === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(186,230,253,0.45)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.arc(24, 0, 48, 0.2, 1.9);
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

export function createPortalSignTexture(
  levelNumber: number,
  title: string,
  accentHex: string,
  completed: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const width = 512;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Rounded dark plate
  const r = 18;
  ctx.fillStyle = 'rgba(7, 13, 29, 0.92)';
  ctx.beginPath();
  ctx.moveTo(r, 8);
  ctx.lineTo(width - r, 8);
  ctx.quadraticCurveTo(width - 8, 8, width - 8, r);
  ctx.lineTo(width - 8, height - r);
  ctx.quadraticCurveTo(width - 8, height - 8, width - r, height - 8);
  ctx.lineTo(r, height - 8);
  ctx.quadraticCurveTo(8, height - 8, 8, height - r);
  ctx.lineTo(8, r);
  ctx.quadraticCurveTo(8, 8, r, 8);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = completed ? '#A78BFA' : accentHex;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Level index label
  ctx.fillStyle = completed ? '#C4B5FD' : accentHex;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const indexText = completed ? `0${levelNumber} · დასრულებული` : `ლეველი 0${levelNumber}`;
  ctx.fillText(indexText, width / 2, 42);

  // Georgian level title (auto-scaled cleanly for long titles)
  ctx.fillStyle = '#F8FAFC';
  const fontSize = title.length > 18 ? 27 : title.length > 12 ? 32 : 36;
  ctx.font = `700 ${fontSize}px "Noto Sans Georgian", system-ui, sans-serif`;
  ctx.fillText(title, width / 2, 86, width - 48);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}
