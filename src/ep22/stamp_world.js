import * as THREE from 'three';

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.94)';
const DIM = 'rgba(232,240,250,0.58)';
const ACCENT = '#ffd75e';
const PAPER = '#f3e6cf';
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

function stampTexture() {
  const W = 640;
  const H = 800;
  const [c, g] = canvas(W, H);

  // paper, with gum sheen
  const paper = g.createLinearGradient(0, 0, W, H);
  paper.addColorStop(0, '#f7ecd8');
  paper.addColorStop(0.5, '#efe0c6');
  paper.addColorStop(1, '#e2d0b1');
  g.fillStyle = paper;
  g.fillRect(0, 0, W, H);

  // printed frame
  g.strokeStyle = '#2f3a46';
  g.lineWidth = 6;
  g.strokeRect(44, 44, W - 88, H - 88);

  // portrait oval
  g.save();
  g.beginPath();
  g.ellipse(W / 2, 300, 150, 180, 0, 0, Math.PI * 2);
  g.clip();
  const ground = g.createLinearGradient(0, 120, 0, 480);
  ground.addColorStop(0, '#d5e8f6');
  ground.addColorStop(1, '#a4c3da');
  g.fillStyle = ground;
  g.fillRect(W / 2 - 160, 110, 320, 380);
  // engraved silhouette: head, neck, shoulders
  g.fillStyle = '#1c2733';
  g.beginPath();
  g.ellipse(W / 2, 262, 74, 94, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(W / 2 - 34, 318, 68, 90);
  g.beginPath();
  g.ellipse(W / 2, 566, 226, 206, 0, 0, Math.PI * 2);
  g.fill();
  // rim light down the left of the head
  g.strokeStyle = 'rgba(220,238,250,0.30)';
  g.lineWidth = 6;
  g.beginPath();
  g.ellipse(W / 2, 262, 74, 94, 0, Math.PI * 0.72, Math.PI * 1.28);
  g.stroke();
  g.restore();

  g.strokeStyle = '#2f3a46';
  g.lineWidth = 5;
  g.beginPath();
  g.ellipse(W / 2, 300, 150, 180, 0, 0, Math.PI * 2);
  g.stroke();

  // lettering
  g.fillStyle = '#2f3a46';
  g.textAlign = 'center';
  g.font = `700 44px ${FONT}`;
  g.fillText('KUBIKLORE', W / 2, 570);
  g.font = `700 30px ${FONT}`;
  g.fillText('POSTAGE', W / 2, 612);

  // value corner stamps
  g.font = `900 58px ${FONT}`;
  g.fillText('1', 100, 130);
  g.fillText('1', W - 100, H - 80);

  // punch the perforations along all four edges, cutting to transparent
  g.globalCompositeOperation = 'destination-out';
  const holeR = 26;
  const step = 52;
  for (let x = step / 2; x < W; x += step) {
    for (const y of [0, H]) {
      g.beginPath();
      g.arc(x, y, holeR, 0, Math.PI * 2);
      g.fill();
    }
  }
  for (let y = step / 2; y < H; y += step) {
    for (const x of [0, W]) {
      g.beginPath();
      g.arc(x, y, holeR, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.globalCompositeOperation = 'source-over';

  return toTexture(c);
}

function backdropTexture() {
  const W = 1024;
  const Hc = 512;
  const [c, g] = canvas(W, Hc);
  const grad = g.createLinearGradient(0, 0, 0, Hc);
  grad.addColorStop(0, '#2a241c');
  grad.addColorStop(0.55, '#17130e');
  grad.addColorStop(1, '#0a0806');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, Hc);
  return toTexture(c);
}

function diagramTexture(mode) {
  const W = 900;
  const Hc = 1600;
  const [c, g] = canvas(W, Hc);

  const bg = g.createRadialGradient(450, 420, 60, 450, 620, 900);
  bg.addColorStop(0, '#262119');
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

  const stampBlock = (x, y, w, h, { holes = true, design = true, torn = false } = {}) => {
    g.fillStyle = PAPER;
    g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(60,48,32,0.55)';
    g.lineWidth = 2;
    g.strokeRect(x + 8, y + 8, w - 16, h - 16);
    if (design) {
      g.fillStyle = 'rgba(60,48,32,0.65)';
      g.fillRect(x + 18, y + 18, w - 36, h * 0.42);
    }
    if (holes) {
      g.fillStyle = '#12100c';
      const r = 7;
      for (let i = x; i <= x + w; i += 20) {
        g.beginPath();
        g.arc(i, y, r, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(i, y + h, r, 0, Math.PI * 2);
        g.fill();
      }
      for (let j = y; j <= y + h; j += 20) {
        g.beginPath();
        g.arc(x, j, r, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(x + w, j, r, 0, Math.PI * 2);
        g.fill();
      }
    }
    if (torn) {
      g.strokeStyle = RED;
      g.lineWidth = 5;
      g.setLineDash([12, 8]);
      g.beginPath();
      g.moveTo(x + w / 2, y);
      g.lineTo(x + w / 2, y + h);
      g.stroke();
      g.setLineDash([]);
    }
  };

  if (mode === 'scissors') {
    title('CUT BY HAND', 'before 1854, no holes at all');

    stampBlock(250, 300, 400, 300, { holes: false });

    // scissors: two blades, two ring handles, one pivot
    g.strokeStyle = '#cfd9e3';
    g.lineCap = 'round';
    g.lineWidth = 9;
    g.beginPath(); g.moveTo(258, 652); g.lineTo(468, 668); g.stroke();
    g.beginPath(); g.moveTo(258, 648); g.lineTo(468, 632); g.stroke();
    g.beginPath(); g.moveTo(258, 652); g.lineTo(188, 702); g.stroke();
    g.beginPath(); g.moveTo(258, 648); g.lineTo(188, 598); g.stroke();
    g.lineWidth = 10;
    g.beginPath(); g.arc(162, 716, 46, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(162, 584, 46, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#cfd9e3';
    g.beginPath(); g.arc(258, 650, 11, 0, Math.PI * 2); g.fill();

    label('scissors, at the counter', 450, 900, INK, 30);
    label('The edge wandered with the hand.', 450, 1000, ACCENT, 32);
    return toTexture(c);
  }

  if (mode === 'sheet') {
    title('FIFTEEN MINUTES A SHEET', '240 stamps, one clerk');

    // a sheet grid
    for (let r = 0; r < 5; r++) {
      for (let col = 0; col < 4; col++) {
        stampBlock(120 + col * 170, 280 + r * 128, 160, 120, { holes: false, design: true });
      }
    }

    label('one sheet = 240 labels', 450, 980, INK, 30);
    label('about 15 minutes with scissors', 450, 1030, DIM, 28);
    label('Queues formed at the counter.', 450, 1120, ACCENT, 32);
    return toTexture(c);
  }

  if (mode === 'falloff') {
    title('THEY FELL OFF', 'a hand-cut edge does not grip');

    // envelope with a stamp half-lifting
    g.fillStyle = '#d9cfbc';
    g.fillRect(140, 340, 620, 400);
    g.strokeStyle = 'rgba(80,66,44,0.5)';
    g.lineWidth = 4;
    g.strokeRect(140, 340, 620, 400);
    g.beginPath();
    g.moveTo(140, 340);
    g.lineTo(450, 520);
    g.lineTo(760, 340);
    g.stroke();

    g.save();
    g.translate(600, 400);
    g.rotate(-0.32);
    g.fillStyle = PAPER;
    g.fillRect(-90, -70, 180, 140);
    g.restore();

    arrow(520, 330, 570, 300, RED, 6);
    label('peeling in the post', 450, 820, RED, 30);

    label('Officials wanted an edge that held.', 450, 930, INK, 28);
    return toTexture(c);
  }

  if (mode === 'wheel') {
    title('THE FIRST TRY WAS A WHEEL', 'it cut the desk instead');

    g.fillStyle = '#5d5142';
    g.fillRect(90, 700, 720, 60);

    g.strokeStyle = '#c8d2dc';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(450, 640, 90, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      g.beginPath();
      g.moveTo(450 + Math.cos(a) * 92, 640 + Math.sin(a) * 92);
      g.lineTo(450 + Math.cos(a) * 112, 640 + Math.sin(a) * 112);
      g.stroke();
    }

    label('a disc of cutters', 450, 480, INK, 30);
    label('scored the workbench', 450, 830, RED, 30);

    label('So Archer stopped cutting.', 450, 930, ACCENT, 34);
    return toTexture(c);
  }

  if (mode === 'pins') {
    title('PUNCH, NOT CUT', 'a comb of pins');

    // comb of pins coming down on a sheet
    g.fillStyle = 'rgba(243,230,207,0.9)';
    g.fillRect(100, 640, 700, 220);

    g.fillStyle = '#aab6c2';
    g.fillRect(100, 470, 700, 40);
    for (let i = 0; i < 16; i++) {
      const x = 130 + i * 42;
      g.fillStyle = '#c8d2dc';
      g.fillRect(x, 510, 10, 120);
      g.fillStyle = '#1a1a1a';
      g.beginPath();
      g.moveTo(x - 4, 640);
      g.lineTo(x + 14, 640);
      g.lineTo(x + 5, 660);
      g.closePath();
      g.fill();
    }

    arrow(450, 380, 450, 440, ACCENT, 7);
    label('16 pins across 2 cm', 450, 340, ACCENT, 32);
    label('The holes are punched, not sliced.', 450, 930, INK, 30);
    return toTexture(c);
  }

  if (mode === 'gauge') {
    title('THE GAUGE', 'how many holes fit in 2 cm');

    g.strokeStyle = ACCENT;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(150, 470);
    g.lineTo(750, 470);
    g.moveTo(150, 440);
    g.lineTo(150, 500);
    g.moveTo(750, 440);
    g.lineTo(750, 500);
    g.stroke();

    for (let i = 0; i < 16; i++) {
      const x = 165 + i * 38;
      g.fillStyle = '#12100c';
      g.beginPath();
      g.arc(x, 520, 12, 0, Math.PI * 2);
      g.fill();
    }

    label('2 cm', 450, 410, ACCENT, 28);
    label('gauge 16: Archer\'s comb', 450, 640, INK, 28);
    label('later standardised at 14', 450, 700, DIM, 26);

    label('The holes set the spacing.', 450, 860, INK, 30);
    label('Every stamp got the same teeth.', 450, 950, ACCENT, 32);
    return toTexture(c);
  }

  if (mode === 'adopted') {
    title('28 JANUARY 1854', 'the Post Office bought the idea');

    stampBlock(250, 320, 400, 300, { holes: true });

    label('first official perforated stamps', 450, 760, DIM, 28);
    label('gauge 16, soon 14', 450, 810, DIM, 26);

    label('Jagged edges held to the envelope.', 450, 930, INK, 28);
    label('The tear line became the standard.', 450, 1020, ACCENT, 30);
    return toTexture(c);
  }

  return toTexture(c);
}

export function buildStampWorld() {
  const root = new THREE.Group();

  const model = new THREE.Group();
  root.add(model);

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 14),
    new THREE.MeshBasicMaterial({ map: backdropTexture() })
  );
  backdrop.position.set(0, 0, -3.0);
  model.add(backdrop);

  const stampMat = new THREE.MeshStandardMaterial({
    map: stampTexture(),
    color: '#ffffff',
    roughness: 0.85,
    metalness: 0.0,
    transparent: true,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });

  const geo = new THREE.PlaneGeometry(3.2, 4.0, 1, 1);

  const stamp = new THREE.Mesh(geo, stampMat);
  stamp.rotation.set(-0.18, 0.22, -0.05);
  model.add(stamp);

  const stamp2 = new THREE.Mesh(geo, stampMat);
  stamp2.scale.setScalar(0.92);
  stamp2.position.set(1.9, -0.75, -0.9);
  stamp2.rotation.set(-0.10, -0.15, 0.12);
  model.add(stamp2);

  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['scissors', 'sheet', 'falloff', 'wheel', 'pins', 'gauge', 'adopted']) {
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
      stamp.rotation.set(-0.18 + Math.sin(t * 0.4) * 0.04, 0.22 + Math.sin(t * 0.33) * 0.10, -0.05);
      model.position.y = 0.05;
    } else if (stage === 'close') {
      stamp.rotation.set(-0.10, 0.34 + Math.sin(t * 0.3) * 0.06, -0.04);
      model.position.y = 0.2;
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
