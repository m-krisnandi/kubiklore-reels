import * as THREE from 'three';

// Built in centimetres. A 205/55 R16 tyre: 20.4 cm bore, 32 cm outer radius.
// The groove depth is exaggerated so the wear bar reads on camera; the card
// that follows states the true 1.6 mm.

const R_BORE = 20.4;
const R_CROWN = 28.8;
const R_NEW = 32.0;
const BAR_H = 0.64;
const BLOCKS = 60;
const TYRE_W = 20.0;
const TREAD_D = R_NEW - R_CROWN;
const GAP_ANGLE = Math.PI / BLOCKS;
// wear fraction at which the tread surface meets the top of the bar
const FLUSH_W = 1 - BAR_H / TREAD_D;

const FONT = '"Helvetica Neue", Arial, sans-serif';
const INK = 'rgba(232,240,250,0.90)';
const DIM = 'rgba(232,240,250,0.55)';
const ACCENT = '#ffd75e';
const WARN = '#ff8a5c';
const GOOD = '#9fe08a';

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

function arcText(g, text, radius, midAngle, size, color, spread) {
  const chars = [...text];
  const step = spread / Math.max(1, chars.length);
  let a = midAngle - (step * (chars.length - 1)) / 2;
  g.fillStyle = color;
  g.font = `700 ${size}px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const ch of chars) {
    g.save();
    g.translate(512 + Math.cos(a) * radius, 512 + Math.sin(a) * radius);
    g.rotate(a + Math.PI / 2);
    g.fillText(ch, 0, 0);
    g.restore();
    a += step;
  }
}

function sidewallTexture() {
  const [c, g] = canvas(1024, 1024);
  g.clearRect(0, 0, 1024, 1024);

  const ring = g.createRadialGradient(512, 512, 344, 512, 512, 512);
  ring.addColorStop(0, '#333941');
  ring.addColorStop(0.35, '#3a414a');
  ring.addColorStop(0.78, '#2b3138');
  ring.addColorStop(1, '#1d2126');
  g.fillStyle = ring;
  g.beginPath();
  g.arc(512, 512, 512, 0, Math.PI * 2);
  g.fill();

  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.arc(512, 512, 344, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = 'source-over';

  for (const [r, w, col] of [
    [352, 7, 'rgba(150,162,178,0.30)'],
    [374, 3, 'rgba(150,162,178,0.18)'],
    [500, 5, 'rgba(6,8,11,0.45)'],
  ]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.arc(512, 512, r, 0, Math.PI * 2);
    g.stroke();
  }

  arcText(g, 'KUBIKLORE', 448, -Math.PI / 2, 50, 'rgba(216,224,236,0.62)', 1.02);
  arcText(g, '205/55 R16 91V', 396, Math.PI / 2, 36, 'rgba(196,206,220,0.46)', 1.5);

  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    const x = 512 + Math.cos(a) * 462;
    const y = 512 + Math.sin(a) * 462;
    g.save();
    g.translate(x, y);
    g.rotate(a + Math.PI / 2);
    g.fillStyle = 'rgba(226,234,246,0.78)';
    g.beginPath();
    g.moveTo(0, -34);
    g.lineTo(20, 16);
    g.lineTo(-20, 16);
    g.closePath();
    g.fill();
    g.restore();
  }

  return toTexture(c);
}

// Cards are drawn on a 900x1600 canvas that covers the whole frame. Everything
// meaningful stays above y = 1040 so the burned-in caption never lands on it.
function diagramTexture(mode) {
  const W = 900;
  const H = 1600;
  const [c, g] = canvas(W, H);

  const bg = g.createRadialGradient(450, 560, 80, 450, 700, 900);
  bg.addColorStop(0, '#182029');
  bg.addColorStop(1, '#0b0f14');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  const title = (text, sub) => {
    g.fillStyle = ACCENT;
    g.font = `800 62px ${FONT}`;
    g.textAlign = 'left';
    g.fillText(text, 68, 150);
    g.fillStyle = DIM;
    g.font = `600 36px ${FONT}`;
    g.fillText(sub, 68, 204);
  };

  const label = (text, x, y, color, size = 34, align = 'left') => {
    g.fillStyle = color;
    g.font = `700 ${size}px ${FONT}`;
    g.textAlign = align;
    g.fillText(text, x, y);
  };

  const line = (x1, y1, x2, y2, color, w = 4) => {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };

  const dimV = (x, y1, y2, color) => {
    line(x, y1, x, y2, color, 3);
    for (const [y, dir] of [[y1, 1], [y2, -1]]) {
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(x, y + dir * 14);
      g.lineTo(x - 12, y + dir * 3);
      g.lineTo(x + 12, y + dir * 3);
      g.closePath();
      g.fill();
    }
  };

  // groove cross-section used by the bar / limit / sunk cards
  const section = (x0, y0, w, h, opts = {}) => {
    const left = x0 + w * 0.30;
    const right = x0 + w * 0.70;
    const floor = y0 + h;

    g.fillStyle = '#39404a';
    g.fillRect(x0, y0, w, h);
    g.fillStyle = '#535d6b';
    g.fillRect(x0, y0, w, 14);

    g.fillStyle = 'rgba(6,8,11,0.97)';
    g.fillRect(left, y0, right - left, h - 60);

    const floorTop = floor - 60;
    g.fillStyle = '#2b323a';
    g.fillRect(x0, floorTop, w, 60);

    if (opts.barProud) {
      g.fillStyle = ACCENT;
      g.fillRect(left, y0 - 46, right - left, 62);
    } else {
      g.fillStyle = opts.barColor || ACCENT;
      g.fillRect(left, floorTop - 62, right - left, 62);
    }

    if (opts.wornTo) {
      g.fillStyle = 'rgba(255,138,92,0.16)';
      g.fillRect(x0, y0, w, opts.wornTo - y0);
      g.setLineDash([12, 12]);
      g.strokeStyle = 'rgba(255,138,92,0.5)';
      g.lineWidth = 4;
      g.strokeRect(x0, y0 - 4, w, opts.wornTo - y0 + 8);
      g.setLineDash([]);
    }

    return { left, right, floor: floorTop };
  };

  if (mode === 'arrow') {
    title('THE ARROW', 'moulded into the sidewall');

    g.fillStyle = '#3b434d';
    g.fillRect(60, 280, 780, 700);
    g.fillStyle = '#5a6472';
    g.fillRect(60, 280, 780, 74);
    g.fillStyle = '#2f353d';
    for (let i = 0; i < 9; i++) g.fillRect(60 + i * 90, 354, 44, 30);

    g.fillStyle = 'rgba(6,8,11,0.97)';
    g.fillRect(430, 280, 150, 110);
    g.fillStyle = ACCENT;
    g.fillRect(430, 372, 150, 34);

    g.fillStyle = INK;
    g.beginPath();
    g.moveTo(505, 470);
    g.lineTo(570, 610);
    g.lineTo(440, 610);
    g.closePath();
    g.fill();

    label('TREAD', 88, 336, '#0d1219', 34);
    label('groove', 610, 320, INK, 32);
    label('wear bar', 610, 400, ACCENT, 32);
    label('the arrow', 180, 560, INK, 36);
    line(430, 640, 430, 430, 'rgba(255,215,94,0.6)', 4);
    label('sidewall', 180, 900, DIM, 32);
    return toTexture(c);
  }

  if (mode === 'bar' || mode === 'limit') {
    const worn = mode === 'limit';
    title(worn ? 'AT THE LIMIT' : 'THE BAR', worn ? 'tread level with the bar' : 'moulded 1.6 mm off the floor');

    if (worn) {
      const surface = 560;
      const floor = surface + 340;
      const barTop = floor - 62;

      g.fillStyle = '#4a535f';
      g.fillRect(90, surface - 8, 720, floor - surface + 8);

      g.fillStyle = WARN;
      g.fillRect(90 + 240, surface - 8, 240, floor - surface + 8);

      g.setLineDash([12, 10]);
      line(60, surface - 8, 840, surface - 8, 'rgba(255,138,92,0.85)', 4);
      g.setLineDash([]);

      label('tread surface', 60, surface - 40, WARN, 30);
      label('the bar is now the surface', 60, floor + 90, DIM, 30);
      label('REPLACE THE TYRE', 60, 1010, WARN, 42);
      return toTexture(c);
    }

    const s = section(90, 360, 720, 480, { barColor: ACCENT });
    dimV(746, s.floor - 62, s.floor, ACCENT);
    label('1.6 mm', 726, s.floor - 96, ACCENT, 38, 'right');
    label('groove floor', 60, s.floor + 130, DIM, 30);
    label('the last 1.6 mm of rubber', 60, 1010, INK, 36);
    return toTexture(c);
  }

  if (mode === 'sunk') {
    title('WHY IT SITS LOW', 'out of reach of the road');

    section(60, 300, 360, 520, { barProud: true });
    section(480, 300, 360, 520, {});

    g.strokeStyle = WARN;
    g.lineWidth = 10;
    line(120, 360, 360, 760, WARN, 10);
    line(360, 360, 120, 760, WARN, 10);

    label('STANDS PROUD', 240, 900, WARN, 30, 'center');
    label('the road shaves it off', 240, 946, 'rgba(255,138,92,0.72)', 26, 'center');
    label('SUNK IN THE GROOVE', 660, 900, GOOD, 30, 'center');
    label('it survives the road', 660, 946, 'rgba(159,224,138,0.78)', 26, 'center');

    label('the bar has to outlive the tread', 60, 1010, INK, 32);
    return toTexture(c);
  }

  title('FOUR, NOT ONE', 'every indicator reads the same');

  g.fillStyle = '#3b434d';
  g.beginPath();
  g.arc(450, 608, 292, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#0b0f14';
  g.beginPath();
  g.arc(450, 608, 154, 0, Math.PI * 2);
  g.fill();

  for (let i = 0; i < 4; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 2;
    g.save();
    g.translate(450 + Math.cos(a) * 252, 608 + Math.sin(a) * 252);
    g.rotate(a + Math.PI / 2);
    g.fillStyle = ACCENT;
    g.beginPath();
    g.moveTo(0, -48);
    g.lineTo(34, 30);
    g.lineTo(-34, 30);
    g.closePath();
    g.fill();
    g.restore();

    g.fillStyle = INK;
    g.font = `800 40px ${FONT}`;
    g.textAlign = 'center';
    g.fillText(String(i + 1), 450 + Math.cos(a) * 344, 608 + Math.sin(a) * 344 + 14);
  }

  label('find one of these four', 60, 1030, INK, 36);
  return toTexture(c);
}

export function buildTyreWorld() {
  const root = new THREE.Group();
  const tyre = new THREE.Group();
  root.add(tyre);

  const rubber = new THREE.MeshStandardMaterial({
    color: '#2c323a',
    roughness: 0.88,
    metalness: 0.05,
  });
  const rubberDark = new THREE.MeshStandardMaterial({
    color: '#1b1f24',
    roughness: 0.95,
    metalness: 0.03,
  });

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(R_CROWN, R_CROWN, TYRE_W, 96, 1, true),
    rubberDark
  );
  tyre.add(crown);

  const bore = new THREE.Mesh(
    new THREE.CylinderGeometry(R_BORE, R_BORE, TYRE_W * 0.9, 64, 1, true),
    new THREE.MeshStandardMaterial({
      color: '#12151a',
      roughness: 1,
      metalness: 0,
      side: THREE.BackSide,
    })
  );
  tyre.add(bore);

  const sideDecal = new THREE.Mesh(
    new THREE.CircleGeometry(R_CROWN + 0.2, 96),
    new THREE.MeshStandardMaterial({
      map: sidewallTexture(),
      transparent: true,
      roughness: 0.85,
      metalness: 0.06,
    })
  );
  sideDecal.rotation.x = -Math.PI / 2;
  sideDecal.position.y = TYRE_W / 2 + 0.02;
  tyre.add(sideDecal);

  const wallBottom = new THREE.Mesh(
    new THREE.CircleGeometry(R_CROWN + 0.2, 96),
    new THREE.MeshStandardMaterial({ color: '#20252b', roughness: 0.9, metalness: 0.04 })
  );
  wallBottom.rotation.x = Math.PI / 2;
  wallBottom.position.y = -TYRE_W / 2 - 0.02;
  tyre.add(wallBottom);

  // tread: each station is two blocks with a circumferential groove between them
  const blocks = [];
  const tangW = ((2 * Math.PI * (R_CROWN + TREAD_D / 2)) / BLOCKS) * 0.8;
  const halfW = TYRE_W * 0.44;
  const blockGeo = new THREE.BoxGeometry(tangW, halfW, 1);
  for (let i = 0; i < BLOCKS; i++) {
    const a = (i * Math.PI * 2) / BLOCKS;
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(blockGeo, rubber);
      m.rotation.y = a;
      m.position.y = side * (halfW / 2 + 0.5);
      tyre.add(m);
      blocks.push({ mesh: m, a });
    }
  }

  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, TYRE_W * 0.66, BAR_H),
    new THREE.MeshStandardMaterial({
      color: '#7d8896',
      emissive: new THREE.Color('#ffd75e'),
      emissiveIntensity: 0.22,
      roughness: 0.5,
      metalness: 0.2,
    })
  );
  const barR = R_CROWN + BAR_H / 2 - 0.04;
  bar.position.set(Math.sin(GAP_ANGLE) * barR, 0, Math.cos(GAP_ANGLE) * barR);
  bar.rotation.y = GAP_ANGLE;
  tyre.add(bar);

  const cards = new THREE.Group();
  root.add(cards);
  const cardGeo = new THREE.PlaneGeometry(1, 1);
  const cardMeshes = {};
  for (const mode of ['arrow', 'bar', 'limit', 'sunk', 'four']) {
    const mesh = new THREE.Mesh(
      cardGeo,
      new THREE.MeshBasicMaterial({ map: diagramTexture(mode), depthWrite: false, depthTest: false })
    );
    mesh.visible = false;
    mesh.renderOrder = 10;
    cards.add(mesh);
    cardMeshes[mode] = mesh;
  }

  const CARD_FOR = { arrow: 'arrow', bar: 'bar', limit: 'limit', flush: 'limit', sunk: 'sunk', four: 'four' };

  let stage = 'hero';
  let stageTime = 0;
  let lastT = 0;
  let spin = 0;
  const tmp = new THREE.Vector3();

  function setStage(next) {
    if (next !== stage) {
      stage = next;
      stageTime = 0;
    }
  }

  function setWear(w) {
    const depth = Math.max(0.001, TREAD_D * (1 - w));
    for (const b of blocks) {
      b.mesh.scale.z = depth;
      const r = R_CROWN + depth / 2;
      b.mesh.position.x = Math.sin(b.a) * r;
      b.mesh.position.z = Math.cos(b.a) * r;
    }
    const near = Math.max(0, Math.min(1, (TREAD_D - depth) / (TREAD_D - BAR_H)));
    bar.material.emissiveIntensity = 0.3 + near * 0.6;
  }

  function update(t, shot, camera) {
    const dt = Math.max(0, Math.min(0.2, t - lastT));
    lastT = t;
    stageTime += dt;

    let target = 0;
    if (stage === 'wear') target = Math.min(FLUSH_W, stageTime / 2.4);
    else if (stage === 'flush' || stage === 'sunk' || stage === 'four') target = FLUSH_W;
    setWear(target);

    if (stage === 'hero') spin += dt * 0.14;
    tyre.rotation.y = spin;

    const mode = CARD_FOR[stage];
    tyre.visible = !mode;
    for (const [key, mesh] of Object.entries(cardMeshes)) mesh.visible = key === mode;

    if (mode && camera) {
      const dist = 34;
      tmp.subVectors(new THREE.Vector3(0, 0, 0), camera.position).normalize();
      cards.position.copy(camera.position).addScaledVector(tmp, dist);
      const h = 2 * dist * Math.tan((camera.fov * Math.PI) / 360) * 0.99;
      cards.scale.set(h * camera.aspect, h, 1);
      cards.lookAt(camera.position);
    }
  }

  setWear(0);
  return { root, setStage, update };
}
