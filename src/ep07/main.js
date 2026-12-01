import * as THREE from 'three';
import { smoothstep } from '../locomotion.js';
import { buildWindowWorld } from './window_world.js';

const TIMELINE_URL = '/07_airplane_window/audio/dialogue_timeline.json';

const HOLE_Y = -0.226;

const SHOTS = [
  { pos: [0.0, -0.20, 0.30], look: [0.0, HOLE_Y, -0.11], fov: 30, hud: 'ONE MILLIMETRE', stage: 'window' },
  { pos: [0.0, 0.26, 2.06], look: [0.0, 0.20, 0.0], fov: 50, hud: 'YOUR WINDOW, IN FLIGHT', stage: 'window' },
  { pos: [0.0, 0.22, 1.95], look: [0.0, 0.30, -0.45], fov: 42, hud: 'THREE PANES', stage: 'diagram' },
  { pos: [0.28, 0.06, 1.35], look: [0.12, 0.06, -0.45], fov: 34, hud: 'PRESSURE PUSHES OUT', stage: 'diagram' },
  { pos: [0.02, 0.10, 0.52], look: [0.0, HOLE_Y + 0.02, -0.06], fov: 36, hud: 'BLEED HOLE', stage: 'window' },
  { pos: [0.0, 0.20, 2.30], look: [0.0, 0.24, -0.45], fov: 42, hud: '', stage: 'diagram' },
  { pos: [-0.10, 0.12, 1.15], look: [0.0, HOLE_Y + 0.02, -0.08], fov: 40, hud: 'TOO SMALL TO MATTER', stage: 'window' },
  { pos: [0.05, 0.16, 0.62], look: [0.0, HOLE_Y + 0.03, -0.06], fov: 40, hud: 'NO HOLE, FOGGED GLASS', stage: 'window' },
  { pos: [0.0, -0.16, 0.42], look: [0.0, HOLE_Y, -0.10], fov: 34, hud: '', stage: 'window' },
];

function makeOverlay() {
  const style = document.createElement('style');
  style.textContent = `
    #ep07-hook {
      position: absolute; left: 5%; right: 5%; top: 7.5%;
      font-weight: 900; text-align: center; text-transform: uppercase;
      font-size: clamp(34px, 6.6vw, 88px); line-height: 1.0; letter-spacing: -0.025em;
      color: #fffaf0; opacity: 0; z-index: 6; pointer-events: none;
      text-shadow: 0 7px 0 rgba(20,22,30,.62), 0 0 46px rgba(0,0,0,.55);
    }
    #ep07-hook .hl { color: #ffd75e; }
    #ep07-hud {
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
    #ep07-vignette {
      position: absolute; inset: 0; pointer-events: none; z-index: 5;
      background:
        radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 42%, rgba(12,15,22,.18) 76%, rgba(12,15,22,.42) 100%),
        linear-gradient(to bottom, rgba(12,15,22,.34) 0%, rgba(12,15,22,0) 17%);
    }
  `;
  document.head.appendChild(style);

  const vignette = document.createElement('div');
  vignette.id = 'ep07-vignette';
  document.getElementById('app').appendChild(vignette);

  const hook = document.createElement('div');
  hook.id = 'ep07-hook';
  const hud = document.createElement('div');
  hud.id = 'ep07-hud';
  document.getElementById('app').append(hook, hud);
  return { hook, hud };
}

async function bootEp07() {
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const lines = timeline.lines;
  const totalDuration = timeline.totalDurationSec || 44;

  document.title = 'KubikLore — Episode 07: The Hole in the Airplane Window';

  const container = document.getElementById('app');
  const captionBox = document.getElementById('caption-box');
  const speakerTag = document.getElementById('speaker-tag');
  const captionText = document.getElementById('caption-text');
  const labelPill = document.getElementById('label-pill');

  const ui = makeOverlay();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#101720');

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.01, 60);

  const world = buildWindowWorld();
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



    world.frost.material.opacity = shot === 7 ? Math.min(1, (t - shotStart) * 0.9) * 0.62 : 0;

    if (shot === 0 || shot === 8) {
      world.holeRing.material.opacity = 0.55 + Math.sin(t * 3.4) * 0.35;
      world.holeGlow.material.opacity = 0.22 + Math.sin(t * 3.4) * 0.12;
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
    ui.hook.innerHTML = hookOn ? 'THERE IS A <span class="hl">HOLE</span><br>IN THE WINDOW' : '';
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

bootEp07().catch((err) => {
  console.error('EP07 BOOT FAILED', err);
});
