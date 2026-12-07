import * as THREE from 'three';

// Rear window in decimetres: 66 cm wide, 34 cm tall, a gentle compound curve.
const WIN_W = 6.6;
const WIN_H = 3.4;
const LINES = 12;
const BUS_X = WIN_W / 2 - 0.12;

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.94)';
const DIM = 'rgba(232,240,250,0.58)';
const ACCENT = '#ffd75e';
const ICE = '#a9d8ff';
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

function frostTexture() {
  const S = 512;
  const [c, g] = canvas(S, S);
  g.clearRect(0, 0, S, S);
  // fine crystalline speckle, denser at the edges
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * S;
    const y = Math.random() * S;
    const edge = Math.max(Math.abs(x - S / 2) / (S / 2), Math.abs(y - S / 2) / (S / 2));
    if (Math.random() > 0.30 + edge * 0.75) continue;
    const r = 1 + Math.random() * 4;
    g.fillStyle = `rgba(226,242,255,${0.10 + Math.random() * 0.26})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 140; i++) {
    const x = Math.random() * S;
    const y = Math.random() * S;
    g.strokeStyle = 'rgba(238,249,255,0.20)';
    g.lineWidth = 1.4;
    const a = Math.random() * Math.PI;
    const len = 12 + Math.random() * 40;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  return toTexture(c);
}

function backdropTexture() {
  const W = 1024;
  const Hc = 512;
  const [c, g] = canvas(W, Hc);
  const grad = g.createLinearGradient(0, 0, 0, Hc);
  grad.addColorStop(0, '#141a24');
  grad.addColorStop(0.55, '#0d1219');
  grad.addColorStop(1, '#070a0f');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, Hc);
  // rear seats silhouette, softly
  g.fillStyle = 'rgba(30,38,50,0.85)';
  g.beginPath();
  g.moveTo(0, Hc);
  g.lineTo(0, 330);
  g.quadraticCurveTo(150, 250, 330, 300);
  g.quadraticCurveTo(512, 340, 700, 296);
  g.quadraticCurveTo(880, 252, 1024, 320);
  g.lineTo(1024, Hc);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(22,29,39,0.9)';
  g.fillRect(0, 400, W, 112);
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

  // a rear window seen from behind, with the defroster grid
  const windowFrame = (cx, cy, w, h, opts = {}) => {
    const { lines = 8, bus = true, glow = null, cold = false, broken = -1 } = opts;
    const r = 34;
    g.save();
    g.beginPath();
    g.moveTo(cx - w / 2 + r, cy - h / 2);
    g.lineTo(cx + w / 2 - r, cy - h / 2);
    g.quadraticCurveTo(cx + w / 2, cy - h / 2, cx + w / 2, cy - h / 2 + r);
    g.lineTo(cx + w / 2, cy + h / 2 - r);
    g.quadraticCurveTo(cx + w / 2, cy + h / 2, cx + w / 2 - r, cy + h / 2);
    g.lineTo(cx - w / 2 + r, cy + h / 2);
    g.quadraticCurveTo(cx - w / 2, cy + h / 2, cx - w / 2, cy + h / 2 - r);
    g.lineTo(cx - w / 2, cy - h / 2 + r);
    g.quadraticCurveTo(cx - w / 2, cy - h / 2, cx - w / 2 + r, cy - h / 2);
    g.closePath();

    const glass = g.createLinearGradient(cx, cy - h / 2, cx, cy + h / 2);
    if (cold) {
      glass.addColorStop(0, 'rgba(176,214,246,0.30)');
      glass.addColorStop(0.5, 'rgba(126,168,206,0.20)');
      glass.addColorStop(1, 'rgba(90,128,166,0.16)');
    } else {
      glass.addColorStop(0, 'rgba(72,110,150,0.20)');
      glass.addColorStop(0.5, 'rgba(46,78,112,0.14)');
      glass.addColorStop(1, 'rgba(26,44,66,0.18)');
    }
    g.fillStyle = glass;
    g.fill();
    g.strokeStyle = 'rgba(150,186,222,0.55)';
    g.lineWidth = 5;
    g.stroke();
    g.clip();

    // grid
    const top = cy - h / 2 + 34;
    const bot = cy + h / 2 - 34;
    for (let i = 0; i < lines; i++) {
      const y = top + ((bot - top) * i) / (lines - 1);
      g.strokeStyle = i === broken ? 'rgba(255,122,99,0.9)' : 'rgba(246,196,110,0.85)';
      g.lineWidth = 6;
      g.beginPath();
      if (i === broken) {
        g.moveTo(cx - w / 2 + 20, y);
        g.lineTo(cx - 30, y);
        g.moveTo(cx + 40, y);
        g.lineTo(cx + w / 2 - 20, y);
      } else {
        g.moveTo(cx - w / 2 + 20, y);
        g.lineTo(cx + w / 2 - 20, y);
      }
      g.stroke();
    }
    if (bus) {
      g.strokeStyle = 'rgba(246,196,110,0.95)';
      g.lineWidth = 14;
      g.beginPath();
      g.moveTo(cx - w / 2 + 30, top - 10);
      g.lineTo(cx - w / 2 + 30, bot + 10);
      g.moveTo(cx + w / 2 - 30, top - 10);
      g.lineTo(cx + w / 2 - 30, bot + 10);
      g.stroke();
    }
    if (glow) {
      g.fillStyle = glow;
      g.fillRect(cx - w / 2, cy - h / 2, w, h);
    }
    g.restore();
  };

  if (mode === 'wires') {
    title('WIRES IN THE GLASS', 'a silver paste, fired into the surface');

    // cross-section: glass slab with a printed trace on top
    g.fillStyle = 'rgba(96,150,190,0.28)';
    g.fillRect(80, 430, 740, 190);
    g.strokeStyle = 'rgba(170,212,244,0.75)';
    g.lineWidth = 5;
    g.strokeRect(80, 430, 740, 190);
    label('glass', 450, 540, 'rgba(196,226,248,0.8)', 36);

    g.fillStyle = '#e8b661';
    g.beginPath();
    g.moveTo(150, 430);
    g.lineTo(750, 430);
    g.lineTo(750, 398);
    g.quadraticCurveTo(450, 372, 150, 398);
    g.closePath();
    g.fill();

    arrow(450, 250, 450, 370, ACCENT, 7);
    label('printed trace', 450, 232, ACCENT, 34);
    label('metal in a glassy binder', 450, 726, DIM, 30);

    label('Bonded to the pane, not glued on top.', 450, 850, INK, 32);
    label('It never needs replacing.', 450, 940, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'heat') {
    title('CURRENT MAKES HEAT', 'twelve wires = one resistor');

    windowFrame(450, 500, 690, 470, { lines: 9, glow: 'rgba(255,170,60,0.10)' });
    label('+ 12 V', 190, 258, ACCENT, 30, 'left');
    label('−', 706, 258, DIM, 34, 'left');

    label('Every line is a heating element.', 450, 880, INK, 32);
    label('Warm glass, dry glass.', 450, 960, ACCENT, 38);
    return toTexture(c);
  }

  if (mode === 'clear') {
    title('FROST LOSES', 'warmth spreads from each wire');
    windowFrame(450, 500, 690, 470, { lines: 9, cold: false });
    // frost on the left half, clearing from the lines
    g.save();
    g.beginPath();
    g.rect(140, 250, 300, 440);
    g.clip();
    for (let i = 0; i < 2200; i++) {
      const x = 140 + Math.random() * 300;
      const y = 255 + Math.random() * 430;
      g.fillStyle = `rgba(226,242,255,${0.10 + Math.random() * 0.22})`;
      g.beginPath();
      g.arc(x, y, 1.5 + Math.random() * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    label('ice', 250, 236, ICE, 32);
    label('clear', 680, 236, ACCENT, 32);
    label('A few minutes, no fan, no scraping.', 450, 880, INK, 32);
    label('The wires do the work.', 450, 960, ACCENT, 38);
    return toTexture(c);
  }

  if (mode === 'bus') {
    title('TWO BUS BARS', 'thick bands carry the current');

    windowFrame(450, 500, 690, 470, { lines: 9, bus: true });
    label('12 V in', 108, 240, ACCENT, 30, 'left');
    label('ground', 792, 240, DIM, 30, 'right');

    label('Each line bridges the two bands.', 450, 880, INK, 32);
    label('One supply, twelve wires.', 450, 962, ACCENT, 38);
    return toTexture(c);
  }

  if (mode === 'antenna') {
    title('THE SAME GRID IS AN EAR', 'FM rides on the defroster lines');

    windowFrame(450, 500, 690, 470, { lines: 9 });

    // broadcast waves arriving from the left
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = `rgba(169,216,255,${0.72 - i * 0.14})`;
      g.lineWidth = 5;
      g.beginPath();
      g.arc(60, 470, 90 + i * 44, -0.9, 0.9);
      g.stroke();
    }
    label('radio', 60, 470, ICE, 30);

    label('An antenna is metal the right length.', 450, 880, INK, 32);
    label('A window grid is a lot of metal.', 450, 962, ACCENT, 38);
    return toTexture(c);
  }

  if (mode === 'split') {
    title('ONE WIRE, TWO JOBS', 'a module sorts heat from signal');

    // module block
    g.fillStyle = '#243447';
    g.strokeStyle = 'rgba(150,190,228,0.7)';
    g.lineWidth = 5;
    g.beginPath();
    g.roundRect(330, 430, 240, 150, 18);
    g.fill();
    g.stroke();
    label('filter', 450, 496, ACCENT, 38);
    label('module', 450, 542, DIM, 28);

    arrow(450, 380, 450, 424, ACCENT, 6);
    label('defroster grid', 450, 360, INK, 30);
    arrow(300, 505, 210, 505, ACCENT, 6);
    label('12 V', 196, 476, ACCENT, 30, 'right');
    arrow(600, 505, 690, 505, ICE, 6);
    label('coax', 704, 476, ICE, 30, 'left');

    label('It blocks DC, passes radio.', 450, 860, INK, 32);
    label('Heat and signal share one pane.', 450, 946, ACCENT, 36);
    return toTexture(c);
  }

  if (mode === 'damage') {
    title('ONE BREAK, TWO LOSSES', 'a broken trace is a dead heater and a deaf radio');

    windowFrame(450, 500, 690, 470, { lines: 9, broken: 4 });
    label('heat stops here', 450, 238, REDL, 30);
    arrow(300, 500, 406, 500, REDL, 6);
    label('radio fades', 450, 862, ICE, 28);

    label('Repair kits paint a new trace.', 450, 950, DIM, 30);
    label('Tint film can blind it too.', 450, 1006, ACCENT, 34);
    return toTexture(c);
  }

  return toTexture(c);
}

export function buildWindowWorld() {
  const root = new THREE.Group();

  const model = new THREE.Group();
  root.add(model);

  // dark cabin behind the glass so the traces read
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(WIN_W * 1.9, WIN_H * 2.1),
    new THREE.MeshBasicMaterial({ map: backdropTexture() })
  );
  backdrop.position.set(0, 0, -0.9);
  model.add(backdrop);

  // the glass: a gently curved pane
  const glassGeo = new THREE.PlaneGeometry(WIN_W, WIN_H, 40, 20);
  const gpos = glassGeo.attributes.position;
  for (let i = 0; i < gpos.count; i++) {
    const x = gpos.getX(i);
    const y = gpos.getY(i);
    const nx = x / (WIN_W / 2);
    const ny = y / (WIN_H / 2);
    gpos.setZ(i, -0.26 * nx * nx - 0.05 * ny * ny);
  }
  glassGeo.computeVertexNormals();

  const glass = new THREE.Mesh(
    glassGeo,
    new THREE.MeshPhysicalMaterial({
      color: '#8fb4d2',
      metalness: 0.0,
      roughness: 0.06,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  model.add(glass);

  // outer gasket
  const gasketMat = new THREE.MeshStandardMaterial({ color: '#15181e', roughness: 0.75, metalness: 0.1 });
  const gasket = new THREE.Mesh(new THREE.TorusGeometry(0, 0, 2, 2), gasketMat);
  gasket.visible = false;
  model.add(gasket);

  const frameShape = new THREE.Group();
  const edgeGeo = new THREE.BoxGeometry(WIN_W + 0.22, 0.16, 0.16);
  const top = new THREE.Mesh(edgeGeo, gasketMat);
  top.position.set(0, WIN_H / 2 + 0.03, -0.30);
  frameShape.add(top);
  const bottom = top.clone();
  bottom.position.y = -WIN_H / 2 - 0.03;
  frameShape.add(bottom);
  const sideGeo = new THREE.BoxGeometry(0.16, WIN_H + 0.22, 0.16);
  const left = new THREE.Mesh(sideGeo, gasketMat);
  left.position.set(-WIN_W / 2 - 0.03, 0, -0.30);
  frameShape.add(left);
  const right = left.clone();
  right.position.x = WIN_W / 2 + 0.03;
  frameShape.add(right);
  model.add(frameShape);

  // the traces: thin wires across the pane, laid just in front of the glass
  const traceMat = new THREE.MeshStandardMaterial({
    color: '#c8934a',
    metalness: 0.55,
    roughness: 0.42,
    emissive: new THREE.Color('#ff9a34'),
    emissiveIntensity: 0,
  });
  const traces = [];
  const traceGeo = new THREE.BoxGeometry(WIN_W - 0.5, 0.026, 0.012);
  for (let i = 0; i < LINES; i++) {
    const y = -WIN_H / 2 + 0.30 + ((WIN_H - 0.60) * i) / (LINES - 1);
    const nx = 0;
    const z = -0.26 * nx * nx - 0.05 * (y / (WIN_H / 2)) ** 2;
    const m = new THREE.Mesh(traceGeo, traceMat);
    m.position.set(0, y, z + 0.028);
    model.add(m);
    traces.push(m);
  }

  // two bus bars down the sides
  const busMat = new THREE.MeshStandardMaterial({
    color: '#d9a557',
    metalness: 0.6,
    roughness: 0.38,
    emissive: new THREE.Color('#ff9a34'),
    emissiveIntensity: 0,
  });
  const busGeo = new THREE.BoxGeometry(0.075, WIN_H - 0.52, 0.02);
  for (const sx of [-BUS_X, BUS_X]) {
    const b = new THREE.Mesh(busGeo, busMat);
    b.position.set(sx, 0, -0.055);
    model.add(b);
  }

  // antenna module on the top edge, with a coax lead
  const moduleMat = new THREE.MeshStandardMaterial({ color: '#2b3644', metalness: 0.4, roughness: 0.55 });
  const module = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.16), moduleMat);
  module.position.set(1.9, WIN_H / 2 - 0.30, 0.10);
  model.add(module);

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 12, 12),
    new THREE.MeshStandardMaterial({
      color: '#ffd75e',
      emissive: new THREE.Color('#ffb23a'),
      emissiveIntensity: 2.2,
      roughness: 0.4,
    })
  );
  led.position.set(1.68, WIN_H / 2 - 0.30, 0.19);
  model.add(led);

  const coaxPts = [
    new THREE.Vector3(1.62, WIN_H / 2 - 0.30, 0.10),
    new THREE.Vector3(1.9, WIN_H / 2 + 0.30, 0.02),
    new THREE.Vector3(2.6, WIN_H / 2 + 0.34, -0.10),
  ];
  const coax = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coaxPts), 32, 0.022, 8, false),
    new THREE.MeshStandardMaterial({ color: '#0d1015', roughness: 0.8 })
  );
  model.add(coax);

  // frost layer over the pane
  const frost = new THREE.Mesh(
    new THREE.PlaneGeometry(WIN_W - 0.16, WIN_H - 0.16),
    new THREE.MeshBasicMaterial({
      map: frostTexture(),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  frost.position.z = 0.05;
  model.add(frost);

  // amber glow that blooms around the grid when it heats
  const glowMat = new THREE.MeshBasicMaterial({
    color: '#ff9a34',
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W + 1.6, WIN_H + 1.2), glowMat);
  glow.position.z = -0.5;
  model.add(glow);

  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['wires', 'heat', 'clear', 'bus', 'antenna', 'split', 'damage']) {
    const mesh = new THREE.Mesh(
      cardGeo,
      new THREE.MeshBasicMaterial({ map: diagramTexture(mode), depthWrite: false, depthTest: false })
    );
    mesh.visible = false;
    mesh.renderOrder = 10;
    cards.add(mesh);
    cardMeshes[mode] = mesh;
  }

  let stage = 'glass';
  const tmp = new THREE.Vector3();

  function setStage(next) {
    stage = next;
  }

  function update(t) {
    const cardMode = cardMeshes[stage] ? stage : null;
    model.visible = !cardMode;
    for (const [key, mesh] of Object.entries(cardMeshes)) mesh.visible = key === cardMode;

    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);

    if (stage === 'close') {
      model.rotation.y = 0.20 + Math.sin(t * 0.4) * 0.04;
      model.rotation.x = 0.04;
      model.position.set(0, 0.02, 0);
      frost.material.opacity = 0;
      traceMat.emissiveIntensity = 0.55 + pulse * 0.40;
      busMat.emissiveIntensity = 0.45;
      glowMat.opacity = 0.05 + pulse * 0.05;
    } else {
      model.rotation.y = 0.16 + Math.sin(t * 0.45) * 0.10;
      model.rotation.x = 0.02 + Math.sin(t * 0.7) * 0.03;
      model.position.set(0, 0.02, 0);
      frost.material.opacity = 0.40;
      traceMat.emissiveIntensity = 0.10 + pulse * 0.04;
      busMat.emissiveIntensity = 0.08;
      glowMat.opacity = 0;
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
