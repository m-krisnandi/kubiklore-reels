import * as THREE from 'three';

// World is built in centimetres: the blade is 2.5 cm wide, the hook 1 mm thick,
// and its play in the rivet slots is the same 1 mm.

export const PLAY = 0.10;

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

function bladeTexture() {
  const W = 2400;
  const H = 250;
  const [c, g] = canvas(W, H);

  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#f7c340');
  grad.addColorStop(0.5, '#efa91c');
  grad.addColorStop(1, '#d98d0c');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // 24 cm across 2400 px -> 100 px per centimetre.
  g.strokeStyle = 'rgba(28,20,6,0.92)';
  g.fillStyle = 'rgba(28,20,6,0.92)';
  g.textAlign = 'center';
  g.textBaseline = 'top';

  for (let cm = 0; cm <= 24; cm++) {
    const x = cm * 100;
    const major = cm % 5 === 0;
    const mid = cm % 1 === 0;
    const len = major ? 84 : mid ? 56 : 34;
    g.lineWidth = major ? 6 : mid ? 4 : 3;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, len);
    g.stroke();
    if (major && cm > 0) {
      g.font = '700 62px "Helvetica Neue", Arial, sans-serif';
      g.fillText(String(cm), x + 50, 92);
    }
  }

  g.fillStyle = 'rgba(28,20,6,0.55)';
  g.font = '700 26px "Helvetica Neue", Arial, sans-serif';
  g.textAlign = 'left';
  g.fillText('KUBIKLORE  •  METRIC', 24, H - 42);

  return toTexture(c);
}

function diagramTexture(mode) {
  const W = 900;
  const H = 1200;
  const [c, g] = canvas(W, H);
  g.clearRect(0, 0, W, H);

  const title = (text, sub, y) => {
    g.fillStyle = '#ffd75e';
    g.font = '800 44px "Helvetica Neue", Arial, sans-serif';
    g.textAlign = 'left';
    g.fillText(text, 70, y);
    g.fillStyle = 'rgba(232,240,250,0.66)';
    g.font = '600 30px "Helvetica Neue", Arial, sans-serif';
    g.fillText(sub, 70, y + 44);
  };

  const tapeStrip = (x, y, w) => {
    g.fillStyle = '#efa91c';
    g.fillRect(x, y, w, 70);
    g.fillStyle = 'rgba(28,20,6,0.85)';
    for (let i = 0; i * 46 < w; i++) {
      g.fillRect(x + i * 46, y, 4, 40);
    }
  };

  const label = (text, x, y, color, size = 28, align = 'left') => {
    g.fillStyle = color;
    g.font = `700 ${size}px "Helvetica Neue", Arial, sans-serif`;
    g.textAlign = align;
    g.fillText(text, x, y);
  };

  if (mode === 'outside') {
    title('OUTSIDE THE BOARD', 'hook pulled out', 150);

    // board end, seen from the side
    g.fillStyle = '#5a4632';
    g.fillRect(600, 330, 250, 640);
    g.fillStyle = '#8a6b47';
    g.fillRect(600, 330, 10, 640);

    tapeStrip(120, 560, 470);

    // the gap the hook leaves behind it
    g.fillStyle = 'rgba(255,196,72,0.30)';
    g.fillRect(556, 468, 44, 274);
    g.fillStyle = '#ffcf5a';
    g.fillRect(592, 470, 8, 270);

    // hook face
    g.fillStyle = '#cfd6df';
    g.fillRect(578, 470, 16, 270);

    label('hook', 470, 800, 'rgba(232,240,250,0.85)', 30);
    label('board', 620, 420, 'rgba(232,240,250,0.85)', 30);
    label('gap', 610, 700, '#ffcf5a', 30);
    g.strokeStyle = '#ffcf5a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(600, 720);
    g.lineTo(582, 736);
    g.stroke();
    return toTexture(c);
  }

  if (mode === 'inside') {
    title('INSIDE A CORNER', 'hook pushed back', 150);

    g.fillStyle = '#3a4757';
    g.fillRect(720, 300, 130, 700);
    g.fillStyle = '#3a4757';
    g.fillRect(360, 940, 490, 80);

    tapeStrip(120, 560, 600);

    // hook sitting flush against the wall
    g.fillStyle = '#cfd6df';
    g.fillRect(704, 470, 16, 270);

    label('hook', 520, 800, 'rgba(232,240,250,0.85)', 30);
    label('corner', 690, 1080, 'rgba(232,240,250,0.85)', 30);
    label('flush', 600, 700, '#9fe08a', 30);
    g.strokeStyle = '#9fe08a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(640, 712);
    g.lineTo(694, 690);
    g.stroke();
    return toTexture(c);
  }

  const hookProfile = (hx, tilt = 0, ghost = false) => {
    g.save();
    g.translate(hx, 620);
    g.rotate(tilt);
    g.fillStyle = ghost ? 'rgba(207,214,223,0.32)' : '#cfd6df';
    g.fillRect(-13, -230, 26, 460);
    g.fillRect(-13, -230, 170, 26);
    g.fillRect(-13, 204, 210, 26);
    g.restore();
  };

  if (mode === 'hook') {
    title('THE HOOK', 'a folded steel L', 150);
    tapeStrip(80, 585, 520);
    hookProfile(610);
    label('hook', 690, 610, 'rgba(232,240,250,0.85)', 32);
    label('blade', 200, 760, 'rgba(232,240,250,0.85)', 32);
    return toTexture(c);
  }

  if (mode === 'slide') {
    title('THE PLAY', 'about one millimetre', 150);
    tapeStrip(80, 585, 520);
    hookProfile(600, 0, true);
    hookProfile(616);
    g.strokeStyle = '#ffcf5a';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(586, 380);
    g.lineTo(622, 380);
    g.stroke();
    g.beginPath();
    g.moveTo(586, 380); g.lineTo(598, 368);
    g.moveTo(586, 380); g.lineTo(598, 392);
    g.moveTo(622, 380); g.lineTo(610, 368);
    g.moveTo(622, 380); g.lineTo(610, 392);
    g.stroke();
    label('1 mm', 660, 392, '#ffcf5a', 34);
    return toTexture(c);
  }

  if (mode === 'thickness') {
    title('THE GAP', 'the hook is 1 mm thick', 150);
    g.fillStyle = '#5a4632';
    g.fillRect(660, 380, 190, 620);
    tapeStrip(80, 585, 560);
    hookProfile(630);
    g.fillStyle = 'rgba(255,196,72,0.34)';
    g.fillRect(618, 390, 44, 600);
    g.strokeStyle = '#ffcf5a';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(618, 360); g.lineTo(662, 360);
    g.moveTo(618, 360); g.lineTo(630, 348);
    g.moveTo(662, 360); g.lineTo(650, 348);
    g.stroke();
    label('1 mm', 690, 372, '#ffcf5a', 34);
    return toTexture(c);
  }

  if (mode === 'break') {
    title('BENT', 'the two zeros no longer agree', 150);
    tapeStrip(80, 585, 560);
    hookProfile(640, -0.26);
    g.strokeStyle = '#e8532a';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(600, 360);
    g.lineTo(700, 780);
    g.stroke();
    label('off by more than 1 mm', 150, 780, '#e8532a', 32);
    return toTexture(c);
  }

  if (mode === 'slot') {
    title('THE SLOT', 'the hook floats on the rivet', 150);

    g.fillStyle = '#efa91c';
    g.fillRect(90, 540, 520, 76);
    g.fillStyle = 'rgba(28,20,6,0.85)';
    for (let i = 0; i < 11; i++) g.fillRect(110 + i * 46, 540, 4, 44);

    g.fillStyle = '#cfd6df';
    g.fillRect(560, 400, 46, 360);

    // slot cut in the blade, longer than the rivet is wide
    g.strokeStyle = '#5a3f06';
    g.lineWidth = 4;
    g.setLineDash([10, 8]);
    g.strokeRect(556, 520, 96, 96);
    g.setLineDash([]);

    g.fillStyle = '#8e98a5';
    g.beginPath();
    g.arc(604, 568, 34, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#dfe6ef';
    g.beginPath();
    g.arc(598, 560, 22, 0, Math.PI * 2);
    g.fill();

    label('rivet', 660, 520, 'rgba(232,240,250,0.85)', 30);
    label('slot', 420, 660, 'rgba(232,240,250,0.85)', 30);
    label('play = 1 mm', 330, 760, '#ffcf5a', 32);
    label('hook', 620, 400, 'rgba(232,240,250,0.85)', 30);
    return toTexture(c);
  }

  // comparison card
  const rows = [
    { t: 'PULLED  —  OUTSIDE', s: 'hook out, gap behind it', y: 150, hookOut: true },
    { t: 'PUSHED  —  INSIDE', s: 'hook back, flush', y: 470, hookOut: false },
  ];

  for (const r of rows) {
    title(r.t, r.s, r.y);
    const top = r.y + 60;
    const hookX = r.hookOut ? 318 : 300;

    g.fillStyle = 'rgba(255,196,72,0.30)';
    g.fillRect(300, top, 20, 150);

    g.fillStyle = '#cfd6df';
    g.fillRect(hookX, top, 16, 150);

    g.fillStyle = '#efa91c';
    g.fillRect(334, top + 58, 360, 34);

    label('0', 296, top + 84, '#e8532a', 30, 'right');
  }

  return toTexture(c);
}

export function buildTapeWorld() {
  const root = new THREE.Group();

  const sceneBg = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 44),
    new THREE.MeshBasicMaterial({ color: '#0d1219' })
  );
  sceneBg.position.set(0, 0, -8);
  root.add(sceneBg);

  const glowTex = (() => {
    const [c, g] = canvas(512, 512);
    const rg = g.createRadialGradient(256, 256, 10, 256, 256, 250);
    rg.addColorStop(0, 'rgba(255,214,110,0.42)');
    rg.addColorStop(0.55, 'rgba(255,190,80,0.12)');
    rg.addColorStop(1, 'rgba(255,180,60,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 512, 512);
    return toTexture(c);
  })();

  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false })
  );
  pool.position.set(1, 0.4, -4);
  root.add(pool);

  // ---- tape ----
  const tape = new THREE.Group();
  tape.position.set(-1.0, 0, 0);
  root.add(tape);

  const BLADE_LEN = 24;
  const BLADE_H = 2.5;

  const bladeBack = new THREE.Mesh(
    new THREE.BoxGeometry(BLADE_LEN, BLADE_H, 0.03),
    new THREE.MeshStandardMaterial({ color: '#b07a0a', roughness: 0.55, metalness: 0.35 })
  );
  bladeBack.position.set(BLADE_LEN / 2 - 12, 0, -0.02);
  tape.add(bladeBack);

  const bladeFace = new THREE.Mesh(
    new THREE.PlaneGeometry(BLADE_LEN, BLADE_H),
    new THREE.MeshBasicMaterial({ map: bladeTexture() })
  );
  bladeFace.position.set(BLADE_LEN / 2 - 12, 0, 0);
  tape.add(bladeFace);

  const hookMat = new THREE.MeshStandardMaterial({
    color: '#cfd6df',
    roughness: 0.28,
    metalness: 0.9,
  });
  const rivetMat = new THREE.MeshStandardMaterial({
    color: '#dfe6ef',
    roughness: 0.32,
    metalness: 0.9,
  });

  const hook = new THREE.Group();
  hook.position.set(BLADE_LEN - 12, 0, 0.01);
  tape.add(hook);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, BLADE_H + 0.10, 0.22), hookMat);
  plate.position.set(0.07, 0, 0.10);
  hook.add(plate);

  const lipLow = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.10, 0.22), hookMat);
  lipLow.position.set(-0.45, -BLADE_H / 2 - 0.07, 0);
  hook.add(lipLow);

  const lipHigh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.22), hookMat);
  lipHigh.position.set(-0.16, BLADE_H / 2 + 0.06, 0);
  hook.add(lipHigh);

  // rivets riding in slots
  const slotMat = new THREE.MeshBasicMaterial({ color: '#2a1c04' });
  const rivets = [];
  for (const y of [-0.78, 0.78]) {
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.24), slotMat);
    slot.position.set(-0.62, y, 0.015);
    hook.add(slot);

    const rivet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.105, 0.26, 20),
      rivetMat
    );
    rivet.rotation.x = Math.PI / 2;
    rivet.position.set(-0.62, y, 0.02);
    hook.add(rivet);
    rivets.push(rivet);
  }

  // ---- board (outside measurement) ----
  const board = new THREE.Group();
  board.position.set(BLADE_LEN - 12 + 3.9, 0, 0.35);
  tape.add(board);
  const boardBody = new THREE.Mesh(
    new THREE.BoxGeometry(7.4, 4.2, 1.4),
    new THREE.MeshStandardMaterial({ color: '#5a4632', roughness: 0.85 })
  );
  board.add(boardBody);
  const boardEdge = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 4.2, 1.4),
    new THREE.MeshStandardMaterial({ color: '#8a6b47', roughness: 0.8 })
  );
  boardEdge.position.set(-3.7, 0, 0);
  board.add(boardEdge);

  // the gap that opens behind a pulled hook
  const gapGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, BLADE_H * 0.92),
    new THREE.MeshBasicMaterial({
      color: '#ffcf5a',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  gapGlow.position.set(BLADE_LEN - 12 + 0.24, 0, 0.06);
  tape.add(gapGlow);

  // ---- inside corner ----
  const corner = new THREE.Group();
  corner.position.set(BLADE_LEN - 12 + 1.6, 0, 0.2);
  tape.add(corner);
  const wallMat = new THREE.MeshStandardMaterial({ color: '#33404f', roughness: 0.9 });
  const farWall = new THREE.Mesh(new THREE.BoxGeometry(0.9, 9.5, 2.6), wallMat);
  farWall.position.set(0.45, 0.6, 0);
  corner.add(farWall);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.9, 2.6), wallMat);
  floor.position.set(-1.7, -4.4, 0);
  corner.add(floor);

  // ---- diagram ----
  const diagGroup = new THREE.Group();
  diagGroup.position.set(-1.0, 0.05, 1.2);
  tape.add(diagGroup);

  const diagGeo = new THREE.PlaneGeometry(9.4, 12.5);
  const diagCards = {};
  for (const mode of ['hook', 'slide', 'slot', 'outside', 'thickness', 'inside', 'compare', 'break']) {
    const mesh = new THREE.Mesh(
      diagGeo,
      new THREE.MeshBasicMaterial({
        map: diagramTexture(mode),
        transparent: true,
        depthWrite: false,
      })
    );
    mesh.visible = false;
    diagGroup.add(mesh);
    diagCards[mode] = mesh;
  }

  // ---- state ----
  let stage = 'hook';
  let stageTime = 0;
  let lastT = 0;

  function setStage(next) {
    if (next !== stage) {
      stage = next;
      stageTime = 0;
    }
    const cardFor = {
      hook: 'hook',
      slide: 'slide',
      rivets: 'slot',
      outside: 'outside',
      thickness: 'thickness',
      inside: 'inside',
      zero: 'compare',
      cancel: 'compare',
      break: 'break',
    }[stage];

    for (const [mode, mesh] of Object.entries(diagCards)) {
      mesh.visible = mode === cardFor;
    }
    diagGroup.visible = !!cardFor;
    board.visible = false;
    corner.visible = false;
    bladeFace.visible = false;
    bladeBack.visible = false;
    hook.visible = false;
    gapGlow.visible = false;
  }

  function update(t, shot) {
    const dt = Math.max(0, t - lastT);
    lastT = t;
    stageTime += dt;

    let offset = 0;
    if (stage === 'hook' || stage === 'rivets') {
      offset = Math.sin(t * 3.4) * PLAY * 2.2;
    } else if (stage === 'slide') {
      offset = Math.sin(t * 2.6) * PLAY * 2.2;
    } else if (stage === 'outside' || stage === 'thickness') {
      offset = PLAY * 0.5;
    } else if (stage === 'inside' || stage === 'zero' || stage === 'cancel') {
      offset = -PLAY * 0.5;
    } else if (stage === 'break') {
      offset = PLAY * 0.5;
    }
    hook.position.x = (BLADE_LEN - 12) + offset;

    // rivets stay put while the hook slides over them
    for (const r of rivets) {
      r.position.x = -0.62 - offset;
    }

    gapGlow.material.opacity =
      stage === 'thickness' ? 0.42 + Math.sin(t * 5.0) * 0.16 : stage === 'outside' ? 0.20 : 0;

    // a bent hook changes the zero line
    if (stage === 'break') {
      plate.rotation.z = 0.20;
      plate.position.y = 0.06;
      lipLow.rotation.z = 0.20;
    } else {
      plate.rotation.z *= 0.7;
      plate.position.y *= 0.7;
      lipLow.rotation.z *= 0.7;
    }

    tape.rotation.y = 0;
    tape.rotation.x = 0;
  }

  return { root, setStage, update };
}
