import * as THREE from 'three';

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.94)';
const DIM = 'rgba(232,240,250,0.58)';
const ACCENT = '#ffd75e';
const METAL = '#c3ccd6';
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

function topTexture() {
  const S = 512;
  const [c, g] = canvas(S, S);
  g.fillStyle = '#aeb8c2';
  g.fillRect(0, 0, S, S);
  // brushed aluminium
  for (let i = 0; i < 1400; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.02 + Math.random() * 0.05})`;
    g.lineWidth = 1;
    g.beginPath();
    const y = Math.random() * S;
    g.moveTo(0, y);
    g.lineTo(S, y + (Math.random() - 0.5) * 4);
    g.stroke();
  }
  // concentric forming rings
  for (let r = 40; r < 250; r += 18) {
    g.strokeStyle = 'rgba(90,100,112,0.10)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(S / 2, S / 2, r, 0, Math.PI * 2);
    g.stroke();
  }
  return toTexture(c);
}

function backdropTexture() {
  const W = 1024;
  const Hc = 512;
  const [c, g] = canvas(W, Hc);
  const grad = g.createLinearGradient(0, 0, 0, Hc);
  grad.addColorStop(0, '#232a33');
  grad.addColorStop(0.55, '#121820');
  grad.addColorStop(1, '#070a0d');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, Hc);
  return toTexture(c);
}

function diagramTexture(mode) {
  const W = 900;
  const Hc = 1600;
  const [c, g] = canvas(W, Hc);

  const bg = g.createRadialGradient(450, 420, 60, 450, 620, 900);
  bg.addColorStop(0, '#1e2833');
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

  // can top from above: rim, score line, tab
  const canTop = (cx, cy, r, opts = {}) => {
    const { open = false, tab = 'stay', score = true } = opts;
    const grad = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    grad.addColorStop(0, '#e6ecf3');
    grad.addColorStop(0.65, '#b8c3ce');
    grad.addColorStop(1, '#7d8894');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.55)';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(cx, cy, r - 4, 0, Math.PI * 2);
    g.stroke();

    g.strokeStyle = 'rgba(120,132,146,0.5)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
    g.stroke();

    // opening panel
    if (open) {
      g.fillStyle = '#0c1014';
      g.beginPath();
      g.ellipse(cx - r * 0.06, cy - r * 0.22, r * 0.42, r * 0.26, -0.1, 0, Math.PI * 2);
      g.fill();
    } else if (score) {
      g.strokeStyle = 'rgba(90,102,116,0.85)';
      g.lineWidth = 5;
      g.beginPath();
      g.ellipse(cx - r * 0.06, cy - r * 0.22, r * 0.42, r * 0.26, -0.1, 0.35, Math.PI * 1.85);
      g.stroke();
    }

    if (tab === 'stay') {
      // stay-on tab: a long plate from the tail to the nose, rivet hole in the middle
      g.save();
      g.translate(cx, cy);
      g.rotate(-0.10);
      g.fillStyle = 'rgba(214,222,232,0.97)';
      g.strokeStyle = 'rgba(90,102,116,0.85)';
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(-r * 0.21, -r * 0.36, r * 0.42, r * 0.68, r * 0.19);
      g.fill();
      g.stroke();
      g.fillStyle = '#0e1216';
      g.beginPath();
      g.ellipse(0, r * 0.06, r * 0.085, r * 0.065, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    } else if (tab === 'old') {
      g.save();
      g.translate(cx, cy);
      g.strokeStyle = 'rgba(214,222,232,0.95)';
      g.lineWidth = 14;
      g.beginPath();
      g.arc(0, r * 0.05, r * 0.30, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  };

  if (mode === 'history') {
    title('1975', 'a tab that could not come off');

    g.fillStyle = 'rgba(24,33,45,0.9)';
    g.strokeStyle = 'rgba(150,180,212,0.4)';
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(140, 260, 620, 520, 22);
    g.fill();
    g.stroke();

    label('Daniel Cudzik', 450, 380, INK, 40);
    label('Reynolds Metals', 450, 430, DIM, 30);
    label('US 3,967,752', 450, 500, ACCENT, 34);
    label('filed 1975, granted 1976', 450, 552, DIM, 26);

    // before and after
    canTop(250, 640, 80, { tab: 'old' });
    canTop(650, 640, 80, { tab: 'stay' });
    label('before', 250, 760, DIM, 26);
    label('after', 650, 760, ACCENT, 26);

    label('The ring pulled free. The new tab stayed.', 450, 880, INK, 30);
    return toTexture(c);
  }

  if (mode === 'patent') {
    title('THE PATENT SAID IT PLAINLY', 'why the tab had to stay');

    g.fillStyle = 'rgba(24,33,45,0.9)';
    g.strokeStyle = 'rgba(150,180,212,0.4)';
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(90, 250, 720, 430, 20);
    g.fill();
    g.stroke();

    g.fillStyle = INK;
    g.font = `italic 600 36px ${FONT}`;
    g.textAlign = 'center';
    g.fillText('"The severed tear strip with attached tab', 450, 350, 700);
    g.fillText('may be carelessly discarded...', 450, 400, 700);
    g.fillStyle = ACCENT;
    g.font = `900 42px ${FONT}`;
    g.fillText('a hazard to bare feet."', 450, 470, 700);
    g.fillStyle = DIM;
    g.font = `600 26px ${FONT}`;
    g.fillText('US 3,967,752', 450, 540, 700);

    label('Litter was in the paperwork.', 450, 800, INK, 30);
    label('The fix was structural.', 450, 890, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'litter') {
    title('THE LITTER PROBLEM', 'tabs on the beach');

    // sand line with tabs scattered
    const sand = g.createLinearGradient(0, 520, 0, 900);
    sand.addColorStop(0, '#2a2a22');
    sand.addColorStop(1, '#14150f');
    g.fillStyle = sand;
    g.fillRect(60, 520, 780, 380);

    g.strokeStyle = 'rgba(180,200,220,0.35)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(60, 520);
    g.lineTo(840, 512);
    g.stroke();

    for (const [x, y, a] of [[180, 620, 0.4], [330, 690, -0.8], [520, 640, 1.2], [690, 720, -0.3], [780, 610, 2.0]]) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.strokeStyle = 'rgba(214,222,232,0.85)';
      g.lineWidth = 9;
      g.beginPath();
      g.arc(0, 0, 26, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }

    label('1960s and 70s: billions of pull-tabs', 450, 820, INK, 28);
    label('Some cities banned the cans.', 450, 900, ACCENT, 32);
    return toTexture(c);
  }

  if (mode === 'lever') {
    title('A LEVER ON A RIVET', 'push the back, the nose goes down');

    canTop(450, 520, 220, { tab: 'stay', score: true });
    label('tab', 640, 330, INK, 30);
    arrow(700, 360, 590, 430, DIM, 5);
    label('rivet', 250, 700, ACCENT, 30);
    arrow(300, 690, 430, 545, ACCENT, 5);

    arrow(450, 830, 450, 940, ACCENT, 7);
    label('lift here', 450, 980, ACCENT, 30);

    label('A second-class lever, fixed to the lid.', 450, 1080, INK, 28);
    return toTexture(c);
  }

  if (mode === 'score') {
    title('THE SCORE LINE', 'a shallow cut, not a hole');

    // section: lid wall with a V notch
    g.fillStyle = '#7d8996';
    g.fillRect(120, 360, 660, 60);
    g.fillRect(120, 520, 660, 60);
    g.fillStyle = '#0e1318';
    g.beginPath();
    g.moveTo(380, 360);
    g.lineTo(450, 450);
    g.lineTo(520, 360);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(380, 580);
    g.lineTo(450, 490);
    g.lineTo(520, 580);
    g.closePath();
    g.fill();

    label('metal', 640, 400, INK, 26, 'left');
    label('thinned to a fraction', 450, 300, ACCENT, 30);
    label('of its thickness', 450, 340, ACCENT, 30);

    label('The tear follows the cut.', 450, 720, INK, 30);
    label('It cannot wander.', 450, 810, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'hinge') {
    title('IT FOLDS IN, IT DOES NOT LEAVE', 'an unscored spot becomes a hinge');

    canTop(450, 480, 210, { open: true, tab: 'none' });
    label('panel folds inward', 450, 800, INK, 30);
    arrow(560, 790, 500, 630, ACCENT, 6);
    label('hinge', 232, 706, ACCENT, 28);
    arrow(288, 700, 392, 620, ACCENT, 5);

    label('The metal stays attached to the lid.', 450, 870, INK, 28);
    label('Nothing to drop on the sand.', 450, 960, ACCENT, 32);
    return toTexture(c);
  }

  if (mode === 'ecotab') {
    title('THE ECOLOGY TAB', 'the name gave the game away');

    canTop(450, 470, 200, { tab: 'stay' });
    label('"ecology tab"', 450, 760, ACCENT, 40);
    label('the original nickname', 450, 812, DIM, 28);

    label('Within a decade it replaced', 450, 900, INK, 30);
    label('the detachable ring everywhere.', 450, 950, INK, 30);
    return toTexture(c);
  }

  return toTexture(c);
}

export function buildTabWorld() {
  const root = new THREE.Group();

  const model = new THREE.Group();
  root.add(model);

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 14),
    new THREE.MeshBasicMaterial({ map: backdropTexture() })
  );
  backdrop.position.set(0, 0, -3.4);
  model.add(backdrop);

  const alu = new THREE.MeshStandardMaterial({
    map: topTexture(),
    color: '#d3dae2',
    metalness: 0.85,
    roughness: 0.32,
  });
  const aluDark = new THREE.MeshStandardMaterial({
    color: '#8e99a5',
    metalness: 0.85,
    roughness: 0.4,
  });

  // the can body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 3.6, 72, 1, true), aluDark);
  body.position.y = -1.82;
  model.add(body);

  // the lid: a disc, slightly domed
  const lidGeo = new THREE.CylinderGeometry(2.0, 2.0, 0.10, 72, 4);
  const lid = new THREE.Mesh(lidGeo, alu);
  lid.position.y = 0.05;
  model.add(lid);

  // raised rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.96, 0.055, 12, 72), alu);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.10;
  model.add(rim);

  // the score line: a very thin groove outline, shown as a dark ring segment
  const scoreShape = new THREE.Shape();
  scoreShape.absellipse(-0.16, 0.62, 0.98, 0.62, 0, Math.PI * 2, false, 0);
  const scoreHole = new THREE.Path();
  scoreHole.absellipse(-0.16, 0.62, 0.92, 0.56, 0, Math.PI * 2, true, 0);
  scoreShape.holes.push(scoreHole);
  const score = new THREE.Mesh(
    new THREE.ShapeGeometry(scoreShape, 32),
    new THREE.MeshStandardMaterial({ color: '#414b57', metalness: 0.5, roughness: 0.8 })
  );
  score.rotation.x = -Math.PI / 2;
  score.position.y = 0.115;
  model.add(score);

  // the tear panel (slightly inset, so the line reads)
  const panel = new THREE.Mesh(
    new THREE.CircleGeometry(1, 32),
    new THREE.MeshStandardMaterial({ color: '#8a97a5', metalness: 0.85, roughness: 0.42 })
  );
  panel.rotation.x = -Math.PI / 2;
  panel.scale.set(0.90, 0.54, 1);
  panel.position.set(-0.16, 0.107, 0.62);
  model.add(panel);

  // the stay-on tab: a rounded plate with a hole near the rivet
  const tabShape = new THREE.Shape();
  tabShape.absarc(-0.40, 0, 0.40, Math.PI / 2, Math.PI * 1.5, false);
  tabShape.absarc(0.40, 0, 0.30, Math.PI * 1.5, Math.PI / 2, false);
  tabShape.closePath();
  const tabHole = new THREE.Path();
  tabHole.absarc(-0.32, 0, 0.16, 0, Math.PI * 2, true, 0);
  tabShape.holes.push(tabHole);
  const tabGeom = new THREE.ExtrudeGeometry(tabShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 24,
  });
  const tab = new THREE.Mesh(tabGeom, alu);
  tab.rotation.x = -Math.PI / 2;
  tab.position.set(-0.05, 0.155, 0.36);
  model.add(tab);

  // rivet
  const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.09, 24), aluDark);
  rivet.position.set(-0.37, 0.178, 0.36);
  model.add(rivet);

  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['history', 'litter', 'patent', 'lever', 'score', 'hinge', 'ecotab']) {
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
      model.rotation.set(0.10 + Math.sin(t * 0.4) * 0.05, 0.30 + Math.sin(t * 0.33) * 0.10, 0);
      model.position.y = 0.1;
    } else if (stage === 'close') {
      model.rotation.set(0.42, 0.16 + Math.sin(t * 0.25) * 0.05, 0.05);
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
