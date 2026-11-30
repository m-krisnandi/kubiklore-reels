import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PALETTE, MATERIAL_SPECS } from './palette.js';
import { createProductMesh } from './products.js';

function mat(color, specKey = 'clothing', extra = {}) {
  const s = MATERIAL_SPECS[specKey] || MATERIAL_SPECS.clothing;
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: s.roughness,
    metalness: s.metalness,
    clearcoat: s.clearcoat,
    ...extra,
  });
}

function rbox(w, h, d, r = 0.025, segs = 3) {
  return new RoundedBoxGeometry(w, h, d, segs, Math.min(r, w * 0.4, h * 0.4, d * 0.4));
}

function buildHeadAndFace({ skinMat, hairColor, browThick = 0.022, mustache = false, glasses = false }) {
  const neckPivot = new THREE.Group();
  const hairMat = mat(hairColor, 'hair');
  const darkMat = mat('#1d2026', 'hair');
  const blushMat = mat(PALETTE.mainCharacters.blush, 'skin');

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.08, 12), skinMat);
  neck.position.y = 0.03;
  neck.castShadow = true;
  neckPivot.add(neck);

  // Chunky stylized blocky head (0.39m H -> ~0.223x total 1.75m adult height)
  const headCenterY = 0.255;
  const headMesh = new THREE.Mesh(rbox(0.36, 0.39, 0.34, 0.065, 4), skinMat);
  headMesh.position.y = headCenterY;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  neckPivot.add(headMesh);

  // Ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(rbox(0.045, 0.095, 0.06, 0.02, 2), skinMat);
    ear.position.set(sx * 0.19, headCenterY - 0.01, -0.01);
    ear.castShadow = true;
    neckPivot.add(ear);
  }

  // Nose
  const nose = new THREE.Mesh(rbox(0.044, 0.046, 0.042, 0.016, 2), skinMat);
  nose.position.set(0, headCenterY - 0.015, 0.175);
  neckPivot.add(nose);

  // Soft rosy cheek blush
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 12), blushMat);
    cheek.rotation.x = Math.PI / 2;
    cheek.position.set(sx * 0.095, headCenterY - 0.045, 0.169);
    neckPivot.add(cheek);
  }

  // Rounded dark eyes + specular white catchlight
  const eyeGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.016, 14);
  const catchGeo = new THREE.SphereGeometry(0.008, 8, 8);
  const catchMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  const leftEye = new THREE.Group();
  leftEye.position.set(-0.072, headCenterY + 0.022, 0.167);
  const lEyeMesh = new THREE.Mesh(eyeGeo, darkMat);
  lEyeMesh.rotation.x = Math.PI / 2;
  const lCatch = new THREE.Mesh(catchGeo, catchMat);
  lCatch.position.set(0.009, 0.01, 0.008);
  leftEye.add(lEyeMesh, lCatch);

  const rightEye = new THREE.Group();
  rightEye.position.set(0.072, headCenterY + 0.022, 0.167);
  const rEyeMesh = new THREE.Mesh(eyeGeo, darkMat);
  rEyeMesh.rotation.x = Math.PI / 2;
  const rCatch = new THREE.Mesh(catchGeo, catchMat);
  rCatch.position.set(0.009, 0.01, 0.008);
  rightEye.add(rEyeMesh, rCatch);

  neckPivot.add(leftEye, rightEye);

  // Expressive curved/beveled brows
  const baseBrowY = headCenterY + 0.074;
  const leftBrow = new THREE.Mesh(rbox(0.068, browThick, 0.018, 0.006, 2), hairMat);
  leftBrow.position.set(-0.072, baseBrowY, 0.171);
  const rightBrow = new THREE.Mesh(rbox(0.068, browThick, 0.018, 0.006, 2), hairMat);
  rightBrow.position.set(0.072, baseBrowY, 0.171);
  neckPivot.add(leftBrow, rightBrow);

  // Compact mouth (scaled dynamically by visemes)
  const mouthMat = mat('#7c3a36', 'clothing');
  const mouth = new THREE.Mesh(rbox(0.068, 0.036, 0.016, 0.008, 2), mouthMat);
  mouth.position.set(0, headCenterY - 0.088, 0.168);
  neckPivot.add(mouth);

  if (mustache) {
    const stache = new THREE.Mesh(rbox(0.11, 0.026, 0.024, 0.008, 2), hairMat);
    stache.position.set(0, headCenterY - 0.055, 0.173);
    neckPivot.add(stache);
  }

  if (glasses) {
    const frameMat = mat(PALETTE.supportingCharacters.hendraGlasses, 'metal');
    const lensMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.08, depthWrite: false });
    for (const sx of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.006, 8, 20), frameMat);
      rim.position.set(sx * 0.074, headCenterY + 0.02, 0.184);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.005, 16), lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(sx * 0.074, headCenterY + 0.02, 0.184);
      const temple = new THREE.Mesh(rbox(0.008, 0.008, 0.18, 0.002, 1), frameMat);
      temple.position.set(sx * 0.118, headCenterY + 0.02, 0.095);
      neckPivot.add(rim, lens, temple);
    }
    const bridge = new THREE.Mesh(rbox(0.062, 0.008, 0.008, 0.002, 1), frameMat);
    bridge.position.set(0, headCenterY + 0.024, 0.184);
    neckPivot.add(bridge);
  }

  return {
    neckPivot,
    hairMat,
    headCenterY,
    face: { leftEye, rightEye, leftBrow, rightBrow, mouth, baseBrowY },
  };
}

function buildHumanBase(config) {
  const {
    id,
    seed,
    skinColor = PALETTE.mainCharacters.skin,
    hairColor,
    shirtColor,
    jacketColor,
    trouserColor,
    shoeUpperColor,
    browThick = 0.02,
    mustache = false,
    glasses = false,
    skirt = null,
    apron = false,
    rolledSleeves = false,
    backpack = false,
    satchel = false,
    hairStyle = 'side_part',
  } = config;

  const root = new THREE.Group();
  root.name = `char_${id}`;
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = mat(skinColor, 'skin');
  const shirtMat = mat(shirtColor, 'clothing');
  const jacketMat = mat(jacketColor || shirtColor, 'clothing');
  const trouserMat = mat(trouserColor, 'clothing');
  const shoeUpperMat = mat(shoeUpperColor, 'shoe_upper');
  const shoeSoleMat = mat(PALETTE.clothing.shoeSole, 'shoe_sole');

  const upperLegLen = 0.34;
  const lowerLegLen = 0.31;
  const ankleHeight = 0.075;
  const hipY = upperLegLen + lowerLegLen + ankleHeight;

  const waist = new THREE.Mesh(rbox(0.38, 0.12, 0.24, 0.03, 3), trouserMat);
  waist.position.y = hipY + 0.03;
  waist.castShadow = true;
  bodyGroup.add(waist);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = hipY + 0.06;
  bodyGroup.add(torsoPivot);

  const torsoH = 0.49;
  const torso = new THREE.Mesh(rbox(0.41, torsoH, 0.25, 0.04, 3), jacketMat);
  torso.position.y = torsoH / 2;
  torso.castShadow = true;
  torso.receiveShadow = true;
  torsoPivot.add(torso);

  const frontPanel = new THREE.Mesh(rbox(0.14, torsoH * 0.9, 0.025, 0.008, 2), shirtMat);
  frontPanel.position.set(0, torsoH * 0.49, 0.12);
  torsoPivot.add(frontPanel);

  const collar = new THREE.Mesh(rbox(0.22, 0.055, 0.17, 0.018, 2), shirtMat);
  collar.position.set(0, torsoH + 0.008, 0.01);
  torsoPivot.add(collar);

  if (apron) {
    const apronMat = mat(PALETTE.supportingCharacters.hendraApron, 'clothing');
    const apronBib = new THREE.Mesh(rbox(0.29, 0.34, 0.025, 0.01, 2), apronMat);
    apronBib.position.set(0, 0.22, 0.126);
    const apronSkirt = new THREE.Mesh(rbox(0.40, 0.32, 0.265, 0.02, 2), apronMat);
    apronSkirt.position.set(0, -0.10, 0.006);
    apronSkirt.castShadow = true;
    torsoPivot.add(apronBib, apronSkirt);
  }

  if (skirt) {
    const skirtMat = mat(skirt.color, 'clothing');
    const skirtGroup = new THREE.Group();
    skirtGroup.position.set(0, hipY - 0.09, 0);
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.195, 0.265, 0.30, 16, 1),
      skirtMat
    );
    cone.scale.set(1.06, 1, 0.78);
    cone.castShadow = true;
    skirtGroup.add(cone);
    const band = new THREE.Mesh(rbox(0.40, 0.05, 0.26, 0.02, 2), skirtMat);
    band.position.y = 0.145;
    skirtGroup.add(band);
    bodyGroup.add(skirtGroup);
  }

  if (backpack) {
    const packMat = mat(PALETTE.mainCharacters.leoBackpack, 'clothing');
    const strapMat = mat('#364659', 'clothing');
    const mainComp = new THREE.Mesh(rbox(0.29, 0.35, 0.14, 0.035, 3), packMat);
    mainComp.position.set(0, 0.25, -0.185);
    mainComp.castShadow = true;
    const pocket = new THREE.Mesh(rbox(0.22, 0.17, 0.05, 0.02, 2), mat('#465c75', 'clothing'));
    pocket.position.set(0, 0.17, -0.26);
    torsoPivot.add(mainComp, pocket);
    for (const sx of [-1, 1]) {
      const strap = new THREE.Mesh(rbox(0.048, 0.39, 0.27, 0.015, 2), strapMat);
      strap.position.set(sx * 0.105, 0.28, -0.01);
      torsoPivot.add(strap);
    }
  }

  if (satchel) {
    const satMat = mat(PALETTE.mainCharacters.minaSatchel, 'clothing');
    const strap = new THREE.Mesh(rbox(0.44, 0.036, 0.27, 0.01, 2), satMat);
    strap.position.set(0, 0.25, 0);
    strap.rotation.z = -0.62;
    const bag = new THREE.Mesh(rbox(0.08, 0.19, 0.20, 0.022, 2), satMat);
    bag.position.set(0.23, 0.02, -0.03);
    bag.castShadow = true;
    torsoPivot.add(strap, bag);
  }

  const { neckPivot, hairMat, headCenterY, face } = buildHeadAndFace({
    skinMat,
    hairColor,
    browThick,
    mustache,
    glasses,
  });
  neckPivot.position.y = torsoH + 0.02;
  torsoPivot.add(neckPivot);

  if (hairStyle === 'side_part') {
    const cap = new THREE.Mesh(rbox(0.385, 0.12, 0.365, 0.045, 3), hairMat);
    cap.position.set(0, headCenterY + 0.16, -0.01);
    const wave = new THREE.Mesh(rbox(0.28, 0.095, 0.16, 0.04, 3), hairMat);
    wave.position.set(-0.04, headCenterY + 0.185, 0.095);
    wave.rotation.z = -0.08;
    const back = new THREE.Mesh(rbox(0.375, 0.23, 0.12, 0.035, 3), hairMat);
    back.position.set(0, headCenterY + 0.06, -0.145);
    neckPivot.add(cap, wave, back);
  } else if (hairStyle === 'bob_bangs') {
    const crown = new THREE.Mesh(rbox(0.395, 0.13, 0.375, 0.05, 3), hairMat);
    crown.position.set(0, headCenterY + 0.155, -0.01);
    const bangs = new THREE.Mesh(rbox(0.34, 0.085, 0.08, 0.025, 2), hairMat);
    bangs.position.set(0, headCenterY + 0.125, 0.15);
    const backBob = new THREE.Mesh(rbox(0.40, 0.31, 0.16, 0.045, 3), hairMat);
    backBob.position.set(0, headCenterY + 0.01, -0.125);
    for (const sx of [-1, 1]) {
      const sideLock = new THREE.Mesh(rbox(0.065, 0.27, 0.18, 0.025, 2), hairMat);
      sideLock.position.set(sx * 0.175, headCenterY + 0.01, -0.01);
      neckPivot.add(sideLock);
    }
    neckPivot.add(crown, bangs, backBob);
  } else if (hairStyle === 'neat_elder') {
    const cap = new THREE.Mesh(rbox(0.375, 0.095, 0.355, 0.04, 3), hairMat);
    cap.position.set(0, headCenterY + 0.165, -0.01);
    const back = new THREE.Mesh(rbox(0.365, 0.18, 0.10, 0.03, 3), hairMat);
    back.position.set(0, headCenterY + 0.075, -0.145);
    neckPivot.add(cap, back);
  }

  function buildArm(side) {
    const sx = side === 'left' ? -1 : 1;
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(sx * 0.255, torsoH - 0.055, 0);
    torsoPivot.add(shoulderPivot);

    const shoulderCap = new THREE.Mesh(rbox(0.115, 0.11, 0.125, 0.035, 3), jacketMat);
    shoulderCap.position.y = -0.02;
    shoulderCap.castShadow = true;
    shoulderPivot.add(shoulderCap);

    const upperArm = new THREE.Mesh(rbox(0.105, 0.21, 0.11, 0.03, 3), jacketMat);
    upperArm.position.y = -0.125;
    upperArm.castShadow = true;
    shoulderPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.y = -0.23;
    shoulderPivot.add(elbowPivot);

    const forearmMat = rolledSleeves ? skinMat : jacketMat;
    if (rolledSleeves) {
      const cuff = new THREE.Mesh(rbox(0.112, 0.045, 0.115, 0.015, 2), jacketMat);
      cuff.position.y = -0.02;
      elbowPivot.add(cuff);
    }
    const forearm = new THREE.Mesh(rbox(0.092, 0.19, 0.096, 0.025, 3), forearmMat);
    forearm.position.y = -0.095;
    forearm.castShadow = true;
    elbowPivot.add(forearm);

    const wristPivot = new THREE.Group();
    wristPivot.position.y = -0.195;
    elbowPivot.add(wristPivot);

    const hand = new THREE.Mesh(rbox(0.078, 0.088, 0.082, 0.026, 2), skinMat);
    hand.position.y = -0.04;
    hand.castShadow = true;
    wristPivot.add(hand);

    return { shoulderPivot, elbowPivot, wristPivot };
  }

  const leftArm = buildArm('left');
  const rightArm = buildArm('right');

  function buildLeg(side) {
    const sx = side === 'left' ? -1 : 1;
    const hipPivot = new THREE.Group();
    hipPivot.position.set(sx * 0.105, hipY, 0);
    bodyGroup.add(hipPivot);

    const legMat = skirt ? skinMat : trouserMat;
    const upperLeg = new THREE.Mesh(rbox(0.145, upperLegLen, 0.155, 0.03, 3), legMat);
    upperLeg.position.y = -upperLegLen / 2;
    upperLeg.castShadow = true;
    hipPivot.add(upperLeg);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -upperLegLen;
    hipPivot.add(kneePivot);

    const lowerLeg = new THREE.Mesh(rbox(0.132, lowerLegLen, 0.142, 0.028, 3), legMat);
    lowerLeg.position.y = -lowerLegLen / 2;
    lowerLeg.castShadow = true;
    kneePivot.add(lowerLeg);

    const anklePivot = new THREE.Group();
    anklePivot.position.y = -lowerLegLen;
    kneePivot.add(anklePivot);

    const shoeUpper = new THREE.Mesh(rbox(0.144, 0.052, 0.225, 0.022, 3), shoeUpperMat);
    shoeUpper.position.set(0, -0.026, 0.036);
    shoeUpper.castShadow = true;
    const shoeSole = new THREE.Mesh(rbox(0.152, 0.026, 0.236, 0.01, 2), shoeSoleMat);
    shoeSole.position.set(0, -ankleHeight + 0.013, 0.036);
    shoeSole.castShadow = true;
    anklePivot.add(shoeUpper, shoeSole);

    return { hipPivot, kneePivot, anklePivot };
  }

  const leftLeg = buildLeg('left');
  const rightLeg = buildLeg('right');

  // Optional carried props on Leo — real labeled blocky grocery products!
  const props = {};
  if (id === 'leo') {
    const basket = new THREE.Group();
    basket.position.set(-0.08, -0.17, 0.15);
    basket.rotation.x = 0.95;
    const bMat = mat(PALETTE.environmentalProps.basketRed, 'plastic_prop');
    const bBody = new THREE.Mesh(rbox(0.42, 0.18, 0.30, 0.02, 2), bMat);
    bBody.castShadow = true;
    basket.add(bBody);

    // 5 exact labeled items inside Leo's basket facing forward (+Z)
    const bCookies = createProductMesh('cookies');
    bCookies.position.set(-0.14, 0.13, -0.06);
    bCookies.rotation.z = 0.08;
    bCookies.scale.setScalar(0.90);

    const bMilk = createProductMesh('milk');
    bMilk.position.set(0.01, 0.14, -0.06);
    bMilk.scale.setScalar(0.96);

    const bSoda = createProductMesh('soda');
    bSoda.position.set(0.15, 0.10, -0.05);
    bSoda.rotation.z = -0.06;
    bSoda.scale.setScalar(0.88);

    const bChips = createProductMesh('chips');
    bChips.position.set(-0.09, 0.01, 0.08);
    bChips.rotation.z = 0.10;
    bChips.scale.setScalar(0.82);

    const bChoco = createProductMesh('chocolate');
    bChoco.position.set(0.08, 0.055, 0.085);
    bChoco.rotation.z = -0.10;
    bChoco.scale.setScalar(0.84);

    basket.add(bCookies, bMilk, bSoda, bChips, bChoco);
    basket.visible = false;
    rightArm.wristPivot.add(basket);
    props.basket = basket;

    const milk = createProductMesh('milk');
    milk.position.set(0, -0.11, 0.08);
    milk.visible = false;
    leftArm.wristPivot.add(milk);
    props.milk = milk;

    const chips = createProductMesh('chips');
    chips.position.set(0, -0.12, 0.09);
    chips.rotation.y = Math.PI / 2;
    chips.visible = false;
    rightArm.wristPivot.add(chips);
    props.chips = chips;
  }

  return {
    id,
    seed,
    root,
    bodyGroup,
    torsoPivot,
    metrics: { upperLegLen, lowerLegLen, ankleHeight, totalHeight: 1.75 },
    pivots: {
      neck: neckPivot,
      leftShoulder: leftArm.shoulderPivot,
      rightShoulder: rightArm.shoulderPivot,
      leftElbow: leftArm.elbowPivot,
      rightElbow: rightArm.elbowPivot,
      leftWrist: leftArm.wristPivot,
      rightWrist: rightArm.wristPivot,
      leftHip: leftLeg.hipPivot,
      rightHip: rightLeg.hipPivot,
      leftKnee: leftLeg.kneePivot,
      rightKnee: rightLeg.kneePivot,
      leftAnkle: leftLeg.anklePivot,
      rightAnkle: rightLeg.anklePivot,
    },
    face,
    props,
  };
}

export function createCast() {
  const leo = buildHumanBase({
    id: 'leo',
    seed: 1.1,
    hairColor: PALETTE.mainCharacters.leoHair,
    shirtColor: PALETTE.mainCharacters.leoShirt,
    jacketColor: PALETTE.mainCharacters.leoJacket,
    trouserColor: PALETTE.mainCharacters.leoTrousers,
    shoeUpperColor: PALETTE.clothing.shoeUpperDark,
    rolledSleeves: true,
    backpack: true,
    hairStyle: 'side_part',
  });

  const mina = buildHumanBase({
    id: 'mina',
    seed: 2.3,
    hairColor: PALETTE.mainCharacters.minaHair,
    shirtColor: PALETTE.mainCharacters.minaShirt,
    jacketColor: PALETTE.mainCharacters.minaCardigan,
    trouserColor: PALETTE.mainCharacters.minaSkirt,
    shoeUpperColor: PALETTE.clothing.shoeUpperBrown,
    browThick: 0.017,
    skirt: { color: PALETTE.mainCharacters.minaSkirt },
    satchel: true,
    hairStyle: 'bob_bangs',
  });

  const pakHendra = buildHumanBase({
    id: 'pak_hendra',
    seed: 3.7,
    hairColor: PALETTE.supportingCharacters.hendraHair,
    shirtColor: PALETTE.supportingCharacters.hendraShirt,
    jacketColor: PALETTE.supportingCharacters.hendraShirt,
    trouserColor: PALETTE.supportingCharacters.hendraTrousers,
    shoeUpperColor: PALETTE.clothing.shoeUpperDark,
    mustache: true,
    glasses: true,
    apron: true,
    rolledSleeves: true,
    hairStyle: 'neat_elder',
  });

  const kubo = buildCat();

  return { leo, mina, pakHendra, kubo };
}

function buildCat() {
  const root = new THREE.Group();
  root.name = 'char_kubo_cat';
  const dark = mat(PALETTE.supportingCharacters.kuboFurDark, 'hair');
  const white = mat(PALETTE.supportingCharacters.kuboFurLight, 'hair');
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#e8c45c' });

  const body = new THREE.Mesh(rbox(0.20, 0.22, 0.26, 0.05, 3), dark);
  body.position.set(0, 0.11, 0);
  body.castShadow = true;
  root.add(body);

  const chest = new THREE.Mesh(rbox(0.14, 0.16, 0.06, 0.025, 2), white);
  chest.position.set(0, 0.12, 0.125);
  root.add(chest);

  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(rbox(0.048, 0.14, 0.05, 0.018, 2), dark);
    leg.position.set(sx * 0.055, 0.07, 0.115);
    const paw = new THREE.Mesh(rbox(0.052, 0.032, 0.062, 0.014, 2), white);
    paw.position.set(sx * 0.055, 0.016, 0.13);
    root.add(leg, paw);
  }

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.25, 0.08);
  const head = new THREE.Mesh(rbox(0.18, 0.15, 0.16, 0.04, 3), dark);
  head.position.y = 0.06;
  head.castShadow = true;
  headPivot.add(head);

  const muzzle = new THREE.Mesh(rbox(0.10, 0.055, 0.04, 0.02, 2), white);
  muzzle.position.set(0, 0.028, 0.075);
  headPivot.add(muzzle);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.07, 4), dark);
    ear.position.set(sx * 0.06, 0.155, 0);
    ear.rotation.y = Math.PI / 4;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), eyeMat);
    eye.position.set(sx * 0.045, 0.07, 0.079);
    headPivot.add(ear, eye);
  }
  root.add(headPivot);

  const tail = new THREE.Mesh(rbox(0.04, 0.04, 0.22, 0.018, 2), dark);
  tail.position.set(0.08, 0.025, -0.14);
  tail.rotation.y = 0.45;
  root.add(tail);

  return { root, headPivot, tail };
}
