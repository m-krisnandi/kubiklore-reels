import * as THREE from 'three';
import { PALETTE } from './palette.js';
import { createCast } from './characters.js';
import { buildWorld } from './environment.js';
import { sampleActorPath, applyBlockyPose, lerp, smoothstep } from './locomotion.js';

const TIMELINE_URL = '/01_milk_corner_trap/audio/dialogue_timeline.json';

async function boot() {
  document.body.classList.add('ep01');
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const totalDuration = timeline.totalDurationSec || 50.12;

  const container = document.getElementById('app');
  const worldPinsEl = document.getElementById('world-pins');
  const labelPill = document.getElementById('label-pill');
  const receiptCard = document.getElementById('receipt-card');
  const captionBox = document.getElementById('caption-box');
  const speakerTag = document.getElementById('speaker-tag');
  const captionText = document.getElementById('caption-text');

  const pinPool = [];
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('div');
    el.className = 'world-pin';
    worldPinsEl.appendChild(el);
    pinPool.push(el);
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(PALETTE.lighting.skyHorizon, 0.011);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  container.insertBefore(renderer.domElement, container.firstChild);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 200);
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const world = buildWorld(scene);
  const cast = createCast();
  const yFloor = world.sidewalkTopY;

  scene.add(cast.leo.root, cast.mina.root, cast.pakHendra.root, cast.kubo.root);

  cast.kubo.root.position.set(0.35, yFloor, 3.10);
  cast.kubo.root.rotation.y = 0.25;

  const leoPath = [
    { t: 0.0, x: -1.25, z: 3.95, rotY: Math.PI },
    { t: 2.64, x: -1.25, z: 1.55, rotY: Math.PI },
    { t: 2.65, x: 1.95, z: -0.25, rotY: Math.PI / 2 },
    { t: 5.35, x: 1.95, z: -0.25, rotY: Math.PI / 2 },
    { t: 5.36, x: -1.20, z: 2.30, rotY: Math.PI },
    { t: 6.70, x: -1.85, z: 0.40, rotY: Math.PI },
    { t: 10.60, x: -1.85, z: -6.20, rotY: Math.PI },
    { t: 11.97, x: -1.20, z: -6.45, rotY: Math.PI },
    { t: 11.98, x: -2.22, z: -2.50, rotY: 0.45 },
    { t: 14.30, x: -2.22, z: -2.50, rotY: -1.25 },
    { t: 16.96, x: -2.22, z: -2.50, rotY: 0.50 },
    { t: 21.41, x: -2.22, z: -2.50, rotY: 2.40 },
    { t: 21.42, x: -0.60, z: -6.30, rotY: 0.35 },
    { t: 24.45, x: 0.65, z: -6.10, rotY: 0.0 },
    { t: 28.90, x: 0.65, z: -4.20, rotY: 0.0 },
    { t: 32.80, x: 0.65, z: -0.75, rotY: 0.20 },
    { t: 33.77, x: 1.95, z: -0.25, rotY: Math.PI / 2 },
    { t: 33.78, x: 1.95, z: -0.25, rotY: Math.PI / 2 },
    { t: 42.44, x: 1.95, z: -0.25, rotY: Math.PI / 2 },
    { t: 42.45, x: -1.05, z: 2.85, rotY: 0.12 },
    { t: 46.90, x: -0.65, z: 4.35, rotY: 0.18 },
    { t: 50.12, x: -0.65, z: 4.35, rotY: 0.18 },
  ];

  const minaPath = [
    { t: 0.0, x: -1.95, z: 4.55, rotY: Math.PI },
    { t: 2.64, x: -1.90, z: 2.35, rotY: Math.PI },
    { t: 2.65, x: 2.00, z: -1.05, rotY: 1.30 },
    { t: 5.35, x: 2.00, z: -1.05, rotY: 1.30 },
    { t: 5.36, x: -1.95, z: 2.80, rotY: Math.PI },
    { t: 11.97, x: -1.95, z: 1.40, rotY: Math.PI },
    { t: 11.98, x: -1.48, z: -2.60, rotY: -0.50 },
    { t: 16.96, x: -1.48, z: -2.60, rotY: -0.60 },
    { t: 18.20, x: -1.48, z: -2.60, rotY: 2.75 },
    { t: 21.41, x: -1.48, z: -2.60, rotY: 2.75 },
    { t: 21.42, x: -0.15, z: -6.85, rotY: 0.25 },
    { t: 24.45, x: 0.95, z: -6.50, rotY: 0.0 },
    { t: 28.90, x: 0.95, z: -4.85, rotY: 0.0 },
    { t: 33.00, x: 0.95, z: -1.35, rotY: 0.25 },
    { t: 33.77, x: 2.00, z: -1.05, rotY: 1.30 },
    { t: 33.78, x: 2.00, z: -1.05, rotY: 1.30 },
    { t: 42.44, x: 2.00, z: -1.05, rotY: 1.30 },
    { t: 42.45, x: -1.75, z: 3.15, rotY: 0.15 },
    { t: 47.10, x: -1.35, z: 4.55, rotY: 0.15 },
    { t: 50.12, x: -1.35, z: 4.55, rotY: 0.15 },
  ];

  function sampleSpeech(time) {
    let activeLine = null;
    for (const line of timeline.lines) {
      if (time >= line.startSec && time <= line.endSec) {
        activeLine = line;
        break;
      }
    }
    const result = {
      activeLine,
      visemes: { leo: 'rest', mina: 'rest', pak_hendra: 'rest' },
      open: { leo: 0, mina: 0, pak_hendra: 0 },
    };
    if (activeLine && activeLine.kind === 'dialogue' && Array.isArray(activeLine.visemes)) {
      const localT = time - activeLine.startSec;
      let cur = 'rest';
      let amp = 0;
      for (const v of activeLine.visemes) {
        if (localT >= v.tStart && localT <= v.tEnd) {
          cur = v.viseme || 'rest';
          amp = cur === 'rest' ? 0 : Math.min(1, 0.45 + (v.openness ?? 0.6) * 0.65);
          break;
        }
      }
      result.visemes[activeLine.speaker] = cur;
      result.open[activeLine.speaker] = amp;
    }
    return result;
  }

  let debugOverride = null;
  window.__DEBUG_CAMERA__ = (pos, target, showRoof = true) => {
    debugOverride = { pos, target, showRoof };
  };
  window.__CLEAR_DEBUG__ = () => {
    debugOverride = null;
  };
  window.__TOTAL_DURATION__ = totalDuration;

  const projVec = new THREE.Vector3();
  function updateWorldPins(pins) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < pinPool.length; i++) {
      const el = pinPool[i];
      const spec = pins[i];
      if (!spec) {
        el.className = 'world-pin';
        continue;
      }
      projVec.set(spec.pos[0], spec.pos[1], spec.pos[2]).project(camera);
      if (projVec.z > 1 || projVec.z < -1) {
        el.className = 'world-pin';
        continue;
      }
      const px = (projVec.x * 0.5 + 0.5) * w;
      const py = (-projVec.y * 0.5 + 0.5) * h;
      el.textContent = spec.text;
      el.className = `world-pin visible ${spec.tone || 'pin-amber'}`;
      el.style.left = `${Math.max(w * 0.14, Math.min(w * 0.86, px))}px`;
      el.style.top = `${Math.max(h * 0.14, Math.min(h * 0.76, py))}px`;
    }
  }

  function renderAtTime(time) {
    const t = Math.max(0, Math.min(totalDuration, time));
    const speech = sampleSpeech(t);

    world.cloudGroup.position.x = (t * 0.12) % 12;

    const leoSample = sampleActorPath(leoPath, t);
    const minaSample = sampleActorPath(minaPath, t);

    const isBeat2Map = t >= 5.36 && t < 11.98;
    const isBeat4Shortcut = t >= 24.45 && t < 28.90;
    const showCutaway = isBeat2Map || isBeat4Shortcut;

    world.roofGroup.visible = debugOverride ? debugOverride.showRoof : !showCutaway;
    world.pathGroup.visible = isBeat2Map || isBeat4Shortcut;
    world.shortcutGroup.visible = isBeat4Shortcut;

    const leoCarryingBasket = (t >= 31.20 && t < 33.78) || (t >= 42.45);
    const leoCarryingChips = (t >= 14.90 && t < 21.42) || (t >= 21.42 && t < 31.20);
    const leoCarryingMilk = t >= 21.42 && t < 31.20;
    world.counterBasket.visible = (t >= 2.65 && t < 5.36) || (t >= 33.78 && t < 42.45);

    const endcapGlow = (t >= 28.90 && t < 33.78) || (t >= 13.8 && t < 17.0)
      ? 0.42 + 0.28 * Math.sin(t * 4.0)
      : 0.0;
    for (const m of world.endcapHighlightMats) {
      m.emissiveIntensity = endcapGlow;
    }

    let leoYaw = 0, leoPitch = 0, leoBrow = 0, leoGesture = null, leoGProg = 0;
    let minaYaw = 0, minaPitch = 0, minaBrow = 0, minaGesture = null, minaGProg = 0;
    let hendraYaw = 0, hendraPitch = 0, hendraBrow = 0, hendraGesture = null, hendraGProg = 0;

    if (t >= 12.20 && t < 17.00) {
      const p = (t - 12.20) / (17.00 - 12.20);
      leoBrow = 0.14;
      leoGesture = 'point_target';
      leoGProg = Math.max(0, Math.min(1, (p - 0.35) / 0.50));
      minaYaw = lerp(0.0, 0.35, smoothstep(0.1, 0.4, p));
      minaBrow = 0.16;
    } else if (t >= 17.00 && t < 21.42) {
      const p = (t - 17.00) / (21.42 - 17.00);
      minaBrow = 0.16;
      minaGesture = 'point_target';
      minaGProg = Math.max(0, Math.min(1, (p - 0.25) / 0.60));
      leoYaw = lerp(-0.25, 0.25, smoothstep(0.2, 0.7, p));
      leoGesture = 'subtle_nod';
      leoGProg = Math.max(0, Math.min(1, (p - 0.25) / 0.50));
    } else if (t >= 33.78 && t < 42.45) {
      const p = (t - 33.78) / (42.45 - 33.78);
      hendraYaw = lerp(0.0, 0.18, smoothstep(0.1, 0.5, p));
      hendraGesture = 'subtle_nod';
      hendraGProg = p;
      leoYaw = 0.12;
      leoPitch = 0.14;
      minaYaw = 0.25;
      minaPitch = 0.08;
    } else if (t >= 42.45) {
      leoPitch = 0.08;
      minaYaw = 0.22;
    }

    applyBlockyPose(cast.leo, {
      time: t,
      ...leoSample,
      surfaceTopY: yFloor,
      headYaw: leoYaw,
      headPitch: leoPitch,
      browTilt: leoBrow,
      viseme: speech.visemes.leo,
      mouthOpen: speech.open.leo,
      gesture: leoGesture,
      gestureProgress: leoGProg,
      carryingBasket: leoCarryingBasket,
      carryingMilk: leoCarryingMilk,
      carryingChips: leoCarryingChips,
    });

    applyBlockyPose(cast.mina, {
      time: t,
      ...minaSample,
      surfaceTopY: yFloor,
      headYaw: minaYaw,
      headPitch: minaPitch,
      browTilt: minaBrow,
      viseme: speech.visemes.mina,
      mouthOpen: speech.open.mina,
      gesture: minaGesture,
      gestureProgress: minaGProg,
    });

    applyBlockyPose(cast.pakHendra, {
      time: t,
      x: 3.95,
      z: -0.20,
      rotY: -Math.PI / 2,
      surfaceTopY: yFloor,
      speed: 0,
      distTraveled: 0,
      headYaw: hendraYaw,
      headPitch: hendraPitch,
      browTilt: hendraBrow,
      viseme: speech.visemes.pak_hendra,
      mouthOpen: speech.open.pak_hendra,
      gesture: hendraGesture,
      gestureProgress: hendraGProg,
    });

    cast.kubo.tail.rotation.y = 0.45 + 0.22 * Math.sin(t * 2.2);
    cast.kubo.headPivot.rotation.y = 0.18 * Math.sin(t * 0.9);

    const pins = [];
    if (debugOverride) {
      camera.position.set(...debugOverride.pos);
      camera.lookAt(...debugOverride.target);
    } else if (t < 2.65) {
      const u = t / 2.65;
      camera.position.set(lerp(-0.45, -0.55, u), yFloor + 1.66, lerp(-0.30, -0.55, u));
      camera.lookAt(leoSample.x, yFloor + 1.08, leoSample.z);
      pins.push({ text: 'EMPTY HANDS', pos: [leoSample.x + 0.46, yFloor + 0.96, leoSample.z], tone: 'pin-green' });
    } else if (t < 5.36) {
      const u = (t - 2.65) / (5.36 - 2.65);
      camera.position.set(lerp(-0.48, -0.35, u), yFloor + 1.82, lerp(1.52, 1.58, u));
      camera.lookAt(2.82, yFloor + 1.10, -0.32);
      pins.push({ text: 'FULL BASKET: $41.50', pos: [2.95, yFloor + 0.88, 0.35], tone: 'pin-red' });
    } else if (t < 11.98) {
      const u = (t - 5.36) / (11.98 - 5.36);
      camera.position.set(lerp(-0.3, 0.2, u), lerp(16.0, 14.8, u), lerp(6.6, 5.2, u));
      camera.lookAt(-0.2, yFloor + 0.4, -3.1);
      pins.push(
        { text: 'DOOR (START)', pos: [-1.2, yFloor + 0.3, 1.25], tone: 'pin-green' },
        { text: 'SNACK TRAPS', pos: [-0.6, yFloor + 1.75, -3.4], tone: 'pin-amber' },
        { text: 'MILK ($3)', pos: [-1.2, yFloor + 2.35, -7.2], tone: 'pin-blue' },
        { text: 'CASHIER', pos: [3.1, yFloor + 1.45, -0.2], tone: 'pin-red' }
      );
    } else if (t < 17.00) {
      camera.position.set(-1.68, yFloor + 1.58, 0.40);
      camera.lookAt(-1.98, yFloor + 1.24, -2.55);
      pins.push({ text: '50% OFF CHIPS', pos: [-2.45, yFloor + 2.12, -2.55], tone: 'pin-amber' });
    } else if (t < 21.42) {
      camera.position.set(-1.92, yFloor + 1.68, 0.85);
      camera.lookAt(-1.55, yFloor + 1.28, -5.20);
      pins.push({ text: 'MILK FRIDGE ($3)', pos: [-1.20, yFloor + 2.25, -7.25], tone: 'pin-blue' });
    } else if (t < 24.45) {
      const u = (t - 21.42) / (24.45 - 21.42);
      camera.position.set(lerp(-0.4, 0.2, u), yFloor + 2.15, lerp(-3.6, -3.2, u));
      camera.lookAt(leoSample.x + 0.1, yFloor + 1.05, leoSample.z);
    } else if (t < 28.90) {
      const u = (t - 24.45) / (28.90 - 24.45);
      camera.position.set(lerp(0.2, 0.5, u), lerp(15.2, 14.5, u), lerp(6.2, 5.4, u));
      camera.lookAt(0.4, yFloor + 0.4, -2.5);
      pins.push(
        { text: 'IF BY DOOR: $3 (30 SEC)', pos: [0.4, yFloor + 0.5, 1.0], tone: 'pin-green' },
        { text: 'FORCED PATH: $41.50', pos: [-0.6, yFloor + 1.75, -4.6], tone: 'pin-red' }
      );
    } else if (t < 33.78) {
      const u = (t - 28.90) / (33.78 - 28.90);
      camera.position.set(0.55, yFloor + 2.45, lerp(1.85, 2.25, u));
      camera.lookAt(0.65, yFloor + 1.05, leoSample.z - 0.3);
      pins.push(
        { text: 'COOKIES & SODA', pos: [-0.55, yFloor + 1.18, -1.60], tone: 'pin-amber' },
        { text: 'SALE ENDCAPS', pos: [1.90, yFloor + 1.02, -1.50], tone: 'pin-amber' }
      );
    } else if (t < 42.45) {
      camera.position.set(-0.45, yFloor + 1.80, 1.56);
      camera.lookAt(2.85, yFloor + 1.10, -0.32);
      pins.push({ text: '1x MILK ($3)', pos: [2.95, yFloor + 0.88, 0.35], tone: 'pin-blue' });
    } else {
      const u = (t - 42.45) / (totalDuration - 42.45);
      camera.position.set(lerp(-0.15, 0.05, u), yFloor + 1.78, lerp(8.5, 9.2, u));
      camera.lookAt(-0.20, yFloor + 0.88, 3.20);
      pins.push({ text: 'GOAL $3 -> SPENT $41.50', pos: [leoSample.x + 0.10, yFloor + 1.98, leoSample.z], tone: 'pin-red' });
    }

    camera.updateMatrixWorld();
    updateWorldPins(debugOverride ? [] : pins);

    const showReceipt = !debugOverride && t >= 33.78 && t < 42.45;
    receiptCard.classList.toggle('visible', showReceipt);

    let pill = '';
    if (t < 2.65) pill = 'GOAL: ONLY $3 MILK';
    else if (t < 5.36) pill = 'WAIT... $41.50 BASKET?!';
    else if (t < 11.98) pill = 'THE FORCED PATH MAP';
    else if (t >= 21.42 && t < 24.45) pill = 'STEP 1: MILK AT BACK WALL';
    else if (t >= 24.45 && t < 28.90) pill = 'SHORTCUT VS FORCED PATH';
    else if (t >= 28.90 && t < 33.78) pill = 'STEP 2: PASS SNACKS TWICE';
    else if (t >= 33.78 && t < 42.45) pill = 'CHECKOUT TRAP: $41.50';
    else if (t >= 42.45) pill = 'THE BUILDING GUIDED YOU';

    if (pill && !debugOverride) {
      labelPill.textContent = pill;
      labelPill.classList.add('visible');
    } else {
      labelPill.classList.remove('visible');
    }

    if (speech.activeLine && !debugOverride) {
      const spLabel =
        speech.activeLine.speaker === 'leo'
          ? 'Leo'
          : speech.activeLine.speaker === 'mina'
          ? 'Mina'
          : speech.activeLine.speaker === 'pak_hendra'
          ? 'Pak Hendra'
          : '';
      speakerTag.textContent = spLabel;
      speakerTag.style.display = spLabel ? 'block' : 'none';
      captionText.textContent = speech.activeLine.text;
      captionBox.classList.add('visible');
    } else {
      captionBox.classList.remove('visible');
    }

    renderer.render(scene, camera);
  }

  window.__SET_TIME__ = renderAtTime;
  renderAtTime(0);
  window.__READY__ = true;
}

const ep = new URLSearchParams(window.location.search).get('ep');
if (ep === '02') {
  import('./ep02/main.js');
} else if (ep === '03') {
  import('./ep03/main.js');
} else if (ep === '04') {
  import('./ep04/main.js');
} else if (ep === '05') {
  import('./ep05/main.js');
} else if (ep === '06') {
  import('./ep06/main.js');
} else if (ep === '07') {
  import('./ep07/main.js');
} else if (ep === '08') {
  import('./ep08/main.js');
} else if (ep === '09') {
  import('./ep09/main.js');
} else if (ep === '10') {
  import('./ep10/main.js');
} else if (ep === '11') {
  import('./ep11/main.js');
} else if (ep === '12') {
  import('./ep12/main.js');
} else if (ep === '13') {
  import('./ep13/main.js');
} else if (ep === '14') {
  import('./ep14/main.js');
} else if (ep === '15') {
  import('./ep15/main.js');
} else if (ep === '16') {
  import('./ep16/main.js');
} else if (ep === '17') {
  import('./ep17/main.js');
} else if (ep === '18') {
  import('./ep18/main.js');
} else if (ep === '19') {
  import('./ep19/main.js');
} else if (ep === '20') {
  import('./ep20/main.js');
} else if (ep === '21') {
  import('./ep21/main.js');
} else if (ep === '22') {
  import('./ep22/main.js');
} else {
  boot();
}
