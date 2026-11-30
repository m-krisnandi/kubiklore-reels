import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PALETTE, MATERIAL_SPECS } from '../palette.js';

function mat(color, specKey = 'concrete', extra = {}) {
  const s = MATERIAL_SPECS[specKey] || MATERIAL_SPECS.concrete;
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: s.roughness,
    metalness: s.metalness,
    clearcoat: s.clearcoat,
    ...extra,
  });
}

function rbox(w, h, d, r = 0.03, segs = 2) {
  return new RoundedBoxGeometry(w, h, d, segs, Math.min(r, w * 0.4, h * 0.4, d * 0.4));
}

function buildTree(scale = 1.0) {
  const g = new THREE.Group();
  const trunkMat = mat(PALETTE.environmentalProps.treeTrunk, 'wood');
  const leafMat = mat(PALETTE.environmentalProps.treeLeaf, 'clothing');
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.23, 2.55, 10), trunkMat);
  trunk.position.y = 1.275;
  trunk.castShadow = true;
  g.add(trunk);

  const clusters = [
    [0, 3.45, 0, 1.15],
    [-0.60, 3.00, 0.35, 0.78],
    [0.62, 3.05, -0.25, 0.82],
    [0.15, 3.98, 0.22, 0.72],
  ];
  for (const [x, y, z, r] of clusters) {
    const c = new THREE.Mesh(rbox(r * 1.6, r * 1.3, r * 1.6, r * 0.35, 3), leafMat);
    c.position.set(x, y, z);
    c.castShadow = true;
    c.receiveShadow = true;
    g.add(c);
  }
  g.scale.setScalar(scale);
  return g;
}

function buildStreetlight() {
  const g = new THREE.Group();
  const poleMat = mat(PALETTE.environmentalProps.poleMetal, 'metal');
  const lampMat = new THREE.MeshStandardMaterial({ color: '#fff0cc', emissive: '#ffdca0', emissiveIntensity: 0.45 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.35, 12), poleMat);
  base.position.y = 0.175;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 4.70, 12), poleMat);
  pole.position.y = 0.35 + 2.35;
  pole.castShadow = true;
  const arm = new THREE.Mesh(rbox(1.10, 0.08, 0.08, 0.02, 2), poleMat);
  arm.position.set(0.48, 4.95, 0);
  const head = new THREE.Mesh(rbox(0.42, 0.12, 0.24, 0.03, 2), poleMat);
  head.position.set(0.98, 4.89, 0);
  const bulb = new THREE.Mesh(rbox(0.30, 0.04, 0.18, 0.01, 1), lampMat);
  bulb.position.set(0.98, 4.82, 0);
  g.add(base, pole, arm, head, bulb);
  return g;
}

function buildCrosswalkSign() {
  const g = new THREE.Group();
  const poleMat = mat(PALETTE.environmentalProps.poleMetal, 'metal');
  const signMat = mat('#eab33e', 'plastic_prop', { roughness: 0.38 });
  const borderMat = mat('#1d222b', 'clothing');

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.85, 10), poleMat);
  pole.position.y = 1.425;
  pole.castShadow = true;
  // Strictly offset Z layers so zero coplanar z-fighting occurs
  const board = new THREE.Mesh(rbox(0.62, 0.62, 0.032, 0.02, 2), signMat);
  board.position.set(0, 2.55, 0.030);
  board.rotation.z = Math.PI / 4;
  const inner = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.50, 0.014), borderMat);
  inner.position.set(0, 2.55, 0.054);
  inner.rotation.z = Math.PI / 4;
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.012), signMat);
  core.position.set(0, 2.55, 0.068);
  core.rotation.z = Math.PI / 4;
  g.add(pole, board, inner, core);
  return g;
}

function buildCityFacade(width, height, depth, wallColor, trimColor, awningColor) {
  const g = new THREE.Group();
  const wallMat = mat(wallColor, 'concrete');
  const trimMat = mat(trimColor, 'concrete');
  const frameMat = mat(PALETTE.buildings.windowFrame, 'metal');
  const glassMat = mat('#8db6cf', 'glass', { opacity: 0.45 });
  const roofMat = mat(PALETTE.buildings.roofSlate, 'concrete');

  const body = new THREE.Mesh(rbox(width, height, depth, 0.06, 2), wallMat);
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const parapet = new THREE.Mesh(rbox(width + 0.24, 0.35, depth + 0.24, 0.04, 2), trimMat);
  parapet.position.y = height + 0.16;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(width - 0.3, 0.12, depth - 0.3), roofMat);
  roof.position.y = height + 0.26;
  g.add(parapet, roof);

  const shopWin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 2.0, 0.08), glassMat);
  shopWin.position.set(0, 1.35, depth / 2 + 0.02);
  const shopFrame = new THREE.Mesh(new THREE.BoxGeometry(width * 0.76, 2.15, 0.05), frameMat);
  shopFrame.position.set(0, 1.35, depth / 2);
  g.add(shopFrame, shopWin);

  if (awningColor) {
    const awningMat = mat(awningColor, 'clothing');
    const awning = new THREE.Mesh(rbox(width * 0.80, 0.28, 0.85, 0.04, 2), awningMat);
    awning.position.set(0, 2.65, depth / 2 + 0.42);
    awning.rotation.x = 0.22;
    awning.castShadow = true;
    g.add(awning);
  }

  const floors = Math.max(1, Math.floor((height - 3.4) / 2.8));
  const cols = Math.max(2, Math.floor(width / 2.4));
  for (let fl = 0; fl < floors; fl++) {
    const wy = 4.0 + fl * 2.6;
    for (let c = 0; c < cols; c++) {
      const wx = -width * 0.35 + (cols === 1 ? 0 : (c * width * 0.70) / (cols - 1));
      const wf = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.08), frameMat);
      wf.position.set(wx, wy, depth / 2 + 0.02);
      const wg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.09), glassMat);
      wg.position.set(wx, wy, depth / 2 + 0.03);
      g.add(wf, wg);
    }
  }
  return g;
}

export function buildTrafficCar({ color = '#4b7ca8', variant = 'sedan' } = {}) {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const bodyMat = mat(color, 'plastic_prop', { clearcoat: 0.42, roughness: 0.32 });
  const trimMat = mat(PALETTE.environmentalProps.carTrim, 'concrete');
  const glassMat = mat('#263646', 'glass', { opacity: 0.72 });
  const headMat = new THREE.MeshStandardMaterial({ color: '#fff5d8', emissive: '#ffdf9e', emissiveIntensity: 0.35 });
  const brakeMat = new THREE.MeshStandardMaterial({
    color: '#6e1616',
    emissive: '#ff1f1f',
    emissiveIntensity: 0.18,
    roughness: 0.25,
  });

  const lower = new THREE.Mesh(rbox(4.45, 0.62, 1.80, 0.09, 3), bodyMat);
  lower.position.y = 0.18 + 0.31;
  lower.castShadow = true;
  lower.receiveShadow = true;
  chassis.add(lower);

  const cabLen = variant === 'hatch' ? 2.55 : 2.08;
  const cabX = variant === 'hatch' ? -0.45 : -0.18;
  const cabH = variant === 'hatch' ? 0.72 : 0.68;
  const cabin = new THREE.Mesh(rbox(cabLen, cabH, 1.56, 0.09, 3), bodyMat);
  cabin.position.set(cabX, 0.18 + 0.62 + cabH * 0.45, 0);
  cabin.castShadow = true;
  chassis.add(cabin);

  const frontGlass = new THREE.Mesh(rbox(0.06, 0.50, 1.38, 0.02, 2), glassMat);
  frontGlass.position.set(cabX + cabLen * 0.48, 1.08, 0);
  frontGlass.rotation.z = 0.26;
  const rearGlass = new THREE.Mesh(rbox(0.06, 0.46, 1.34, 0.02, 2), glassMat);
  rearGlass.position.set(cabX - cabLen * 0.48, 1.07, 0);
  rearGlass.rotation.z = variant === 'hatch' ? -0.18 : -0.32;
  const sideGlass = new THREE.Mesh(rbox(cabLen * 0.78, 0.44, 1.59, 0.02, 2), glassMat);
  sideGlass.position.set(cabX, 1.10, 0);
  chassis.add(frontGlass, rearGlass, sideGlass);

  for (const sz of [-0.95, 0.95]) {
    const mirror = new THREE.Mesh(rbox(0.14, 0.10, 0.14, 0.03, 2), bodyMat);
    mirror.position.set(0.55, 0.88, sz);
    chassis.add(mirror);
  }

  const fBumper = new THREE.Mesh(rbox(0.12, 0.18, 1.76, 0.03, 2), trimMat);
  fBumper.position.set(2.23, 0.30, 0);
  const rBumper = new THREE.Mesh(rbox(0.12, 0.18, 1.76, 0.03, 2), trimMat);
  rBumper.position.set(-2.23, 0.30, 0);
  chassis.add(fBumper, rBumper);

  for (const lz of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(rbox(0.06, 0.14, 0.28, 0.02, 2), headMat);
    hl.position.set(2.22, 0.56, lz);
    chassis.add(hl);
  }

  for (const lz of [-0.62, 0.62]) {
    const tl = new THREE.Mesh(rbox(0.07, 0.18, 0.34, 0.02, 2), brakeMat);
    tl.position.set(-2.22, 0.60, lz);
    chassis.add(tl);
  }
  const thirdLight = new THREE.Mesh(rbox(0.06, 0.07, 0.46, 0.02, 1), brakeMat);
  thirdLight.position.set(cabX - cabLen * 0.49, 0.88, 0);
  chassis.add(thirdLight);

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18);
  const rimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.23, 8);
  const rimMat = mat('#c0c6cf', 'metal');
  const spokeMat = mat('#2a2f38', 'metal');
  const wheels = [];
  for (const wx of [-1.35, 1.35]) {
    for (const wz of [-0.82, 0.82]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.32, wz);
      const tire = new THREE.Mesh(wheelGeo, trimMat);
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.24), spokeMat);
      wg.add(tire, rim, spoke);
      root.add(wg);
      wheels.push(wg);
    }
  }

  return { root, chassis, wheels, brakeMat };
}

export function buildAvenueWorld(scene) {
  const skyGeo = new THREE.SphereGeometry(135, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(PALETTE.lighting.skyZenith) },
      midColor: { value: new THREE.Color(PALETTE.lighting.skyMid) },
      botColor: { value: new THREE.Color(PALETTE.lighting.skyHorizon) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 botColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        vec3 col = mix(botColor, midColor, smoothstep(-0.02, 0.25, h));
        col = mix(col, topColor, smoothstep(0.25, 0.72, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#f3efe6', roughness: 0.95 });
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    const cx = -50 + i * 22;
    const cy = 22 + (i % 2) * 3.5;
    const cz = -32 - (i % 3) * 8;
    for (let k = 0; k < 3; k++) {
      const puff = new THREE.Mesh(rbox(3.4 - k * 0.5, 1.3, 2.2, 0.5, 2), cloudMat);
      puff.position.set((k - 1) * 1.6, k === 1 ? 0.35 : 0, 0);
      cg.add(puff);
    }
    cg.position.set(cx, cy, cz);
    cloudGroup.add(cg);
  }
  scene.add(cloudGroup);

  const hemi = new THREE.HemisphereLight(PALETTE.lighting.hemiSky, PALETTE.lighting.hemiGround, 0.76);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(PALETTE.lighting.sunKey, 2.15);
  sun.position.set(22, 34, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 110;
  sun.shadow.camera.left = -40;
  sun.shadow.camera.right = 40;
  sun.shadow.camera.top = 26;
  sun.shadow.camera.bottom = -26;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const fill = new THREE.DirectionalLight('#bfd7ec', 0.58);
  fill.position.set(-18, 14, -14);
  scene.add(fill);

  const rim = new THREE.DirectionalLight('#ffd7a6', 0.42);
  rim.position.set(-8, 9, 16);
  scene.add(rim);

  const groundMat = mat(PALETTE.streets.grass, 'clothing');
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 180), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  scene.add(ground);

  const asphaltMat = mat(PALETTE.streets.asphalt, 'concrete');
  const road = new THREE.Mesh(new THREE.BoxGeometry(220, 0.10, 13.6), asphaltMat);
  road.position.set(0, -0.05, 0);
  road.receiveShadow = true;
  scene.add(road);

  const swMat = mat(PALETTE.streets.sidewalk, 'concrete');
  const curbMat = mat(PALETTE.streets.curb, 'concrete');
  for (const sz of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(220, 0.16, 2.8), swMat);
    sw.position.set(0, 0.08, sz * (6.8 + 1.4));
    sw.receiveShadow = true;
    const curb = new THREE.Mesh(new THREE.BoxGeometry(220, 0.17, 0.22), curbMat);
    curb.position.set(0, 0.085, sz * 6.85);
    scene.add(sw, curb);
  }
  const sidewalkTopY = 0.16;

  const yellowMat = new THREE.MeshStandardMaterial({ color: '#e2b544', roughness: 0.72 });
  for (const mz of [-0.14, 0.14]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(220, 0.014, 0.12), yellowMat);
    line.position.set(0, 0.007, mz);
    scene.add(line);
  }

  const stripeMat = new THREE.MeshStandardMaterial({ color: PALETTE.streets.laneStripe, roughness: 0.75 });
  for (const ez of [-6.45, 6.45]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(220, 0.012, 0.12), stripeMat);
    edge.position.set(0, 0.006, ez);
    scene.add(edge);
  }
  for (let x = -90; x <= 90; x += 6.0) {
    for (const dz of [-3.40, 3.40]) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.012, 0.12), stripeMat);
      dash.position.set(x, 0.006, dz);
      scene.add(dash);
    }
  }

  const crossX = 5.6;
  for (let z = -6.0; z <= 6.0; z += 1.05) {
    if (Math.abs(z) < 0.45) continue;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.014, 0.52), stripeMat);
    bar.position.set(crossX, 0.007, z);
    bar.receiveShadow = true;
    scene.add(bar);
  }

  const brickMat = mat(PALETTE.buildings.brickMuted, 'concrete');
  const soilMat = mat(PALETTE.streets.soil, 'concrete');
  const planter = new THREE.Group();
  planter.position.set(1.2, sidewalkTopY, 8.25);
  const planterWall = new THREE.Mesh(rbox(1.70, 0.48, 0.90, 0.04, 2), brickMat);
  planterWall.position.y = 0.24;
  planterWall.castShadow = true;
  planterWall.receiveShadow = true;
  const planterSoil = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.06, 0.72), soilMat);
  planterSoil.position.y = 0.46;
  const bush = new THREE.Mesh(rbox(0.55, 0.42, 0.52, 0.12, 2), groundMat);
  bush.position.set(-0.42, 0.65, 0);
  bush.castShadow = true;
  planter.add(planterWall, planterSoil, bush);
  scene.add(planter);

  for (let x = -48; x <= 60; x += 18) {
    const slBack = buildStreetlight();
    slBack.position.set(x, sidewalkTopY, -7.25);
    slBack.rotation.y = -Math.PI / 2;
    scene.add(slBack);

    if (Math.abs(x - 0) > 12) {
      const slFront = buildStreetlight();
      slFront.position.set(x + 9, sidewalkTopY, 7.25);
      slFront.rotation.y = Math.PI / 2;
      scene.add(slFront);
    }
  }

  // Offset crosswalk signs clear of Leo & Mina's standing spot
  const cwSignFront = buildCrosswalkSign();
  cwSignFront.position.set(crossX + 4.8, sidewalkTopY, 8.95);
  cwSignFront.rotation.y = Math.PI;
  const cwSignBack = buildCrosswalkSign();
  cwSignBack.position.set(crossX + 2.0, sidewalkTopY, -7.15);
  scene.add(cwSignFront, cwSignBack);

  const treeXsBack = [-42, -26, -10, 8, 24, 42, 62];
  for (const tx of treeXsBack) {
    const tr = buildTree(0.95);
    tr.position.set(tx, sidewalkTopY, -8.55);
    scene.add(tr);
  }
  const treeXsFront = [-36, -18, 16, 36, 56];
  for (const tx of treeXsFront) {
    const tr = buildTree(0.90);
    tr.position.set(tx, sidewalkTopY, 8.75);
    scene.add(tr);
  }

  const bldgSpecs = [
    { x: -64, w: 16, h: 11.5, d: 7.5, c: '#c8bfb2', t: PALETTE.buildings.roofSlate, aw: '#3f7275' },
    { x: -46, w: 14, h: 10.5, d: 7.5, c: PALETTE.buildings.plasterWarm, t: PALETTE.buildings.plasterTrim, aw: '#b25444' },
    { x: -30, w: 13, h: 8.2, d: 7.5, c: PALETTE.buildings.brickMuted, t: PALETTE.buildings.plasterTrim, aw: '#3f7275' },
    { x: -14, w: 14, h: 12.0, d: 7.5, c: '#cfd8df', t: PALETTE.buildings.windowFrame, aw: '#d1944c' },
    { x: 2, w: 12, h: 9.0, d: 7.5, c: PALETTE.buildings.plasterWarm, t: PALETTE.buildings.plasterTrim, aw: '#4b78a6' },
    { x: 18, w: 15, h: 11.2, d: 7.5, c: '#c8bfb2', t: PALETTE.buildings.roofSlate, aw: '#b25444' },
    { x: 36, w: 14, h: 9.5, d: 7.5, c: PALETTE.buildings.brickMuted, t: PALETTE.buildings.plasterTrim, aw: '#3f7275' },
    { x: 54, w: 16, h: 12.4, d: 7.5, c: PALETTE.buildings.plasterWarm, t: PALETTE.buildings.plasterTrim, aw: null },
    { x: 74, w: 16, h: 10.2, d: 7.5, c: '#cfd8df', t: PALETTE.buildings.windowFrame, aw: '#4b78a6' },
  ];
  for (const b of bldgSpecs) {
    const bBack = buildCityFacade(b.w, b.h, b.d, b.c, b.t, b.aw);
    bBack.position.set(b.x, 0, -13.6);
    scene.add(bBack);
  }
  for (const bx of [-56, -38, -18, 22, 44, 66]) {
    const bFront = buildCityFacade(14, 9.2, 7.0, PALETTE.buildings.plasterWarm, PALETTE.buildings.plasterTrim, '#4b78a6');
    bFront.position.set(bx, 0, 14.2);
    bFront.rotation.y = Math.PI;
    scene.add(bFront);
  }

  const heroCarConfigs = [
    { id: 'car1', color: '#d15344', variant: 'sedan' },
    { id: 'car2', color: '#d49b42', variant: 'hatch' },
    { id: 'car3', color: '#4b7ca8', variant: 'sedan' },
    { id: 'car4', color: '#488a7d', variant: 'sedan' },
    { id: 'car5', color: '#e2dacb', variant: 'hatch' },
    { id: 'car6', color: '#3b4a62', variant: 'sedan' },
  ];
  const heroCars = heroCarConfigs.map((cfg) => {
    const c = buildTrafficCar(cfg);
    c.root.position.set(0, 0, 1.90);
    scene.add(c.root);
    return { ...cfg, ...c };
  });

  // High-contrast colors for Beat 4B 2-Car Cushion Demo on outer lane (z = +5.10)
  const cushionCarA = buildTrafficCar({ color: '#4a88c7', variant: 'sedan' });
  const cushionCarB = buildTrafficCar({ color: '#d9953e', variant: 'hatch' });
  cushionCarA.root.position.set(0, 0, 5.10);
  cushionCarB.root.position.set(0, 0, 5.10);
  scene.add(cushionCarA.root, cushionCarB.root);

  const oncomingCars = [
    { car: buildTrafficCar({ color: '#56708c', variant: 'sedan' }), z: -1.90, x0: 36, v: 9.5 },
    { car: buildTrafficCar({ color: '#b56750', variant: 'hatch' }), z: -5.10, x0: 18, v: 10.2 },
    { car: buildTrafficCar({ color: '#d6cfc0', variant: 'sedan' }), z: -1.90, x0: -4, v: 9.5 },
  ];
  for (const oc of oncomingCars) {
    oc.car.root.rotation.y = Math.PI;
    oc.car.root.position.set(oc.x0, 0, oc.z);
    scene.add(oc.car.root);
  }

  // Backward Shockwave Ribbon + Chevrons (Beat 3 visual cue on inner lane)
  const waveGroup = new THREE.Group();
  const waveMat = new THREE.MeshBasicMaterial({
    color: '#ff3b30',
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const waveStrip = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.70), waveMat);
  waveStrip.rotation.x = -Math.PI / 2;
  waveStrip.position.y = 0.025;
  waveGroup.add(waveStrip);
  for (let i = -1; i <= 1; i++) {
    const chev = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.05, 3), new THREE.MeshBasicMaterial({ color: '#fff3f0' }));
    chev.rotation.z = Math.PI / 2;
    chev.rotation.x = Math.PI / 2;
    chev.scale.set(1, 1, 0.12);
    chev.position.set(i * 1.7, 0.045, 0);
    waveGroup.add(chev);
  }
  waveGroup.position.set(0, 0, 1.90);
  waveGroup.visible = false;
  scene.add(waveGroup);

  // 2-Car Cushion Safe-Gap Overlay (Beat 4B on outer lane)
  const cushionOverlay = new THREE.Group();
  const cushionMat = new THREE.MeshBasicMaterial({
    color: '#34d17a',
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
  });
  const cushionPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.55), cushionMat);
  cushionPlane.rotation.x = -Math.PI / 2;
  cushionPlane.position.y = 0.026;
  cushionOverlay.add(cushionPlane);
  for (const bz of [-1.22, 1.22]) {
    const border = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.02, 0.12), new THREE.MeshBasicMaterial({ color: '#dfffea' }));
    border.position.set(0, 0.032, bz);
    cushionOverlay.add(border);
  }
  cushionOverlay.position.set(0, 0, 5.10);
  cushionOverlay.visible = false;
  scene.add(cushionOverlay);

  return {
    sidewalkTopY,
    planterCatPos: { x: 1.55, y: sidewalkTopY + 0.49, z: 8.25 },
    cloudGroup,
    heroCars,
    cushionCarA,
    cushionCarB,
    oncomingCars,
    waveGroup,
    cushionOverlay,
  };
}
