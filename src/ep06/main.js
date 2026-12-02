import * as THREE from 'three';
import { smoothstep } from '../locomotion.js';
import { buildDashWorld } from './dash_world.js';

const TIMELINE_URL = '/06_fuel_gauge_arrow/audio/dialogue_timeline.json';

// fuel dial arrow sits at roughly (0.68, -0.03) on the right dial face
const AX = 0.68;
const AY = -0.03;
const AZ = 0.16;

const SHOTS = [
  { pos: [AX - 0.02, 0.00, 1.00], look: [AX - 0.02, -0.06, AZ], fov: 40, hud: 'NOT DECORATION', stage: 'gauge' },
  { pos: [0.02, 0.55, 5.25], look: [0.0, 0.30, 0.14], fov: 54, hud: 'YOUR INSTRUMENT CLUSTER', stage: 'gauge' },
  { pos: [0.63, 0.40, 1.70], look: [0.63, 0.30, 0.14], fov: 46, hud: 'THE FUEL SIDE', stage: 'gauge' },
  { pos: [4.60, 4.20, -2.60], look: [0.1, 0.75, -9.0], fov: 52, hud: 'WRONG SIDE OF THE PUMP', stage: 'car' },
  { pos: [1.86, 1.70, 2.30], look: [0.9, 1.05, 0.60], fov: 46, hud: 'APRIL 1986', stage: 'memo' },
  { pos: [1.48, 1.42, 1.68], look: [0.88, 1.26, 0.62], fov: 40, hud: 'ONE PAGE MEMO', stage: 'memo' },
  { pos: [4.40, 3.30, -12.80], look: [0.0, 0.70, -9.0], fov: 50, hud: 'FIRST SHOWROOMS: 1989', stage: 'car' },
  { pos: [5.80, 4.10, -2.20], look: [0.0, 0.70, -9.0], fov: 50, hud: 'NO LAW REQUIRES IT', stage: 'car' },
  { pos: [0.63, 0.46, 1.90], look: [0.63, 0.28, 0.14], fov: 48, hud: '', stage: 'gauge' },
];

function makeOverlay() {
  const style = document.createElement('style');
  style.textContent = `
    #ep06-hook {
      position: absolute; left: 5%; right: 5%; top: 7.5%;
      font-weight: 900; text-align: center; text-transform: uppercase;
      font-size: clamp(34px, 6.6vw, 88px); line-height: 1.0; letter-spacing: -0.025em;
      color: #fffaf0; opacity: 0; z-index: 6; pointer-events: none;
      text-shadow: 0 7px 0 rgba(20,22,30,.62), 0 0 46px rgba(0,0,0,.55);
    }
    #ep06-hook .hl { color: #ffd75e; }
    #ep06-hud {
      position: absolute; left: 5%; top: 19%; z-index: 6;
      background: rgba(22,24,32,.78); color: #ffe9a8;
      font-size: clamp(13px, 1.95vw, 25px); font-weight: 800; letter-spacing: .13em;
      padding: 7px 15px; border-radius: 8px; text-transform: uppercase;
      border-left: 4px solid #ffd75e; opacity: 0;
    }
    #ep06-vignette {
      position: absolute; inset: 0; pointer-events: none; z-index: 5;
      background:
        radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 40%, rgba(12,15,22,.20) 74%, rgba(12,15,22,.46) 100%),
        linear-gradient(to bottom, rgba(12,15,22,.36) 0%, rgba(12,15,22,0) 18%);
    }
  `;
  document.head.appendChild(style);

  const vignette = document.createElement('div');
  vignette.id = 'ep06-vignette';
  document.getElementById('app').appendChild(vignette);

  const hook = document.createElement('div');
  hook.id = 'ep06-hook';
  const hud = document.createElement('div');
  hud.id = 'ep06-hud';
  document.getElementById('app').append(hook, hud);
  return { hook, hud };
}

async function bootEp06() {
  document.body.classList.add('ep06');
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const lines = timeline.lines;
  const totalDuration = timeline.totalDurationSec || 44;

  document.title = 'KubikLore — Episode 06: The Arrow Next to Your Fuel Gauge';

  const container = document.getElementById('app');
  const captionBox = document.getElementById('caption-box');
  const speakerTag = document.getElementById('speaker-tag');
  const captionText = document.getElementById('caption-text');
  const labelPill = document.getElementById('label-pill');

  const ui = makeOverlay();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1e2532');

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;
  container.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.02, 80);

  const world = buildDashWorld();
  scene.add(world.root);

  function lineStart(i) {
    return lines[i] ? lines[i].startSec : totalDuration;
  }

  function shotAt(t) {
    let idx = 0;
    for (let i = 0; i < SHOTS.length; i++) {
      if (t >= lineStart(i) - 0.02) idx = i;
    }
    return Math.min(SHOTS.length - 1, idx);
  }

  function renderAtTime(t) {
    const shot = shotAt(t);
    const s = SHOTS[shot];

    const shotStart = shot === 0 ? 0 : lineStart(shot) - 0.02;
    const shotEnd = shot < SHOTS.length - 1 ? lineStart(shot + 1) - 0.02 : totalDuration;
    const p = Math.min(1, Math.max(0, (t - shotStart) / Math.max(0.6, shotEnd - shotStart)));
    const drift = smoothstep(0, 1, p);

    const lookV = new THREE.Vector3(s.look[0], s.look[1], s.look[2]);
    const posV = new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2]);
    posV.lerp(lookV, drift * 0.05);

    camera.position.copy(posV);
    camera.fov = s.fov;
    camera.lookAt(lookV);
    camera.updateProjectionMatrix();

    const gaugeOn = s.stage === 'gauge';
    const carOn = s.stage === 'car';
    const memoOn = s.stage === 'memo';

    world.dash.visible = gaugeOn;
    world.station.visible = carOn;
    world.car.visible = carOn;
    world.carArrow.visible = carOn;
    world.memo.visible = memoOn;
    world.desk.visible = memoOn;

    if (gaugeOn) {
      const sweep = Math.sin(t * 1.7) * 0.14;
      world.needle.rotation.z = -Math.PI * 0.30 + sweep;
    }
    if (carOn) {
      world.carArrow.position.y = 0.95 + Math.sin(t * 2.4) * 0.04;
    }

    let active = null;
    for (const line of lines) {
      if (t >= line.startSec - 0.05 && t <= line.endSec + 0.18) {
        active = line;
        break;
      }
    }
    if (active) {
      captionBox.classList.add('visible');
      speakerTag.textContent = '';
      captionText.textContent = active.text;
    } else {
      captionBox.classList.remove('visible');
    }

    const hookEnd = Math.min(2.6, lineStart(1) - 0.05);
    const hookOn = t < hookEnd;
    ui.hook.style.opacity = hookOn ? '1' : '0';
    ui.hook.innerHTML = hookOn ? 'THE ARROW NEXT<br>TO YOUR <span class="hl">FUEL GAUGE</span>' : '';
    if (hookOn) captionBox.classList.remove('visible');

    ui.hud.textContent = s.hud;
    ui.hud.style.opacity = s.hud && shot >= 1 ? '1' : '0';

    labelPill.classList.remove('visible');
    renderer.render(scene, camera);
  }

  window.__SET_TIME__ = renderAtTime;
  window.__TOTAL_DURATION__ = totalDuration;

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  renderAtTime(0);
  window.__READY__ = true;
}

bootEp06().catch((err) => {
  console.error('EP06 BOOT FAILED', err);
});
