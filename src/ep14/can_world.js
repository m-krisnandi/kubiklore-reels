import * as THREE from 'three';

// Centimetres. A 330 ml food can: 3.4 cm radius, 11 cm tall.
const R = 3.4;
const H = 11;
const LID_Y = H / 2;

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.90)';
const DIM = 'rgba(232,240,250,0.55)';
const ACCENT = '#ffd75e';
const STEEL = '#cbd5e1';
const BODY = '#8d97a4';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(c) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function labelTexture() {
  const [c, g] = canvas(1024, 512);
  g.fillStyle = '#185a63';
  g.fillRect(0, 0, 1024, 512);
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 12; i++) g.fillRect(i * 86, 0, 26, 512);
  g.fillStyle = 'rgba(255,215,94,0.92)';
  g.fillRect(0, 96, 1024, 8);
  g.fillRect(0, 404, 1024, 8);

  for (let k = 0; k < 2; k++) {
    const cx = 256 + k * 512;
    g.fillStyle = '#f2f6fb';
    g.font = `800 58px ${FONT}`;
    g.textAlign = 'center';
    g.fillText('KUBIKLORE', cx, 300);
    g.font = `600 28px ${FONT}`;
    g.fillStyle = 'rgba(242,246,251,0.62)';
    g.fillText('TOMATO  ·  400 g', cx, 352);
  }
  return toTexture(c);
}

function diagramTexture(mode) {
  const W = 900;
  const Hc = 1600;
  const [c, g] = canvas(W, Hc);

  const bg = g.createRadialGradient(450, 560, 80, 450, 700, 900);
  bg.addColorStop(0, '#182029');
  bg.addColorStop(1, '#0b0f14');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, Hc);

  const title = (text, sub) => {
    g.fillStyle = ACCENT;
    g.font = `800 62px ${FONT}`;
    g.textAlign = 'left';
    g.fillText(text, 68, 150);
    g.fillStyle = DIM;
    g.font = `600 36px ${FONT}`;
    g.fillText(sub, 68, 204);
  };

  const text = (str, x, y, color, size = 34, align = 'left') => {
    g.fillStyle = color;
    g.font = `700 ${size}px ${FONT}`;
    g.textAlign = align;
    g.fillText(str, x, y);
  };

  const line = (x1, y1, x2, y2, color, w = 4) => {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };

  const steelPath = (path, color, w = 36) => {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    path();
    g.stroke();
  };

  if (mode === 'hook' || mode === 'cup') {
    const isHook = mode === 'hook';
    title(isHook ? 'THE LID' : 'THE BODY', isHook ? 'rolled into a hook' : 'flared into a cup');

    if (isHook) {
      steelPath(() => {
        g.beginPath();
        g.moveTo(110, 560);
        g.lineTo(600, 560);
        g.bezierCurveTo(760, 560, 790, 720, 700, 790);
        g.bezierCurveTo(620, 850, 520, 820, 512, 740);
      }, STEEL);

      text('the lid', 120, 500, DIM, 32);
      line(690, 690, 800, 640, 'rgba(255,215,94,0.7)', 4);
      text('hook', 800, 630, ACCENT, 34);
      text('a hook, not a straight edge', 68, 1010, INK, 34);
    } else {
      steelPath(() => {
        g.beginPath();
        g.moveTo(120, 980);
        g.lineTo(120, 760);
        g.bezierCurveTo(120, 600, 300, 560, 460, 560);
        g.lineTo(660, 560);
      }, BODY);

      text('the can wall', 150, 900, DIM, 32);
      line(300, 700, 380, 620, 'rgba(255,215,94,0.7)', 4);
      text('cup', 390, 610, ACCENT, 34);
      text('a cup, not a straight edge', 68, 1010, INK, 34);
    }

    return toTexture(c);
  }

  if (mode === 'rollers') {
    title('TWO ROLLERS', 'no weld, just pressure');

    g.fillStyle = '#4a5360';
    g.fillRect(120, 700, 640, 80);
    g.fillStyle = STEEL;
    g.fillRect(120, 700, 640, 26);
    g.fillStyle = BODY;
    g.fillRect(120, 752, 640, 24);

    for (const [cx, cy, name] of [[230, 610, 'first'], [670, 610, 'second']]) {
      g.fillStyle = '#2b333d';
      g.strokeStyle = ACCENT;
      g.lineWidth = 8;
      g.beginPath();
      g.arc(cx, cy, 92, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = 'rgba(255,215,94,0.75)';
      g.beginPath();
      g.arc(cx, cy, 26, 0, Math.PI * 2);
      g.fill();
      text(name, cx, cy - 118, ACCENT, 30, 'center');
    }

    text('the edge is squeezed, not melted', 68, 900, INK, 34);
    text('each pass makes the seam thinner and tighter', 68, 1010, DIM, 30);
    return toTexture(c);
  }

  if (mode === 'compound') {
    title('THE COMPOUND', 'a bead trapped in the fold');

    steelPath(() => {
      g.beginPath();
      g.moveTo(150, 540);
      g.lineTo(560, 540);
      g.bezierCurveTo(700, 540, 720, 680, 630, 740);
      g.bezierCurveTo(560, 786, 480, 760, 470, 686);
    }, STEEL, 34);

    steelPath(() => {
      g.beginPath();
      g.moveTo(180, 960);
      g.lineTo(180, 740);
      g.bezierCurveTo(180, 600, 330, 570, 470, 570);
      g.lineTo(700, 570);
    }, BODY, 34);

    g.strokeStyle = ACCENT;
    g.lineWidth = 26;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(505, 640);
    g.bezierCurveTo(560, 690, 560, 720, 520, 748);
    g.stroke();

    line(600, 700, 690, 660, 'rgba(255,215,94,0.7)', 4);
    text('sealant', 700, 650, ACCENT, 34);
    text('it fills every gap the fold leaves', 68, 1010, INK, 32);
    return toTexture(c);
  }

  if (mode === 'layers') {
    title('FIVE LAYERS', 'the thickness of a seam');

    [430, 500, 570, 640, 710].forEach((y, i) => {
      g.fillStyle = i % 2 === 0 ? STEEL : BODY;
      g.fillRect(150, y, 520, 56);
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.fillRect(150, y + 46, 520, 10);
      text(String(i + 1), 740, y + 44, ACCENT, 40);
    });

    text('lid hook: two layers', 60, 850, STEEL, 32);
    text('body hook: two layers', 60, 900, BODY, 32);
    text('the fold adds one more', 60, 950, DIM, 28);
    return toTexture(c);
  }

  title('MADE COLD', 'the lining survives');

  g.fillStyle = '#4a5360';
  g.fillRect(150, 470, 600, 90);
  g.fillStyle = STEEL;
  g.fillRect(150, 470, 600, 30);

  g.strokeStyle = '#ff8a5c';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(450, 760, 110, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(370, 680);
  g.lineTo(530, 840);
  g.stroke();

  text('no heat at the seam', 450, 940, 'rgba(255,138,92,0.9)', 34, 'center');
  text('so the food-safe lining stays intact', 68, 1010, INK, 32);
  return toTexture(c);
}

export function buildCanWorld() {
  const root = new THREE.Group();
  const can = new THREE.Group();
  root.add(can);

  const steel = new THREE.MeshStandardMaterial({
    color: '#c9d3df',
    roughness: 0.32,
    metalness: 0.82,
  });
  const seamMat = new THREE.MeshStandardMaterial({
    color: '#dbe4ee',
    roughness: 0.24,
    metalness: 0.9,
    emissive: new THREE.Color('#ffd75e'),
    emissiveIntensity: 0,
  });

  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 96, 1, true), steel);
  can.add(body);

  for (const y of [LID_Y - 0.1, -LID_Y + 0.1]) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.04, R - 0.04, 0.2, 96), steel);
    disc.position.y = y;
    can.add(disc);
  }

  const seams = [];
  for (const y of [LID_Y - 0.02, -LID_Y + 0.02]) {
    const seam = new THREE.Mesh(new THREE.TorusGeometry(R - 0.02, 0.16, 12, 96), seamMat);
    seam.rotation.x = Math.PI / 2;
    seam.position.y = y;
    can.add(seam);
    seams.push(seam);
  }

  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.012, R + 0.012, 7.4, 96, 1, true),
    new THREE.MeshStandardMaterial({ map: labelTexture(), roughness: 0.62, metalness: 0.1 })
  );
  label.rotation.y = Math.PI / 2;
  can.add(label);

  const tab = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.075, 8, 32), steel);
  ring.rotation.x = Math.PI / 2;
  tab.add(ring);
  tab.position.set(1.05, LID_Y + 0.08, 0);
  can.add(tab);

  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['hook', 'cup', 'rollers', 'compound', 'layers', 'cold']) {
    const mesh = new THREE.Mesh(
      cardGeo,
      new THREE.MeshBasicMaterial({ map: diagramTexture(mode), depthWrite: false, depthTest: false })
    );
    mesh.visible = false;
    mesh.renderOrder = 10;
    cards.add(mesh);
    cardMeshes[mode] = mesh;
  }

  let stage = 'hero';
  let stageTime = 0;
  let lastT = 0;
  let spin = 0;
  const tmp = new THREE.Vector3();

  function setStage(next) {
    if (next !== stage) {
      stage = next;
      stageTime = 0;
    }
  }

  function update(t, shot, camera) {
    const dt = Math.max(0, Math.min(0.2, t - lastT));
    lastT = t;
    stageTime += dt;

    if (stage === 'hero') spin += dt * 0.3;
    else if (stage === 'seam') spin += dt * 0.12;
    can.rotation.y = spin;

    const mode = cardMeshes[stage] ? stage : null;
    can.visible = !mode;
    for (const [key, mesh] of Object.entries(cardMeshes)) mesh.visible = key === mode;

    seamMat.emissiveIntensity = stage === 'seam' ? 0.35 + Math.sin(t * 3.2) * 0.22 : 0;

    if (mode && camera) {
      const dist = 34;
      tmp.subVectors(new THREE.Vector3(0, 0, 0), camera.position).normalize();
      cards.position.copy(camera.position).addScaledVector(tmp, dist);
      const h = 2 * dist * Math.tan((camera.fov * Math.PI) / 360) * 0.99;
      cards.scale.set(h * camera.aspect, h, 1);
      cards.lookAt(camera.position);
    }
  }

  return { root, setStage, update };
}
