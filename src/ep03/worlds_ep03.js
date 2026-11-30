import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PALETTE, MATERIAL_SPECS } from '../palette.js';
import { buildTrafficCar } from '../ep02/avenue_world.js';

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

function rbox(w, h, d, r = 0.04, segs = 2) {
  return new RoundedBoxGeometry(w, h, d, segs, Math.min(r, w * 0.4, h * 0.4, d * 0.4));
}

function makeSignTexture(topText, subText) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#39d98a';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topText, 256, 48);
  ctx.fillStyle = '#6ee7b7';
  ctx.font = 'bold 26px Inter, Arial, sans-serif';
  ctx.fillText(subText, 256, 92);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildBoxTruck(color = '#e6dfd1', cabColor = '#3f5a78') {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const cabMat = mat(cabColor, 'plastic_prop', { clearcoat: 0.35, roughness: 0.35 });
  const boxMat = mat(color, 'concrete', { roughness: 0.55 });
  const trimMat = mat(PALETTE.environmentalProps.carTrim, 'concrete');
  const glassMat = mat('#263646', 'glass', { opacity: 0.75 });
  const brakeMat = new THREE.MeshStandardMaterial({
    color: '#6e1616',
    emissive: '#ff1f1f',
    emissiveIntensity: 0.18,
    roughness: 0.25,
  });

  const cargo = new THREE.Mesh(rbox(4.8, 2.05, 2.05, 0.07, 2), boxMat);
  cargo.position.set(-0.85, 1.48, 0);
  cargo.castShadow = true;
  cargo.receiveShadow = true;
  chassis.add(cargo);

  const cab = new THREE.Mesh(rbox(1.65, 1.52, 1.94, 0.08, 2), cabMat);
  cab.position.set(2.48, 1.22, 0);
  cab.castShadow = true;
  chassis.add(cab);

  const wind = new THREE.Mesh(rbox(0.06, 0.68, 1.66, 0.02, 1), glassMat);
  wind.position.set(3.31, 1.48, 0);
  chassis.add(wind);

  const bed = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.22, 1.88), trimMat);
  bed.position.set(0.1, 0.42, 0);
  chassis.add(bed);

  for (const lz of [-0.72, 0.72]) {
    const tl = new THREE.Mesh(rbox(0.08, 0.20, 0.32, 0.02, 1), brakeMat);
    tl.position.set(-3.26, 0.62, lz);
    chassis.add(tl);
  }

  const wheels = [];
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 16);
  const rimGeo = new THREE.CylinderGeometry(0.20, 0.20, 0.27, 8);
  const rimMat = mat('#c0c6cf', 'metal');
  for (const wx of [-2.05, 0.45, 2.55]) {
    for (const wz of [-0.94, 0.94]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.38, wz);
      const tire = new THREE.Mesh(wheelGeo, trimMat);
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      wg.add(tire, rim);
      root.add(wg);
      wheels.push(wg);
    }
  }
  return { root, chassis, wheels, brakeMat };
}

export function buildCityBus(color = '#3b8c7c', roofColor = '#f2ede2') {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const bodyMat = mat(color, 'plastic_prop', { clearcoat: 0.4, roughness: 0.32 });
  const roofMat = mat(roofColor, 'concrete');
  const trimMat = mat(PALETTE.environmentalProps.carTrim, 'concrete');
  const glassMat = mat('#273b4f', 'glass', { opacity: 0.78 });
  const brakeMat = new THREE.MeshStandardMaterial({
    color: '#6e1616',
    emissive: '#ff1f1f',
    emissiveIntensity: 0.18,
    roughness: 0.25,
  });

  const body = new THREE.Mesh(rbox(8.6, 2.25, 2.22, 0.12, 3), bodyMat);
  body.position.set(0, 1.52, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  chassis.add(body);

  const cap = new THREE.Mesh(rbox(8.1, 0.18, 2.02, 0.05, 2), roofMat);
  cap.position.set(0, 2.68, 0);
  chassis.add(cap);

  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.88, 2.26), glassMat);
  sideWin.position.set(-0.1, 1.78, 0);
  chassis.add(sideWin);

  const frontWin = new THREE.Mesh(rbox(0.08, 1.05, 1.94, 0.02, 1), glassMat);
  frontWin.position.set(4.30, 1.78, 0);
  chassis.add(frontWin);

  const dest = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.26, 1.30),
    new THREE.MeshStandardMaterial({ color: '#ffd166', emissive: '#ffbe3d', emissiveIntensity: 0.7 })
  );
  dest.position.set(4.31, 2.42, 0);
  chassis.add(dest);

  for (const lz of [-0.78, 0.78]) {
    const tl = new THREE.Mesh(rbox(0.08, 0.22, 0.34, 0.02, 1), brakeMat);
    tl.position.set(-4.31, 0.75, lz);
    chassis.add(tl);
  }

  const wheels = [];
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 16);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.29, 8);
  const rimMat = mat('#c0c6cf', 'metal');
  for (const wx of [-2.65, 2.65]) {
    for (const wz of [-1.02, 1.02]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.42, wz);
      const tire = new THREE.Mesh(wheelGeo, trimMat);
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      wg.add(tire, rim);
      root.add(wg);
      wheels.push(wg);
    }
  }
  return { root, chassis, wheels, brakeMat };
}

function buildTreeSimple(scale = 1.0) {
  const g = new THREE.Group();
  const trunkMat = mat(PALETTE.environmentalProps.treeTrunk, 'wood');
  const leafMat = mat(PALETTE.environmentalProps.treeLeaf, 'clothing');
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.4, 8), trunkMat);
  trunk.position.y = 1.2;
  trunk.castShadow = true;
  g.add(trunk);
  const top = new THREE.Mesh(rbox(1.9, 1.6, 1.9, 0.45, 2), leafMat);
  top.position.y = 3.1;
  top.castShadow = true;
  g.add(top);
  g.scale.setScalar(scale);
  return g;
}

function buildBackdropBlock(w, h, d, color) {
  const g = new THREE.Group();
  const bMat = mat(color, 'concrete');
  const wMat = mat('#8db6cf', 'glass', { opacity: 0.45 });
  const body = new THREE.Mesh(rbox(w, h, d, 0.08, 2), bMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const rows = Math.max(2, Math.floor((h - 1.5) / 2.6));
  const cols = Math.max(2, Math.floor(w / 2.6));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = -w * 0.34 + (cols === 1 ? 0 : (c * w * 0.68) / (cols - 1));
      const wy = 2.0 + r * 2.5;
      const pane = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 0.08), wMat);
      pane.position.set(wx, wy, d / 2 + 0.02);
      g.add(pane);
    }
  }
  return g;
}

export function buildEp03Worlds(scene) {
  // Warm KubikLore studio sky dome + sun + fill
  const skyGeo = new THREE.SphereGeometry(180, 24, 16);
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
        vec3 col = mix(botColor, midColor, smoothstep(-0.04, 0.25, h));
        col = mix(col, topColor, smoothstep(0.25, 0.72, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  const hemi = new THREE.HemisphereLight(PALETTE.lighting.hemiSky, PALETTE.lighting.hemiGround, 0.80);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(PALETTE.lighting.sunKey, 2.15);
  sun.position.set(28, 42, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 140;
  sun.shadow.camera.left = -56;
  sun.shadow.camera.right = 56;
  sun.shadow.camera.top = 36;
  sun.shadow.camera.bottom = -36;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const fill = new THREE.DirectionalLight('#bfd7ec', 0.56);
  fill.position.set(-22, 18, -16);
  scene.add(fill);

  // =========================================================================
  // STAGE 1: Highway Widening Diorama (2 -> 4 Lanes + Trucks + Buses + Toll)
  // =========================================================================
  const highwayGroup = new THREE.Group();
  scene.add(highwayGroup);

  const grassMat = mat(PALETTE.streets.grass, 'clothing');
  const asphaltMat = mat(PALETTE.streets.asphalt, 'concrete');
  const barrierMat = mat('#c9c5bc', 'concrete');
  const stripeMat = new THREE.MeshStandardMaterial({ color: PALETTE.streets.laneStripe, roughness: 0.75 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: '#e2b544', roughness: 0.72 });

  const hGround = new THREE.Mesh(new THREE.PlaneGeometry(260, 180), grassMat);
  hGround.rotation.x = -Math.PI / 2;
  hGround.position.y = -0.02;
  hGround.receiveShadow = true;
  highwayGroup.add(hGround);

  // Core 2 lanes per side (z: -4.2 to +4.2 -> width 8.4m + center barrier)
  const coreRoad = new THREE.Mesh(new THREE.BoxGeometry(220, 0.10, 8.6), asphaltMat);
  coreRoad.position.set(0, -0.05, 0);
  coreRoad.receiveShadow = true;
  highwayGroup.add(coreRoad);

  // Center concrete barrier + yellow shoulders
  const medianWall = new THREE.Mesh(rbox(220, 0.72, 0.55, 0.05, 2), barrierMat);
  medianWall.position.set(0, 0.36, 0);
  medianWall.castShadow = true;
  highwayGroup.add(medianWall);
  for (const mz of [-0.45, 0.45]) {
    const yl = new THREE.Mesh(new THREE.BoxGeometry(220, 0.014, 0.14), yellowMat);
    yl.position.set(0, 0.008, mz);
    highwayGroup.add(yl);
  }

  // Expandable outer lanes (one on +Z, one on -Z)
  const outerRoadPos = new THREE.Mesh(new THREE.BoxGeometry(220, 0.10, 4.0), asphaltMat);
  outerRoadPos.position.set(0, -0.052, 6.2);
  outerRoadPos.receiveShadow = true;
  const outerRoadNeg = new THREE.Mesh(new THREE.BoxGeometry(220, 0.10, 4.0), asphaltMat);
  outerRoadNeg.position.set(0, -0.052, -6.2);
  outerRoadNeg.receiveShadow = true;
  highwayGroup.add(outerRoadPos, outerRoadNeg);

  // Dashed lane divider stripes at z = ±4.2 (between core lane and outer added lane)
  const outerDashPos = new THREE.Group();
  const outerDashNeg = new THREE.Group();
  for (let x = -90; x <= 90; x += 6.0) {
    const dp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.014, 0.14), stripeMat);
    dp.position.set(x, 0.010, 4.2);
    outerDashPos.add(dp);
    const dn = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.014, 0.14), stripeMat);
    dn.position.set(x, 0.010, -4.2);
    outerDashNeg.add(dn);
  }
  highwayGroup.add(outerDashPos, outerDashNeg);

  // Sliding shoulders & guardrails that expand outward from z=±4.3 to z=±8.3
  const shoulderPos = new THREE.Group();
  const shoulderNeg = new THREE.Group();
  for (const [grp, sgn] of [[shoulderPos, 1], [shoulderNeg, -1]]) {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(220, 0.016, 0.18), stripeMat);
    edge.position.set(0, 0.012, 0);
    const gravel = new THREE.Mesh(new THREE.BoxGeometry(220, 0.04, 1.4), mat('#9aa09a', 'concrete'));
    gravel.position.set(0, 0.02, sgn * 0.75);
    const rail = new THREE.Mesh(rbox(220, 0.55, 0.25, 0.03, 1), barrierMat);
    rail.position.set(0, 0.275, sgn * 1.45);
    rail.castShadow = true;
    grp.add(edge, gravel, rail);
  }
  highwayGroup.add(shoulderPos, shoulderNeg);

  // Distant city skyline & roadside trees along far side (z <= -13)
  const skylineColors = ['#c8bfb2', '#d7cbb8', '#b9c4cf', '#b86e5c', '#d0c7b8'];
  for (let i = 0; i < 11; i++) {
    const bx = -72 + i * 14.5;
    const bh = 8 + ((i * 7) % 10);
    const bw = 9.5 + (i % 3) * 1.6;
    const b = buildBackdropBlock(bw, bh, 7.5, skylineColors[i % skylineColors.length]);
    b.position.set(bx, 0, -22 - (i % 2) * 3.5);
    highwayGroup.add(b);
  }
  for (let tx = -64; tx <= 68; tx += 14) {
    const trN = buildTreeSimple(0.95);
    trN.position.set(tx, 0, -13.2);
    const trP = buildTreeSimple(0.90);
    trP.position.set(tx + 5, 0, 13.5);
    highwayGroup.add(trN, trP);
  }

  // Overhead Congestion Pricing Gantry (Adegan 11)
  const pricingGantry = new THREE.Group();
  const gantryMat = mat('#2a3444', 'metal');
  const signPanelMat = mat('#131b29', 'concrete');
  const priceGlowMat = new THREE.MeshStandardMaterial({
    color: '#39d98a',
    emissive: '#22c55e',
    emissiveIntensity: 0.9,
  });
  for (const pz of [-9.2, 9.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 6.2, 10), gantryMat);
    post.position.set(0, 3.1, pz);
    post.castShadow = true;
    pricingGantry.add(post);
  }
  const beam = new THREE.Mesh(rbox(0.55, 0.52, 19.2, 0.05, 2), gantryMat);
  beam.position.set(0, 6.0, 0);
  beam.castShadow = true;
  const board = new THREE.Mesh(rbox(0.75, 1.55, 9.2, 0.06, 2), signPanelMat);
  board.position.set(0, 5.95, 2.2);
  const signTex = makeSignTexture('CONGESTION TOLL', 'PEAK PRICING ACTIVE');
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(8.8, 1.4),
    new THREE.MeshBasicMaterial({ map: signTex })
  );
  signFace.position.set(-0.40, 5.95, 2.2);
  signFace.rotation.y = -Math.PI / 2;
  const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.18, 8.6), priceGlowMat);
  glowStrip.position.set(0, 5.15, 2.2);
  pricingGantry.add(beam, board, signFace, glowStrip);
  pricingGantry.position.set(10, 0, 0);
  pricingGantry.visible = false;
  highwayGroup.add(pricingGantry);

  // Vehicle Fleet on Stage 1
  const carColors = ['#d15344', '#4b7ca8', '#d49b42', '#488a7d', '#e2dacb', '#3b4a62', '#8f5d84', '#c97149'];
  const stage1Cars = [];
  // Inner Eastbound (z=+2.25): 10 cars
  for (let i = 0; i < 10; i++) {
    const c = buildTrafficCar({ color: carColors[i % carColors.length], variant: i % 3 === 1 ? 'hatch' : 'sedan' });
    c.root.position.set(-48 + i * 10, 0, 2.25);
    highwayGroup.add(c.root);
    stage1Cars.push({ obj: c, lane: 'innerEB', baseIdx: i, z: 2.25, dir: 1 });
  }
  // Outer Eastbound (z=+6.10): 9 cars
  for (let i = 0; i < 9; i++) {
    const c = buildTrafficCar({ color: carColors[(i + 3) % carColors.length], variant: i % 2 === 0 ? 'sedan' : 'hatch' });
    c.root.position.set(-46 + i * 10.5, 0, 6.10);
    highwayGroup.add(c.root);
    stage1Cars.push({ obj: c, lane: 'outerEB', baseIdx: i, z: 6.10, dir: 1 });
  }
  // Inner Westbound (z=-2.25): 9 cars
  for (let i = 0; i < 9; i++) {
    const c = buildTrafficCar({ color: carColors[(i + 5) % carColors.length], variant: i % 3 === 0 ? 'hatch' : 'sedan' });
    c.root.rotation.y = Math.PI;
    c.root.position.set(-44 + i * 10.5, 0, -2.25);
    highwayGroup.add(c.root);
    stage1Cars.push({ obj: c, lane: 'innerWB', baseIdx: i, z: -2.25, dir: -1 });
  }
  // Outer Westbound (z=-6.10): 8 cars
  for (let i = 0; i < 8; i++) {
    const c = buildTrafficCar({ color: carColors[(i + 2) % carColors.length], variant: 'sedan' });
    c.root.rotation.y = Math.PI;
    c.root.position.set(-42 + i * 11, 0, -6.10);
    highwayGroup.add(c.root);
    stage1Cars.push({ obj: c, lane: 'outerWB', baseIdx: i, z: -6.10, dir: -1 });
  }

  // Commercial Box Trucks (Adegan 1 & 4)
  const stage1Trucks = [];
  for (let i = 0; i < 4; i++) {
    const tr = buildBoxTruck(i % 2 === 0 ? '#ede6d8' : '#d8e3ec', i % 2 === 0 ? '#3e5d7c' : '#9c4c3f');
    const dir = i % 2 === 0 ? 1 : -1;
    const z = i === 0 ? 6.10 : i === 1 ? -6.10 : i === 2 ? 2.25 : -2.25;
    if (dir < 0) tr.root.rotation.y = Math.PI;
    tr.root.position.set(0, 0, z);
    highwayGroup.add(tr.root);
    stage1Trucks.push({ obj: tr, idx: i, z, dir });
  }

  // City Buses (Adegan 5)
  const stage1Buses = [];
  for (let i = 0; i < 2; i++) {
    const b = buildCityBus(i === 0 ? '#2f8c79' : '#3a78b5');
    b.root.position.set(-30 + i * 44, 0, 6.10);
    highwayGroup.add(b.root);
    stage1Buses.push({ obj: b, idx: i, z: 6.10, dir: 1 });
  }

  // =========================================================================
  // STAGE 2: Braess's Paradox 3D Network Diorama (A -> 2 / 3 -> B + Bridge e)
  // =========================================================================
  const braessGroup = new THREE.Group();
  braessGroup.visible = false;
  scene.add(braessGroup);

  const plinthMat = mat('#1d2534', 'concrete');
  const plinthTrimMat = mat('#2f3c52', 'concrete');
  const plinth = new THREE.Mesh(rbox(140, 1.2, 92, 0.35, 3), plinthMat);
  plinth.position.set(0, -0.65, 0);
  plinth.receiveShadow = true;
  braessGroup.add(plinth);
  const plinthRim = new THREE.Mesh(rbox(141.5, 0.4, 93.5, 0.25, 2), plinthTrimMat);
  plinthRim.position.set(0, -1.1, 0);
  braessGroup.add(plinthRim);

  // Grid lines across tabletop plinth
  const gridMat = new THREE.MeshBasicMaterial({ color: '#2e3c53' });
  for (let gx = -66; gx <= 66; gx += 6) {
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 90), gridMat);
    gl.position.set(gx, -0.04, 0);
    braessGroup.add(gl);
  }
  for (let gz = -42; gz <= 42; gz += 6) {
    const gl = new THREE.Mesh(new THREE.BoxGeometry(136, 0.01, 0.08), gridMat);
    gl.position.set(0, -0.04, gz);
    braessGroup.add(gl);
  }

  // Nodes: 1=A(-18,0), 2=(0,-9.5), 3=(0,+9.5), 4=B(+18,0)
  const nodes = {
    A: new THREE.Vector3(-18, 0, 0),
    N2: new THREE.Vector3(0, 0, -9.5),
    N3: new THREE.Vector3(0, 0, 9.5),
    B: new THREE.Vector3(18, 0, 0),
  };

  for (const [key, pos] of Object.entries(nodes)) {
    const padColor = key === 'A' ? '#4f8fd4' : key === 'B' ? '#49b675' : '#e8b34f';
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.35, 0.34, 24), mat('#2d3748', 'concrete'));
    base.position.set(pos.x, 0.17, pos.z);
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.75, 0.38, 24),
      new THREE.MeshStandardMaterial({ color: padColor, emissive: padColor, emissiveIntensity: 0.35 })
    );
    ring.position.set(pos.x, 0.18, pos.z);
    braessGroup.add(base, ring);
  }

  function makeRoadSegment(pStart, pEnd, width = 2.6, y = 0.06, color = '#49566b') {
    const dir = new THREE.Vector3().subVectors(pEnd, pStart);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(pStart, pEnd).multiplyScalar(0.5);
    const segMat = mat(color, 'concrete', { roughness: 0.65 });
    const mesh = new THREE.Mesh(rbox(len, 0.18, width, 0.05, 2), segMat);
    mesh.position.set(mid.x, y, mid.z);
    mesh.rotation.y = -Math.atan2(dir.z, dir.x);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(len * 0.92, 0.02, 0.16), new THREE.MeshBasicMaterial({ color: '#d7e0ea' }));
    stripe.position.set(0, 0.10, 0);
    mesh.add(stripe);
    braessGroup.add(mesh);
    return { mesh, mat: segMat };
  }

  const linkA = makeRoadSegment(nodes.A, nodes.N2, 2.7, 0.08, '#4a5a73');
  const linkB = makeRoadSegment(nodes.A, nodes.N3, 2.7, 0.08, '#414c60');
  const linkC = makeRoadSegment(nodes.N2, nodes.B, 2.7, 0.08, '#414c60');
  const linkD = makeRoadSegment(nodes.N3, nodes.B, 2.7, 0.08, '#4a5a73');
  const linkE = makeRoadSegment(nodes.N2, nodes.N3, 2.4, 0.14, '#2dd4bf');

  // Miniature cars on Braess network
  const braessCars = [];
  for (let i = 0; i < 12; i++) {
    const c = buildTrafficCar({ color: carColors[i % carColors.length], variant: i % 2 === 0 ? 'sedan' : 'hatch' });
    c.root.scale.setScalar(0.62);
    braessGroup.add(c.root);
    braessCars.push(c);
  }

  // =========================================================================
  // STAGE 3: Seoul Cheonggyecheon 3D Diorama (Expressway -> Restored Stream)
  // =========================================================================
  const seoulGroup = new THREE.Group();
  seoulGroup.visible = false;
  scene.add(seoulGroup);

  const sGround = new THREE.Mesh(new THREE.PlaneGeometry(240, 180), grassMat);
  sGround.rotation.x = -Math.PI / 2;
  sGround.position.y = -0.02;
  sGround.receiveShadow = true;
  seoulGroup.add(sGround);

  // Full street slab
  const seoulStreet = new THREE.Mesh(new THREE.BoxGeometry(200, 0.10, 22.0), asphaltMat);
  seoulStreet.position.set(0, -0.05, 0);
  seoulStreet.receiveShadow = true;
  seoulGroup.add(seoulStreet);

  // Sidewalks & trees along both sides; tall Seoul blocks ONLY on far -Z side (so +Z cameras stay unobstructed!)
  const swMat = mat(PALETTE.streets.sidewalk, 'concrete');
  for (const sgn of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(200, 0.18, 4.5), swMat);
    sw.position.set(0, 0.09, sgn * 13.25);
    sw.receiveShadow = true;
    seoulGroup.add(sw);
    if (sgn < 0) {
      for (let bx = -54; bx <= 66; bx += 15) {
        const b = buildBackdropBlock(12.5, 11 + (Math.abs(bx) % 8), 7.5, skylineColors[Math.abs(bx) % skylineColors.length]);
        b.position.set(bx, 0, -21.2);
        seoulGroup.add(b);
      }
    }
    for (let tx = -48; tx <= 56; tx += 12) {
      const tr = buildTreeSimple(0.88);
      tr.position.set(tx, 0.18, sgn * 11.8);
      seoulGroup.add(tr);
    }
  }

  // Sunken Stream & Green Promenade (Revealed when elevated expressway is torn down)
  const streamRevealGroup = new THREE.Group();
  seoulGroup.add(streamRevealGroup);

  const waterMat = mat('#2ea8c7', 'glass', { roughness: 0.16, opacity: 0.92 });
  const waterStrip = new THREE.Mesh(new THREE.BoxGeometry(190, 0.14, 4.4), waterMat);
  waterStrip.position.set(0, 0.06, 0);
  streamRevealGroup.add(waterStrip);

  const stoneBankMat = mat('#d6cfc2', 'concrete');
  const greenParkMat = mat('#6aa15a', 'clothing');
  for (const sgn of [-1, 1]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(190, 0.22, 1.5), stoneBankMat);
    bank.position.set(0, 0.11, sgn * 2.95);
    bank.receiveShadow = true;
    const park = new THREE.Mesh(new THREE.BoxGeometry(190, 0.26, 2.4), greenParkMat);
    park.position.set(0, 0.13, sgn * 4.8);
    park.receiveShadow = true;
    streamRevealGroup.add(bank, park);
    for (let tx = -42; tx <= 42; tx += 14) {
      const pTree = buildTreeSimple(0.75);
      pTree.position.set(tx, 0.26, sgn * 4.8);
      streamRevealGroup.add(pTree);
    }
  }
  // 3 pedestrian bridges across restored stream
  for (const brX of [-18, 0, 18]) {
    const br = new THREE.Mesh(rbox(3.2, 0.35, 11.6, 0.06, 2), stoneBankMat);
    br.position.set(brX, 0.45, 0);
    br.castShadow = true;
    streamRevealGroup.add(br);
  }

  // Elevated Cheonggye Expressway (2 decks / concrete piers, torn down during Adegan 9)
  const expresswayGroup = new THREE.Group();
  seoulGroup.add(expresswayGroup);

  const concreteMat = mat('#9ba3ad', 'concrete');
  const deck = new THREE.Mesh(rbox(190, 0.85, 10.6, 0.06, 2), concreteMat);
  deck.position.set(0, 5.2, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  expresswayGroup.add(deck);
  const deckAsphalt = new THREE.Mesh(new THREE.BoxGeometry(190, 0.06, 9.6), asphaltMat);
  deckAsphalt.position.set(0, 5.65, 0);
  expresswayGroup.add(deckAsphalt);
  for (let px = -56; px <= 56; px += 14) {
    const cap = new THREE.Mesh(rbox(1.4, 0.75, 8.2, 0.05, 1), concreteMat);
    cap.position.set(px, 4.4, 0);
    const pier = new THREE.Mesh(rbox(1.2, 4.3, 1.4, 0.08, 1), concreteMat);
    pier.position.set(px, 2.15, 0);
    pier.castShadow = true;
    expresswayGroup.add(cap, pier);
  }

  // Traffic on elevated expressway + ground road in Seoul diorama
  const seoulExpCars = [];
  for (let i = 0; i < 10; i++) {
    const c = buildTrafficCar({ color: carColors[i % carColors.length], variant: i % 2 === 0 ? 'sedan' : 'hatch' });
    const z = i < 5 ? 2.4 : -2.4;
    if (z < 0) c.root.rotation.y = Math.PI;
    c.root.position.set(-40 + (i % 5) * 18, 5.68, z);
    expresswayGroup.add(c.root);
    seoulExpCars.push({ obj: c, z, dir: z > 0 ? 1 : -1, idx: i % 5 });
  }
  const seoulSurfCars = [];
  for (let i = 0; i < 12; i++) {
    const c = buildTrafficCar({ color: carColors[(i + 2) % carColors.length], variant: i % 3 === 0 ? 'hatch' : 'sedan' });
    const laneIdx = i % 4;
    const z = laneIdx === 0 ? 8.3 : laneIdx === 1 ? 4.8 : laneIdx === 2 ? -8.3 : -4.8;
    if (z < 0) c.root.rotation.y = Math.PI;
    c.root.position.set(-36 + Math.floor(i / 4) * 26, 0, z);
    seoulGroup.add(c.root);
    seoulSurfCars.push({ obj: c, z, dir: z > 0 ? 1 : -1, laneIdx, slot: Math.floor(i / 4) });
  }

  return {
    highwayGroup,
    outerRoadPos,
    outerRoadNeg,
    outerDashPos,
    outerDashNeg,
    shoulderPos,
    shoulderNeg,
    pricingGantry,
    stage1Cars,
    stage1Trucks,
    stage1Buses,
    braessGroup,
    braessNodes: nodes,
    braessLinks: { a: linkA, b: linkB, c: linkC, d: linkD, e: linkE },
    braessCars,
    seoulGroup,
    expresswayGroup,
    streamRevealGroup,
    seoulExpCars,
    seoulSurfCars,
  };
}
