import * as THREE from 'three';
import { PALETTE } from '../palette.js';
import { createCast } from '../characters.js';
import { buildAvenueWorld } from './avenue_world.js';
import { applyBlockyPose, lerp, smoothstep } from '../locomotion.js';
import { samplePhaseA, samplePhaseB, sampleCushionPair } from './traffic_sim.js';

const TIMELINE_URL = '/02_phantom_traffic_jam/audio/dialogue_timeline.json';

async function bootEp02() {
  document.body.classList.add('ep02');
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const totalDuration = timeline.totalDurationSec || 32.98;

  document.title = 'KubikLore — Episode 02';

  const container = document.getElementById('app');
  const worldPinsEl = document.getElementById('world-pins');
  const labelPill = document.getElementById('label-pill');
  const receiptCard = document.getElementById('receipt-card');
  const waveCard = document.getElementById('wave-card');
  const ws1 = document.getElementById('ws-1');
  const ws2 = document.getElementById('ws-2');
  const ws3 = document.getElementById('ws-3');
  const ws4 = document.getElementById('ws-4');
  const captionBox = document.getElementById('caption-box');
  const speakerTag = document.getElementById('speaker-tag');
  const captionText = document.getElementById('caption-text');
  receiptCard.classList.remove('visible');

  const pinPool = [];
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('div');
    el.className = 'world-pin';
    worldPinsEl.appendChild(el);
    pinPool.push(el);
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(PALETTE.lighting.skyHorizon, 0.0055);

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

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 220);
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const world = buildAvenueWorld(scene);
  const cast = createCast();
  const yWalk = world.sidewalkTopY;

  scene.add(cast.leo.root, cast.mina.root, cast.kubo.root);

  cast.kubo.root.position.set(world.planterCatPos.x, world.planterCatPos.y, world.planterCatPos.z);
  cast.kubo.root.rotation.y = 2.05;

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
      visemes: { leo: 'rest', mina: 'rest' },
      open: { leo: 0, mina: 0 },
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
  window.__DEBUG_CAMERA__ = (pos, target) => {
    debugOverride = { pos, target };
  };
  window.__CLEAR_DEBUG__ = () => {
    debugOverride = null;
  };
  window.__TOTAL_DURATION__ = totalDuration;

  const projVec = new THREE.Vector3();
  function updateWorldPins(pins, minTopPct = 0.16) {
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
      el.style.left = `${Math.max(w * 0.22, Math.min(w * 0.78, px))}px`;
      el.style.top = `${Math.max(h * minTopPct, Math.min(h * 0.74, py))}px`;
    }
  }

  function applyCarPose(carObj, state) {
    carObj.root.position.x = state.x;
    carObj.chassis.rotation.z = -state.brake * 0.042;
    carObj.brakeMat.emissiveIntensity = 0.18 + state.brake * 3.1;
    const wheelAngle = -(state.dist / 0.32);
    for (const w of carObj.wheels) {
      w.rotation.z = wheelAngle;
    }
  }

  function renderAtTime(time) {
    const t = Math.max(0, Math.min(totalDuration, time));
    const speech = sampleSpeech(t);

    world.cloudGroup.position.x = (t * 0.18) % 18;

    for (const oc of world.oncomingCars) {
      const span = 120;
      const rawX = oc.x0 - oc.v * t;
      const wrappedX = ((((rawX + 60) % span) + span) % span) - 60;
      oc.car.root.position.x = wrappedX;
      const wheelAngle = -(oc.v * t) / 0.32;
      for (const w of oc.car.wheels) w.rotation.z = wheelAngle;
    }

    const isBeat1_2 = t < 13.34;
    const isBeat3_4A = t >= 13.34 && t < 26.84;
    const isBeat4B = t >= 26.84;

    let heroStates;
    if (isBeat1_2) {
      heroStates = samplePhaseA(t);
    } else if (isBeat3_4A) {
      heroStates = samplePhaseB(t - 13.34);
    } else {
      heroStates = samplePhaseB(13.50);
    }

    for (let i = 0; i < world.heroCars.length; i++) {
      world.heroCars[i].root.visible = !isBeat4B;
      applyCarPose(world.heroCars[i], heroStates[i]);
    }

    if (isBeat4B) {
      const cushion = sampleCushionPair(t - 26.84);
      world.cushionCarA.root.visible = true;
      world.cushionCarB.root.visible = true;
      applyCarPose(world.cushionCarA, cushion.carA);
      applyCarPose(world.cushionCarB, cushion.carB);

      const gapCenterX = 0.5 * (cushion.carA.x + cushion.carB.x);
      const bumperGap = Math.max(1.5, cushion.carA.x - cushion.carB.x - 4.45);
      world.cushionOverlay.visible = true;
      world.cushionOverlay.position.x = gapCenterX;
      world.cushionOverlay.scale.x = bumperGap / 8.2;
    } else {
      world.cushionCarA.root.visible = false;
      world.cushionCarB.root.visible = false;
      world.cushionOverlay.visible = false;
    }

    const showWave = t >= 13.85 && t < 23.78;
    world.waveGroup.visible = showWave;
    if (showWave) {
      const wp = Math.min(1, (t - 13.85) / 7.8);
      world.waveGroup.position.x = lerp(5.0, -18.5, wp);
    }

    // Leo & Mina sidewalk acting (camera at x = +9.2, z = +4.65 in Beat 2)
    // rotY ~ +1.85..+2.25 turns their faces directly 3/4 toward the camera and avenue!
    let leoYaw = 0, leoPitch = 0, leoBrow = 0, leoGesture = null, leoGProg = 0;
    let minaYaw = 0, minaPitch = 0, minaBrow = 0, minaGesture = null, minaGProg = 0;
    let leoRotY = 2.05;
    let minaRotY = 2.25;

    if (t >= 4.44 && t < 9.05) {
      const p = (t - 4.44) / (9.05 - 4.44);
      leoRotY = 1.18; // Facing 3/4 toward camera & open +X crosswalk
      leoYaw = 0.08;
      leoBrow = 0.16;
      leoGesture = 'point_target';
      leoGProg = Math.max(0, Math.min(1, (p - 0.18) / 0.65));
      minaRotY = 0.85;
      minaYaw = lerp(0.10, -0.25, smoothstep(0.15, 0.55, p));
      minaBrow = 0.10;
    } else if (t >= 9.05 && t < 13.34) {
      const p = (t - 9.05) / (13.34 - 9.05);
      minaRotY = 1.45; // 3/4 toward camera while gesturing toward stopped queue (-X)
      minaYaw = 0.25;
      minaBrow = 0.16;
      minaGesture = 'point_left_back';
      minaGProg = Math.max(0, Math.min(1, (p - 0.15) / 0.68));
      leoRotY = 1.05;
      leoYaw = -0.35;
      leoGesture = 'subtle_nod';
      leoGProg = Math.max(0, Math.min(1, (p - 0.35) / 0.50));
    } else if (t >= 26.84) {
      const p = (t - 26.84) / (totalDuration - 26.84);
      leoRotY = 2.20;
      minaRotY = 2.25;
      leoYaw = lerp(-0.25, 0.25, smoothstep(0.15, 0.85, p));
      minaYaw = lerp(-0.25, 0.25, smoothstep(0.15, 0.85, p));
      leoGesture = 'subtle_nod';
      leoGProg = Math.max(0, Math.min(1, (p - 0.30) / 0.55));
    }

    applyBlockyPose(cast.leo, {
      time: t,
      x: 2.25,
      z: 7.45,
      rotY: leoRotY,
      surfaceTopY: yWalk,
      speed: 0,
      distTraveled: 0,
      headYaw: leoYaw,
      headPitch: leoPitch,
      browTilt: leoBrow,
      viseme: speech.visemes.leo,
      mouthOpen: speech.open.leo,
      gesture: leoGesture,
      gestureProgress: leoGProg,
    });

    applyBlockyPose(cast.mina, {
      time: t,
      x: 3.70,
      z: 7.75,
      rotY: minaRotY,
      surfaceTopY: yWalk,
      speed: 0,
      distTraveled: 0,
      headYaw: minaYaw,
      headPitch: minaPitch,
      browTilt: minaBrow,
      viseme: speech.visemes.mina,
      mouthOpen: speech.open.mina,
      gesture: minaGesture,
      gestureProgress: minaGProg,
    });

    cast.kubo.tail.rotation.y = 0.45 + 0.24 * Math.sin(t * 2.4);
    cast.kubo.headPivot.rotation.y = 0.20 * Math.sin(t * 1.1);

    const pins = [];
    let minPinTop = 0.16;

    if (debugOverride) {
      camera.position.set(...debugOverride.pos);
      camera.lookAt(...debugOverride.target);
    } else if (t < 4.44) {
      // Beat 1: Low-elevated 3/4 tracking on Car 1 -> Car 2 (well clear of sidewalk signs)
      const u = t / 4.44;
      const c1 = heroStates[0];
      const c2 = heroStates[1];
      if (t < 1.55) {
        camera.position.set(c1.x - 8.2, 2.75, 6.8);
        camera.lookAt(c1.x - 0.8, 0.85, 1.90);
        pins.push({ text: 'CAR 1: 0.5s BRAKE TAP!', pos: [c1.x, 1.85, 1.90], tone: 'pin-red' });
      } else {
        camera.position.set(c2.x - 7.4, 3.15, 7.6);
        camera.lookAt(c2.x + 1.8, 0.85, 1.90);
        pins.push(
          { text: 'CAR 2: BRAKES HARDER', pos: [c2.x, 1.52, 1.90], tone: 'pin-red' }
        );
      }
    } else if (t < 13.34) {
      // Beat 2: Sidewalk-behind-right framing Leo & Mina's faces + stopped cars & open crosswalk
      const u = (t - 4.44) / (13.34 - 4.44);
      camera.position.set(lerp(8.2, 7.8, u), yWalk + 2.15, 10.8);
      camera.lookAt(lerp(1.8, 1.3, u), yWalk + 1.10, 5.8);

      const c3 = heroStates[2];
      const c4 = heroStates[3];
      if (t < 9.05) {
        pins.push(
          { text: '0 MPH STOP!', pos: [c3.x, 1.75, 1.90], tone: 'pin-red' }
        );
      } else {
        pins.push(
          { text: 'BRAKING HARDER ◄──', pos: [c4.x + 1.5, 1.75, 1.90], tone: 'pin-red' }
        );
      }
    } else if (t < 23.78) {
      // Beat 3: Diagonal elevated lengthwise angle from behind Car 6 looking UP the avenue
      minPinTop = 0.24; // Keep pins cleanly below #wave-card!
      const u = (t - 13.34) / (23.78 - 13.34);
      camera.position.set(lerp(-24.0, -27.5, u), 15.2, 11.2);
      camera.lookAt(lerp(3.5, -1.5, u), 0.4, 1.90);

      const c1 = heroStates[0];
      const c2 = heroStates[1];
      const c3 = heroStates[2];
      const c4 = heroStates[3];
      const lt = t - 13.34;
      if (lt < 2.2) {
        pins.push({ text: 'CAR 1: 0.5s TAP', pos: [c1.x, 1.9, 1.90], tone: 'pin-amber' });
      } else if (lt < 4.5) {
        pins.push(
          { text: 'CAR 1: DRIVES OFF', pos: [Math.min(18, c1.x), 1.9, 1.90], tone: 'pin-green' },
          { text: 'CAR 2: 1.2s BRAKE', pos: [c2.x, 1.9, 1.90], tone: 'pin-red' },
          { text: 'CAR 3: 2.4s BRAKE', pos: [c3.x, 1.9, 1.90], tone: 'pin-red' }
        );
      } else {
        pins.push(
          { text: 'CAR 1: GONE!', pos: [Math.min(17, c1.x), 1.6, 1.90], tone: 'pin-green' },
          { text: 'WAVE MOVES BACKWARD ◄──', pos: [world.waveGroup.position.x, 2.05, 1.90], tone: 'pin-red' },
          { text: 'FULL STOP (0 MPH)', pos: [c4.x, 1.9, 1.90], tone: 'pin-red' }
        );
      }
    } else if (t < 26.84) {
      // Beat 4A: Elevated diagonal behind stopped tail looking forward over wide-open empty avenue
      const u = (t - 23.78) / (26.84 - 23.78);
      camera.position.set(lerp(-16.5, -14.5, u), 5.6, 8.8);
      camera.lookAt(10.0, 0.9, 1.90);
      pins.push(
        { text: 'ZERO OBSTACLE AHEAD', pos: [28.0, 1.1, 1.90], tone: 'pin-green' },
        { text: 'PHANTOM JAM', pos: [heroStates[3].x, 2.1, 1.90], tone: 'pin-red' }
      );
    } else {
      // Beat 4B: Front-diagonal sidewalk/avenue overview showing BOTH Cushion Cars + green gap + Leo/Mina/Kubo
      const u = (t - 26.84) / (totalDuration - 26.84);
      const gx = world.cushionOverlay.position.x;
      camera.position.set(lerp(8.2, 9.8, u), 4.6, 12.2);
      camera.lookAt(lerp(-1.2, 1.6, u), 1.05, 5.8);
      pins.push(
        { text: '2-CAR CUSHION = NO JAM', pos: [gx, 1.65, 5.10], tone: 'pin-green' }
      );
    }

    camera.updateMatrixWorld();
    updateWorldPins(debugOverride ? [] : pins, minPinTop);

    const showWaveCard = !debugOverride && t >= 13.34 && t < 23.78;
    waveCard.classList.toggle('visible', showWaveCard);
    if (showWaveCard) {
      const lt = t - 13.34;
      ws1.className = lt < 1.3 ? 'w-step active' : 'w-step clear';
      ws1.querySelector('.w-val').textContent = lt < 1.3 ? '0.5s TAP' : 'DRIVES OFF';
      ws2.className = lt >= 0.95 && lt < 3.6 ? 'w-step active' : 'w-step';
      ws3.className = lt >= 1.80 && lt < 6.0 ? 'w-step active' : 'w-step';
      ws4.className = lt >= 3.00 ? 'w-step active' : 'w-step';
    }

    let pill = '';
    if (t < 4.44) pill = '1 BRAKE TAP = 1-HR JAM?!';
    else if (t < 13.34) pill = 'ZERO CRASH AHEAD?!';
    else if (t < 23.78) pill = 'THE DOMINO BRAKE WAVE';
    else if (t < 26.84) pill = 'PHANTOM TRAFFIC JAM';
    else pill = 'KEEP A 2-CAR GAP';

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

bootEp02();
