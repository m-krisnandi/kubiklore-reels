import * as THREE from 'three';

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.94)';
const DIM = 'rgba(232,240,250,0.58)';
const ACCENT = '#ffd75e';
const STEEL = '#b9c6d6';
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
  tex.anisotropy = 4;
  return tex;
}

function backdropTexture() {
  const W = 1024;
  const Hc = 512;
  const [c, g] = canvas(W, Hc);
  const grad = g.createLinearGradient(0, 0, 0, Hc);
  grad.addColorStop(0, '#1b222d');
  grad.addColorStop(0.5, '#101620');
  grad.addColorStop(1, '#080b10');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, Hc);
  // faint workbench grain
  for (let i = 0; i < 260; i++) {
    g.strokeStyle = `rgba(255,255,255,${0.008 + Math.random() * 0.02})`;
    g.beginPath();
    const y = Math.random() * Hc;
    g.moveTo(0, y);
    g.lineTo(W, y + (Math.random() - 0.5) * 18);
    g.stroke();
  }
  return toTexture(c);
}

function diagramTexture(mode) {
  const W = 900;
  const Hc = 1600;
  const [c, g] = canvas(W, Hc);

  const bg = g.createRadialGradient(450, 420, 60, 450, 620, 900);
  bg.addColorStop(0, '#1b2637');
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

  // a screw head seen from above, with its recess drawn as `shape`
  const headTop = (cx, cy, r, shape) => {
    g.save();
    const grad = g.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    grad.addColorStop(0, '#e6edf6');
    grad.addColorStop(0.6, '#a9b7c8');
    grad.addColorStop(1, '#5d6b7d');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = 3;
    g.stroke();

    // recess: dark cut-out
    g.fillStyle = '#20262f';
    g.strokeStyle = 'rgba(10,14,19,0.9)';
    g.lineWidth = 3;
    if (shape === 'slot') {
      g.beginPath();
      g.roundRect(cx - r * 0.78, cy - r * 0.10, r * 1.56, r * 0.20, 6);
      g.fill();
      g.stroke();
    } else if (shape === 'cross') {
      const arm = r * 0.80;
      const wide = r * 0.22;
      g.beginPath();
      g.roundRect(cx - arm, cy - wide / 2, arm * 2, wide, 5);
      g.roundRect(cx - wide / 2, cy - arm, wide, arm * 2, 5);
      g.fill();
      g.stroke();
      // tapered walls catching light
      g.strokeStyle = 'rgba(226,238,250,0.35)';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(cx - wide / 2, cy - arm);
      g.lineTo(cx + wide / 2, cy - arm);
      g.moveTo(cx - wide / 2, cy + arm);
      g.lineTo(cx + wide / 2, cy + arm);
      g.stroke();
    } else if (shape === 'pozidriv') {
      const arm = r * 0.80;
      const wide = r * 0.20;
      g.beginPath();
      g.roundRect(cx - arm, cy - wide / 2, arm * 2, wide, 4);
      g.roundRect(cx - wide / 2, cy - arm, wide, arm * 2, 4);
      g.fill();
      g.stroke();
      // the extra four thin lines of a Pozidriv
      g.strokeStyle = 'rgba(200,216,232,0.7)';
      g.lineWidth = 5;
      g.beginPath();
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        g.moveTo(cx + dx * wide * 0.75, cy + dy * wide * 0.75);
        g.lineTo(cx + dx * arm * 0.92, cy + dy * arm * 0.92);
      }
      g.stroke();
    }
    g.restore();
  };

  const driverSide = (x, y, len, angle, color = '#c5d2e2') => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.fillStyle = color;
    g.fillRect(-len / 2, -13, len, 26);
    g.fillStyle = '#8b98a9';
    g.beginPath();
    g.moveTo(len / 2, -13);
    g.lineTo(len / 2 + 46, -5);
    g.lineTo(len / 2 + 46, 5);
    g.lineTo(len / 2, 13);
    g.closePath();
    g.fill();
    g.restore();
  };

  if (mode === 'history') {
    title('BORN ON THE LINE', 'a 1930s answer to power tools');

    g.fillStyle = 'rgba(24,33,45,0.9)';
    g.strokeStyle = 'rgba(150,180,212,0.4)';
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(120, 260, 660, 470, 22);
    g.fill();
    g.stroke();

    label('1932', 450, 420, ACCENT, 110);
    label('patent filed', 450, 480, INK, 36);
    g.fillStyle = DIM;
    g.fillRect(200, 540, 500, 3);
    label('1936', 450, 640, ACCENT, 110);
    label('in Cadillac, then nearly every car', 450, 700, INK, 32);

    label('Slotted screws slipped. Assembly lines ran fast.', 450, 880, INK, 32);
    label('The cross promised grip.', 450, 966, ACCENT, 38);
    return toTexture(c);
  }

  if (mode === 'slot') {
    title('THE SLOT WAS THE PROBLEM', 'one open groove, two open ends');

    headTop(450, 470, 160, 'slot');
    label('slotted head, one groove', 450, 690, DIM, 28);

    arrow(240, 470, 110, 470, RED, 7);
    arrow(660, 470, 790, 470, RED, 7);
    label('out', 96, 440, RED, 28, 'right');
    label('out', 804, 440, RED, 28, 'left');

    label('Nothing holds the blade in line.', 450, 830, INK, 32);
    label('Every screw was a small gamble.', 450, 916, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'cross') {
    title('FOUR WALLS, NOT TWO', 'the cross cannot slide sideways');

    headTop(450, 430, 150, 'cross');
    label('Phillips head', 450, 640, DIM, 30);
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const dx = Math.cos(a) * 190;
      const dy = Math.sin(a) * 190;
      arrow(450 + dx * 0.7, 430 + dy * 0.7, 450 + dx, 430 + dy, ACCENT, 5);
    }

    label('Four arms lock the tip in the middle.', 450, 900, INK, 32);
    label('It centres itself.', 450, 986, ACCENT, 38);
    return toTexture(c);
  }

  if (mode === 'taper') {
    title('THE WALLS LEAN IN', 'a taper that pulls the bit home');

    // side section through the recess
    g.fillStyle = '#7d8b9c';
    g.beginPath();
    g.moveTo(130, 360);
    g.lineTo(770, 360);
    g.lineTo(770, 640);
    g.lineTo(130, 640);
    g.closePath();
    g.fill();

    g.fillStyle = '#151b24';
    g.beginPath();
    g.moveTo(300, 360);
    g.lineTo(600, 360);
    g.lineTo(560, 560);
    g.lineTo(340, 560);
    g.closePath();
    g.fill();

    g.strokeStyle = ACCENT;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(300, 360);
    g.lineTo(340, 560);
    g.moveTo(600, 360);
    g.lineTo(560, 560);
    g.stroke();

    arrow(450, 228, 450, 348, ACCENT, 8);
    label('push', 508, 290, ACCENT, 28, 'left');
    label('tip seats deeper as you push', 450, 700, INK, 30);
    label('friction builds on four faces', 450, 806, INK, 30);

    label('The cross grips by taper, not by lock.', 450, 930, ACCENT, 34);
    return toTexture(c);
  }

  if (mode === 'camout') {
    title('THEN IT CLIMBS OUT', 'too much torque, and the bit walks');

    headTop(450, 470, 170, 'cross');

    // the bit, seated at an angle: one arm in the cross, the shaft climbing away
    g.save();
    g.translate(450, 470);
    g.rotate(-0.52);
    g.fillStyle = '#dbe6f2';
    g.beginPath();
    g.roundRect(-40, -20, 330, 40, 10);
    g.fill();
    g.fillStyle = '#93a2b4';
    g.fillRect(-40, -20, 70, 40);
    g.strokeStyle = 'rgba(255,255,255,0.5)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-40, -14);
    g.lineTo(286, -14);
    g.stroke();
    g.restore();

    // lift arc
    g.strokeStyle = RED;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(450, 470, 250, -1.35, -0.62);
    g.stroke();
    arrow(355, 205, 300, 168, RED, 6);

    label('cam-out', 450, 830, RED, 40);
    label('The same taper that grips starts to lift.', 450, 930, INK, 30);
    return toTexture(c);
  }

  if (mode === 'line') {
    title('A SLIP THAT SAVED PARTS', 'the line needed a torque limit');

    // conveyor line with three screw stations
    g.strokeStyle = 'rgba(150,180,212,0.5)';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(80, 640);
    g.lineTo(820, 640);
    g.stroke();
    for (let i = 0; i < 3; i++) {
      const x = 220 + i * 230;
      g.fillStyle = i === 1 ? '#2b3a4c' : '#1f2b39';
      g.strokeStyle = 'rgba(160,192,224,0.6)';
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(x - 70, 520, 140, 120, 12);
      g.fill();
      g.stroke();
      headTop(x, 470, 46, 'cross');
    }
    arrow(120, 640, 200, 640, ACCENT, 7);
    arrow(740, 640, 810, 640, ACCENT, 7);
    label('line speed', 450, 720, DIM, 28);

    label('A driver that stalls at high torque', 450, 840, INK, 30);
    label('strips fewer threads than one that never stops.', 450, 896, INK, 30);
    label('The slip became a safety valve.', 450, 1000, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'spread') {
    title('ONE SHAPE, EVERYWHERE', 'licensed, copied, standardised');

    g.fillStyle = '#243447';
    g.strokeStyle = 'rgba(150,190,228,0.6)';
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(220, 280, 460, 150, 16);
    g.fill();
    g.stroke();
    label('Phillips Screw Co.', 450, 340, INK, 34);
    label('licensing the recess', 450, 390, DIM, 28);

    for (const [x, y] of [[180, 560], [380, 560], [580, 560], [780, 560], [280, 740], [480, 740], [680, 740]]) {
      arrow(450, 450, x, y - 46, 'rgba(255,215,94,0.45)', 4);
      headTop(x, y, 42, 'cross');
    }

    label('Mid-1930s: Cadillac. Soon: most carmakers.', 450, 880, INK, 28);
    label('By 1939, most screw makers were licensed.', 450, 936, DIM, 26);
    label('A shape anyone could copy.', 450, 1030, ACCENT, 36);
    return toTexture(c);
  }

  return toTexture(c);
}

export function buildScrewWorld() {
  const root = new THREE.Group();

  const model = new THREE.Group();
  root.add(model);

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 14),
    new THREE.MeshBasicMaterial({ map: backdropTexture() })
  );
  backdrop.position.set(0, 0, -2.2);
  model.add(backdrop);

  const steel = new THREE.MeshStandardMaterial({
    color: '#c9d4e2',
    metalness: 0.92,
    roughness: 0.26,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: '#1b212a',
    metalness: 0.5,
    roughness: 0.62,
  });
  const chrome = new THREE.MeshStandardMaterial({
    color: '#dbe6f2',
    metalness: 0.95,
    roughness: 0.16,
  });

  // screw head: a body plus a front plate with a real cross-shaped hole through it
  const H = 0.30;
  const R = 0.80;
  const PLATE = 0.11;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.94, H - PLATE, 72, 1, true), steel);
  body.rotation.x = Math.PI / 2;
  body.position.z = -H / 2 + (H - PLATE) / 2;
  model.add(body);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.99, 0.028, 12, 72), chrome);
  ring.position.z = H / 2;
  model.add(ring);

  const crossShape = new THREE.Shape();
  const armL = 0.58;
  const armW = 0.15;
  crossShape.moveTo(-armL, -armW);
  crossShape.lineTo(-armW, -armW);
  crossShape.lineTo(-armW, -armL);
  crossShape.lineTo(armW, -armL);
  crossShape.lineTo(armW, -armW);
  crossShape.lineTo(armL, -armW);
  crossShape.lineTo(armL, armW);
  crossShape.lineTo(armW, armW);
  crossShape.lineTo(armW, armL);
  crossShape.lineTo(-armW, armL);
  crossShape.lineTo(-armW, armW);
  crossShape.lineTo(-armL, armW);
  crossShape.closePath();

  const plateShape = new THREE.Shape();
  plateShape.absarc(0, 0, R, 0, Math.PI * 2, false);
  plateShape.holes.push(crossShape);

  const plate = new THREE.Mesh(
    new THREE.ExtrudeGeometry(plateShape, {
      depth: PLATE,
      bevelEnabled: true,
      bevelThickness: 0.030,
      bevelSize: 0.042,
      bevelSegments: 2,
      curveSegments: 48,
    }),
    steel
  );
  plate.position.z = H / 2 - PLATE;
  model.add(plate);

  // the dark floor of the recess, set back inside the hole
  const recess = new THREE.Mesh(new THREE.ExtrudeGeometry(crossShape, { depth: 0.02, bevelEnabled: false }), dark);
  recess.position.z = -0.02;
  model.add(recess);

  // shaft with a helical thread
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.20, 1.9, 32), steel);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = -H / 2 - 0.95;
  model.add(shaft);

  const threadPts = [];
  const turns = 9;
  for (let i = 0; i <= 220; i++) {
    const t = i / 220;
    const a = t * turns * Math.PI * 2;
    const z = -H / 2 - 0.12 - t * 1.55;
    const r = 0.27 - t * 0.06;
    threadPts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
  }
  const thread = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(threadPts), 400, 0.035, 6, false),
    steel
  );
  model.add(thread);

  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.42, 24), steel);
  tip.rotation.x = -Math.PI / 2;
  tip.position.z = -H / 2 - 1.9;
  model.add(tip);

  // the driver: shaft plus cross tip
  const driver = new THREE.Group();
  const dShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 3.4, 28), chrome);
  dShaft.rotation.x = Math.PI / 2;
  dShaft.position.z = 2.1;
  driver.add(dShaft);

  const dTipA = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.16, 0.52), chrome);
  const dTipB = dTipA.clone();
  dTipB.rotation.z = Math.PI / 2;
  for (const m of [dTipA, dTipB]) {
    m.position.z = 0.20;
    driver.add(m);
  }
  const dNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.18, 0.30, 24), chrome);
  dNeck.rotation.x = Math.PI / 2;
  dNeck.position.z = 0.52;
  driver.add(dNeck);
  model.add(driver);

  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['history', 'slot', 'cross', 'taper', 'camout', 'line', 'spread']) {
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
      model.rotation.set(-0.52 + Math.sin(t * 0.5) * 0.04, 0.30 + Math.sin(t * 0.38) * 0.10, 0.06);
      driver.rotation.set(-0.62, 0.24, 0.12);
      driver.position.set(0.95, 1.05 + Math.sin(t * 0.9) * 0.04, 1.05);
      driver.visible = false;
    } else if (stage === 'close') {
      model.rotation.set(-0.22, 0.20 + Math.sin(t * 0.3) * 0.05, 0.04);
      driver.rotation.set(-0.80, 0.18, 0.08);
      driver.position.set(0.30, 1.28 + Math.sin(t * 1.6) * 0.03, 1.15);
      driver.visible = false;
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
