import * as THREE from 'three';
import { smoothstep } from '../locomotion.js';
import { buildLidWorld } from './lid_world.js';

const TIMELINE_URL = '/19_lid_vent/audio/dialogue_timeline.json';

const SHOTS = [
  { pos: [0.5, 2.9, 8.4], look: [0, 0.15, 0], fov: 34, stage: 'hero' },
  { pos: [0, 4.4, 22], look: [0, 0, 0], fov: 32, stage: 'port' },
  { pos: [0, 4.4, 22], look: [0, 0, 0], fov: 32, stage: 'vacuum' },
  { pos: [0, 4.4, 22], look: [0, 0, 0], fov: 32, stage: 'airin' },
  { pos: [0, 4.4, 22], look: [0, 0, 0], fov: 32, stage: 'glug' },
  { pos: [0, 4.4, 22], look: [0, 0, 0], fov: 32, stage: 'steam' },
  { pos: [0, 4.4, 22], look: [0, 0, 0], fov: 32, stage: 'can' },
  { pos: [0, 4.4, 22], look: [0, 0, 0], fov: 32, stage: 'history' },
  { pos: [1.7, 2.7, 7.2], look: [0, 0.45, 0.35], fov: 32, stage: 'close' },
];

function environmentTexture(renderer) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#fff3e2');
  grad.addColorStop(0.42, '#7b6a58');
  grad.addColorStop(0.58, '#241d18');
  grad.addColorStop(1, '#0a0806');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);

  const glow = g.createRadialGradient(360, 46, 8, 360, 46, 150);
  glow.addColorStop(0, 'rgba(255,240,215,1)');
  glow.addColorStop(1, 'rgba(255,240,215,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  tex.dispose();
  return env;
}

function makeOverlay() {
  const style = document.createElement('style');
  style.textContent = `
    #ep19-hook {
      position: absolute; left: 5%; right: 5%; top: 7.5%;
      font-weight: 900; text-align: center; text-transform: uppercase;
      font-size: clamp(32px, 6.2vw, 84px); line-height: 1.0; letter-spacing: -0.025em;
      color: #fffaf0; opacity: 0; z-index: 6; pointer-events: none;
      text-shadow: 0 7px 0 rgba(20,22,30,.62), 0 0 46px rgba(0,0,0,.55);
    }
    #ep19-hook .hl { color: #ffd75e; }
    #caption-box {
      font-size: clamp(20px, 4.0vw, 52px) !important;
      line-height: 1.30;
    }
    #ep19-vignette {
      position: absolute; inset: 0; pointer-events: none; z-index: 5;
      background:
        radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 42%, rgba(20,12,8,.22) 76%, rgba(20,12,8,.48) 100%),
        linear-gradient(to bottom, rgba(20,12,8,.32) 0%, rgba(20,12,8,0) 17%);
    }
  `;
  document.head.appendChild(style);

  const vignette = document.createElement('div');
  vignette.id = 'ep19-vignette';
  document.getElementById('app').appendChild(vignette);

  const hook = document.createElement('div');
  hook.id = 'ep19-hook';
  document.getElementById('app').appendChild(hook);
  return { hook };
}

async function bootEp19() {
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const lines = timeline.lines;
  const totalDuration = timeline.totalDurationSec || 30;

  document.title = 'KubikLore — Episode 19: The Hole in Your Coffee Lid';

  const container = document.getElementById('app');
  const captionBox = document.getElementById('caption-box');
  const speakerTag = document.getElementById('speaker-tag');
  const captionText = document.getElementById('caption-text');
  const labelPill = document.getElementById('label-pill');

  const ui = makeOverlay();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#140f0b');

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  container.appendChild(renderer.domElement);

  scene.environment = environmentTexture(renderer);

  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 600);

  const key = new THREE.DirectionalLight('#fff2df', 2.0);
  key.position.set(-5, 9, 7);
  scene.add(key);

  const rim = new THREE.DirectionalLight('#bcd4ff', 2.2);
  rim.position.set(6, 4, -6);
  scene.add(rim);

  const fill = new THREE.HemisphereLight('#e8dccc', '#1a120c', 1.4);
  scene.add(fill);

  const world = buildLidWorld();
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
    world.update(t);
    world.placeCards(camera);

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
    ui.hook.innerHTML = hookOn ? 'ONE HOLE IS A<br><span class="hl">BREATHER</span>' : '';
    if (hookOn) {
      captionBox.classList.remove('visible');
    }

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

bootEp19().catch((err) => {
  console.error('EP19 BOOT FAILED', err);
});
