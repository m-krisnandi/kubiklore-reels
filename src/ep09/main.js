import * as THREE from 'three';
import { smoothstep } from '../locomotion.js';
import { buildPlugWorld } from './plug_world.js';

const TIMELINE_URL = '/09_plug_holes/audio/dialogue_timeline.json';


const SHOTS = [
  { pos: [0.0, 0.95, -0.06], look: [0.0, 0.0, 0.02], fov: 34, hud: 'THE HOLES', stage: 'prongs' },
  { pos: [0.85, 0.34, -0.55], look: [0.0, 0.0, -0.25], fov: 40, hud: 'THE MYTH', stage: 'bind' },
  { pos: [0.0, 0.26, 2.30], look: [0.0, 0.24, -0.45], fov: 42, hud: '', stage: 'diagram' },
  { pos: [0.0, 0.10, -0.78], look: [0.0, 0.0, -0.42], fov: 36, hud: 'THE SOCKET', stage: 'socket' },
  { pos: [0.36, 0.82, -0.30], look: [0.0, 0.0, 0.0], fov: 36, hud: 'STAMPED', stage: 'prongs' },
  { pos: [0.40, 0.86, -0.18], look: [0.0, 0.0, 0.06], fov: 40, hud: 'THE MOULD', stage: 'mould' },
  { pos: [0.0, 0.92, -0.44], look: [0.0, 0.0, 0.0], fov: 40, hud: 'IF IT SLIPS', stage: 'skew' },
  { pos: [0.62, 0.22, -0.60], look: [0.0, 0.0, -0.30], fov: 38, hud: 'IT BINDS', stage: 'bind' },
  { pos: [0.0, 0.90, -0.08], look: [0.0, 0.0, 0.02], fov: 34, hud: '', stage: 'prongs' },
];

function makeOverlay() {
  const style = document.createElement('style');
  style.textContent = `
    #ep09-hook {
      position: absolute; left: 5%; right: 5%; top: 7.5%;
      font-weight: 900; text-align: center; text-transform: uppercase;
      font-size: clamp(34px, 6.6vw, 88px); line-height: 1.0; letter-spacing: -0.025em;
      color: #fffaf0; opacity: 0; z-index: 6; pointer-events: none;
      text-shadow: 0 7px 0 rgba(20,22,30,.62), 0 0 46px rgba(0,0,0,.55);
    }
    #ep09-hook .hl { color: #ffd75e; }
    #ep09-hud {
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
    #ep09-vignette {
      position: absolute; inset: 0; pointer-events: none; z-index: 5;
      background:
        radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 42%, rgba(12,15,22,.18) 76%, rgba(12,15,22,.42) 100%),
        linear-gradient(to bottom, rgba(12,15,22,.34) 0%, rgba(12,15,22,0) 17%);
    }
  `;
  document.head.appendChild(style);

  const vignette = document.createElement('div');
  vignette.id = 'ep09-vignette';
  document.getElementById('app').appendChild(vignette);

  const hook = document.createElement('div');
  hook.id = 'ep09-hook';
  const hud = document.createElement('div');
  hud.id = 'ep09-hud';
  document.getElementById('app').append(hook, hud);
  return { hook, hud };
}

async function bootEp08() {
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const lines = timeline.lines;
  const totalDuration = timeline.totalDurationSec || 42;

  document.title = 'KubikLore — Episode 09: The Holes in Your Plug';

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

  const world = buildPlugWorld();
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
    ui.hook.innerHTML = hookOn ? 'THE <span class="hl">HOLES</span><br>IN YOUR PLUG' : '';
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
  console.error('EP09 BOOT FAILED', err);
});
