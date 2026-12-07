import * as THREE from 'three';

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.94)';
const DIM = 'rgba(232,240,250,0.58)';
const ACCENT = '#ffd75e';
const ICE = '#a9d8ff';
const RED = '#ff8a70';
const COFFEE = '#c8874f';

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
  grad.addColorStop(0, '#2a2018');
  grad.addColorStop(0.55, '#16110d');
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
  bg.addColorStop(0, '#241d2c');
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

  // the lid from above: big sip hole at the front, tiny vent behind
  const lidTop = (cx, cy, r, opts = {}) => {
    const { vent = true, ventOpen = true, sip = true, steam = false, dimple = false } = opts;
    const grad = g.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r);
    grad.addColorStop(0, '#f2f2ee');
    grad.addColorStop(0.7, '#d8d8d2');
    grad.addColorStop(1, '#a9aaa4');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(cx, cy, r, r * 0.86, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.lineWidth = 4;
    g.stroke();

    // raised rim
    g.strokeStyle = 'rgba(160,162,156,0.55)';
    g.lineWidth = 7;
    g.beginPath();
    g.ellipse(cx, cy, r * 0.86, r * 0.74, 0, 0, Math.PI * 2);
    g.stroke();

    if (sip) {
      g.fillStyle = '#16181c';
      g.beginPath();
      g.ellipse(cx, cy + r * 0.52, r * 0.26, r * 0.15, 0, 0, Math.PI * 2);
      g.fill();
    }
    if (vent) {
      g.fillStyle = ventOpen ? '#16181c' : '#7c7f7a';
      g.beginPath();
      g.arc(cx - r * 0.02, cy - r * 0.30, ventOpen ? 11 : 9, 0, Math.PI * 2);
      g.fill();
    }
    if (dimple) {
      g.strokeStyle = 'rgba(120,124,130,0.85)';
      g.lineWidth = 5;
      g.beginPath();
      g.ellipse(cx, cy, r * 0.55, r * 0.44, 0, 0, Math.PI * 2);
      g.stroke();
    }
    if (steam) {
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = `rgba(230,242,255,${0.30 - i * 0.05})`;
        g.lineWidth = 5;
        g.beginPath();
        const x = cx - 60 + i * 40;
        g.moveTo(x, cy - r * 0.32);
        g.bezierCurveTo(x + 26, cy - r * 0.6, x - 26, cy - r * 0.8, x + 6, cy - r * 1.03);
        g.stroke();
      }
    }
  };

  if (mode === 'port') {
    title('THE PORT', 'one hole drinks, one hole breathes');

    lidTop(450, 520, 230, {});
    label('sip hole', 640, 800, INK, 30, 'left');
    arrow(620, 790, 520, 730, DIM, 4);
    label('air vent', 236, 380, ACCENT, 30, 'right');
    arrow(258, 392, 420, 440, ACCENT, 4);

    label('The tiny one is a pressure port.', 450, 930, INK, 32);
    label('Without it, nothing pours.', 450, 1010, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'vacuum') {
    title('YOUR LIPS MAKE A SEAL', 'a lid you can suck shut');

    g.fillStyle = '#dcdcd6';
    g.beginPath();
    g.ellipse(450, 430, 210, 80, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#b9977a';
    g.beginPath();
    g.ellipse(450, 470, 120, 46, 0, 0, Math.PI * 2);
    g.fill();
    label('seal', 450, 300, DIM, 30);

    // cup below, and vacuum arrows pulling inward
    g.strokeStyle = 'rgba(210,220,232,0.6)';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(260, 560);
    g.lineTo(330, 900);
    g.moveTo(640, 560);
    g.lineTo(570, 900);
    g.stroke();
    arrow(360, 700, 430, 700, RED, 6);
    arrow(540, 700, 470, 700, RED, 6);
    label('vacuum', 450, 960, RED, 34);

    label('Liquid leaving pulls the pressure down.', 450, 1060, INK, 30);
    return toTexture(c);
  }

  if (mode === 'airin') {
    title('IN AND OUT AT ONCE', 'two paths through one lid');

    lidTop(450, 470, 220, {});
    arrow(430, 430, 430, 250, ICE, 7);
    label('air in', 470, 240, ICE, 32, 'left');
    arrow(450, 620, 450, 800, ACCENT, 7);
    label('coffee out', 500, 830, ACCENT, 32, 'left');

    label('The vent replaces what you drink.', 450, 950, INK, 32);
    label('The flow stays steady.', 450, 1030, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'glug') {
    title('SEAL THE VENT', 'and the pour turns to glugs');

    lidTop(450, 470, 220, { ventOpen: false });
    label('vent blocked', 450, 760, RED, 30);

    // flow trace: steady, then stuttering
    g.strokeStyle = ACCENT;
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(120, 940);
    g.lineTo(360, 940);
    g.stroke();
    g.strokeStyle = RED;
    g.beginPath();
    g.moveTo(400, 940);
    for (let i = 0; i < 10; i++) {
      const x = 400 + i * 38;
      g.lineTo(x, 940 + (i % 2 === 0 ? -46 : 46));
    }
    g.stroke();
    label('steady', 230, 1010, ACCENT, 26);
    label('glug', 590, 1010, RED, 26);

    label('Air has to fight past the coffee.', 450, 1100, INK, 30);
    return toTexture(c);
  }

  if (mode === 'steam') {
    title('IT VENTS STEAM TOO', 'a lid that does not balloon');

    lidTop(450, 540, 220, { steam: true });
    label('steam', 300, 300, ICE, 30);

    label('Hot drink pushes vapour up.', 450, 960, INK, 30);
    label('The port lets it leave.', 450, 1040, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'can') {
    title('THE SAME TRICK, OLDER', 'two holes in a juice can');

    // top of a can, two punched holes
    g.fillStyle = '#b9c2cc';
    g.beginPath();
    g.ellipse(450, 500, 270, 190, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#7d8794';
    g.beginPath();
    g.ellipse(450, 500, 232, 156, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#12151a';
    g.beginPath();
    g.arc(330, 500, 22, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(570, 500, 22, 0, Math.PI * 2);
    g.fill();

    arrow(330, 560, 330, 660, ACCENT, 6);
    label('pour', 330, 700, ACCENT, 28);
    arrow(570, 430, 570, 520, ICE, 6);
    label('air in', 524, 424, ICE, 26, 'right');

    label('Punch a second hole and it drains.', 450, 830, INK, 30);
    label('Same physics, no patent.', 450, 930, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'history') {
    title('A LID WITH A PORT', 'Solo Traveler, 1984');

    g.fillStyle = 'rgba(24,33,45,0.9)';
    g.strokeStyle = 'rgba(150,180,212,0.4)';
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(120, 260, 660, 420, 22);
    g.fill();
    g.stroke();

    label('1984', 450, 400, ACCENT, 96);
    label('Solo Cup Company', 450, 462, INK, 32);
    label('Traveler lid', 450, 514, DIM, 30);

    g.fillStyle = DIM;
    g.font = `italic 600 27px ${FONT}`;
    g.textAlign = 'center';
    g.fillText('"a vent hole ... to enable air to flow', 450, 600, 780);
    g.fillText('into the cup as the user drinks"', 450, 640, 780);

    label('The vent became part of the mould.', 450, 860, INK, 30);
    label('Every lid after it copied the idea.', 450, 960, ACCENT, 34);
    return toTexture(c);
  }

  return toTexture(c);
}

export function buildLidWorld() {
  const root = new THREE.Group();

  const model = new THREE.Group();
  root.add(model);

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 14),
    new THREE.MeshBasicMaterial({ map: backdropTexture() })
  );
  backdrop.position.set(0, 0, -3.0);
  model.add(backdrop);

  const plastic = new THREE.MeshStandardMaterial({
    color: '#dfe2da',
    metalness: 0.0,
    roughness: 0.45,
  });
  const coffeeMat = new THREE.MeshStandardMaterial({
    color: '#2b1a10',
    metalness: 0.1,
    roughness: 0.28,
  });
  const dark = new THREE.MeshStandardMaterial({ color: '#0d0f12', roughness: 0.9 });

  // the lid: a disc with two real holes, extruded
  const R = 2.0;
  const TH = 0.16;
  const lidShape = new THREE.Shape();
  lidShape.absarc(0, 0, R, 0, Math.PI * 2, false);

  const sipHole = new THREE.Path();
  sipHole.absellipse(0, -1.05, 0.52, 0.30, 0, Math.PI * 2, false, 0);
  lidShape.holes.push(sipHole);

  const ventHole = new THREE.Path();
  ventHole.absarc(0, 0.62, 0.055, 0, Math.PI * 2, false);
  lidShape.holes.push(ventHole);

  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: TH,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.035,
    bevelSegments: 2,
    curveSegments: 40,
  });
  const lid = new THREE.Mesh(lidGeo, plastic);
  lid.rotation.x = -Math.PI / 2;
  lid.position.y = 0.70;
  model.add(lid);

  // raised drinking rim around the sip hole
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.06, 12, 48), plastic);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1, 1, 0.55);
  rim.position.set(0, 0.875, 1.02);
  model.add(rim);

  // two moulded steps in the lid face
  for (const rr of [1.30, 0.95]) {
    const step = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.022, 8, 64), plastic);
    step.rotation.x = Math.PI / 2;
    step.position.set(0, 0.862, 0);
    model.add(step);
  }

  // the cup below
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.96, R * 0.62, 3.0, 64, 1, false), plastic);
  cup.position.y = -0.82;
  cup.material = new THREE.MeshStandardMaterial({ color: '#e4e2da', roughness: 0.6, side: THREE.DoubleSide });
  model.add(cup);

  const coffee = new THREE.Mesh(new THREE.CircleGeometry(R * 0.9, 48), coffeeMat);
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = -0.15;
  model.add(coffee);

  // a dark disc under the holes so they read as openings
  const holeShadow = new THREE.Mesh(new THREE.CircleGeometry(R * 0.85, 48), dark);
  holeShadow.rotation.x = -Math.PI / 2;
  holeShadow.position.y = 0.695;
  model.add(holeShadow);

  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['port', 'vacuum', 'airin', 'glug', 'steam', 'can', 'history']) {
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
      model.rotation.set(0.30 + Math.sin(t * 0.4) * 0.05, 0.20 + Math.sin(t * 0.33) * 0.12, 0);
      model.position.y = -0.2;
    } else if (stage === 'close') {
      model.rotation.set(0.46, 0.10 + Math.sin(t * 0.25) * 0.04, 0);
      model.position.y = -0.1;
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
