import * as THREE from 'three';

// Coin units ~ millimetres / 10. A dollar-sized coin: 35 mm across, 2 mm thick.
const COIN_R = 2.35;
const COIN_T = 0.40;
const REEDS = 196;

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.94)';
const DIM = 'rgba(232,240,250,0.58)';
const ACCENT = '#ffd75e';
const SILVER = '#b8c4d4';
const RED = '#ff7a63';
const REDL = '#ff9c8e';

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

function faceTexture() {
  const S = 512;
  const [c, g] = canvas(S, S);
  const M = S / 2;

  const silver = g.createRadialGradient(M - 70, M - 80, 20, M, M, M);
  silver.addColorStop(0, '#e6edf7');
  silver.addColorStop(0.5, '#b9c6d8');
  silver.addColorStop(1, '#7c8a9d');
  g.fillStyle = silver;
  g.beginPath();
  g.arc(M, M, M, 0, Math.PI * 2);
  g.fill();

  // raised rim: light inner edge, dark outer edge
  g.strokeStyle = 'rgba(70,82,98,0.45)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(M, M, 232, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(M, M, 228, 0, Math.PI * 2);
  g.stroke();

  // lettering around the top
  const letters = 'KUBIKLORE';
  g.font = `800 34px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const span = 2.1;
  for (let i = 0; i < letters.length; i++) {
    const a = -Math.PI / 2 - span / 2 + (span * i) / (letters.length - 1);
    const x = M + Math.cos(a) * 186;
    const y = M + Math.sin(a) * 186 + 6;
    g.save();
    g.translate(x, y);
    g.rotate(a + Math.PI / 2);
    g.fillStyle = 'rgba(64,76,92,0.75)';
    g.fillText(letters[i], 1.5, 1.5);
    g.fillStyle = 'rgba(244,249,255,0.9)';
    g.fillText(letters[i], 0, 0);
    g.restore();
  }

  // inner ring and a star, so the face reads at any angle
  g.strokeStyle = 'rgba(72,84,100,0.35)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(M, M, 140, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(M, M, 137, 0, Math.PI * 2);
  g.stroke();

  const star = (cx, cy, r0, r1, color) => {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? r0 : r1;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();
  };
  star(M + 3, M + 4, 44, 96, 'rgba(58,70,86,0.45)');
  star(M - 3, M - 3, 44, 96, 'rgba(255,255,255,0.55)');
  star(M, M, 44, 96, 'rgba(132,146,164,0.9)');

  // laurel sprigs at the sides
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + dir * (0.55 + i * 0.16);
      const x = M + Math.cos(a) * (168 - i * 4);
      const y = M + Math.sin(a) * (168 - i * 4);
      g.save();
      g.translate(x, y);
      g.rotate(a + Math.PI / 2);
      g.fillStyle = 'rgba(80,94,112,0.6)';
      g.beginPath();
      g.ellipse(0, 0, 5, 12, dir * 0.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  return toTexture(c);
}

function diagramTexture(mode) {
  const W = 900;
  const Hc = 1600;
  const [c, g] = canvas(W, Hc);

  const bg = g.createRadialGradient(450, 430, 60, 450, 620, 900);
  bg.addColorStop(0, '#1a2536');
  bg.addColorStop(1, '#0a0e15');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, Hc);

  const title = (text, sub) => {
    g.fillStyle = ACCENT;
    g.font = `900 58px ${FONT}`;
    g.textAlign = 'left';
    g.fillText(text, 56, 96);
    g.fillStyle = DIM;
    g.font = `600 32px ${FONT}`;
    g.fillText(sub, 56, 144);
  };

  const label = (str, x, y, color = INK, size = 34, align = 'center') => {
    g.fillStyle = color;
    g.font = `700 ${size}px ${FONT}`;
    g.textAlign = align;
    g.fillText(str, x, y);
  };

  const arrow = (x1, y1, x2, y2, color = ACCENT, w = 7) => {
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - 22 * Math.cos(a - 0.45), y2 - 22 * Math.sin(a - 0.45));
    g.lineTo(x2 - 22 * Math.cos(a + 0.45), y2 - 22 * Math.sin(a + 0.45));
    g.closePath();
    g.fill();
  };

  // coin body
  const coinBody = (cx, cy, r) => {
    const grad = g.createRadialGradient(cx - r * 0.32, cy - r * 0.36, r * 0.08, cx, cy, r);
    grad.addColorStop(0, '#e8eff9');
    grad.addColorStop(0.55, SILVER);
    grad.addColorStop(1, '#77859a');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(66,78,96,0.45)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, r - 2, 0, Math.PI * 2);
    g.stroke();
  };

  // reeds drawn as a band of ticks just inside the rim
  const reeds = (cx, cy, r, count = 108, depth = 30) => {
    if (depth <= 0) {
      g.strokeStyle = 'rgba(70,82,98,0.55)';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(cx, cy, r - 3, 0, Math.PI * 2);
      g.stroke();
      return;
    }
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      g.strokeStyle = i % 2 ? 'rgba(238,245,255,0.55)' : 'rgba(58,70,88,0.55)';
      g.lineWidth = Math.max(3, (2 * Math.PI * r) / count - 3);
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
      g.lineTo(cx + Math.cos(a) * (r - 2 - depth), cy + Math.sin(a) * (r - 2 - depth));
      g.stroke();
    }
  };

  const notch = (cx, cy, r, at, width = 0.55) => {
    const a0 = at - width / 2;
    const a1 = at + width / 2;
    g.fillStyle = '#0b1018';
    g.beginPath();
    g.arc(cx, cy, r + 4, a0, a1);
    g.arc(cx, cy, r - 24, a1, a0, true);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(120,134,152,0.85)';
    g.beginPath();
    g.arc(cx, cy, r + 4, a0, a1);
    g.arc(cx, cy, r + 1, a1, a0, true);
    g.closePath();
    g.fill();
    g.strokeStyle = RED;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(cx, cy, r + 4, a0, a1);
    g.stroke();
  };

  const shaving = (x, y, s, rot) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.strokeStyle = 'rgba(232,240,250,0.9)';
    g.lineWidth = s * 0.34;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-s, 0);
    g.bezierCurveTo(-s * 0.5, -s * 0.9, s * 0.5, -s * 0.9, s, 0);
    g.stroke();
    g.restore();
  };

  if (mode === 'weight') {
    title('WORTH ITS WEIGHT', 'the metal was the money');

    coinBody(250, 450, 165);
    reeds(250, 450, 165);
    label('1 silver coin', 250, 668, INK, 32);

    g.fillStyle = ACCENT;
    g.font = `900 86px ${FONT}`;
    g.textAlign = 'center';
    g.fillText('=', 450, 480);

    const bx = 560;
    const by = 372;
    const bw = 260;
    const bh = 150;
    const bgd = g.createLinearGradient(bx, by, bx + bw, by + bh);
    bgd.addColorStop(0, '#eef4fb');
    bgd.addColorStop(0.5, '#aebdd0');
    bgd.addColorStop(1, '#7e8b9d');
    g.fillStyle = bgd;
    g.beginPath();
    g.moveTo(bx + 26, by);
    g.lineTo(bx + bw, by);
    g.lineTo(bx + bw - 26, by + bh);
    g.lineTo(bx, by + bh);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(40,50,64,0.5)';
    g.lineWidth = 4;
    g.stroke();
    label('the silver in it', 690, 668, INK, 32);

    label('Shave the rim and you shave the money.', 450, 820, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'clip') {
    title('CLIPPING', 'shave the rim, sell the shavings');
    coinBody(430, 470, 250);
    notch(430, 470, 250, -0.55, 0.5);
    arrow(760, 292, 612, 348, REDL, 6);
    label('shaved', 848, 278, REDL, 30, 'right');
    label('along the rim', 848, 316, REDL, 30, 'right');

    shaving(600, 720, 46, 0.4);
    shaving(672, 762, 40, -0.5);
    shaving(556, 782, 38, 0.9);
    shaving(640, 826, 34, 0.1);
    label('silver shavings', 848, 786, INK, 28, 'right');

    label('A thousand coins, and the shavings add up.', 450, 940, ACCENT, 34);
    return toTexture(c);
  }

  if (mode === 'plain') {
    title('NO EVIDENCE', 'a plain edge keeps no record');
    coinBody(250, 440, 175);
    reeds(250, 440, 175, 108, 0);
    label('full weight', 250, 662, INK, 32);

    coinBody(650, 440, 175);
    notch(650, 440, 175, -1.1, 0.55);
    label('clipped', 650, 662, REDL, 32);

    g.fillStyle = 'rgba(90,100,118,0.9)';
    g.font = `800 56px ${FONT}`;
    g.textAlign = 'center';
    g.fillText('same size · same look', 450, 772);

    label('Both spend. Nothing shows.', 450, 900, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'marks') {
    title('THE CUT SHOWS', 'one notch and the coin is caught');
    coinBody(450, 470, 262);
    reeds(450, 470, 262);
    notch(450, 470, 262, -0.9, 0.42);
    arrow(300, 250, 566, 268, REDL, 6);
    label('the cut crosses', 292, 236, REDL, 30, 'right');
    label('the ridges', 292, 274, REDL, 30, 'right');
    label('One shave, one witness.', 450, 900, ACCENT, 38);
    return toTexture(c);
  }

  if (mode === 'newton') {
    title('1696 · THE RECOINAGE', 'England melted and restruck its silver');
    coinBody(450, 470, 220);
    reeds(450, 470, 220);
    label('Isaac Newton', 450, 790, INK, 44);
    label('Warden of the Royal Mint', 450, 836, DIM, 30);
    label('Clipped coin? Refused at the counter.', 450, 920, ACCENT, 32);
    return toTexture(c);
  }

  if (mode === 'collar') {
    title('THE THIRD DIE', 'a grooved collar rings the blank');

    // collar ring with grooves
    g.strokeStyle = 'rgba(120,160,205,0.7)';
    g.lineWidth = 46;
    g.beginPath();
    g.arc(450, 470, 236, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * Math.PI * 2;
      g.strokeStyle = 'rgba(10,14,21,0.95)';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(450 + Math.cos(a) * 214, 470 + Math.sin(a) * 214);
      g.lineTo(450 + Math.cos(a) * 258, 470 + Math.sin(a) * 258);
      g.stroke();
    }
    coinBody(450, 470, 200);
    reeds(450, 470, 200);

    arrow(700, 250, 640, 322, ACCENT, 6);
    label('collar', 714, 238, ACCENT, 30, 'left');
    arrow(200, 720, 262, 660, ACCENT, 6);
    label('blank', 186, 744, ACCENT, 30, 'right');

    label('Metal is forced into the grooves.', 450, 900, INK, 32);
    label('The reeds are struck, not cut.', 450, 952, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'touch') {
    title('READ BY TOUCH', 'you can tell coins apart in a pocket');

    coinBody(240, 450, 158);
    reeds(240, 450, 158);
    label('118 ridges', 240, 668, ACCENT, 34);
    label('dime · 17.9 mm', 240, 712, DIM, 26);

    coinBody(660, 450, 158);
    label('smooth', 660, 668, DIM, 34);
    label('penny · 19.1 mm', 660, 712, DIM, 26);

    label('1 mm apart — the edge tells you which.', 450, 840, INK, 32);
    label('Blind shoppers count on it.', 450, 930, ACCENT, 36);
    return toTexture(c);
  }

  return toTexture(c);
}

export function buildCoinWorld() {
  const root = new THREE.Group();

  const metal = new THREE.MeshStandardMaterial({
    color: '#c9d4e2',
    metalness: 0.9,
    roughness: 0.28,
  });
  const metalDark = new THREE.MeshStandardMaterial({
    color: '#8b97a9',
    metalness: 0.85,
    roughness: 0.46,
  });
  const reedMetal = new THREE.MeshStandardMaterial({
    color: '#68748a',
    metalness: 0.6,
    roughness: 0.7,
  });
  const face = new THREE.MeshStandardMaterial({
    map: faceTexture(),
    color: '#cdd6e2',
    metalness: 0.42,
    roughness: 0.52,
  });

  const model = new THREE.Group();
  model.position.y = 0.1;
  root.add(model);

  const pivot = new THREE.Group();
  pivot.rotation.z = -0.06;
  model.add(pivot);

  const spinner = new THREE.Group();
  spinner.rotation.y = 1.16;
  pivot.add(spinner);

  const coinGroup = new THREE.Group();
  coinGroup.rotation.x = Math.PI / 2;
  spinner.add(coinGroup);

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_T, 160, 1, false),
    [metal, face, face]
  );
  coinGroup.add(body);

  const faceRing = new THREE.Mesh(
    new THREE.TorusGeometry(COIN_R * 0.905, 0.05, 10, 180),
    metalDark
  );
  faceRing.rotation.x = Math.PI / 2;
  faceRing.position.y = COIN_T / 2;
  coinGroup.add(faceRing);

  const faceRing2 = faceRing.clone();
  faceRing2.position.y = -COIN_T / 2;
  coinGroup.add(faceRing2);

  // the reeds: fine grooves sitting in the rim
  const reedGeo = new THREE.BoxGeometry(0.023, COIN_T * 0.94, 0.018);
  const reeds = new THREE.InstancedMesh(reedGeo, reedMetal, REEDS);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < REEDS; i++) {
    const a = (i / REEDS) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * (COIN_R - 0.006), 0, Math.sin(a) * (COIN_R - 0.006));
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    reeds.setMatrixAt(i, dummy.matrix);
  }
  reeds.instanceMatrix.needsUpdate = true;
  coinGroup.add(reeds);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 64),
    new THREE.MeshBasicMaterial({ color: '#05070b', transparent: true, opacity: 0.5 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -COIN_R - 0.6;
  model.add(shadow);

  const glowMat = new THREE.MeshBasicMaterial({
    color: ACCENT,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(COIN_R + 0.075, 0.06, 8, 160),
    glowMat
  );
  glowRing.rotation.x = Math.PI / 2;
  coinGroup.add(glowRing);
  glowRing.visible = false;

  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['weight', 'clip', 'plain', 'marks', 'newton', 'collar', 'touch']) {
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
  let lastT = 0;
  const tmp = new THREE.Vector3();

  function setStage(next) {
    stage = next;
  }

  function update(t) {
    lastT = t;

    const cardMode = cardMeshes[stage] ? stage : null;
    model.visible = !cardMode;
    for (const [key, mesh] of Object.entries(cardMeshes)) mesh.visible = key === cardMode;

    if (stage === 'hero') {
      spinner.rotation.y = 1.0 + Math.sin(t * 0.55) * 0.30;
      pivot.rotation.z = -0.05 + Math.sin(t * 0.9) * 0.05;
      model.position.y = 0.1 + Math.sin(t * 1.1) * 0.02;
    } else if (stage === 'close') {
      spinner.rotation.y = 1.34 + Math.sin(t * 0.45) * 0.06;
      pivot.rotation.z = 0.52;
      pivot.rotation.x = 0.10;
    } else {
      spinner.rotation.y = 1.16;
      pivot.rotation.x = 0;
    }

    const pulse = 0.5 + 0.5 * Math.sin(t * 3.0);
    glowRing.visible = stage === 'close';
    glowMat.opacity = stage === 'close' ? 0.45 + pulse * 0.45 : 0;
  }

  function placeCards(camera) {
    tmp.set(0, 0, 0).sub(camera.position).normalize();
    cards.position.copy(camera.position).addScaledVector(tmp, 34);
    const h = 2 * 34 * Math.tan((camera.fov * Math.PI) / 360) * 0.99;
    cards.scale.set(h * camera.aspect, h, 1);
    cards.lookAt(camera.position);
  }

  return { root, setStage, update, placeCards };
}
