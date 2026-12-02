import * as THREE from 'three';

const PANEL_W = 1.60;
const PANEL_H = 1.00;
const CAVITY_Z = -0.52;

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function meshAlphaTexture() {
  const c = canvas(256, 256);
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#000000';
  const cell = 16;
  const r = 5.4;
  for (let y = cell / 2; y < 256; y += cell) {
    for (let x = cell / 2; x < 256; x += cell) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

function glowTexture(inner, outer) {
  const c = canvas(256, 256);
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 4, 128, 128, 126);
  grd.addColorStop(0, inner);
  grd.addColorStop(0.45, outer);
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function ratioTexture() {
  const c = canvas(1024, 1280);
  const g = c.getContext('2d');
  g.fillStyle = '#0e141d';
  g.fillRect(0, 0, 1024, 1280);
  g.textAlign = 'center';

  g.fillStyle = '#ffd75e';
  g.font = '700 46px system-ui, sans-serif';
  g.fillText('ONE WAVE', 512, 74);

  // 12.2 cm microwave wave
  g.strokeStyle = '#ffd75e';
  g.lineWidth = 10;
  g.lineCap = 'round';
  g.beginPath();
  const x0 = 70;
  const x1 = 954;
  for (let x = x0; x <= x1; x++) {
    const p = (x - x0) / (x1 - x0);
    const y = 186 + Math.sin(p * Math.PI * 2) * 68;
    if (x === x0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.stroke();
  g.fillStyle = '#fff6df';
  g.font = '800 42px system-ui, sans-serif';
  g.fillText('12.2 cm', 512, 300);

  // divider
  g.strokeStyle = 'rgba(255,255,255,0.14)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(80, 372);
  g.lineTo(944, 372);
  g.stroke();

  // the hole, drawn to the same horizontal scale
  g.fillStyle = '#8fb2d6';
  g.font = '700 46px system-ui, sans-serif';
  g.fillText('ONE HOLE', 512, 456);

  g.fillStyle = '#060a10';
  g.beginPath();
  g.arc(512, 596, 84, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#ffd75e';
  g.lineWidth = 8;
  g.beginPath();
  g.arc(512, 596, 84, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#fff6df';
  g.font = '800 42px system-ui, sans-serif';
  g.fillText('2 mm', 512, 744);

  return new THREE.CanvasTexture(c);
}

function foodTexture() {
  const c = canvas(512, 512);
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(256, 256, 20, 256, 256, 300);
  grd.addColorStop(0, '#ffd7a0');
  grd.addColorStop(0.45, '#e8a25f');
  grd.addColorStop(1, '#7a4a26');
  g.fillStyle = grd;
  g.fillRect(0, 0, 512, 512);
  g.globalAlpha = 0.25;
  for (let i = 0; i < 90; i++) {
    g.fillStyle = i % 2 ? '#b06a34' : '#ffe2bb';
    g.beginPath();
    g.arc(Math.random() * 512, Math.random() * 512, 3 + Math.random() * 12, 0, Math.PI * 2);
    g.fill();
  }
  return new THREE.CanvasTexture(c);
}

function waveCurve(amplitude, length, cycles, phase, z, segments = 200) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const p = i / segments;
    pts.push(
      new THREE.Vector3(
        (p - 0.5) * length,
        Math.sin(p * Math.PI * 2 * cycles + phase) * amplitude,
        z
      )
    );
  }
  return new THREE.CatmullRomCurve3(pts);
}

export function buildMeshWorld() {
  const root = new THREE.Group();

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: '#0b1119' })
  );
  backdrop.position.z = -3.2;
  root.add(backdrop);

  root.add(new THREE.AmbientLight(0xa7c0dc, 0.85));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(1.1, 1.6, 1.9);
  root.add(key);
  const rim = new THREE.DirectionalLight(0xffc07a, 1.7);
  rim.position.set(-1.3, -0.5, -1.2);
  root.add(rim);

  const steel = new THREE.MeshStandardMaterial({
    color: '#93a3b6',
    roughness: 0.42,
    metalness: 0.86,
    side: THREE.DoubleSide,
  });
  const steelDark = new THREE.MeshStandardMaterial({
    color: '#39424e',
    roughness: 0.55,
    metalness: 0.7,
  });
  const gold = new THREE.MeshBasicMaterial({ color: '#ffd75e' });

  // ---- Door: frame + perforated panel ----
  const door = new THREE.Group();

  const alpha = meshAlphaTexture();
  alpha.repeat.set(9, 5.7);
  const meshMat = new THREE.MeshStandardMaterial({
    color: '#a9b8c8',
    roughness: 0.38,
    metalness: 0.9,
    alphaMap: alpha,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W, PANEL_H), meshMat);
  door.add(mesh);

  const frameT = 0.075;
  const frameParts = [
    [PANEL_W + frameT * 2, frameT, 0, PANEL_H / 2 + frameT / 2],
    [PANEL_W + frameT * 2, frameT, 0, -PANEL_H / 2 - frameT / 2],
    [frameT, PANEL_H + frameT * 2, -PANEL_W / 2 - frameT / 2, 0],
    [frameT, PANEL_H + frameT * 2, PANEL_W / 2 + frameT / 2, 0],
  ];
  for (const [w, h, x, y] of frameParts) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), steelDark);
    bar.position.set(x, y, 0);
    door.add(bar);
  }

  // handle + hinge blocks
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.40, 0.09), steel);
  handle.position.set(PANEL_W / 2 + 0.10, 0.02, 0.06);
  door.add(handle);
  for (const y of [0.34, -0.34]) {
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.10), steelDark);
    hinge.position.set(-PANEL_W / 2 - 0.10, y, 0.02);
    door.add(hinge);
  }

  root.add(door);

  // ---- Appliance shell around the door ----
  const body = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(2.30, 1.56, 1.10),
    new THREE.MeshStandardMaterial({ color: '#2b333d', roughness: 0.6, metalness: 0.5, side: THREE.BackSide })
  );
  shell.position.set(0.20, 0.0, -0.44);
  body.add(shell);
  const panelColumn = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.50, 0.10), steel);
  panelColumn.position.set(1.17, 0.0, 0.02);
  body.add(panelColumn);
  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.08),
    new THREE.MeshBasicMaterial({ color: '#7fe0a8' })
  );
  display.position.set(1.17, 0.46, 0.075);
  body.add(display);
  body.visible = true;
  root.add(body);

  // ---- Cavity behind the door ----
  const cavity = new THREE.Group();
  const cavityGeo = new THREE.BoxGeometry(PANEL_W + 0.6, PANEL_H + 0.45, 0.95);
  const cavityMat = new THREE.MeshStandardMaterial({
    color: '#cfd6de',
    roughness: 0.62,
    metalness: 0.35,
    side: THREE.BackSide,
  });
  const cavityBox = new THREE.Mesh(cavityGeo, cavityMat);
  cavityBox.position.z = CAVITY_Z - 0.30;
  cavity.add(cavityBox);

  const food = new THREE.Mesh(
    new THREE.CircleGeometry(0.30, 48),
    new THREE.MeshBasicMaterial({ map: foodTexture() })
  );
  food.position.set(0, -0.30, CAVITY_Z - 0.18);
  cavity.add(food);

  const heat = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({
      map: glowTexture('rgba(255,186,110,0.95)', 'rgba(255,132,52,0.30)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  heat.position.set(0, -0.16, CAVITY_Z - 0.30);
  cavity.add(heat);

  const warm = new THREE.PointLight(0xffb46b, 6.0, 2.6, 2);
  warm.position.set(0, -0.10, CAVITY_Z - 0.10);
  cavity.add(warm);

  root.add(cavity);

  // ---- Macro: one hole ringed in gold ----
  const macro = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0165, 0.0026, 8, 36), gold);
  macro.add(ring);
  const holeGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.0165, 36),
    new THREE.MeshBasicMaterial({
      map: glowTexture('rgba(255,236,190,1)', 'rgba(255,168,74,0.55)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  holeGlow.position.z = -0.001;
  macro.add(holeGlow);
  macro.position.set(0, 0.0, 0.004);
  macro.visible = false;
  root.add(macro);

  // ---- 3D wave crossing in front of the mesh ----
  const waveGroup = new THREE.Group();
  const wave = new THREE.Mesh(
    new THREE.TubeGeometry(waveCurve(0.135, 0.62, 2.0, 0, 0), 240, 0.011, 8, false),
    new THREE.MeshBasicMaterial({ color: '#ffd75e' })
  );
  waveGroup.add(wave);
  const wave2 = new THREE.Mesh(
    new THREE.TubeGeometry(waveCurve(0.105, 0.62, 2.0, 1.0, 0.05), 240, 0.008, 8, false),
    new THREE.MeshBasicMaterial({ color: '#ff9d3d', transparent: true, opacity: 0.7 })
  );
  waveGroup.add(wave2);
  const waveGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.75),
    new THREE.MeshBasicMaterial({
      map: glowTexture('rgba(255,206,110,0.30)', 'rgba(255,150,50,0.10)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  waveGlow.position.z = -0.01;
  waveGroup.add(waveGlow);
  waveGroup.visible = false;
  root.add(waveGroup);

  // ---- Light rays through the holes ----
  const rays = new THREE.Group();
  const backGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.62, 1.02),
    new THREE.MeshBasicMaterial({
      map: glowTexture('rgba(255,226,178,0.92)', 'rgba(255,158,72,0.42)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  backGlow.position.z = -0.055;
  rays.add(backGlow);

  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.028, 0.30, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#ffe3b4',
      transparent: true,
      opacity: 0.10,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  cone.rotation.x = Math.PI / 2;
  cone.position.set(0, 0, 0.15);
  rays.add(cone);

  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.12, 0.26),
    new THREE.MeshBasicMaterial({
      map: glowTexture('rgba(255,240,205,0.85)', 'rgba(255,180,90,0.22)'),
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  beam.position.set(0, 0, 0.13);
  rays.add(beam);

  rays.visible = false;
  root.add(rays);

  // ---- Door seam with the metal lip ----
  const seam = new THREE.Group();
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.026, 0.026), gold);
  lip.position.set(-PANEL_W / 2 - 0.02, 0.0, 0.035);
  seam.add(lip);
  const lip2 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.34, 0.026), gold);
  lip2.position.set(-PANEL_W / 2 - 0.02, 0.0, 0.035);
  seam.add(lip2);
  seam.visible = false;
  root.add(seam);

  // ---- Ratio diagram ----
  const diagram = new THREE.Mesh(
    new THREE.PlaneGeometry(1.42, 1.77),
    new THREE.MeshBasicMaterial({ map: ratioTexture() })
  );
  diagram.position.set(0, 0.10, -0.35);
  diagram.visible = false;
  root.add(diagram);

  let stage = 'mesh';

  function setStage(next) {
    stage = next;
    const inDiagram = stage === 'ratio';
    diagram.visible = inDiagram;
    backdrop.visible = !inDiagram;
    door.visible = !inDiagram;
    body.visible = !inDiagram;
    cavity.visible = stage !== 'ratio';
    macro.visible = stage === 'mesh' || stage === 'stops' || stage === 'light';
    waveGroup.visible = stage === 'wave' || stage === 'stops' || stage === 'reflect';
    rays.visible = stage === 'light';
    seam.visible = stage === 'seam';
    cavity.visible = !inDiagram;
    if (stage === 'wave') {
      waveGroup.position.set(0.35, 0, 0.36);
      waveGlow.opacity = 1;
    }
    if (stage === 'stops') {
      waveGroup.position.set(0, 0, 0.30);
    }
    if (stage === 'reflect') {
      waveGroup.position.set(0.12, 0, 0.44);
      waveGlow.opacity = 0.6;
    }
    heat.material.opacity = stage === 'light' ? 1 : 0.55;
  }

  function update(t) {
    if (stage === 'wave') {
      waveGroup.position.x = 0.55 - ((t * 0.32) % 0.75);
    }
    if (stage === 'reflect') {
      waveGroup.position.x = 0.30 - ((t * 0.30) % 0.60);
    }
    if (stage === 'light') {
      beam.material.opacity = 0.38 + 0.12 * Math.sin(t * 2.6);
      cone.material.opacity = 0.08 + 0.04 * Math.sin(t * 2.0 + 0.7);
      backGlow.material.opacity = 0.52 + 0.08 * Math.sin(t * 1.4);
      heat.rotation.z = Math.sin(t * 0.8) * 0.05;
    }
    if (stage === 'mesh' || stage === 'stops') {
      holeGlow.material.opacity = 0.72 + 0.22 * Math.sin(t * 2.2);
    }
    warm.intensity = 5.2 + Math.sin(t * 1.6) * 0.9;
  }

  setStage('mesh');

  return { root, setStage, update, door, macro, waveGroup };
}
