import * as THREE from 'three';

// Centimetres-ish. A standard ballpoint cap: 0.9 radius, 5 tall, vent ~0.36 radius.
const CAP_R = 0.9;
const CAP_H = 5.0;
const CAP_TOP = CAP_H / 2;
const VENT_R = 0.36;

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.90)';
const DIM = 'rgba(232,240,250,0.55)';
const ACCENT = '#ffd75e';
const PLASTIC = '#243453';
const PLASTIC_LIGHT = '#3a4f7a';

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

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function diagramTexture(mode) {
  const W = 900;
  const Hc = 1600;
  const [c, g] = canvas(W, Hc);

  const bg = g.createRadialGradient(450, 560, 80, 450, 700, 900);
  bg.addColorStop(0, '#182233');
  bg.addColorStop(1, '#0a0e15');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, Hc);

  // Keep every card's content above the caption band (bottom ~34% of frame).
  g.translate(450, 0);
  g.scale(0.82, 0.82);
  g.translate(-450, 0);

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

  const arrow = (x1, y1, x2, y2, color, w = 8) => {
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
    g.lineTo(x2 - 24 * Math.cos(a - 0.42), y2 - 24 * Math.sin(a - 0.42));
    g.lineTo(x2 - 24 * Math.cos(a + 0.42), y2 - 24 * Math.sin(a + 0.42));
    g.closePath();
    g.fill();
  };

  // A windpipe seen in section: two soft walls narrowing at the larynx.
  const throat = () => {
    g.strokeStyle = 'rgba(120,160,205,0.55)';
    g.lineWidth = 26;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(150, 400);
    g.bezierCurveTo(190, 640, 210, 820, 210, 1160);
    g.stroke();
    g.beginPath();
    g.moveTo(760, 400);
    g.bezierCurveTo(720, 640, 700, 820, 700, 1160);
    g.stroke();

    g.fillStyle = 'rgba(120,160,205,0.07)';
    g.beginPath();
    g.moveTo(150, 400);
    g.bezierCurveTo(190, 640, 210, 820, 210, 1160);
    g.lineTo(700, 1160);
    g.bezierCurveTo(700, 820, 720, 640, 760, 400);
    g.closePath();
    g.fill();
  };

  const capShape = (x, y, w, h, color) => {
    g.fillStyle = color;
    roundRect(g, x, y, w, h, Math.min(70, h / 2));
    g.fill();
  };

  if (mode === 'airway') {
    title('THE AIRWAY', 'a ventilated cap, lodged');
    throat();
    capShape(275, 700, 360, 170, PLASTIC_LIGHT);
    g.fillStyle = '#0a0e15';
    g.beginPath();
    g.arc(455, 785, 34, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = ACCENT;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(455, 785, 34, 0, Math.PI * 2);
    g.stroke();
    arrow(390, 560, 390, 680, 'rgba(255,215,94,0.95)');
    arrow(520, 560, 520, 680, 'rgba(255,215,94,0.95)');
    arrow(455, 900, 455, 1010, 'rgba(255,215,94,0.95)');
    text('air still moves', 455, 1080, ACCENT, 40, 'center');
    text('the cap is stuck, the airway is not', 68, 1290, INK, 32);
    return toTexture(c);
  }

  if (mode === 'solid') {
    title('A SOLID CAP', 'it seals the tube');
    throat();
    capShape(275, 700, 360, 170, '#5d6470');
    arrow(390, 560, 390, 660, 'rgba(120,140,165,0.55)');
    arrow(520, 560, 520, 660, 'rgba(120,140,165,0.55)');

    g.strokeStyle = '#ff6b57';
    g.lineWidth = 16;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(310, 715);
    g.lineTo(600, 855);
    g.moveTo(600, 715);
    g.lineTo(310, 855);
    g.stroke();

    text('no air, no time', 455, 1080, '#ff9d8d', 42, 'center');
    text('this is what the hole prevents', 68, 1290, INK, 32);
    return toTexture(c);
  }

  if (mode === 'standard') {
    title('THE RULE', 'caps for writing instruments');

    g.strokeStyle = 'rgba(255,215,94,0.85)';
    g.lineWidth = 5;
    roundRect(g, 68, 300, 764, 250, 26);
    g.stroke();
    text('ISO 11540', 100, 400, ACCENT, 74);
    text('caps that reduce the risk of asphyxiation', 100, 470, INK, 30);

    text('every cap must do ONE of these:', 68, 650, INK, 34);

    g.fillStyle = 'rgba(255,215,94,0.12)';
    roundRect(g, 68, 720, 764, 150, 20);
    g.fill();
    text('1  it lets air through', 100, 782, ACCENT, 40);
    text('a vent, minimum 8 litres a minute', 100, 836, DIM, 28);

    g.fillStyle = 'rgba(120,160,205,0.10)';
    roundRect(g, 68, 900, 764, 150, 20);
    g.fill();
    text('2  or it is too big to swallow', 100, 962, '#9fc6f2', 40);
    text('wide enough to fail the 16 mm gauge', 100, 1016, DIM, 28);

    text('children up to 14 are the reason', 68, 1220, INK, 32);
    return toTexture(c);
  }

  if (mode === 'numbers') {
    title('THE VENT', 'what the hole has to pass');

    const stat = (y, big, sub) => {
      g.fillStyle = 'rgba(255,255,255,0.045)';
      roundRect(g, 68, y, 764, 200, 22);
      g.fill();
      text(big, 104, y + 104, ACCENT, 78);
      text(sub, 104, y + 162, DIM, 30);
    };

    stat(280, '8 l/min', 'minimum air flow, at 1.33 kPa');
    stat(510, '3.4 mm\u00B2', 'one orifice is enough \u2014 about 2 mm across');
    stat(740, '16 mm', 'the gauge a cap must fail to skip venting');

    text('ISO 11540 \u00A74.3, measured at room', 68, 1030, INK, 30);
    text('temperature with a pressure drop', 68, 1074, INK, 30);
    text('no greater than 1.33 kPa', 68, 1118, INK, 30);

    text('the hole is sized to a lung, not a pen', 68, 1260, DIM, 30);
    return toTexture(c);
  }

  if (mode === 'vacuum') {
    title('THE SECOND JOB', 'a sealed cap is a pump');

    g.fillStyle = PLASTIC_LIGHT;
    roundRect(g, 330, 330, 240, 330, 26);
    g.fill();

    g.fillStyle = '#9aa7b8';
    g.beginPath();
    g.moveTo(400, 660);
    g.lineTo(500, 660);
    g.lineTo(462, 900);
    g.lineTo(438, 900);
    g.closePath();
    g.fill();

    g.fillStyle = '#0b1018';
    g.fillRect(446, 900, 8, 70);

    arrow(455, 1010, 455, 700, 'rgba(255,107,87,0.9)', 7);
    text('ink pulled up', 560, 860, '#ff9d8d', 32);
    text('pull the cap with no air path', 455, 1120, INK, 36, 'center');
    text('and the vacuum drags ink out of the feed', 68, 1230, DIM, 30);
    return toTexture(c);
  }

  if (mode === 'side') {
    title('THE VENT', 'not always on top');

    g.fillStyle = PLASTIC_LIGHT;
    roundRect(g, 300, 330, 300, 620, 34);
    g.fill();

    g.fillStyle = '#0a0e15';
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(360 + i * 60, 400, 13, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.arc(360 + i * 60, 880, 13, 0, Math.PI * 2);
      g.fill();
    }

    g.fillStyle = '#c9d3df';
    roundRect(g, 590, 430, 26, 380, 12);
    g.fill();
    g.beginPath();
    g.moveTo(590, 810);
    g.lineTo(616, 810);
    g.lineTo(640, 850);
    g.lineTo(566, 850);
    g.closePath();
    g.fill();

    arrow(240, 470, 340, 470, 'rgba(255,215,94,0.9)');
    arrow(240, 840, 340, 840, 'rgba(255,215,94,0.9)');

    text('a ring of pinholes, or a slot under the clip', 68, 1060, INK, 32);
    text('same job, same standard', 68, 1130, ACCENT, 38);
    return toTexture(c);
  }

  // gauge
  title('TOO BIG TO SWALLOW', 'then no vent is required');

  g.strokeStyle = '#c9d3df';
  g.lineWidth = 34;
  g.beginPath();
  g.ellipse(450, 620, 240, 90, 0, 0, Math.PI * 2);
  g.stroke();

  g.fillStyle = PLASTIC_LIGHT;
  roundRect(g, 330, 360, 240, 250, 24);
  g.fill();

  arrow(450, 300, 450, 350, 'rgba(255,215,94,0.9)');
  text('16 mm ring gauge', 450, 810, ACCENT, 40, 'center');
  text('if the cap cannot drop through,', 68, 930, INK, 34);
  text('it cannot block a small airway', 68, 984, INK, 34);
  text('the fat cap in the top pocket needs no hole', 68, 1120, DIM, 30);
  return toTexture(c);
}

export function buildPenWorld() {
  const root = new THREE.Group();
  const model = new THREE.Group();
  root.add(model);

  const plastic = new THREE.MeshStandardMaterial({
    color: PLASTIC,
    roughness: 0.34,
    metalness: 0.08,
  });
  const plasticLight = new THREE.MeshStandardMaterial({
    color: PLASTIC_LIGHT,
    roughness: 0.3,
    metalness: 0.06,
  });
  const rubber = new THREE.MeshStandardMaterial({ color: '#151a24', roughness: 0.78, metalness: 0.02 });
  const steel = new THREE.MeshStandardMaterial({ color: '#c9d3df', roughness: 0.26, metalness: 0.92 });
  const gold = new THREE.MeshStandardMaterial({ color: '#d8b26a', roughness: 0.3, metalness: 0.95 });
  const dark = new THREE.MeshStandardMaterial({ color: '#04060a', roughness: 0.9, metalness: 0.0, side: THREE.DoubleSide });

  // ---- cap ----
  const cap = new THREE.Group();
  cap.position.set(-1.1, 0.2, 0);
  cap.rotation.x = 0.45;
  cap.rotation.z = 0.05;
  model.add(cap);

  const wall = new THREE.Mesh(new THREE.CylinderGeometry(CAP_R, CAP_R, CAP_H, 96, 1, true), plastic);
  cap.add(wall);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(CAP_R, 0.055, 10, 96), plasticLight);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = -CAP_TOP + 0.05;
  cap.add(collar);

  const top = new THREE.Mesh(new THREE.RingGeometry(VENT_R, CAP_R, 96), plastic);
  top.rotation.x = -Math.PI / 2;
  top.position.y = CAP_TOP;
  cap.add(top);

  const lip = new THREE.Mesh(new THREE.TorusGeometry(VENT_R + 0.02, 0.045, 8, 64), plasticLight);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = CAP_TOP + 0.01;
  cap.add(lip);

  const bore = new THREE.Mesh(new THREE.CylinderGeometry(VENT_R, VENT_R, 1.9, 48, 1, true), dark);
  bore.position.y = CAP_TOP - 0.95;
  cap.add(bore);

  const boreFloor = new THREE.Mesh(new THREE.CircleGeometry(VENT_R, 48), dark);
  boreFloor.rotation.x = -Math.PI / 2;
  boreFloor.position.y = CAP_TOP - 1.85;
  cap.add(boreFloor);

  // clip
  const clip = new THREE.Group();
  clip.position.set(CAP_R + 0.02, 0.35, 0);
  const clipBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 3.5, 0.34), plasticLight);
  clipBody.position.y = 0.3;
  clip.add(clipBody);
  const clipFoot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.5, 0.34), plasticLight);
  clipFoot.position.set(0, 1.9, 0);
  clip.add(clipFoot);
  cap.add(clip);

  // ---- pen ----
  const pen = new THREE.Group();
  pen.position.set(1.45, -1.1, -1.9);
  pen.rotation.z = -0.24;
  pen.rotation.y = -0.22;
  model.add(pen);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 7.2, 64), plastic);
  barrel.position.y = -3.6;
  pen.add(barrel);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.5, 64), plasticLight);
  tail.position.y = -7.45;
  pen.add(tail);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.34, 1.4, 64), rubber);
  grip.position.y = 0.15;
  pen.add(grip);

  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 0.5, 48), steel);
  shoulder.position.y = 1.1;
  pen.add(shoulder);

  const nib = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.02, 1.0, 32), steel);
  nib.position.y = 1.85;
  pen.add(nib);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), gold);
  tip.position.y = 2.36;
  pen.add(tip);

  // ---- glow on the vent ----
  const glowMat = new THREE.MeshBasicMaterial({
    color: '#ffd75e',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(VENT_R + 0.06, 0.05, 8, 64), glowMat);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = CAP_TOP + 0.02;
  glowRing.renderOrder = 3;
  cap.add(glowRing);

  const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(VENT_R + 0.55, 48), glowMat.clone());
  glowDisc.rotation.x = -Math.PI / 2;
  glowDisc.position.y = CAP_TOP + 0.09;
  glowDisc.renderOrder = 2;
  cap.add(glowDisc);

  // ---- cards ----
  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['airway', 'solid', 'standard', 'numbers', 'vacuum', 'side', 'gauge']) {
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
  let spin = 0;
  let lastT = 0;
  const tmp = new THREE.Vector3();

  function setStage(next) {
    stage = next;
  }

  function update(t) {
    const dt = Math.max(0, Math.min(0.2, t - lastT));
    lastT = t;

    const cardMode = cardMeshes[stage] ? stage : null;
    model.visible = !cardMode;
    for (const [key, mesh] of Object.entries(cardMeshes)) mesh.visible = key === cardMode;

    if (stage === 'hero') spin += dt * 0.22;
    else if (stage === 'close') spin += dt * 0.05;
    cap.rotation.y = spin;

    const pulse = 0.5 + 0.5 * Math.sin(t * 3.0);
    glowMat.opacity = stage === 'close' ? 0.5 + pulse * 0.35 : 0.16 + pulse * 0.1;
    glowDisc.material.opacity = stage === 'close' ? 0.12 + pulse * 0.1 : 0;
    glowRing.visible = stage === 'close';
    glowDisc.visible = stage === 'close';
  }

  function placeCards(camera) {
    tmp.subVectors(new THREE.Vector3(0, 0, 0), camera.position).normalize();
    cards.position.copy(camera.position).addScaledVector(tmp, 34);
    const h = 2 * 34 * Math.tan((camera.fov * Math.PI) / 360) * 0.99;
    cards.scale.set(h * camera.aspect, h, 1);
    cards.lookAt(camera.position);
  }

  return { root, setStage, update, placeCards };
}
