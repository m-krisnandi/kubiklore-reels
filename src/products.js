import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MATERIAL_SPECS } from './palette.js';

function rbox(w, h, d, r = 0.015, segs = 2) {
  return new RoundedBoxGeometry(w, h, d, segs, Math.min(r, w * 0.4, h * 0.4, d * 0.4));
}

function propMat(color, extra = {}) {
  const s = MATERIAL_SPECS.plastic_prop;
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: s.roughness,
    metalness: s.metalness,
    clearcoat: s.clearcoat,
    ...extra,
  });
}

function makeLabelTexture(drawFn, w = 256, h = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const _texCache = {};
function getCachedLabel(key, drawFn, w = 256, h = 256) {
  if (!_texCache[key]) {
    _texCache[key] = makeLabelTexture(drawFn, w, h);
  }
  return _texCache[key];
}

function drawMilkLabel(ctx, w, h) {
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(0, 0, w, h);
  // Blue top and bottom dairy stripes
  ctx.fillStyle = '#3b73b5';
  ctx.fillRect(0, 0, w, 54);
  ctx.fillRect(0, h - 42, w, 42);
  // Soft cow-spot accents near bottom
  ctx.fillStyle = '#2d4e78';
  ctx.beginPath();
  ctx.ellipse(48, h - 68, 22, 14, 0.3, 0, Math.PI * 2);
  ctx.ellipse(w - 44, h - 82, 18, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Bold MILK wordmark
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FRESH', w / 2, 36);
  ctx.fillStyle = '#1e4a80';
  ctx.font = '900 72px Inter, system-ui, sans-serif';
  ctx.fillText('MILK', w / 2, 145);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px Inter, system-ui, sans-serif';
  ctx.fillText('100% DAIRY', w / 2, h - 14);
}

function drawChipsLabel(ctx, w, h) {
  ctx.fillStyle = '#e5a42b';
  ctx.fillRect(0, 0, w, h);
  // Red diagonal flavor swoosh
  ctx.fillStyle = '#c43e2e';
  ctx.fillRect(0, 26, w, 84);
  // Crispy golden chip disc
  ctx.fillStyle = '#f7d265';
  ctx.beginPath();
  ctx.arc(w / 2, 178, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#995c15';
  ctx.lineWidth = 5;
  ctx.stroke();
  // Crinkle lines on chip
  ctx.strokeStyle = '#d69731';
  ctx.lineWidth = 4;
  for (let y = 152; y <= 204; y += 16) {
    ctx.beginPath();
    ctx.moveTo(w / 2 - 32, y);
    ctx.lineTo(w / 2 + 32, y + 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 62px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHIPS', w / 2, 88);
}

function drawCookiesLabel(ctx, w, h) {
  ctx.fillStyle = '#386f75';
  ctx.fillRect(0, 0, w, h);
  // Dark banner top
  ctx.fillStyle = '#1f393d';
  ctx.fillRect(0, 14, w, 70);
  ctx.fillStyle = '#f5e8c8';
  ctx.font = '900 46px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('COOKIES', w / 2, 65);
  // Cookie tray window graphic
  ctx.fillStyle = '#253238';
  ctx.fillRect(24, 102, w - 48, 128);
  ctx.strokeStyle = '#d8b97a';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 102, w - 48, 128);
  for (const [cx, cy] of [[84, 152], [172, 156], [128, 198]]) {
    ctx.fillStyle = '#c98e4c';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d2516';
    for (const [dx, dy] of [[-10, -8], [10, -4], [-2, 10], [11, 10]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSodaLabel(ctx, w, h) {
  ctx.fillStyle = '#bd352c';
  ctx.fillRect(0, 0, w, h);
  // Crisp white wave stripe
  ctx.fillStyle = '#f4f1ea';
  ctx.fillRect(0, 165, w, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 68px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SODA', w / 2, 112);
  ctx.fillStyle = '#1f252e';
  ctx.font = '900 24px Inter, system-ui, sans-serif';
  ctx.fillText('12-PACK', w / 2, 190);
}

function drawChocoLabel(ctx, w, h) {
  ctx.fillStyle = '#4f2c63';
  ctx.fillRect(0, 0, w, h);
  // Gold foil trim bands
  ctx.fillStyle = '#e0b04f';
  ctx.fillRect(0, 0, w, 24);
  ctx.fillRect(0, h - 24, w, 24);
  ctx.fillStyle = '#fff3d2';
  ctx.font = '900 56px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CHOCO', w / 2, 125);
  ctx.fillStyle = '#e0b04f';
  ctx.font = '800 22px Inter, system-ui, sans-serif';
  ctx.fillText('DARK BAR', w / 2, 174);
}

export function createProductMesh(kind) {
  const g = new THREE.Group();

  if (kind === 'milk') {
    const tex = getCachedLabel('milk', drawMilkLabel);
    const bodyMat = propMat('#f4f1ea');
    const faceMat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.42, clearcoat: 0.18 });
    const capMat = propMat('#3b73b5');

    // Main carton body (front/back/left/right show MILK label!)
    const body = new THREE.Mesh(
      rbox(0.115, 0.195, 0.115, 0.01, 2),
      [faceMat, faceMat, bodyMat, bodyMat, faceMat, faceMat]
    );
    body.position.y = 0.0975;
    body.castShadow = true;
    g.add(body);

    // Gable top prism ridge
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.080, 0.052, 4), bodyMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 0.215;
    roof.castShadow = true;
    const ridge = new THREE.Mesh(rbox(0.112, 0.018, 0.016, 0.005, 1), capMat);
    ridge.position.y = 0.242;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 12), capMat);
    cap.position.set(0.022, 0.215, 0.028);
    cap.rotation.x = 0.35;
    g.add(roof, ridge, cap);
    return g;
  }

  if (kind === 'chips') {
    const tex = getCachedLabel('chips', drawChipsLabel);
    const foilMat = propMat('#e5a42b', { clearcoat: 0.30 });
    const faceMat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.38, clearcoat: 0.28 });
    const crimpsMat = propMat('#c43e2e', { clearcoat: 0.25 });

    // Puffed pillow bag belly + top/bottom foil crimps
    const bag = new THREE.Mesh(
      rbox(0.155, 0.21, 0.075, 0.028, 3),
      [foilMat, foilMat, foilMat, foilMat, faceMat, faceMat]
    );
    bag.position.y = 0.12;
    bag.castShadow = true;
    const topCrimp = new THREE.Mesh(rbox(0.158, 0.022, 0.014, 0.004, 1), crimpsMat);
    topCrimp.position.y = 0.225;
    const botCrimp = new THREE.Mesh(rbox(0.158, 0.022, 0.014, 0.004, 1), crimpsMat);
    botCrimp.position.y = 0.012;
    g.add(bag, topCrimp, botCrimp);
    return g;
  }

  if (kind === 'cookies') {
    const tex = getCachedLabel('cookies', drawCookiesLabel);
    const sideMat = propMat('#386f75');
    const faceMat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.45, clearcoat: 0.16 });
    const box = new THREE.Mesh(
      rbox(0.16, 0.20, 0.088, 0.012, 2),
      [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]
    );
    box.position.y = 0.10;
    box.castShadow = true;
    g.add(box);
    return g;
  }

  if (kind === 'soda') {
    const tex = getCachedLabel('soda', drawSodaLabel);
    const sideMat = propMat('#bd352c');
    const faceMat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.40, clearcoat: 0.24 });
    const canMat = propMat('#d63b32', { metalness: 0.45, roughness: 0.28 });
    const lidMat = new THREE.MeshStandardMaterial({ color: '#dce2ea', metalness: 0.85, roughness: 0.22 });

    // 12-pack red carrier box + 4 metallic red cans peeking out the top!
    const carton = new THREE.Mesh(
      rbox(0.16, 0.125, 0.11, 0.01, 2),
      [faceMat, faceMat, sideMat, sideMat, faceMat, faceMat]
    );
    carton.position.y = 0.0625;
    carton.castShadow = true;
    g.add(carton);

    for (const [cx, cz] of [[-0.036, -0.024], [0.036, -0.024], [-0.036, 0.024], [0.036, 0.024]]) {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.085, 14), canMat);
      can.position.set(cx, 0.145, cz);
      can.castShadow = true;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 14), lidMat);
      lid.position.set(cx, 0.19, cz);
      g.add(can, lid);
    }
    return g;
  }

  // 'chocolate': segmented cocoa squares + purple/gold CHOCO sleeve
  const tex = getCachedLabel('choco', drawChocoLabel);
  const barMat = propMat('#452719', { roughness: 0.35, clearcoat: 0.22 });
  const sideMat = propMat('#4f2c63');
  const faceMat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.40, clearcoat: 0.25 });
  const foilMat = propMat('#e0b04f', { metalness: 0.55, roughness: 0.25 });

  // Segmented chocolate squares sticking out top
  const barBase = new THREE.Mesh(rbox(0.135, 0.21, 0.034, 0.008, 2), barMat);
  barBase.position.y = 0.105;
  barBase.castShadow = true;
  g.add(barBase);
  for (const sx of [-0.032, 0.032]) {
    for (const sy of [0.155, 0.192]) {
      const sq = new THREE.Mesh(rbox(0.052, 0.030, 0.012, 0.004, 1), barMat);
      sq.position.set(sx, sy, 0.018);
      const sqB = sq.clone();
      sqB.position.z = -0.018;
      g.add(sq, sqB);
    }
  }
  const foilBand = new THREE.Mesh(rbox(0.142, 0.018, 0.040, 0.004, 1), foilMat);
  foilBand.position.y = 0.135;
  const sleeve = new THREE.Mesh(
    rbox(0.142, 0.13, 0.040, 0.008, 2),
    [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]
  );
  sleeve.position.y = 0.068;
  g.add(foilBand, sleeve);
  return g;
}
