import * as THREE from 'three';

const WIN_W = 1.06;
const WIN_H = 1.42;
const WIN_R = 0.34;

function roundedShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function paneGeometry(w, h, r, holeR) {
  const shape = roundedShape(w, h, r);
  if (holeR) {
    const hole = new THREE.Path();
    hole.absarc(0, -h * 0.30, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  const geo = new THREE.ShapeGeometry(shape, 32);
  return geo;
}

function tex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function skyTexture() {
  const W = 1024;
  const H = 1024;
  const c = canvas(W, H);
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#14447e');
  grad.addColorStop(0.42, '#2f7ab8');
  grad.addColorStop(0.72, '#7fb2d6');
  grad.addColorStop(1, '#c3dcea');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  g.fillStyle = 'rgba(255,255,255,0.42)';
  for (const [cx, cy, r] of [[210, 720, 92], [300, 700, 130], [420, 740, 100], [700, 300, 70], [770, 270, 96]]) {
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

function frostTexture() {
  const S = 512;
  const c = canvas(S, S);
  const g = c.getContext('2d');
  g.clearRect(0, 0, S, S);
  const cx = S / 2;
  const cy = S / 2;

  const rg = g.createRadialGradient(cx, cy, 20, cx, cy, 240);
  rg.addColorStop(0, 'rgba(255,255,255,0)');
  rg.addColorStop(0.28, 'rgba(232,244,255,0.55)');
  rg.addColorStop(0.7, 'rgba(214,234,250,0.32)');
  rg.addColorStop(1, 'rgba(214,234,250,0)');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(cx, cy, 250, 0, Math.PI * 2);
  g.fill();

  for (let i = 0; i < 260; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 60 + Math.random() * 170;
    const len = 4 + Math.random() * 16;
    g.strokeStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.5})`;
    g.lineWidth = 1 + Math.random() * 1.6;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    g.lineTo(cx + Math.cos(a) * (r + len), cy + Math.sin(a) * (r + len));
    g.stroke();
  }
  return tex(c);
}

function airArrow(len = 0.5) {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.BoxGeometry(len, 0.035, 0.035),
    new THREE.MeshBasicMaterial({ color: '#8fe3ff' }),
  );
  g.add(shaft);
  const head = new THREE.Mesh(
    new THREE.ConeGeometry(0.06, 0.14, 4),
    new THREE.MeshBasicMaterial({ color: '#8fe3ff' }),
  );
  head.rotation.z = -Math.PI / 2;
  head.position.x = len / 2 + 0.06;
  g.add(head);
  return g;
}

export function buildWindowWorld() {
  const root = new THREE.Group();

  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ map: skyTexture() }),
  );
  sky.position.set(0, 1.25, -2.6);
  root.add(sky);

  const wing = new THREE.Group();
  const wingBody = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 0.16, 1.5),
    new THREE.MeshStandardMaterial({ color: '#c9d3dd', roughness: 0.5, metalness: 0.5 }),
  );
  wingBody.position.set(-1.4, -1.15, -2.1);
  wingBody.rotation.z = 0.06;
  wing.add(wingBody);
  const engine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.46, 1.15, 20),
    new THREE.MeshStandardMaterial({ color: '#b9c4cf', roughness: 0.45, metalness: 0.6 }),
  );
  engine.rotation.x = Math.PI / 2;
  engine.position.set(-1.9, -1.5, -1.9);
  wing.add(engine);
  root.add(wing);

  const wallShape = roundedShape(3.6, 4.6, 0.5);
  const holePath = roundedShape(WIN_W + 0.16, WIN_H + 0.16, WIN_R + 0.06);
  wallShape.holes.push(new THREE.Path(holePath.getPoints(48)));
  const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.16, bevelEnabled: false, curveSegments: 24 });
  const wall = new THREE.Mesh(
    wallGeo,
    new THREE.MeshStandardMaterial({ color: '#e9e4d8', roughness: 0.86 }),
  );
  wall.position.set(0, 0.2, -0.05);
  root.add(wall);

  const frameShape = roundedShape(WIN_W + 0.16, WIN_H + 0.16, WIN_R + 0.06);
  frameShape.holes.push(new THREE.Path(roundedShape(WIN_W, WIN_H, WIN_R).getPoints(48)));
  const frame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(frameShape, { depth: 0.1, bevelEnabled: false, curveSegments: 24 }),
    new THREE.MeshStandardMaterial({ color: '#2a2f38', roughness: 0.62 }),
  );
  frame.position.set(0, 0.2, 0.1);
  root.add(frame);

  const glassMat = () => new THREE.MeshPhysicalMaterial({
    color: '#dff0ff',
    transparent: true,
    opacity: 0.16,
    roughness: 0.08,
    metalness: 0,
    transmission: 0,
    side: THREE.DoubleSide,
  });

  const middleMat = new THREE.MeshPhysicalMaterial({
    color: '#bfe2f5',
    transparent: true,
    opacity: 0.24,
    roughness: 0.12,
    side: THREE.DoubleSide,
  });

  const solidMats = {
    scratch: new THREE.MeshStandardMaterial({ color: '#e2eef8', roughness: 0.28, metalness: 0.05, side: THREE.DoubleSide }),
    middle: new THREE.MeshStandardMaterial({ color: '#b7d8ef', roughness: 0.3, metalness: 0.05, side: THREE.DoubleSide }),
    outer: new THREE.MeshStandardMaterial({ color: '#8fc0e0', roughness: 0.32, metalness: 0.05, side: THREE.DoubleSide }),
  };
  const glassMats = {
    scratch: glassMat(),
    middle: middleMat,
    outer: glassMat(),
  };

  const scratch = new THREE.Mesh(paneGeometry(WIN_W, WIN_H, WIN_R), glassMats.scratch);
  scratch.position.set(0, 0.2, 0.02);
  root.add(scratch);

  const middle = new THREE.Mesh(paneGeometry(WIN_W, WIN_H, WIN_R, 0.017), glassMats.middle);
  middle.position.set(0, 0.2, -0.12);
  root.add(middle);

  const outer = new THREE.Mesh(paneGeometry(WIN_W, WIN_H, WIN_R), glassMats.outer);
  outer.position.set(0, 0.2, -0.26);
  root.add(outer);

  const holeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.017, 0.026, 24),
    new THREE.MeshBasicMaterial({ color: '#ffd75e', transparent: true, opacity: 0.95, side: THREE.DoubleSide }),
  );
  holeRing.position.set(0, 0.2 - WIN_H * 0.30, -0.11);
  root.add(holeRing);

  const holeDark = new THREE.Mesh(
    new THREE.CircleGeometry(0.0155, 20),
    new THREE.MeshBasicMaterial({ color: '#16222e', side: THREE.DoubleSide }),
  );
  holeDark.position.set(0, 0.2 - WIN_H * 0.30, -0.108);
  root.add(holeDark);

  const holeGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.05, 24),
    new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.3, side: THREE.DoubleSide }),
  );
  holeGlow.position.set(0, 0.2 - WIN_H * 0.30, -0.115);
  root.add(holeGlow);

  const frost = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.62),
    new THREE.MeshBasicMaterial({ map: frostTexture(), transparent: true, opacity: 0.0, side: THREE.DoubleSide }),
  );
  frost.position.set(0, 0.2 - WIN_H * 0.30, -0.115);
  root.add(frost);

  const arrows = new THREE.Group();
  const arrowY = 0.12 - WIN_H * 0.30 * 0.62;
  for (let i = 0; i < 3; i++) {
    const a = airArrow(0.26);
    a.position.set(0, arrowY, 0.66 - i * 0.22);
    a.rotation.y = Math.PI * 0.5;
    arrows.add(a);
  }
  arrows.visible = false;
  root.add(arrows);

  const diagram = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 1.62),
    new THREE.MeshBasicMaterial({ map: diagramTexture() }),
  );
  diagram.position.set(0, 0.30, -0.45);
  diagram.visible = false;
  root.add(diagram);

  const key = new THREE.DirectionalLight('#fff4e0', 2.0);
  key.position.set(1.6, 3.2, 3.0);
  root.add(key);

  const rim = new THREE.DirectionalLight('#bbe0ff', 1.1);
  rim.position.set(-2.2, 1.0, -1.6);
  root.add(rim);

  const cabin = new THREE.PointLight('#ffe7c4', 12, 6.5, 2.0);
  cabin.position.set(0.4, 0.9, 1.5);
  root.add(cabin);

  root.add(new THREE.HemisphereLight('#f2f6ff', '#2a2f38', 0.62));

  function setStage(stage) {
    diagram.visible = stage === 'diagram';
    if (stage === 'diagram') {
      wall.visible = false;
      frame.visible = false;
      sky.visible = false;
      wing.visible = false;
      arrows.visible = false;
      scratch.visible = false;
      middle.visible = false;
      outer.visible = false;
      holeRing.visible = false;
      holeGlow.visible = false;
      holeDark.visible = false;
      frost.visible = false;
      return;
    }
    scratch.visible = true;
    middle.visible = true;
    outer.visible = true;
    holeRing.visible = true;
    holeGlow.visible = true;
    frost.visible = true;

    const mats = stage === 'cutaway' ? solidMats : glassMats;
    scratch.material = mats.scratch;
    middle.material = mats.middle;
    outer.material = mats.outer;

    if (stage === 'cutaway') {
      for (const p of [scratch, middle, outer]) {
        p.scale.set(0.62, 0.62, 1);
        p.position.y = 0.12;
      }
      scratch.position.z = 0.32;
      middle.position.z = 0.0;
      outer.position.z = -0.32;
      wall.visible = false;
      frame.visible = false;
      sky.visible = false;
      wing.visible = false;
      arrows.visible = true;
    } else {
      for (const p of [scratch, middle, outer]) {
        p.scale.set(1, 1, 1);
        p.position.y = 0.2;
      }
      scratch.position.z = 0.02;
      middle.position.z = -0.12;
      outer.position.z = -0.26;
      wall.visible = true;
      frame.visible = true;
      sky.visible = true;
      wing.visible = true;
      arrows.visible = false;
    }
    holeDark.visible = stage !== 'cutaway';
    holeDark.position.z = middle.position.z - 0.004;
    holeRing.position.z = middle.position.z + 0.012;
    holeGlow.position.z = middle.position.z + 0.005;
    frost.position.z = middle.position.z + 0.005;
  }

  return {
    root,
    wall,
    frame,
    scratch,
    middle,
    outer,
    holeRing,
    holeGlow,
    holeDark,
    diagram,
    frost,
    arrows,
    sky,
    wing,
    setStage,
    holeY: 0.2 - WIN_H * 0.30,
  };
}

function diagramTexture() {
  const W = 900;
  const H = 1300;
  const c = canvas(W, H);
  const g = c.getContext('2d');

  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#111925');
  bg.addColorStop(1, '#0b1017');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  const bars = [
    { x: 250, w: 74, fill: '#cfe3f2', label: 'SCRATCH', sub: 'no load' },
    { x: 432, w: 74, fill: '#a9cfeb', label: 'MIDDLE', sub: 'spare' },
    { x: 614, w: 74, fill: '#7fb4dc', label: 'OUTER', sub: 'all the load' },
  ];

  for (const b of bars) {
    g.fillStyle = b.fill;
    g.fillRect(b.x, 230, b.w, 560);
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.fillRect(b.x, 230, 10, 560);
  }

  const holeY = 230 + 430;
  const holeX = 432 + 37;
  g.clearRect(holeX - 9, holeY - 9, 18, 18);
  g.fillStyle = '#111925';
  g.fillRect(holeX - 9, holeY - 9, 18, 18);
  g.strokeStyle = '#ffd75e';
  g.lineWidth = 5;
  g.strokeRect(holeX - 12, holeY - 12, 24, 24);

  g.strokeStyle = '#8fe3ff';
  g.lineWidth = 7;
  for (let i = 0; i < 3; i++) {
    const y = holeY - 60 + i * 60;
    g.beginPath();
    g.moveTo(120, y);
    g.lineTo(holeX - 26, y);
    g.stroke();
    g.beginPath();
    g.moveTo(holeX - 26, y);
    g.lineTo(holeX - 40, y - 11);
    g.lineTo(holeX - 40, y + 11);
    g.closePath();
    g.fillStyle = '#8fe3ff';
    g.fill();
  }

  g.fillStyle = '#eef4fb';
  g.font = '800 34px "Helvetica Neue", Arial, sans-serif';
  g.textAlign = 'center';
  g.fillText('CABIN', 150, 200);
  g.fillText('OUTSIDE', 780, 200);

  g.font = '800 30px "Helvetica Neue", Arial, sans-serif';
  for (const b of bars) {
    g.fillStyle = '#ffd75e';
    g.fillText(b.label, b.x + b.w / 2, 845);
    g.fillStyle = 'rgba(238,244,251,0.72)';
    g.font = '600 26px "Helvetica Neue", Arial, sans-serif';
    g.fillText(b.sub, b.x + b.w / 2, 882);
    g.font = '800 30px "Helvetica Neue", Arial, sans-serif';
  }

  g.fillStyle = 'rgba(238,244,251,0.8)';
  g.font = '700 28px "Helvetica Neue", Arial, sans-serif';
  g.textAlign = 'center';
  g.fillText('the hole is about 1 mm across', 450, 952);

  return tex(c);
}
