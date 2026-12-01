import * as THREE from 'three';
import { smoothstep } from '../locomotion.js';
import { buildCableWorld } from './cable_world.js';

const TIMELINE_URL = '/08_ferrite_bead/audio/dialogue_timeline.json';

const BEAD_X = 0.95;

const SHOTS = [
  { pos: [1.24, 0.23, 1.18], look: [BEAD_X, -0.07, 0.0], fov: 40, hud: 'THE LUMP', stage: 'cable' },
  { pos: [1.44, 0.30, 1.08], look: [BEAD_X, -0.01, 0.0], fov: 38, hud: 'FERRITE', stage: 'cutaway' },
  { pos: [-0.18, 0.36, 1.42], look: [0.18, 0.0, 0.0], fov: 46, hud: 'AN ANTENNA', stage: 'cable' },
  { pos: [0.0, 0.26, 2.30], look: [0.0, 0.24, -0.45], fov: 42, hud: '', stage: 'diagram', diagram: 'noise' },
  { pos: [1.52, 0.30, 1.36], look: [BEAD_X, -0.01, 0.0], fov: 40, hud: 'A CHOKE', stage: 'cable' },
  { pos: [1.62, 0.36, 1.20], look: [BEAD_X, 0.03, -0.02], fov: 40, hud: 'INTO HEAT', stage: 'cutaway' },
  { pos: [1.30, 0.34, 1.75], look: [1.30, -0.02, 0.0], fov: 42, hud: 'NEAR THE PLUG', stage: 'cable' },
  { pos: [0.0, 0.26, 2.30], look: [0.0, 0.24, -0.45], fov: 42, hud: '', stage: 'diagram', diagram: 'shield' },
  { pos: [1.22, 0.21, 1.22], look: [BEAD_X, -0.01, 0.0], fov: 38, hud: '', stage: 'cable' },
];

function makeOverlay() {
  const style = document.createElement('style');
  style.textContent = `
    #ep08-hook {
      position: absolute; left: 5%; right: 5%; top: 7.5%;
      font-weight: 900; text-align: center; text-transform: uppercase;
      font-size: clamp(34px, 6.6vw, 88px); line-height: 1.0; letter-spacing: -0.025em;
      color: #fffaf0; opacity: 0; z-index: 6; pointer-events: none;
      text-shadow: 0 7px 0 rgba(20,22,30,.62), 0 0 46px rgba(0,0,0,.55);
    }
    #ep08-hook .hl { color: #ffd75e; }
    #ep08-hud {
      position: absolute; left: 5%; top: 19%; z-index: 6;
      background: rgba(22,24,32,.78); color: #ffe9a8;
      font-size: clamp(13px, 1.95vw, 25px); font-weight: 800; letter-spacing: .13em;
      padding: 7px 15px; border-radius: 8px; text-transform: uppercase;
      border-left: 4px solid #ffd75e; opacity: 0;
    }
    #caption-box {
      font-size: clamp(20px, 4.0vw, 52px) !important;
      line-height: 1.30;
    }
    #ep08-vignette {
      position: absolute; inset: 0; pointer-events: none; z-index: 5;
      background:
        radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 42%, rgba(12,15,22,.18) 76%, rgba(12,15,22,.42) 100%),
        linear-gradient(to bottom, rgba(12,15,22,.34) 0%, rgba(12,15,22,0) 17%);
    }
  `;
  document.head.appendChild(style);

  const vignette = document.createElement('div');
  vignette.id = 'ep08-vignette';
  document.getElementById('app').appendChild(vignette);

  const hook = document.createElement('div');
  hook.id = 'ep08-hook';
  const hud = document.createElement('div');
  hud.id = 'ep08-hud';
  document.getElementById('app').append(hook, hud);
  return { hook, hud };
}

async function bootEp08() {
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const lines = timeline.lines;
  const totalDuration = timeline.totalDurationSec || 42;

  document.title = 'KubikLore — Episode 08: The Lump on Your Charger Cable';

  const container = document.getElementById('app');
  const captionBox = document.getElementById('caption-box');
  const speakerTag = document.getElementById('speaker-tag');
  const captionText = document.getElementById('caption-text');
  const labelPill = document.getElementById('label-pill');

  const ui = makeOverlay();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0d1219');

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.01, 60);

  const world = buildCableWorld();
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

    if (s.diagram) world.setDiagram(s.diagram);
    world.setStage(s.stage);
    world.update(t, shot);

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
    ui.hook.innerHTML = hookOn ? 'THERE IS A <span class="hl">LUMP</span><br>ON YOUR CABLE' : '';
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

bootEp08().catch((err) => {
  console.error('EP08 BOOT FAILED', err);
});
