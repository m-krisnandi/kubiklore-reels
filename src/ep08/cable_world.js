import * as THREE from 'three';

const CABLE_R = 0.035;
const BEAD_X = 0.95;
const BEAD_R = 0.098;
const BEAD_LEN = 0.36;

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function radialBackdrop() {
  const W = 512;
  const c = canvas(W, W);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(W / 2, W * 0.42, W * 0.06, W / 2, W * 0.5, W * 0.62);
  grad.addColorStop(0, '#22303f');
  grad.addColorStop(0.55, '#121a25');
  grad.addColorStop(1, '#070a0f');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, W);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function labelFont(g, size) {
  g.font = `700 ${size}px "Helvetica Neue", Arial, sans-serif`;
}

function diagramBase() {
  const W = 900;
  const H = 1300;
  const c = canvas(W, H);
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#141d2b');
  bg.addColorStop(0.5, '#0e141d');
  bg.addColorStop(1, '#080b11');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  return { c, g };
}

function diagramNoise() {
  const { c, g } = diagramBase();
  const cy = 560;

  g.strokeStyle = 'rgba(238,244,251,0.9)';
  g.lineWidth = 12;
  g.beginPath();
  g.moveTo(40, cy);
  g.lineTo(860, cy);
  g.stroke();

  g.strokeStyle = 'rgba(120,200,255,0.9)';
  g.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    const x = 135 + i * 115;
    const r = 62 + i * 12;
    g.beginPath();
    g.arc(x, cy, r, -Math.PI * 0.74, -Math.PI * 0.26);
    g.stroke();
    g.beginPath();
    g.arc(x, cy, r, Math.PI * 0.26, Math.PI * 0.74);
    g.stroke();
  }

  g.fillStyle = '#20262f';
  g.strokeStyle = '#ffd75e';
  g.lineWidth = 7;
  g.beginPath();
  g.roundRect(600, cy - 76, 150, 152, 20);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffd75e';
  labelFont(g, 32);
  g.textAlign = 'center';
  g.fillText('BEAD', 675, cy + 12);

  g.fillStyle = '#eef4fb';
  labelFont(g, 34);
  g.textAlign = 'left';
  g.fillText('DEVICE', 40, cy - 150);
  g.textAlign = 'right';
  g.fillText('PLUG', 860, cy - 150);

  g.fillStyle = '#9fd0ff';
  labelFont(g, 34);
  g.textAlign = 'left';
  g.fillText('the cable radiates noise', 40, cy + 190);

  g.fillStyle = 'rgba(238,244,251,0.55)';
  labelFont(g, 27);
  g.fillText('radios · wifi · screens', 40, cy + 238);

  g.fillStyle = '#ffd75e';
  labelFont(g, 34);
  g.textAlign = 'center';
  g.fillText('noise stops here', 675, cy + 190);

  g.fillStyle = 'rgba(238,244,251,0.72)';
  labelFont(g, 30);
  g.fillText('a choke, not a filter', 675, cy + 240);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function diagramShield() {
  const { c, g } = diagramBase();
  const cy = 560;

  g.strokeStyle = 'rgba(238,244,251,0.95)';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(50, cy);
  g.lineTo(850, cy);
  g.stroke();

  g.strokeStyle = 'rgba(120,200,255,0.8)';
  g.lineWidth = 4;
  for (let x = 50; x < 850; x += 20) {
    g.beginPath();
    g.moveTo(x, cy - 44);
    g.lineTo(x + 20, cy + 44);
    g.stroke();
  }
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(50, cy - 44);
  g.lineTo(850, cy - 44);
  g.moveTo(50, cy + 44);
  g.lineTo(850, cy + 44);
  g.stroke();

  g.fillStyle = '#eef4fb';
  labelFont(g, 34);
  g.textAlign = 'left';
  g.fillText('DEVICE', 50, cy - 150);
  g.textAlign = 'right';
  g.fillText('PLUG', 850, cy - 150);

  g.fillStyle = '#eef4fb';
  labelFont(g, 40);
  g.textAlign = 'center';
  g.fillText('SHIELDING', 450, cy - 96);

  g.fillStyle = '#9fd0ff';
  labelFont(g, 30);
  g.fillText('the braid traps the noise inside', 450, cy + 190);

  g.fillStyle = '#ffd75e';
  labelFont(g, 34);
  g.fillText('no bead needed', 450, cy + 250);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildCableWorld() {
  const root = new THREE.Group();

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ map: radialBackdrop() })
  );
  backdrop.position.set(0, 0, -3.2);
  root.add(backdrop);

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(0.6, 1.6, 1.4);
  root.add(key);
  root.add(new THREE.AmbientLight(0xa9c2dd, 0.95));
  const rim = new THREE.DirectionalLight(0x8fc8ff, 2.2);
  rim.position.set(-1.4, -0.4, -1.2);
  root.add(rim);

  // Cable: a gentle sagging run along X.
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.95, 0.10, 0.0),
    new THREE.Vector3(-1.2, -0.02, 0.0),
    new THREE.Vector3(-0.2, 0.015, 0.0),
    new THREE.Vector3(0.55, -0.01, 0.0),
    new THREE.Vector3(1.35, 0.02, 0.0),
    new THREE.Vector3(1.72, 0.0, 0.0),
  ]);
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 220, CABLE_R, 20, false),
    new THREE.MeshStandardMaterial({ color: '#5a636f', roughness: 0.45, metalness: 0.18, metalness: 0.05 })
  );
  root.add(cable);

  // Plug
  const plug = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.11, 0.11),
    new THREE.MeshStandardMaterial({ color: '#c9ccd4', roughness: 0.34, metalness: 0.85 })
  );
  plug.add(body);
  const tip = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.062, 0.062),
    new THREE.MeshStandardMaterial({ color: '#e6e9ef', roughness: 0.28, metalness: 0.9 })
  );
  tip.position.x = 0.17;
  plug.add(tip);
  plug.position.set(1.58, 0.0, 0.0);
  root.add(plug);

  // Phone
  const phone = new THREE.Group();
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.86, 0.06),
    new THREE.MeshStandardMaterial({ color: '#171b22', roughness: 0.4, metalness: 0.4 })
  );
  phone.add(slab);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.8),
    new THREE.MeshBasicMaterial({ color: '#3d6385' })
  );
  screen.position.z = 0.032;
  phone.add(screen);
  phone.position.set(-2.16, 0.2, 0.0);
  phone.rotation.z = 0.12;
  root.add(phone);

  // Bead: plastic shell in two halves, ferrite ring inside.
  const shellMat = new THREE.MeshStandardMaterial({ color: '#464e5b', roughness: 0.44, metalness: 0.10 });
  const shellGeoTop = new THREE.CylinderGeometry(BEAD_R, BEAD_R, BEAD_LEN, 40, 1, true, 0, Math.PI);
  const shellGeoTBottom = shellGeoTop.clone();
  const shellTop = new THREE.Mesh(shellGeoTop, shellMat);
  const shellBottom = new THREE.Mesh(shellGeoTBottom, shellMat);
  shellTop.rotation.z = Math.PI / 2;
  shellBottom.rotation.z = Math.PI / 2;
  shellTop.rotation.x = Math.PI;
  const beadGroup = new THREE.Group();
  beadGroup.position.set(BEAD_X, 0.0, 0.0);
  beadGroup.add(shellTop, shellBottom);

  const capGeo = new THREE.RingGeometry(CABLE_R, BEAD_R, 40);
  const capMat = new THREE.MeshStandardMaterial({ color: '#5f6875', roughness: 0.6, side: THREE.DoubleSide });
  const capA = new THREE.Mesh(capGeo, capMat);
  capA.position.x = -BEAD_LEN / 2;
  capA.rotation.y = Math.PI / 2;
  const capB = capA.clone();
  capB.position.x = BEAD_LEN / 2;
  beadGroup.add(capA, capB);

  const ferriteMat = new THREE.MeshStandardMaterial({
    color: '#23262c',
    roughness: 0.55,
    metalness: 0.42,
  });
  const ferrite = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.072, BEAD_LEN - 0.02, 44, 1, false),
    ferriteMat
  );
  ferrite.rotation.z = Math.PI / 2;
  beadGroup.add(ferrite);

  const ferriteRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.012, 12, 48),
    new THREE.MeshBasicMaterial({ color: '#ffd75e', transparent: true, opacity: 0 })
  );
  ferriteRing.rotation.y = Math.PI / 2;
  ferriteRing.position.x = -BEAD_LEN / 2 - 0.005;
  beadGroup.add(ferriteRing);

  const bandMat = new THREE.MeshBasicMaterial({ color: '#ffd75e' });
  const bandA = new THREE.Mesh(new THREE.TorusGeometry(BEAD_R + 0.002, 0.004, 8, 44), bandMat);
  const bandB = bandA.clone();
  bandA.position.x = -BEAD_LEN / 2 + 0.012;
  bandB.position.x = BEAD_LEN / 2 - 0.012;
  bandA.rotation.y = Math.PI / 2;
  bandB.rotation.y = Math.PI / 2;
  beadGroup.add(bandA, bandB);

  const glowCanvas = canvas(128, 128);
  const gg = glowCanvas.getContext('2d');
  const ggrad = gg.createRadialGradient(64, 64, 2, 64, 64, 62);
  ggrad.addColorStop(0, 'rgba(255,180,90,0.95)');
  ggrad.addColorStop(0.45, 'rgba(255,140,50,0.45)');
  ggrad.addColorStop(1, 'rgba(255,120,40,0)');
  gg.fillStyle = ggrad;
  gg.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  const heatGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.42),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  heatGlow.position.set(0, 0, 0.08);
  beadGroup.add(heatGlow);

  root.add(beadGroup);

  // Noise pulses travelling toward the bead.
  const pulseMat = new THREE.MeshBasicMaterial({
    color: '#8fd4ff',
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
  });
  const pulses = [];
  for (let i = 0; i < 14; i++) {
    const p = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.004, 8, 36), pulseMat.clone());
    p.rotation.y = Math.PI / 2;
    root.add(p);
    pulses.push({ mesh: p, offset: i / 14 });
  }

  // Diagram planes
  const dNoise = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 1.62),
    new THREE.MeshBasicMaterial({ map: diagramNoise() })
  );
  dNoise.position.set(0, 0.24, -0.45);
  dNoise.visible = false;
  root.add(dNoise);

  const dShield = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 1.62),
    new THREE.MeshBasicMaterial({ map: diagramShield() })
  );
  dShield.position.copy(dNoise.position);
  dShield.visible = false;
  root.add(dShield);

  let stage = 'cable';
  let diagramKind = 'noise';

  function setStage(next) {
    stage = next;
    const diagram = stage === 'diagram';
    dNoise.visible = diagram && diagramKind === 'noise';
    dShield.visible = diagram && diagramKind === 'shield';
    cable.visible = !diagram;
    plug.visible = !diagram;
    phone.visible = !diagram;
    beadGroup.visible = !diagram;
    for (const p of pulses) p.mesh.visible = !diagram;
    backdrop.visible = !diagram;

    const open = stage === 'cutaway';
    shellTop.visible = true;
    shellBottom.visible = true;
    shellTop.position.y = open ? 0.11 : 0;
    shellBottom.position.y = open ? -0.11 : 0;
    capA.visible = !open;
    capB.visible = !open;
    bandA.visible = !open;
    bandB.visible = !open;
    ferrite.visible = open;
    ferriteRing.visible = false;
  }

  function setDiagram(kind) {
    diagramKind = kind;
    if (stage === 'diagram') setStage('diagram');
  }

  function update(t, shotIndex) {
    const flow = (t * 0.55) % 1;
    for (const p of pulses) {
      const u = (p.offset + flow) % 1;
      const x = -1.9 + u * 2.85;
      const hit = x > BEAD_X - BEAD_LEN / 2 - 0.02;
      const c = curve.getPoint(Math.min(0.999, Math.max(0.001, (x + 1.95) / 3.67)));
      p.mesh.position.set(c.x, c.y, c.z);
      const fade = hit ? Math.max(0, 1 - (x - (BEAD_X - BEAD_LEN / 2)) / 0.18) : 1;
      p.mesh.material.opacity = fade * (0.35 + 0.55 * Math.sin((u + p.offset) * Math.PI));
      p.mesh.scale.setScalar(0.85 + 0.25 * Math.sin(t * 6 + p.offset * 9));
    }

    const heatOn = shotIndex === 5 || shotIndex === 4;
    heatGlow.material.opacity = heatOn ? 0.30 + Math.sin(t * 2.6) * 0.10 : 0;
    ferriteRing.material.opacity = shotIndex === 1 || shotIndex === 5 || shotIndex === 8
      ? 0.4 + Math.sin(t * 3.2) * 0.25
      : 0;
  }

  setStage('cable');

  return {
    root,
    setStage,
    setDiagram,
    update,
    bead: beadGroup,
    pulses,
  };
}
