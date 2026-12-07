import * as THREE from 'three';

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.94)';
const DIM = 'rgba(232,240,250,0.58)';
const ACCENT = '#ffd75e';
const BALL = '#d8e24a';
const ICE = '#a9d8ff';
const RED = '#ff8a70';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(c) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function ballTexture() {
  const W = 1024;
  const H = 512;
  const [c, g] = canvas(W, H);

  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, '#c9d63f');
  base.addColorStop(0.5, '#d7e24e');
  base.addColorStop(1, '#c2cf38');
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);

  // fuzz
  for (let i = 0; i < 26000; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const a = Math.random() * Math.PI;
    const len = 2 + Math.random() * 5;
    g.strokeStyle = Math.random() > 0.5 ? 'rgba(238,246,150,0.35)' : 'rgba(150,164,40,0.30)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }

  // the two curved seams, as white felted lines
  const drawSeam = (phase, amp, offset) => {
    g.strokeStyle = 'rgba(246,248,240,0.92)';
    g.lineWidth = 5;
    g.beginPath();
    for (let x = 0; x <= W; x += 4) {
      const y = offset + Math.sin(((x / W) * Math.PI * 2) + phase) * amp;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    g.strokeStyle = 'rgba(190,198,120,0.45)';
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x <= W; x += 4) {
      const y = offset + 6 + Math.sin(((x / W) * Math.PI * 2) + phase) * amp;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  };

  drawSeam(0, 78, 150);
  drawSeam(Math.PI, 78, 370);

  return toTexture(c);
}

function backdropTexture() {
  const W = 1024;
  const Hc = 512;
  const [c, g] = canvas(W, Hc);
  const grad = g.createLinearGradient(0, 0, 0, Hc);
  grad.addColorStop(0, '#1d2a1c');
  grad.addColorStop(0.55, '#111a12');
  grad.addColorStop(1, '#080c08');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, Hc);
  // court lines, very faint
  g.strokeStyle = 'rgba(240,245,230,0.10)';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(0, 360);
  g.lineTo(W, 336);
  g.moveTo(600, 512);
  g.lineTo(660, 250);
  g.stroke();
  return toTexture(c);
}

function diagramTexture(mode) {
  const W = 900;
  const Hc = 1600;
  const [c, g] = canvas(W, Hc);

  const bg = g.createRadialGradient(450, 420, 60, 450, 620, 900);
  bg.addColorStop(0, '#232a1d');
  bg.addColorStop(1, '#0a0e15');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, Hc);

  const title = (text, sub) => {
    let size = 58;
    g.font = `900 ${size}px ${FONT}`;
    while (g.measureText(text).width > 786 && size > 34) {
      size -= 2;
      g.font = `900 ${size}px ${FONT}`;
    }
    g.fillStyle = ACCENT;
    g.textAlign = 'left';
    g.fillText(text, 56, 96);
    g.fillStyle = DIM;
    let ssize = 32;
    g.font = `600 ${ssize}px ${FONT}`;
    while (g.measureText(sub).width > 786 && ssize > 22) {
      ssize -= 1;
      g.font = `600 ${ssize}px ${FONT}`;
    }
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

  const ballArc = (cx, cy, r, color = BALL) => {
    const grad = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    grad.addColorStop(0, '#f0f8a0');
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, '#8e9a24');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  };

  const seamCurve = (cx, cy, r, side = 1) => {
    g.save();
    g.beginPath();
    g.arc(cx, cy, r * 0.995, 0, Math.PI * 2);
    g.clip();
    g.strokeStyle = 'rgba(248,250,238,0.95)';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(cx - r, cy + side * r * 0.30);
    g.bezierCurveTo(cx - r * 0.35, cy - side * r * 0.50, cx + r * 0.35, cy + side * r * 0.50, cx + r, cy - side * r * 0.30);
    g.stroke();
    g.restore();
  };

  if (mode === 'halves') {
    title('TWO SHELLS, ONE BALL', 'rubber cured, then joined');

    ballArc(300, 470, 150, '#c9d63f');
    g.globalAlpha = 0.5;
    g.fillStyle = '#101418';
    g.beginPath();
    g.arc(300, 470, 150, -1.57, 1.57);
    g.fill();
    g.globalAlpha = 1;
    label('half-shell', 300, 680, INK, 30);

    arrow(470, 470, 560, 470, ACCENT, 7);

    ballArc(660, 470, 150, '#c9d63f');
    seamCurve(660, 470, 150, 1);
    label('joined', 660, 680, ACCENT, 30);

    label('Two hemispherical shells, sealed together.', 450, 830, INK, 30);
    label('The join is a solid rubber weld.', 450, 930, ACCENT, 34);
    return toTexture(c);
  }

  if (mode === 'pressure') {
    title('AIR UNDER PRESSURE', 'a hollow core, pumped full');

    ballArc(450, 470, 190, '#c9d63f');
    g.strokeStyle = 'rgba(12,16,20,0.75)';
    g.lineWidth = 14;
    g.beginPath();
    g.arc(450, 470, 150, 0, Math.PI * 2);
    g.stroke();

    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      label('·', 450 + Math.cos(a) * 100, 480 + Math.sin(a) * 100, ACCENT, 40);
    }

    label('about 12 psi', 450, 760, ACCENT, 42);
    label('inside a sealed rubber shell', 450, 812, DIM, 28);

    label('The pressure is the bounce.', 450, 930, INK, 32);
    return toTexture(c);
  }

  if (mode === 'can') {
    title('WHY THE CAN HISSES', 'rubber leaks air, slowly');

    // a can with three balls
    g.fillStyle = 'rgba(190,200,210,0.14)';
    g.strokeStyle = 'rgba(196,210,226,0.7)';
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(320, 250, 260, 470, 18);
    g.fill();
    g.stroke();
    for (const [x, y] of [[450, 340], [394, 505], [506, 505]]) {
      ballArc(x, y, 56, '#c9d63f');
    }
    label('pressurised can', 450, 790, DIM, 28);

    label('Inside the can, the pressure holds.', 450, 880, INK, 30);
    label('Open it, and the clock starts.', 450, 966, ACCENT, 34);
    return toTexture(c);
  }

  if (mode === 'dogbone') {
    title('THE DOG-BONE', 'the shape of one felt panel');

    // two dumbbell blanks
    const bone = (cx, cy, rot) => {
      g.save();
      g.translate(cx, cy);
      g.rotate(rot);
      g.fillStyle = 'rgba(216,226,74,0.9)';
      g.strokeStyle = 'rgba(248,252,220,0.65)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-150, -34);
      g.quadraticCurveTo(-96, -34, -96, -12);
      g.quadraticCurveTo(-96, 12, -96, 34);
      g.lineTo(-150, 34);
      g.quadraticCurveTo(-196, 34, -196, 0);
      g.quadraticCurveTo(-196, -34, -150, -34);
      g.closePath();
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(150, -34);
      g.quadraticCurveTo(96, -34, 96, -12);
      g.quadraticCurveTo(96, 12, 96, 34);
      g.lineTo(150, 34);
      g.quadraticCurveTo(196, 34, 196, 0);
      g.quadraticCurveTo(196, -34, 150, -34);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = 'rgba(216,226,74,0.9)';
      g.fillRect(-96, -18, 192, 36);
      g.restore();
    };

    bone(450, 430, 0);
    bone(450, 700, Math.PI / 2);

    label('two blanks cover one ball', 450, 900, DIM, 28);
    label('one lengthwise, one across', 450, 960, ACCENT, 34);
    return toTexture(c);
  }

  if (mode === 'seam') {
    title('THE SEAM IS THE EDGE', 'where the two panels meet');

    ballArc(450, 470, 190, '#c9d63f');
    seamCurve(450, 470, 190, 1);

    arrow(620, 330, 690, 280, ACCENT, 6);
    label('glued edge', 700, 268, ACCENT, 30, 'left');

    label('Not stitched, not moulded in.', 450, 830, INK, 30);
    label('Just two edges bonded under heat.', 450, 930, ACCENT, 32);
    return toTexture(c);
  }

  if (mode === 'cure') {
    title('HEAT AND PRESSURE', 'the join fuses into one skin');

    ballArc(450, 480, 190, '#c9d63f');
    seamCurve(450, 480, 190, -1);

    for (const [x, y] of [[250, 250], [650, 250]]) {
      g.fillStyle = 'rgba(255,138,112,0.9)';
      g.beginPath();
      g.arc(x, y, 16, 0, Math.PI * 2);
      g.fill();
      arrow(x, y + 24, 450 + (x < 450 ? -80 : 80), 480 - 210, RED, 5);
    }
    label('press', 250, 214, RED, 26);
    label('heat', 650, 214, RED, 26);

    label('The adhesive cures into the felt.', 450, 830, INK, 30);
    label('A smooth ridge is left behind.', 450, 930, ACCENT, 34);
    return toTexture(c);
  }

  if (mode === 'steam') {
    title('THEN THE FLUFFER', 'steam brings the fuzz back');

    ballArc(450, 520, 190, '#c9d63f');

    for (let i = 0; i < 6; i++) {
      g.strokeStyle = `rgba(230,242,255,${0.34 - i * 0.04})`;
      g.lineWidth = 5;
      const x = 180 + i * 110;
      g.beginPath();
      g.moveTo(x, 300);
      g.bezierCurveTo(x + 30, 240, x - 30, 200, x + 8, 160);
      g.stroke();
    }

    label('six minutes of steam', 450, 850, ICE, 30);
    label('the ridge disappears', 450, 940, ACCENT, 34);
    return toTexture(c);
  }

  return toTexture(c);
}

export function buildBallWorld() {
  const root = new THREE.Group();

  const model = new THREE.Group();
  root.add(model);

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 14),
    new THREE.MeshBasicMaterial({ map: backdropTexture() })
  );
  backdrop.position.set(0, 0, -3.2);
  model.add(backdrop);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 96, 64),
    new THREE.MeshStandardMaterial({
      map: ballTexture(),
      roughness: 0.92,
      metalness: 0.0,
    })
  );
  model.add(ball);

  // a second ball resting behind for depth
  const ball2 = new THREE.Mesh(ball.geometry, ball.material);
  ball2.scale.setScalar(0.82);
  ball2.position.set(-2.9, -1.5, -2.2);
  model.add(ball2);

  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['halves', 'pressure', 'can', 'dogbone', 'seam', 'cure', 'steam']) {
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
  const tmp = new THREE.Vector3();

  function setStage(next) {
    stage = next;
  }

  function update(t) {
    const cardMode = cardMeshes[stage] ? stage : null;
    model.visible = !cardMode;
    for (const [key, mesh] of Object.entries(cardMeshes)) mesh.visible = key === cardMode;

    if (stage === 'hero') {
      ball.rotation.set(0.10 + Math.sin(t * 0.4) * 0.04, t * 0.35, 0.06);
      model.position.y = 0.1;
    } else if (stage === 'close') {
      ball.rotation.set(0.05, 0.6 + t * 0.18, 0);
      model.position.y = 0.1;
    }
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
