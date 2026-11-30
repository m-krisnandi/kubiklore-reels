import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PALETTE, MATERIAL_SPECS } from './palette.js';
import { createProductMesh } from './products.js';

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

function buildFramedWindow(w, h, mullions = 2, glowIntensity = 0.25) {
  const g = new THREE.Group();
  const frameMat = mat(PALETTE.buildings.windowFrame, 'metal');
  const glassMat = mat('#cde2ef', 'glass', { opacity: 0.16, depthWrite: false });
  const backingMat = new THREE.MeshStandardMaterial({
    color: '#e5d4b3',
    emissive: '#f5cc88',
    emissiveIntensity: glowIntensity,
    roughness: 0.9,
  });

  const thick = 0.08;
  const bar = 0.06;
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, bar, thick), frameMat);
  top.position.y = h / 2 - bar / 2;
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w, bar, thick), frameMat);
  bot.position.y = -h / 2 + bar / 2;
  const left = new THREE.Mesh(new THREE.BoxGeometry(bar, h, thick), frameMat);
  left.position.x = -w / 2 + bar / 2;
  const right = new THREE.Mesh(new THREE.BoxGeometry(bar, h, thick), frameMat);
  right.position.x = w / 2 - bar / 2;
  g.add(top, bot, left, right);

  for (let i = 1; i < mullions; i++) {
    const mx = -w / 2 + (w * i) / mullions;
    const mul = new THREE.Mesh(new THREE.BoxGeometry(0.035, h - bar * 2, thick * 0.8), frameMat);
    mul.position.x = mx;
    g.add(mul);
  }

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - bar * 2, h - bar * 2), glassMat);
  glass.position.z = -0.01;
  g.add(glass);

  if (glowIntensity > 0) {
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w - bar * 2, h - bar * 2), backingMat);
    back.position.z = -0.06;
    g.add(back);
  }
  return g;
}

function buildPassengerCar(color = PALETTE.environmentalProps.carBody) {
  const car = new THREE.Group();
  const bodyMat = mat(color, 'plastic_prop', { clearcoat: 0.32 });
  const trimMat = mat(PALETTE.environmentalProps.carTrim, 'concrete');
  const glassMat = mat('#2a3a4a', 'glass', { opacity: 0.65 });
  const headMat = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffdf9e', emissiveIntensity: 0.45 });

  const lower = new THREE.Mesh(rbox(4.45, 0.62, 1.80, 0.08, 3), bodyMat);
  lower.position.y = 0.18 + 0.31;
  lower.castShadow = true;
  lower.receiveShadow = true;
  car.add(lower);

  const cabin = new THREE.Mesh(rbox(2.05, 0.68, 1.58, 0.09, 3), bodyMat);
  cabin.position.set(-0.15, 0.18 + 0.62 + 0.30, 0);
  cabin.castShadow = true;
  car.add(cabin);

  const frontGlass = new THREE.Mesh(rbox(0.06, 0.50, 1.40, 0.02, 2), glassMat);
  frontGlass.position.set(0.86, 1.06, 0);
  frontGlass.rotation.z = 0.25;
  const sideGlass = new THREE.Mesh(rbox(1.65, 0.46, 1.60, 0.02, 2), glassMat);
  sideGlass.position.set(-0.15, 1.08, 0);
  car.add(frontGlass, sideGlass);

  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 18);
  const rimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.23, 12);
  const rimMat = mat('#b8bec7', 'metal');
  for (const wx of [-1.35, 1.35]) {
    for (const wz of [-0.82, 0.82]) {
      const tire = new THREE.Mesh(wheelGeo, trimMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(wx, 0.32, wz);
      tire.castShadow = true;
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, 0.32, wz);
      car.add(tire, rim);
    }
  }

  for (const lz of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(rbox(0.06, 0.14, 0.26, 0.02, 2), headMat);
    hl.position.set(2.22, 0.56, lz);
    car.add(hl);
  }
  return car;
}

function buildStreetlight() {
  const g = new THREE.Group();
  const poleMat = mat(PALETTE.environmentalProps.poleMetal, 'metal');
  const lampMat = new THREE.MeshStandardMaterial({ color: '#fff0cc', emissive: '#ffdca0', emissiveIntensity: 0.55 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.35, 12), poleMat);
  base.position.y = 0.175;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 4.45, 12), poleMat);
  pole.position.y = 0.35 + 2.225;
  pole.castShadow = true;
  const arm = new THREE.Mesh(rbox(0.95, 0.08, 0.08, 0.02, 2), poleMat);
  arm.position.set(0.42, 4.72, 0);
  const head = new THREE.Mesh(rbox(0.38, 0.12, 0.22, 0.03, 2), poleMat);
  head.position.set(0.84, 4.66, 0);
  const bulb = new THREE.Mesh(rbox(0.28, 0.04, 0.16, 0.01, 1), lampMat);
  bulb.position.set(0.84, 4.59, 0);
  g.add(base, pole, arm, head, bulb);
  return g;
}

function buildTree() {
  const g = new THREE.Group();
  const trunkMat = mat(PALETTE.environmentalProps.treeTrunk, 'wood');
  const leafMat = mat(PALETTE.environmentalProps.treeLeaf, 'clothing');
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 2.35, 10), trunkMat);
  trunk.position.y = 1.175;
  trunk.castShadow = true;
  g.add(trunk);

  const clusters = [
    [0, 3.15, 0, 1.05],
    [-0.55, 2.75, 0.35, 0.72],
    [0.58, 2.80, -0.25, 0.76],
    [0.15, 3.65, 0.20, 0.68],
  ];
  for (const [x, y, z, r] of clusters) {
    const c = new THREE.Mesh(rbox(r * 1.6, r * 1.3, r * 1.6, r * 0.35, 3), leafMat);
    c.position.set(x, y, z);
    c.castShadow = true;
    c.receiveShadow = true;
    g.add(c);
  }
  return g;
}

function buildAisleShelf(lengthZ = 3.2) {
  const g = new THREE.Group();
  const frameMat = mat(PALETTE.furniture.shelfFrame, 'metal');
  const boardMat = mat(PALETTE.furniture.shelfBoard, 'wood');
  const snackKinds = ['chips', 'cookies', 'soda', 'chocolate'];

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.55, lengthZ), frameMat);
  spine.position.y = 0.775;
  spine.castShadow = true;
  g.add(spine);

  const base = new THREE.Mesh(rbox(0.92, 0.10, lengthZ, 0.02, 2), frameMat);
  base.position.y = 0.05;
  base.receiveShadow = true;
  g.add(base);

  const shelfHeights = [0.44, 0.86, 1.28];
  const tagMat = mat(PALETTE.decorativeElements.saleTag, 'plastic_prop');

  shelfHeights.forEach((sy, sIdx) => {
    const board = new THREE.Mesh(rbox(0.90, 0.04, lengthZ, 0.01, 2), boardMat);
    board.position.y = sy;
    board.castShadow = true;
    board.receiveShadow = true;
    g.add(board);

    const cols = 6;
    for (let i = 0; i < cols; i++) {
      const iz = -lengthZ / 2 + 0.30 + i * ((lengthZ - 0.60) / (cols - 1));
      for (const sx of [-0.24, 0.24]) {
        const kind = snackKinds[(i + sIdx + (sx > 0 ? 1 : 0)) % snackKinds.length];
        const prod = createProductMesh(kind);
        prod.scale.setScalar(1.18);
        prod.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        prod.position.set(sx, sy + 0.02, iz);
        g.add(prod);
      }
      if ((i + sIdx) % 2 === 0) {
        for (const sx of [-0.455, 0.455]) {
          const tag = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.045, 0.14), tagMat);
          tag.position.set(sx, sy, iz);
          g.add(tag);
        }
      }
    }
  });

  // Endcap display at front (+Z) facing entrance — stocked with real labeled chips, cookies, soda
  const endcapGroup = new THREE.Group();
  endcapGroup.position.set(0, 0, lengthZ / 2 + 0.30);
  const endPedestal = new THREE.Mesh(rbox(0.88, 0.85, 0.50, 0.03, 2), frameMat);
  endPedestal.position.y = 0.425;
  endPedestal.castShadow = true;
  endcapGroup.add(endPedestal);

  const highlightMat = new THREE.MeshStandardMaterial({
    color: PALETTE.decorativeElements.saleTag,
    emissive: PALETTE.decorativeElements.saleTag,
    emissiveIntensity: 0.0,
    roughness: 0.45,
  });
  const endKinds = [
    [-0.24, 'chips'],
    [0.0, 'cookies'],
    [0.24, 'soda'],
  ];
  for (const [bx, kind] of endKinds) {
    const p = createProductMesh(kind);
    p.scale.setScalar(1.32);
    p.position.set(bx, 0.85, 0.02);
    endcapGroup.add(p);
  }
  const saleSign = new THREE.Mesh(rbox(0.56, 0.22, 0.04, 0.015, 2), highlightMat);
  saleSign.position.set(0, 1.36, 0.02);
  endcapGroup.add(saleSign);
  g.add(endcapGroup);

  return { group: g, highlightMat };
}

function buildArrowCone(material, yawRad) {
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 3), material);
  arrow.rotation.x = Math.PI / 2;
  arrow.rotation.z = -yawRad;
  arrow.scale.set(1, 1, 0.12);
  return arrow;
}

export function buildWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);

  // 1. Multi-stop Sky Dome
  const skyGeo = new THREE.SphereGeometry(95, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      zenith: { value: new THREE.Color(PALETTE.lighting.skyZenith) },
      mid: { value: new THREE.Color(PALETTE.lighting.skyMid) },
      horizon: { value: new THREE.Color(PALETTE.lighting.skyHorizon) },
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
      uniform vec3 zenith;
      uniform vec3 mid;
      uniform vec3 horizon;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, 0.0, 1.0);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.26, h));
        col = mix(col, zenith, smoothstep(0.24, 0.78, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  world.add(new THREE.Mesh(skyGeo, skyMat));

  const cloudMat = new THREE.MeshBasicMaterial({ color: '#f3efe6', transparent: true, opacity: 0.72 });
  const cloudGroup = new THREE.Group();
  for (const [cx, cy, cz, s] of [
    [-18, 22, -32, 1.3],
    [16, 25, -36, 1.5],
    [4, 20, 34, 1.1],
  ]) {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    for (const [ox, oy, oz, w] of [
      [0, 0, 0, 3.6],
      [-1.8, -0.3, 0.2, 2.4],
      [1.9, -0.2, -0.2, 2.6],
    ]) {
      const puff = new THREE.Mesh(rbox(w * s, 1.1 * s, 1.4 * s, 0.45 * s, 3), cloudMat);
      puff.position.set(ox * s, oy * s, oz * s);
      cg.add(puff);
    }
    cloudGroup.add(cg);
  }
  world.add(cloudGroup);

  // 2. Ground, Road, Crosswalk & Sidewalk
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(60, 0.2, 60),
    mat(PALETTE.streets.grass, 'concrete')
  );
  ground.position.y = -0.1;
  ground.receiveShadow = true;
  world.add(ground);

  const roadTopY = 0.0;
  const road = new THREE.Mesh(new THREE.BoxGeometry(50, 0.04, 6.2), mat(PALETTE.streets.asphalt, 'concrete'));
  road.position.set(0, -0.015, 9.3);
  road.receiveShadow = true;
  world.add(road);

  const stripeMat = mat(PALETTE.streets.laneStripe, 'concrete');
  for (let dx = -20; dx <= 20; dx += 3.2) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.01, 0.14), stripeMat);
    dash.position.set(dx, 0.008, 9.3);
    world.add(dash);
  }
  for (let cz = 6.7; cz <= 11.9; cz += 0.85) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.012, 0.42), stripeMat);
    bar.position.set(-4.6, 0.008, cz);
    world.add(bar);
  }

  const sidewalkTopY = 0.14;
  const sidewalk = new THREE.Mesh(
    rbox(32, 0.14, 15.6, 0.02, 2),
    mat(PALETTE.streets.sidewalk, 'concrete')
  );
  sidewalk.position.set(0, 0.07, -1.6);
  sidewalk.receiveShadow = true;
  world.add(sidewalk);

  const curb = new THREE.Mesh(rbox(32, 0.15, 0.22, 0.03, 2), mat(PALETTE.streets.curb, 'concrete'));
  curb.position.set(0, 0.075, 6.15);
  curb.receiveShadow = true;
  world.add(curb);

  const lamp = buildStreetlight();
  lamp.position.set(-5.6, sidewalkTopY, 5.4);
  lamp.rotation.y = Math.PI / 2;
  world.add(lamp);

  const tree = buildTree();
  tree.position.set(6.4, sidewalkTopY, 5.2);
  world.add(tree);

  const car = buildPassengerCar(PALETTE.environmentalProps.carBody);
  car.position.set(5.4, roadTopY, 7.6);
  world.add(car);

  // 3. Corner Supermarket Building
  const storeGroup = new THREE.Group();
  world.add(storeGroup);

  const wallMat = mat(PALETTE.buildings.plasterWarm, 'concrete');
  const accentMat = mat(PALETTE.buildings.storeAccentWall, 'concrete');
  const brickMat = mat(PALETTE.buildings.brickMuted, 'concrete');
  const floorMat = mat(PALETTE.buildings.storeFloor, 'concrete');
  const frameMat = mat(PALETTE.buildings.windowFrame, 'metal');

  const storeFloor = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.02, 10.4), floorMat);
  storeFloor.position.set(0, sidewalkTopY, -3.0);
  storeFloor.receiveShadow = true;
  storeGroup.add(storeFloor);

  const wallH = 3.6;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.8, wallH, 0.28), accentMat);
  backWall.position.set(0, sidewalkTopY + wallH / 2, -8.2);
  backWall.castShadow = true;
  backWall.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, wallH, 10.6), brickMat);
  leftWall.position.set(-5.8, sidewalkTopY + wallH / 2, -3.0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, wallH, 10.6), wallMat);
  rightWall.position.set(5.8, sidewalkTopY + wallH / 2, -3.0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  storeGroup.add(backWall, leftWall, rightWall);

  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(3.6, wallH, 0.28), brickMat);
  leftPillar.position.set(-4.0, sidewalkTopY + wallH / 2, 2.2);
  leftPillar.castShadow = true;

  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.45, 0.28), brickMat);
  doorHeader.position.set(-1.2, sidewalkTopY + 2.15 + 0.725, 2.2);

  const rightBase = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.72, 0.28), brickMat);
  rightBase.position.set(2.8, sidewalkTopY + 0.36, 2.2);
  const rightTop = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.75, 0.28), brickMat);
  rightTop.position.set(2.8, sidewalkTopY + wallH - 0.375, 2.2);
  storeGroup.add(leftPillar, doorHeader, rightBase, rightTop);

  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.08, 0.32), frameMat);
  doorFrameTop.position.set(-1.2, sidewalkTopY + 2.15, 2.2);
  for (const dx of [-2.2, -0.2]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.15, 0.32), frameMat);
    jamb.position.set(dx, sidewalkTopY + 1.075, 2.2);
    storeGroup.add(jamb);
  }
  storeGroup.add(doorFrameTop);

  const frontWindow = buildFramedWindow(5.7, 2.12, 3, 0.0);
  frontWindow.position.set(2.8, sidewalkTopY + 0.72 + 1.06, 2.2);
  storeGroup.add(frontWindow);

  const sideWin = buildFramedWindow(2.6, 1.45, 2, 0.22);
  sideWin.rotation.y = Math.PI / 2;
  sideWin.position.set(-5.68, sidewalkTopY + 1.65, -2.2);
  storeGroup.add(sideWin);

  const roofGroup = new THREE.Group();
  const roofSlab = new THREE.Mesh(rbox(12.2, 0.30, 11.0, 0.04, 2), mat(PALETTE.buildings.roofSlate, 'concrete'));
  roofSlab.position.set(0, sidewalkTopY + wallH + 0.15, -3.0);
  roofSlab.castShadow = true;
  roofGroup.add(roofSlab);

  const awning = new THREE.Mesh(rbox(11.6, 0.42, 0.75, 0.04, 2), mat(PALETTE.buildings.storeAccentWall, 'clothing'));
  awning.position.set(0, sidewalkTopY + 3.05, 2.55);
  awning.castShadow = true;
  roofGroup.add(awning);
  storeGroup.add(roofGroup);

  // 4. Far Back Wall Dairy Cooler — stocked with real labeled MILK cartons!
  const coolerGroup = new THREE.Group();
  coolerGroup.position.set(-1.2, sidewalkTopY, -7.65);
  const coolerBody = new THREE.Mesh(rbox(5.6, 2.45, 0.85, 0.04, 2), mat(PALETTE.furniture.coolerFrame, 'metal'));
  coolerBody.position.y = 1.225;
  coolerBody.castShadow = true;
  coolerGroup.add(coolerBody);

  const coolerGlowMat = new THREE.MeshStandardMaterial({
    color: PALETTE.furniture.coolerGlow,
    emissive: '#9fd7f5',
    emissiveIntensity: 0.52,
    roughness: 0.4,
  });
  const coolerBack = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.95, 0.08), coolerGlowMat);
  coolerBack.position.set(0, 1.24, 0.32);
  coolerGroup.add(coolerBack);

  for (const sy of [0.55, 1.10, 1.65]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.04, 0.42), mat('#cfd7df', 'metal'));
    shelf.position.set(0, sy, 0.34);
    coolerGroup.add(shelf);
    for (let mx = -2.1; mx <= 2.1; mx += 0.42) {
      const carton = createProductMesh('milk');
      carton.scale.setScalar(1.08);
      carton.position.set(mx, sy + 0.02, 0.38);
      coolerGroup.add(carton);
    }
  }
  const coolerGlass = buildFramedWindow(5.2, 2.0, 4, 0.0);
  coolerGlass.position.set(0, 1.24, 0.45);
  coolerGroup.add(coolerGlass);
  storeGroup.add(coolerGroup);

  // 5. Central Snack & Impulse Aisles
  const aisle1 = buildAisleShelf(3.2);
  aisle1.group.position.set(-3.1, sidewalkTopY, -3.4);
  const aisle2 = buildAisleShelf(3.2);
  aisle2.group.position.set(-0.6, sidewalkTopY, -3.4);
  const aisle3 = buildAisleShelf(3.2);
  aisle3.group.position.set(1.9, sidewalkTopY, -3.4);
  storeGroup.add(aisle1.group, aisle2.group, aisle3.group);

  // 6. Front Checkout Counter
  const counterGroup = new THREE.Group();
  counterGroup.position.set(3.2, sidewalkTopY, -0.2);
  const cBody = new THREE.Mesh(rbox(0.85, 0.92, 2.4, 0.03, 2), mat(PALETTE.furniture.counterWood, 'wood'));
  cBody.position.y = 0.46;
  cBody.castShadow = true;
  cBody.receiveShadow = true;
  const cTop = new THREE.Mesh(rbox(0.92, 0.06, 2.48, 0.02, 2), mat(PALETTE.furniture.counterTop, 'concrete'));
  cTop.position.y = 0.95;
  cTop.receiveShadow = true;
  counterGroup.add(cBody, cTop);

  const posBase = new THREE.Mesh(rbox(0.24, 0.20, 0.24, 0.02, 2), mat('#2d333b', 'metal'));
  posBase.position.set(0.05, 1.08, -0.55);
  const posScreen = new THREE.Mesh(
    rbox(0.06, 0.26, 0.34, 0.015, 2),
    new THREE.MeshStandardMaterial({ color: '#394c5c', emissive: '#5fa4cc', emissiveIntensity: 0.45 })
  );
  posScreen.position.set(0.05, 1.24, -0.55);
  posScreen.rotation.z = 0.15;
  counterGroup.add(posBase, posScreen);

  // Full $41.50 counter basket — every single item matches the receipt & faces the checkout camera!
  const counterBasket = new THREE.Group();
  counterBasket.position.set(-0.08, 0.98, 0.25);
  const cb = new THREE.Mesh(rbox(0.50, 0.16, 0.38, 0.02, 2), mat(PALETTE.environmentalProps.basketRed, 'plastic_prop'));
  cb.position.y = 0.08;
  cb.castShadow = true;
  counterBasket.add(cb);

  const itemsRoot = new THREE.Group();
  itemsRoot.rotation.y = -1.08; // Face straight toward checkout camera (-x, +z)

  const cCookies = createProductMesh('cookies');
  cCookies.position.set(-0.18, 0.21, -0.06);
  cCookies.rotation.z = 0.08;
  cCookies.scale.setScalar(1.06);

  const cMilk = createProductMesh('milk');
  cMilk.position.set(0.00, 0.23, -0.07);
  cMilk.scale.setScalar(1.12);

  const cSoda = createProductMesh('soda');
  cSoda.position.set(0.18, 0.17, -0.05);
  cSoda.rotation.z = -0.08;
  cSoda.scale.setScalar(1.05);

  const cChips = createProductMesh('chips');
  cChips.position.set(-0.10, 0.07, 0.10);
  cChips.rotation.z = 0.10;
  cChips.scale.setScalar(0.92);

  const cChoco = createProductMesh('chocolate');
  cChoco.position.set(0.09, 0.115, 0.11);
  cChoco.rotation.x = -0.18;
  cChoco.rotation.z = -0.10;
  cChoco.scale.setScalar(0.94);

  itemsRoot.add(cCookies, cMilk, cSoda, cChips, cChoco);
  counterBasket.add(itemsRoot);
  counterBasket.visible = false;
  counterGroup.add(counterBasket);
  storeGroup.add(counterGroup);

  // 7. Beat 2 Glowing Forced-Path Overlay + Directional Arrows
  const pathGroup = new THREE.Group();
  pathGroup.position.y = sidewalkTopY + 0.025;
  const pathMat = new THREE.MeshStandardMaterial({
    color: '#d6a449',
    emissive: '#e8b34f',
    emissiveIntensity: 0.72,
    roughness: 0.35,
  });
  const pathPts = [
    [-1.2, 2.3],
    [-1.85, 0.4],
    [-1.85, -6.3],
    [0.65, -6.3],
    [0.65, -0.2],
    [2.1, -0.2],
  ];
  for (let i = 1; i < pathPts.length; i++) {
    const [x0, z0] = pathPts[i - 1];
    const [x1, z1] = pathPts[i];
    const len = Math.hypot(x1 - x0, z1 - z0);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, len), pathMat);
    seg.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    seg.rotation.y = Math.atan2(x1 - x0, z1 - z0);
    pathGroup.add(seg);
  }

  for (const [ax, az, ayaw] of [
    [-1.85, -1.8, Math.PI],
    [-1.85, -4.4, Math.PI],
    [-0.6, -6.3, Math.PI / 2],
    [0.65, -4.4, 0],
    [0.65, -1.8, 0],
    [1.45, -0.2, Math.PI / 2],
  ]) {
    const arr = buildArrowCone(pathMat, ayaw);
    arr.position.set(ax, 0.012, az);
    pathGroup.add(arr);
  }

  const doorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.54, 24),
    new THREE.MeshBasicMaterial({ color: '#58b37b', side: THREE.DoubleSide })
  );
  doorRing.rotation.x = -Math.PI / 2;
  doorRing.position.set(-1.2, 0.01, 2.3);
  const coolerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.66, 24),
    new THREE.MeshBasicMaterial({ color: '#5eb5e8', side: THREE.DoubleSide })
  );
  coolerRing.rotation.x = -Math.PI / 2;
  coolerRing.position.set(-1.2, 0.01, -6.6);
  const counterRing = new THREE.Mesh(
    new THREE.RingGeometry(0.38, 0.56, 24),
    new THREE.MeshBasicMaterial({ color: '#e06a5a', side: THREE.DoubleSide })
  );
  counterRing.rotation.x = -Math.PI / 2;
  counterRing.position.set(2.2, 0.01, -0.2);
  pathGroup.add(doorRing, coolerRing, counterRing);
  pathGroup.visible = false;
  storeGroup.add(pathGroup);

  // Beat 4 Shortcut Overlay (Door -> Cashier direct 30s dashed green path)
  const shortcutGroup = new THREE.Group();
  shortcutGroup.position.y = sidewalkTopY + 0.035;
  const shortMat = new THREE.MeshStandardMaterial({
    color: '#58b37b',
    emissive: '#6ad994',
    emissiveIntensity: 0.85,
    roughness: 0.3,
  });
  for (let u = 0.08; u <= 0.92; u += 0.18) {
    const sx = -1.1 + (2.1 - -1.1) * u;
    const sz = 2.1 + (-0.2 - 2.1) * u;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.42), shortMat);
    dash.position.set(sx, 0, sz);
    dash.rotation.y = Math.atan2(2.1 - -1.1, -0.2 - 2.1);
    shortcutGroup.add(dash);
  }
  const shortArrow = buildArrowCone(shortMat, Math.atan2(2.1 - -1.1, -0.2 - 2.1));
  shortArrow.position.set(1.65, 0.012, 0.12);
  shortcutGroup.add(shortArrow);
  shortcutGroup.visible = false;
  storeGroup.add(shortcutGroup);

  // 8. Balanced 3-Point Lighting Rig
  const hemi = new THREE.HemisphereLight(PALETTE.lighting.hemiSky, PALETTE.lighting.hemiGround, 0.92);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight(PALETTE.lighting.sunKey, 1.35);
  sunKey.position.set(-10, 16, 12);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(2048, 2048);
  sunKey.shadow.camera.near = 2;
  sunKey.shadow.camera.far = 45;
  sunKey.shadow.camera.left = -14;
  sunKey.shadow.camera.right = 14;
  sunKey.shadow.camera.top = 14;
  sunKey.shadow.camera.bottom = -14;
  sunKey.shadow.bias = -0.0005;
  scene.add(sunKey);

  const storeFill1 = new THREE.PointLight(PALETTE.lighting.storePractical, 1.15, 16, 1.4);
  storeFill1.position.set(-1.2, 3.3, -2.5);
  const storeFill2 = new THREE.PointLight(PALETTE.lighting.storePractical, 0.95, 14, 1.4);
  storeFill2.position.set(2.5, 3.2, -0.5);
  const coolerLight = new THREE.PointLight(PALETTE.lighting.coolerPractical, 0.9, 10, 1.5);
  coolerLight.position.set(-1.2, 2.6, -6.8);
  scene.add(storeFill1, storeFill2, coolerLight);

  return {
    sidewalkTopY,
    roadTopY,
    roofGroup,
    pathGroup,
    shortcutGroup,
    counterBasket,
    endcapHighlightMats: [aisle1.highlightMat, aisle2.highlightMat, aisle3.highlightMat],
    cloudGroup,
  };
}
