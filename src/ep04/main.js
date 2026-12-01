import * as THREE from 'three';
import { PALETTE } from '../palette.js';
import { createCast } from '../characters.js';
import { applyBlockyPose, lerp, smoothstep } from '../locomotion.js';
import { buildLiftWorld } from './lift_world.js';

const TIMELINE_URL = '/04_elevator_mirror/audio/dialogue_timeline.json';
const FACE_MIRROR = Math.PI;
const FACE_DOORS = 0;

// one shot per narration beat — a cut every 2.4 to 3.6 seconds
const SHOTS = [
  { pos: [0.02, 1.5, -0.55], look: [0.0, 1.4, -1.9], fov: 64, hud: 'LIFT 12 · 8:41 AM', stage: 'film' },
  { pos: [0.02, 1.5, -0.5], look: [-0.18, 1.4, -1.9], fov: 50, hud: 'THE MIRROR TRICK', stage: 'film' },
  { pos: [3.0, 3.1, 3.15], look: [-0.1, 0.62, 0.15], fov: 55, hud: 'CLEAR FLOOR: 3.0 m²', stage: 'cutaway' },
  { pos: [2.95, 2.35, 2.3], look: [-0.4, 0.62, -0.35], fov: 56, hud: "REVERSE OUT — DON'T TURN", stage: 'cutaway' },
  { pos: [0.75, 1.6, 1.25], look: [-0.2, 1.2, -1.1], fov: 64, hud: 'DOORS CLOSED · 47 s', stage: 'wait' },
  { pos: [0.18, 1.5, -0.66], look: [-0.1, 1.42, -1.9], fov: 52, hud: 'SAME 47 s · DIFFERENT FEELING', stage: 'glow' },
  { pos: [0.1, 1.46, -0.7], look: [-0.1, 1.4, -1.9], fov: 48, hud: 'THE WAIT DID NOT CHANGE', stage: 'film' },
  { pos: [-0.72, 1.45, -0.32], look: [-0.28, 1.34, -1.9], fov: 56, hud: 'THEY LOOK AT THEMSELVES INSTEAD', stage: 'film' },
  { pos: [-0.2, 1.52, -0.66], look: [-0.2, 1.42, -1.9], fov: 52, hud: 'BOTH', stage: 'film' },
  { pos: [3.0, 3.1, 3.15], look: [-0.1, 0.62, 0.15], fov: 55, hud: '', stage: 'cutaway' },
];

function makeOverlay() {
  const style = document.createElement('style');
  style.textContent = `
    #ep04-hook {
      position: absolute; left: 5%; right: 5%; top: 7.5%;
      font-weight: 900; text-align: center; text-transform: uppercase;
      font-size: clamp(34px, 6.6vw, 88px); line-height: 1.0; letter-spacing: -0.025em;
      color: #fffaf0; opacity: 0; z-index: 6; pointer-events: none;
      text-shadow: 0 7px 0 rgba(31,24,12,.6), 0 0 46px rgba(0,0,0,.55);
    }
    #ep04-hook .hl { color: #ffd75e; }
    #ep04-hud {
      position: absolute; left: 5%; top: 19%; z-index: 6;
      background: rgba(28,24,18,.76); color: #ffe9a8;
      font-size: clamp(13px, 1.95vw, 25px); font-weight: 800; letter-spacing: .13em;
      padding: 7px 15px; border-radius: 8px; text-transform: uppercase;
      border-left: 4px solid #ffd75e; opacity: 0;
    }
    #ep04-timer {
      position: absolute; right: 6%; top: 14%; z-index: 6;
      background: #fff6e2; color: #2a2418; font-weight: 900;
      font-size: clamp(22px, 3.4vw, 44px); padding: 8px 16px; border-radius: 12px;
      box-shadow: 0 6px 0 rgba(31,24,12,.28); opacity: 0;
      font-variant-numeric: tabular-nums; transition: transform .35s ease;
    }
    #ep04-timer small { display: block; font-size: .42em; letter-spacing: .14em; color: #8a7a52; }
    #ep04-timer.shrink { transform: scale(.7); }
  `;
  style.textContent += `
    #ep04-vignette {
      position: absolute; inset: 0; pointer-events: none; z-index: 5;
      background:
        radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 38%, rgba(28,22,14,.16) 72%, rgba(28,22,14,.38) 100%),
        linear-gradient(to bottom, rgba(24,19,12,.34) 0%, rgba(24,19,12,0) 18%);
    }
  `;
  document.head.appendChild(style);

  const vignette = document.createElement('div');
  vignette.id = 'ep04-vignette';
  document.getElementById('app').appendChild(vignette);

  const hook = document.createElement('div');
  hook.id = 'ep04-hook';
  const hud = document.createElement('div');
  hud.id = 'ep04-hud';
  const timer = document.createElement('div');
  timer.id = 'ep04-timer';
  document.getElementById('app').append(hook, hud, timer);
  return { hook, hud, timer };
}

async function bootEp04() {
  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const lines = timeline.lines;
  const totalDuration = timeline.totalDurationSec || 40;

  document.title = 'KubikLore — Episode 04: Every Lift Has a Mirror';

  const container = document.getElementById('app');
  const captionBox = document.getElementById('caption-box');
  const speakerTag = document.getElementById('speaker-tag');
  const captionText = document.getElementById('caption-text');
  const labelPill = document.getElementById('label-pill');

  const ui = makeOverlay();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f4efe4');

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

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.05, 60);

  const world = buildLiftWorld(scene);
  const cast = createCast();
  const castMirror = createCast();
  const castPassenger = createCast();
  const castPassengerMirror = createCast();

  const people = new THREE.Group();
  scene.add(people);
  const mirrorPeople = new THREE.Group();
  mirrorPeople.scale.set(1, 1, -1);
  mirrorPeople.position.set(0, 0, world.mirrorZ * 2);
  scene.add(mirrorPeople);
  const chairMirror = world.chair.clone(true);
  mirrorPeople.add(chairMirror);

  const actors = [
    { rig: cast.leo, mrig: castMirror.leo, x: -0.28, z: -0.55, kind: 'leo' },
    { rig: cast.mina, mrig: castMirror.mina, x: 1.05, z: -0.3, kind: 'mina' },
    { rig: cast.pakHendra, mrig: castMirror.pakHendra, x: -1.62, z: -0.2, kind: 'hendra' },
  ];
  const blobTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(38,32,24,0.55)');
    grad.addColorStop(0.55, 'rgba(38,32,24,0.22)');
    grad.addColorStop(1, 'rgba(38,32,24,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const blobGeo = new THREE.PlaneGeometry(1.15, 1.0);

  for (const a of actors) {
    people.add(a.rig.root);
    mirrorPeople.add(a.mrig.root);
    const blob = new THREE.Mesh(
      blobGeo,
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false })
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.012;
    a.rig.root.add(blob);
    a.blob = blob;
  }

  const passenger = castPassenger.pakHendra;
  scene.add(passenger.root);
  const passengerMirror = castPassengerMirror.pakHendra;
  mirrorPeople.add(passengerMirror.root);

  function poseSeated(rig, x, z, rotY) {
    applyBlockyPose(rig, { time: 0, x, z, rotY, surfaceTopY: 0.56 - 0.725, speed: 0, headPitch: 0.04 });
    for (const side of ['left', 'right']) {
      rig.pivots[`${side}Hip`].rotation.x = -1.42;
      rig.pivots[`${side}Knee`].rotation.x = 1.4;
      rig.pivots[`${side}Shoulder`].rotation.set(-0.34, 0, side === 'left' ? -0.22 : 0.22);
    }
  }

  let debugOverride = null;
  let currentShot = -1;

  function applyShot(i) {
    if (debugOverride) {
      camera.position.fromArray(debugOverride.pos);
      camera.lookAt(new THREE.Vector3().fromArray(debugOverride.target));
      return;
    }
    const shot = SHOTS[Math.min(SHOTS.length - 1, Math.max(0, i))];
    camera.position.fromArray(shot.pos);
    camera.fov = shot.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(new THREE.Vector3().fromArray(shot.look));
  }

  window.__DEBUG_CAMERA__ = (pos, target) => {
    debugOverride = { pos, target };
    currentShot = -1;
  };
  window.__CLEAR_DEBUG__ = () => {
    debugOverride = null;
    currentShot = -1;
  };
  window.__TOTAL_DURATION__ = totalDuration;

  const lineStart = (i) => lines[Math.min(i, lines.length - 1)]?.startSec ?? 0;

  function shotIndexFor(t) {
    let idx = 0;
    for (let i = 0; i < SHOTS.length; i++) {
      if (t >= lineStart(i) - 0.02) idx = i;
    }
    return Math.min(SHOTS.length - 1, idx);
  }

  function poseCrowd(t, shot) {
    const cutaway = shot === 2 || shot === 3;
    const doorsShot = shot === 8 || shot === 9;
    const facingDoors = shot === 4 || doorsShot;
    const rot = facingDoors ? FACE_DOORS : FACE_MIRROR;
    const lookingUp = shot >= 6 && shot <= 7;

    for (const a of actors) {
      const isLeo = a.kind === 'leo';
      const hidden = cutaway && !isLeo;
      a.rig.root.visible = !hidden;
      a.mrig.root.visible = !hidden;

      const mirrorShot = shot === 0 || shot === 1 || shot === 5 || shot === 6 || shot === 7 || shot === 8;
      let x = a.x * (mirrorShot ? 0.72 : 1);
      let z = a.z + (mirrorShot ? 0.55 : 0);
      let rotY = rot;

      // Leo walks backwards through the open doors on the last beats
      if (doorsShot) {
        const k = smoothstep(lineStart(9), lineStart(9) + 1.6, t);
        x = lerp(-0.28, 0.2, k);
        z = lerp(-0.55, 1.15, k);
        rotY = FACE_MIRROR;
      }
      if (doorsShot && !isLeo) {
        x = a.x < 0 ? -1.45 : 1.45;
        z = 0.75;
      }

      const headPitch = facingDoors ? 0.24 : lookingUp ? -0.06 : -0.12;
      const headYaw = isLeo ? Math.sin(t * 0.9) * 0.1 : Math.sin(t * 0.7 + a.x * 2) * 0.08;

      for (const rig of [a.rig, a.mrig]) {
        applyBlockyPose(rig, { time: t, x, z, rotY, surfaceTopY: 0, speed: 0, headPitch, headYaw });
      }

      // the whole joke: he never looks at anything but himself
      const fixing = (isLeo || shot === 0) && (shot === 0 || shot === 5 || shot === 6 || shot === 7 || shot === 8);
      if (fixing) {
        const w = 0.5 + 0.5 * Math.sin(t * 2.6 + a.x * 2.2);
        for (const rig of [a.rig, a.mrig]) {
          rig.pivots.rightShoulder.rotation.set(-2.9 + w * 0.05, 0.42, 0.02);
          rig.pivots.rightElbow.rotation.x = 1.18 + w * 0.1;
          rig.pivots.rightWrist.rotation.x = -0.5 + w * 0.16;
          rig.pivots.neck.rotation.x = -0.12;
          rig.pivots.neck.rotation.y = 0.14 + 0.04 * Math.sin(t * 1.4);
        }
      }
    }
  }

  function renderAtTime(time) {
    const t = Math.max(0, Math.min(totalDuration, time));
    const shot = shotIndexFor(t);
    const stage = SHOTS[shot].stage;

    if (shot !== currentShot) {
      currentShot = shot;
      applyShot(shot);
    }

    world.setCutaway(stage === 'cutaway');
    world.doorGroup.visible = stage !== 'cutaway';
    poseCrowd(t, shot);

    const chairVisible = stage === 'cutaway' && shot !== 9;
    world.chair.visible = chairVisible;
    passenger.root.visible = chairVisible;
    chairMirror.visible = chairVisible;
    passengerMirror.root.visible = chairVisible;
    if (chairVisible) {
      const k = shot === 3 ? smoothstep(lineStart(3), lineStart(3) + 2.4, t) : 0;
      const cx = lerp(0.55, -0.75, k);
      const cz = lerp(1.15, -0.45, k);
      const chairYaw = lerp(-0.1, 0.55, k);
      world.chair.position.set(cx, 0, cz);
      world.chair.rotation.y = chairYaw;
      chairMirror.position.set(cx, 0, cz);
      chairMirror.rotation.y = chairYaw;
      poseSeated(passenger, cx, cz, chairYaw);
      poseSeated(passengerMirror, cx, cz, chairYaw);
    }

    const open = stage === 'doors' ? smoothstep(lineStart(9), lineStart(9) + 0.8, t) : 0;
    world.setDoorsOpen(open);

    const glowWindow = t > lineStart(5) - 0.25 && t < lineStart(6) + 0.1;
    const glow = glowWindow ? 0.5 + 0.5 * Math.sin((t - lineStart(5)) * 5.0) : 0;
    world.mirrorGlow.material.opacity = 0.18 * Math.max(0, glow);

    world.diagram.visible = stage === 'cutaway';
    world.noTurnPath.visible = shot === 2;
    world.mirrorPath.visible = shot === 3;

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

    const hookEnd = Math.min(2.3, lineStart(1) - 0.05);
    const hookOn = t < hookEnd;
    ui.hook.style.opacity = hookOn ? '1' : '0';
    ui.hook.innerHTML = hookOn ? 'EVERY LIFT<br>HAS A <span class="hl">MIRROR</span>' : '';

    const hudText = SHOTS[shot].hud;
    ui.hud.textContent = hudText;
    ui.hud.style.opacity = hudText && shot >= 1 ? '1' : '0';

    const showTimer = shot === 4 || shot === 5;
    ui.timer.style.opacity = showTimer ? '1' : '0';
    if (showTimer) {
      const secs = Math.min(59, 47 + Math.floor((t - lineStart(4)) * (shot === 4 ? 4.4 : 1.1)));
      ui.timer.innerHTML = `0:${String(secs).padStart(2, '0')}<small>WAITING</small>`;
      ui.timer.classList.toggle('shrink', shot === 5);
    }

    labelPill.classList.remove('visible');
    renderer.render(scene, camera);
  }

  window.__SET_TIME__ = renderAtTime;

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  window.__MEASURE__ = () => {
    const b = new THREE.Box3().setFromObject(cast.leo.root);
    const size = new THREE.Vector3();
    b.getSize(size);
    return { leoHeight: size.y, leoWidth: size.x, minY: b.min.y, room: world.room };
  };

  renderAtTime(0);
  window.__READY__ = true;
}

bootEp04().catch((err) => {
  console.error('EP04 BOOT ERROR', err);
});
