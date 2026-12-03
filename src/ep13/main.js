import * as THREE from 'three';
import { smoothstep } from '../locomotion.js';
import { buildTyreWorld } from './tyre_world.js';

const TIMELINE_URL = '/13_tyre_wear_arrow/audio/dialogue_timeline.json';

const SHOTS = [
  { pos: [0, 120, 175], look: [0, 0, 0], fov: 32, stage: 'hero' },
  { pos: [0, 120, 175], look: [0, 0, 0], fov: 32, stage: 'arrow' },
  { pos: [0, 36, 56], look: [0, 0, 28], fov: 32, stage: 'mould' },
  { pos: [0, 120, 175], look: [0, 0, 0], fov: 32, stage: 'bar' },
  { pos: [0, 120, 175], look: [0, 0, 0], fov: 32, stage: 'limit' },
  { pos: [0, 34, 58], look: [0, -1, 28], fov: 32, stage: 'wear' },
  { pos: [0, 120, 175], look: [0, 0, 0], fov: 32, stage: 'flush' },
  { pos: [0, 120, 175], look: [0, 0, 0], fov: 32, stage: 'sunk' },
  { pos: [0, 120, 175], look: [0, 0, 0], fov: 32, stage: 'four' },
];

function makeOverlay() {
  const style = document.createElement('style');
  style.textContent = `
    #ep13-hook {
      position: absolute; left: 5%; right: 5%; top: 7.5%;
      font-weight: 900; text-align: center; text-transform: uppercase;
      font-size: clamp(34px, 6.6vw, 88px); line-height: 1.0; letter-spacing: -0.025em;
      color: #fffaf0; opacity: 0; z-index: 6; pointer-events: none;
      text-shadow: 0 7px 0 rgba(20,22,30,.62), 0 0 46px rgba(0,0,0,.55);
    }
    #ep13-hook .hl { color: #ffd75e; }
    #caption-box {
      font-size: clamp(20px, 4.0vw, 52px) !important;
      line-height: 1.30;
    }
    #ep13-vignette {
      position: absolute; inset: 0; pointer-events: none; z-index: 5;
      background:
        radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 42%, rgba(12,15,22,.20) 76%, rgba(12,15,22,.46) 100%),
        linear-gradient(to bottom, rgba(12,15,22,.34) 0%, rgba(12,15,22,0) 17%);
    }
  `;
  document.head.appendChild(style);

  const vignette = document.createElement('div');
  vignette.id = 'ep13-vignette';
  document.getElementById('app').appendChild(vignette);

  const hook = document.createElement('div');
  hook.id = 'ep13-hook';
  document.getElementById('app').appendChild(hook);
  return { hook };
}

async function bootEp13() {
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const lines = timeline.lines;
  const totalDuration = timeline.totalDurationSec || 36;

  document.title = 'KubikLore — Episode 13: The Tiny Arrow on Your Tyre';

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
  renderer.toneMappingExposure = 1.32;
  container.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 600);

  // key light above and to the left, cool rim from behind
  const key = new THREE.DirectionalLight('#fff1d6', 3.4);
  key.position.set(-70, 130, 90);
  scene.add(key);

  const rim = new THREE.DirectionalLight('#9dc0ff', 2.0);
  rim.position.set(80, 40, -100);
  scene.add(rim);

  const front = new THREE.PointLight('#ffd9a6', 900, 260, 1.6);
  front.position.set(20, 46, 120);
  scene.add(front);

  const fill = new THREE.HemisphereLight('#8fa3bd', '#12161c', 2.1);
  scene.add(fill);

  const world = buildTyreWorld();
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
    posV.lerp(lookV, drift * 0.04);

    camera.position.copy(posV);
    camera.fov = s.fov;
    camera.lookAt(lookV);
    camera.updateProjectionMatrix();

    world.setStage(s.stage);
    world.update(t, shot, camera);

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

    const hookEnd = Math.min(2.4, lineStart(1) - 0.05);
    const hookOn = t < hookEnd;
    ui.hook.style.opacity = hookOn ? '1' : '0';
    ui.hook.innerHTML = hookOn ? 'THE <span class="hl">ARROW</span><br>IS THE GAUGE' : '';
    if (hookOn) captionBox.classList.remove('visible');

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

bootEp13().catch((err) => {
  console.error('EP13 BOOT FAILED', err);
});
