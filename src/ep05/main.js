import * as THREE from 'three';
import { createCast } from '../characters.js';
import { applyBlockyPose, lerp, smoothstep } from '../locomotion.js';
import { buildKeyboardWorld } from './keyboard_world.js';

const TIMELINE_URL = '/05_keyboard_bumps/audio/dialogue_timeline.json';

// one shot per narration beat — a cut every 3 to 4 seconds
const F_X = 2.07;
const J_X = 4.14;
const HOME_Z = 1.38;

const SHOTS = [
  { pos: [F_X, 1.42, HOME_Z - 0.72], look: [F_X, 0.42, HOME_Z + 0.04], fov: 55, hud: 'F', stage: 'macro' },
  { pos: [J_X, 1.42, HOME_Z - 0.72], look: [J_X, 0.42, HOME_Z + 0.04], fov: 55, hud: 'J', stage: 'macro' },
  { pos: [2.415, 3.75, HOME_Z], look: [2.415, 0.42, HOME_Z], fov: 80, hud: 'TWO BUMPS · ONE PURPOSE', stage: 'row' },
  { pos: [-0.20, 2.95, -0.65], look: [2.42, 0.95, HOME_Z], fov: 52, hud: 'WHERE THE HANDS START', stage: 'row' },
  { pos: [2.415, 5.90, HOME_Z], look: [2.415, 0.42, HOME_Z], fov: 80, hud: 'EIGHT FINGERS · ONE ROW', stage: 'row' },
  { pos: [3.90, 2.05, -1.55], look: [2.20, 0.42, 1.50], fov: 48, hud: 'THE HOME ROW', stage: 'row' },
  { pos: [2.42, 3.10, -2.55], look: [2.42, 0.45, HOME_Z], fov: 52, hud: 'NOT A FEATURE. A TOOL.', stage: 'wide' },
  { pos: [F_X, 1.12, HOME_Z - 0.48], look: [F_X, 0.44, HOME_Z + 0.02], fov: 46, hud: 'YOU USE IT EVERY DAY', stage: 'macro' },
  { pos: [2.42, 4.60, -2.70], look: [2.42, 0.42, HOME_Z], fov: 52, hud: '', stage: 'wide' },
];

function makeOverlay() {
  const style = document.createElement('style');
  style.textContent = `
    #ep05-hook {
      position: absolute; left: 5%; right: 5%; top: 7.5%;
      font-weight: 900; text-align: center; text-transform: uppercase;
      font-size: clamp(34px, 6.6vw, 88px); line-height: 1.0; letter-spacing: -0.025em;
      color: #fffaf0; opacity: 0; z-index: 6; pointer-events: none;
      text-shadow: 0 7px 0 rgba(20,22,30,.62), 0 0 46px rgba(0,0,0,.55);
    }
    #ep05-hook .hl { color: #ffd75e; }
    #ep05-hud {
      position: absolute; left: 5%; top: 19%; z-index: 6;
      background: rgba(22,24,32,.78); color: #ffe9a8;
      font-size: clamp(13px, 1.95vw, 25px); font-weight: 800; letter-spacing: .13em;
      padding: 7px 15px; border-radius: 8px; text-transform: uppercase;
      border-left: 4px solid #ffd75e; opacity: 0;
    }
    #ep05-vignette {
      position: absolute; inset: 0; pointer-events: none; z-index: 5;
      background:
        radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 40%, rgba(16,18,26,.18) 74%, rgba(16,18,26,.42) 100%),
        linear-gradient(to bottom, rgba(16,18,26,.34) 0%, rgba(16,18,26,0) 18%);
    }
  `;
  document.head.appendChild(style);

  const vignette = document.createElement('div');
  vignette.id = 'ep05-vignette';
  document.getElementById('app').appendChild(vignette);

  const hook = document.createElement('div');
  hook.id = 'ep05-hook';
  const hud = document.createElement('div');
  hud.id = 'ep05-hud';
  document.getElementById('app').append(hook, hud);
  return { hook, hud };
}

async function bootEp05() {
  document.body.classList.add('ep05');
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const lines = timeline.lines;
  const totalDuration = timeline.totalDurationSec || 41;

  document.title = 'KubikLore — Episode 05: The Two Bumps on Your Keyboard';

  const container = document.getElementById('app');
  const captionBox = document.getElementById('caption-box');
  const speakerTag = document.getElementById('speaker-tag');
  const captionText = document.getElementById('caption-text');
  const labelPill = document.getElementById('label-pill');

  const ui = makeOverlay();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#22262f');

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  container.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.02, 60);

  const world = buildKeyboardWorld();
  scene.add(world.root);

  const cast = createCast();
  cast.leo.root.position.set(2.42, 0.44, 1.42);
  cast.leo.root.rotation.y = Math.PI;
  scene.add(cast.leo.root);

  const castMina = createCast();
  castMina.mina.root.position.set(3.20, 0.44, 2.76);
  castMina.mina.root.rotation.y = Math.PI * 0.85;
  scene.add(castMina.mina.root);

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
    posV.lerp(lookV, drift * 0.055);

    camera.position.copy(posV);
    camera.fov = s.fov;
    camera.lookAt(lookV);
    camera.updateProjectionMatrix();

    const rowOn = s.stage !== 'macro';
    world.homeRow.visible = rowOn;
    world.homeStripe.visible = s.stage === 'wide';

    const pulse = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3.1));
    for (const key of [world.fKey, world.jKey]) {
      if (key.mesh.bump) key.mesh.bump.material.emissiveIntensity = pulse;
    }

    const look = s.stage === 'macro' || s.stage === 'wide';
    cast.leo.root.visible = shot === 3;
    castMina.mina.root.visible = shot === 3 || shot === 6;
    if (cast.leo.root.visible) {
      applyBlockyPose(cast.leo, {
        time: t,
        x: 2.42,
        z: 1.42,
        rotY: Math.PI,
        surfaceTopY: 0.44,
        speed: 0,
        headPitch: 0.52,
      });
      cast.leo.pivots.rightShoulder.rotation.set(-0.9, 0, 0.16);
      cast.leo.pivots.rightElbow.rotation.x = 0.55;
    }
    if (castMina.mina.root.visible) {
      applyBlockyPose(castMina.mina, {
        time: t,
        x: 3.05,
        z: 2.76,
        rotY: Math.PI * 0.85,
        surfaceTopY: 0.44,
        speed: 0,
        headPitch: 0.44,
      });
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
    ui.hook.innerHTML = hookOn ? 'EVERY KEYBOARD<br>HAS TWO <span class="hl">BUMPS</span>' : '';
    if (hookOn) captionBox.classList.remove('visible');

    const hudText = s.hud;
    ui.hud.textContent = hudText;
    ui.hud.style.opacity = hudText && shot >= 1 ? '1' : '0';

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

bootEp05().catch((err) => {
  console.error('EP05 BOOT FAILED', err);
});
