import * as THREE from 'three';
import { PALETTE } from '../palette.js';
import { lerp, smoothstep } from '../locomotion.js';
import { buildEp03Worlds } from './worlds_ep03.js';
import { ensureEp03PanelStyles, renderEp03Panel, renderEp03ThumbOverlay } from './panels.js';

const TIMELINE_URL = '/03_why_lanes_rarely_fix_traffic/audio/dialogue_timeline.json';

function splitCaptionPhrase(text, localProgress) {
  if (!text || text.length <= 86) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s+|$)/g);
  const parts =
    sentences && sentences.length >= 2
      ? sentences.map((s) => s.trim()).filter(Boolean)
      : (() => {
          const mid = Math.floor(text.length * 0.5);
          const comma = text.indexOf(',', mid - 18);
          const sp = comma > 18 && comma < text.length - 18 ? comma + 1 : text.indexOf(' ', mid);
          return sp > 0 ? [text.slice(0, sp).trim(), text.slice(sp).trim()] : [text];
        })();

  const chunks = [];
  for (const p of parts) {
    if (chunks.length && chunks[chunks.length - 1].length + p.length + 1 <= 88) {
      chunks[chunks.length - 1] += ' ' + p;
    } else {
      chunks.push(p);
    }
  }
  const totalChars = chunks.reduce((a, c) => a + c.length, 0) || 1;
  const targetChar = Math.max(0, Math.min(0.9999, localProgress)) * totalChars;
  let acc = 0;
  for (const c of chunks) {
    acc += c.length;
    if (targetChar <= acc) return c;
  }
  return chunks[chunks.length - 1];
}

function advanceLaneQueue(items, time, dir, laneZ, jamFactor, speedMul = 1.0, showFlags = null) {
  const active = [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const vis = showFlags ? showFlags[i] : true;
    it.obj.root.visible = vis;
    if (vis) active.push(it);
  }
  if (!active.length) return;

  const baseGap = lerp(9.2, 2.35, jamFactor);
  const totalRing = active.reduce((s, it) => s + it.len + baseGap, 0);
  const speed = lerp(12.8, 2.1, jamFactor) * speedMul;
  const brakeLevel = jamFactor > 0.58 ? (0.35 + 0.55 * (jamFactor - 0.58) / 0.42) : 0.05;

  let cursor = 0;
  for (let i = 0; i < active.length; i++) {
    const it = active[i];
    const slotCenter = cursor + it.len * 0.5;
    cursor += it.len + baseGap;

    const waveJitter = jamFactor * 0.55 * Math.sin(time * 2.2 + i * 1.35);
    const raw = (slotCenter + dir * (time * speed + waveJitter)) % totalRing;
    const wrapped = ((raw + totalRing) % totalRing) - totalRing * 0.5;

    it.obj.root.position.set(wrapped, 0, laneZ);
    it.obj.root.rotation.y = dir > 0 ? 0 : Math.PI;
    const isBraking = jamFactor > 0.55 && ((Math.sin(time * 2.4 + i * 1.45) > -0.15) || jamFactor > 0.82);
    const bVal = isBraking ? brakeLevel : 0.05;
    if (it.obj.brakeMat) it.obj.brakeMat.emissiveIntensity = 0.16 + bVal * 2.8;
    if (it.obj.chassis) it.obj.chassis.rotation.z = -dir * bVal * 0.025;
    const wRot = -(dir * time * speed) / 0.34;
    if (it.obj.wheels) {
      for (const w of it.obj.wheels) w.rotation.z = wRot;
    }
  }
}

async function bootEp03() {
  ensureEp03PanelStyles();
  document.body.classList.add('ep03');

  const params = new URLSearchParams(window.location.search);
  const thumbMode = params.get('thumb');

  const res = await fetch(TIMELINE_URL);
  const timeline = await res.json();
  const totalDuration = timeline.totalDurationSec || 240.32;

  document.title = 'KubikLore — Episode 03: Why Adding Lanes Rarely Fixes Traffic';

  const container = document.getElementById('app');
  const worldPinsEl = document.getElementById('world-pins');
  const labelPill = document.getElementById('label-pill');
  const ep03Badge = document.getElementById('ep03-badge');
  const ep03Panel = document.getElementById('ep03-panel');
  const ep03Thumb = document.getElementById('ep03-thumb');
  const captionBox = document.getElementById('caption-box');
  const speakerTag = document.getElementById('speaker-tag');
  const captionText = document.getElementById('caption-text');

  document.getElementById('receipt-card')?.classList.remove('visible');
  document.getElementById('wave-card')?.classList.remove('visible');

  const pinPool = [];
  for (let i = 0; i < 6; i++) {
    const el = document.createElement('div');
    el.className = 'world-pin';
    worldPinsEl.appendChild(el);
    pinPool.push(el);
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(PALETTE.lighting.skyHorizon, 0.0036);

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

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.2, 260);
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const world = buildEp03Worlds(scene);

  const innerEB = [];
  const outerEB = [];
  const innerWB = [];
  const outerWB = [];

  for (const c of world.stage1Cars) {
    const item = { obj: c.obj, len: 4.35, kind: 'car' };
    if (c.lane === 'innerEB') innerEB.push(item);
    else if (c.lane === 'outerEB') outerEB.push(item);
    else if (c.lane === 'innerWB') innerWB.push(item);
    else outerWB.push(item);
  }
  innerEB.splice(4, 0, { obj: world.stage1Trucks[2].obj, len: 6.8, kind: 'truck' });
  innerWB.splice(4, 0, { obj: world.stage1Trucks[3].obj, len: 6.8, kind: 'truck' });
  outerEB.splice(3, 0, { obj: world.stage1Trucks[0].obj, len: 6.8, kind: 'truck' });
  outerEB.splice(7, 0, { obj: world.stage1Buses[0].obj, len: 8.9, kind: 'bus' });
  outerEB.splice(11, 0, { obj: world.stage1Buses[1].obj, len: 8.9, kind: 'bus' });
  outerWB.splice(3, 0, { obj: world.stage1Trucks[1].obj, len: 6.8, kind: 'truck' });

  function setHighwayWidth(widenAmt, outerTrafficAmt, showTrucks, showBuses, time, jamFactor, speedMul = 1.0) {
    world.outerRoadPos.visible = widenAmt > 0.02;
    world.outerRoadNeg.visible = widenAmt > 0.02;
    world.outerRoadPos.scale.z = Math.max(0.01, widenAmt);
    world.outerRoadNeg.scale.z = Math.max(0.01, widenAmt);
    world.outerRoadPos.position.z = lerp(4.2, 6.2, widenAmt);
    world.outerRoadNeg.position.z = lerp(-4.2, -6.2, widenAmt);

    world.outerDashPos.visible = widenAmt > 0.45;
    world.outerDashNeg.visible = widenAmt > 0.45;

    world.shoulderPos.position.z = lerp(4.3, 8.2, widenAmt);
    world.shoulderNeg.position.z = lerp(-4.3, -8.2, widenAmt);

    const makeFlags = (list, isOuter) =>
      list.map((it, idx) => {
        if (it.kind === 'truck' && !showTrucks) return false;
        if (it.kind === 'bus' && !showBuses) return false;
        if (isOuter && outerTrafficAmt <= 0.02) return false;
        if (isOuter && outerTrafficAmt < 0.99) {
          return idx / list.length < outerTrafficAmt;
        }
        return true;
      });

    advanceLaneQueue(innerEB, time, +1, +2.25, jamFactor, speedMul, makeFlags(innerEB, false));
    advanceLaneQueue(innerWB, time, -1, -2.25, jamFactor, speedMul, makeFlags(innerWB, false));
    advanceLaneQueue(outerEB, time, +1, +6.10, jamFactor, speedMul, makeFlags(outerEB, true));
    advanceLaneQueue(outerWB, time, -1, -6.10, jamFactor, speedMul, makeFlags(outerWB, true));
  }

  function sampleBraessPath(pts, u) {
    const segLens = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = pts[i].distanceTo(pts[i + 1]);
      segLens.push(l);
      total += l;
    }
    let d = ((u % 1) + 1) % 1 * total;
    for (let i = 0; i < segLens.length; i++) {
      if (d <= segLens[i] || i === segLens.length - 1) {
        const f = segLens[i] > 0 ? d / segLens[i] : 0;
        const p = new THREE.Vector3().lerpVectors(pts[i], pts[i + 1], f);
        const dir = new THREE.Vector3().subVectors(pts[i + 1], pts[i]).normalize();
        return { pos: p, yaw: -Math.atan2(dir.z, dir.x), segIdx: i };
      }
      d -= segLens[i];
    }
    return { pos: pts[0].clone(), yaw: 0, segIdx: 0 };
  }

  function updateBraessStage(time, shortcutProg, bottleneckProg, pausedIdx = -1) {
    const N = world.braessNodes;
    const pTop = [N.A, N.N2, N.B];
    const pBot = [N.A, N.N3, N.B];
    const pCut = [N.A, N.N2, N.N3, N.B];

    world.braessLinks.e.mesh.visible = shortcutProg > 0.02;
    world.braessLinks.e.mesh.scale.setScalar(Math.max(0.01, Math.min(1, shortcutProg)));

    const linkColors = {
      a: bottleneckProg > 0.45 ? '#c44536' : '#4a5a73',
      b: '#414c60',
      c: '#414c60',
      d: bottleneckProg > 0.45 ? '#c44536' : '#4a5a73',
      e: bottleneckProg > 0.45 ? '#d97706' : '#2dd4bf',
    };
    for (const [k, hex] of Object.entries(linkColors)) {
      world.braessLinks[k].mat.color.set(hex);
    }

    const speed = lerp(0.145, 0.072, bottleneckProg);
    for (let i = 0; i < world.braessCars.length; i++) {
      const car = world.braessCars[i];
      let route = pTop;
      let laneIdx = 0;
      let slotCount = 6;
      if (shortcutProg < 0.35) {
        route = i % 2 === 0 ? pTop : pBot;
        laneIdx = Math.floor(i / 2);
        slotCount = 6;
      } else {
        const grp = i % 3;
        route = grp === 0 ? pTop : grp === 1 ? pCut : pBot;
        laneIdx = Math.floor(i / 3);
        slotCount = 4;
      }

      if (i === pausedIdx) {
        car.root.position.set(N.N2.x + 0.6, 0.24, N.N2.z + 2.5);
        car.root.rotation.y = -Math.PI * 0.48;
        car.brakeMat.emissiveIntensity = 2.4;
        continue;
      }

      const u = laneIdx / slotCount + time * speed;
      const samp = sampleBraessPath(route, u);
      const isBridge = route === pCut && samp.segIdx === 1;
      car.root.position.set(samp.pos.x, isBridge ? 0.25 : 0.20, samp.pos.z);
      car.root.rotation.y = samp.yaw;
      const onBottleneck = bottleneckProg > 0.45 && (route === pCut || (samp.segIdx === 0 && route === pTop) || (samp.segIdx === 1 && route === pBot));
      car.brakeMat.emissiveIntensity = onBottleneck ? 1.85 : 0.22;
      for (const w of car.wheels) w.rotation.z = -(time * 4.5);
    }
  }

  function updateSeoulStage(time, demoProg, postJamFactor) {
    world.expresswayGroup.visible = demoProg < 0.96;
    world.expresswayGroup.position.y = lerp(0, 16.0, smoothstep(0.0, 0.96, demoProg));

    world.streamRevealGroup.visible = demoProg > 0.15;
    const revScale = smoothstep(0.15, 0.85, demoProg);
    world.streamRevealGroup.position.y = lerp(-1.8, 0, revScale);

    for (const ec of world.seoulExpCars) {
      const span = 120;
      const raw = ec.idx * 24 - 45 + ec.dir * time * 9.5;
      const wx = ((((raw + span * 0.5) % span) + span) % span) - span * 0.5;
      ec.obj.root.position.set(wx, 5.68, ec.z);
      for (const w of ec.obj.wheels) w.rotation.z = -(ec.dir * time * 9.5) / 0.34;
    }

    const surfSpeed = lerp(9.0, 2.8, postJamFactor);
    for (const sc of world.seoulSurfCars) {
      const isInner = sc.laneIdx === 1 || sc.laneIdx === 3;
      sc.obj.root.visible = !isInner || demoProg < 0.35;
      if (!sc.obj.root.visible) continue;
      const span = 110;
      const raw = sc.slot * 34 - 36 + sc.dir * time * surfSpeed;
      const wx = ((((raw + span * 0.5) % span) + span) % span) - span * 0.5;
      sc.obj.root.position.set(wx, 0, sc.z);
      sc.obj.brakeMat.emissiveIntensity = postJamFactor > 0.5 ? 2.1 : 0.22;
      for (const w of sc.obj.wheels) w.rotation.z = -(sc.dir * time * surfSpeed) / 0.34;
    }
  }

  function sampleSpeech(time) {
    let activeLine = null;
    for (const line of timeline.lines) {
      if (time >= line.startSec && time <= line.endSec) {
        activeLine = line;
        break;
      }
    }
    return activeLine;
  }

  const projVec = new THREE.Vector3();
  function updateWorldPins(pins, clampOpts = {}) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const minX = w * (clampOpts.minXPct ?? 0.08);
    const maxX = w * (clampOpts.maxXPct ?? 0.86);
    const minY = h * (clampOpts.minYPct ?? 0.14);
    const maxY = h * (clampOpts.maxYPct ?? 0.78);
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
      el.style.left = `${Math.max(minX, Math.min(maxX, px))}px`;
      el.style.top = `${Math.max(minY, Math.min(maxY, py))}px`;
    }
  }

  let debugOverride = null;
  window.__DEBUG_CAMERA__ = (pos, target) => {
    debugOverride = { pos, target };
  };
  window.__CLEAR_DEBUG__ = () => {
    debugOverride = null;
  };
  window.__TOTAL_DURATION__ = totalDuration;

  function renderThumbnail(mode) {
    labelPill.classList.remove('visible');
    ep03Badge.classList.remove('visible');
    ep03Panel.classList.remove('visible');
    captionBox.classList.remove('visible');
    updateWorldPins([]);
    renderEp03ThumbOverlay(ep03Thumb, mode);

    const w = window.innerWidth;
    const h = window.innerHeight;

    if (mode === 'A') {
      world.highwayGroup.visible = true;
      world.braessGroup.visible = false;
      world.seoulGroup.visible = false;
      world.pricingGantry.visible = false;

      renderer.setScissorTest(true);

      // Left half: 2-lane jammed highway (clean passenger car queue visible)
      setHighwayWidth(0.0, 0.0, false, false, 2.4, 0.94);
      renderer.setViewport(0, 0, Math.floor(w / 2), h);
      renderer.setScissor(0, 0, Math.floor(w / 2), h);
      camera.aspect = (w / 2) / h;
      camera.updateProjectionMatrix();
      camera.position.set(-15.5, 9.5, 16.5);
      camera.lookAt(4.5, 0.8, 0.0);
      renderer.render(scene, camera);

      // Right half: 4-lane widened highway, STILL jammed
      setHighwayWidth(1.0, 1.0, true, false, 8.6, 0.95);
      renderer.setViewport(Math.floor(w / 2), 0, Math.ceil(w / 2), h);
      renderer.setScissor(Math.floor(w / 2), 0, Math.ceil(w / 2), h);
      camera.position.set(-18.5, 10.8, 19.5);
      camera.lookAt(5.5, 0.8, 0.0);
      renderer.render(scene, camera);

      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      return;
    }

    if (mode === 'B') {
      world.highwayGroup.visible = false;
      world.braessGroup.visible = true;
      world.seoulGroup.visible = false;
      updateBraessStage(2.2, 1.0, 1.0, 4);
      camera.position.set(-12.5, 25.0, 32.0);
      camera.lookAt(-12.5, 0.0, 1.5);
      renderer.render(scene, camera);
      return;
    }
  }

  function renderAtTime(time) {
    if (thumbMode) {
      renderThumbnail(thumbMode);
      return;
    }

    renderEp03ThumbOverlay(ep03Thumb, null);
    const t = Math.max(0, Math.min(totalDuration, time));
    const activeLine = sampleSpeech(t);

    let stage = 'highway';
    if (t >= 91.686 && t < 149.302) stage = 'braess';
    else if (t >= 149.302 && t < 207.920) stage = 'seoul';

    world.highwayGroup.visible = stage === 'highway';
    world.braessGroup.visible = stage === 'braess';
    world.seoulGroup.visible = stage === 'seoul';

    const pins = [];
    let pinClamp = { minXPct: 0.08, maxXPct: 0.45, minYPct: 0.14, maxYPct: 0.78 };
    let pill = '';
    let badgeText = '';

    if (stage === 'highway') {
      world.pricingGantry.visible = t >= 207.920;

      if (t < 20.594) {
        pinClamp = { minXPct: 0.15, maxXPct: 0.85, minYPct: 0.14, maxYPct: 0.78 };
        pill = 'WHY ADDING LANES FAILS';
        badgeText = 'ILLUSTRATION';

        const widenAmt = smoothstep(3.2, 6.2, t);
        const outerFill = smoothstep(4.8, 9.6, t);
        let jamFactor = 0.92;
        if (t >= 3.2 && t < 6.4) {
          jamFactor = lerp(0.92, 0.36, smoothstep(3.2, 5.2, t));
        } else if (t >= 6.4) {
          jamFactor = lerp(0.36, 0.94, smoothstep(6.2, 9.8, t));
        }
        setHighwayWidth(widenAmt, outerFill, true, false, t, jamFactor, 1.0);

        const u = t / 20.594;
        camera.position.set(lerp(-22, -16, u), lerp(11.5, 13.8, u), lerp(20.0, 23.0, u));
        camera.lookAt(lerp(2.0, 4.0, u), 0.8, 0.0);

        if (t >= 3.8 && t < 8.4) {
          pins.push({ text: '2 → 4 LANES WIDENING', pos: [0, 2.2, 5.8], tone: 'pin-amber' });
        } else if (t >= 8.8 && t < 16.5) {
          pins.push({ text: 'TRAFFIC IS RIGHT BACK', pos: [4, 2.5, 2.25], tone: 'pin-red' });
        }
      } else if (t < 38.776) {
        pill = '1. INDUCED DEMAND';
        const u = (t - 20.594) / (38.776 - 20.594);
        setHighwayWidth(1.0, 1.0, true, false, t, 0.82, 1.0);
        camera.position.set(lerp(-14, -10, u), 12.2, 24.5);
        camera.lookAt(13.5, 0.8, -1.5);
      } else if (t < 51.234) {
        pill = 'THE 1-TO-1 PATTERN';
        const u = (t - 38.776) / (51.234 - 38.776);
        const widen = lerp(0.45, 1.0, smoothstep(0.05, 0.42, u));
        const fill = lerp(0.35, 1.0, smoothstep(0.25, 0.72, u));
        setHighwayWidth(widen, fill, true, false, t, lerp(0.55, 0.90, smoothstep(0.35, 0.85, u)), 1.0);
        camera.position.set(-16, lerp(11.0, 13.5, u), lerp(22.5, 25.0, u));
        camera.lookAt(12.5, 0.8, -1.0);
        if (u > 0.55) {
          pins.push({ text: '+10% LANES ≈ +10% DRIVING', pos: [-4, 2.2, 4.0], tone: 'pin-red' });
        }
      } else if (t < 69.088) {
        pill = 'WHERE EXTRA TRAFFIC COMES FROM';
        const u = (t - 51.234) / (69.088 - 51.234);
        setHighwayWidth(1.0, 1.0, true, false, t, 0.84, 1.0);
        camera.position.set(lerp(-18, -8, u), 7.8, 19.5);
        camera.lookAt(lerp(8.5, 12.5, u), 1.3, 1.0);
        const tr0 = world.stage1Trucks[0].obj.root.position;
        if (Math.abs(tr0.x) < 28) {
          pins.push({ text: 'FREIGHT & TRUCKS ↑', pos: [tr0.x, 2.9, tr0.z], tone: 'pin-blue' });
        }
      } else if (t < 91.686) {
        pill = 'TRANSIT & EVIDENCE SCOPE';
        const u = (t - 69.088) / (91.686 - 69.088);
        setHighwayWidth(1.0, 1.0, true, true, t, 0.86, 1.0);
        camera.position.set(lerp(-15, -9, u), 9.2, 22.0);
        camera.lookAt(12.0, 1.1, 0.5);
        const b0 = world.stage1Buses[0].obj.root.position;
        if (t < 80.492 && Math.abs(b0.x) < 28) {
          pins.push({ text: 'MORE BUSES ≠ EMPTY ROAD', pos: [b0.x, 3.2, b0.z], tone: 'pin-amber' });
        }
      } else {
        pill = 'WHAT ACTUALLY MANAGES TRAFFIC';
        const u = (t - 207.920) / (totalDuration - 207.920);
        const jam = lerp(0.75, 0.14, smoothstep(0.08, 0.45, u));
        setHighwayWidth(1.0, 1.0, true, true, t, jam, 1.15);
        camera.position.set(lerp(-14, -18, u), lerp(8.8, 11.2, u), lerp(20.0, 23.5, u));
        camera.lookAt(14.5, 1.8, -0.5);
        if (t < 222.0) {
          pins.push({ text: 'CONGESTION PRICING', pos: [10, 7.2, 0], tone: 'pin-green' });
        }
      }
    } else if (stage === 'braess') {
      if (t < 108.428) {
        pill = "2. BRAESS'S PARADOX";
        const u = (t - 91.686) / (108.428 - 91.686);
        updateBraessStage(t, 0.0, 0.0);
        camera.position.set(lerp(11.5, 13.0, u), 39.5, 45.5);
        camera.lookAt(12.0, 0.0, 1.5);
        pins.push(
          { text: 'START (A)', pos: [-18, 1.4, 0], tone: 'pin-blue' },
          { text: 'END (B)', pos: [18, 1.4, 0], tone: 'pin-green' }
        );
      } else if (t < 126.960) {
        pill = 'WHEN A SHORTCUT BACKFIRES';
        const u = (t - 108.428) / (126.960 - 108.428);
        const cutProg = smoothstep(112.0, 115.2, t);
        const botProg = smoothstep(115.5, 120.2, t);
        updateBraessStage(t, cutProg, botProg);
        camera.position.set(12.0, lerp(39.5, 36.5, u), lerp(45.5, 42.5, u));
        camera.lookAt(12.0, 0.0, 1.5);

        if (botProg < 0.35) {
          pins.push({ text: 'TRAVEL TIME: 83', pos: [0, 2.2, 0], tone: 'pin-green' });
          if (cutProg > 0.25) {
            pins.push({ text: 'SHORTCUT OPENS (70)', pos: [0, 1.0, 4.5], tone: 'pin-amber' });
          }
        } else {
          pins.push({ text: 'BOTTLENECK: 92 (+9 SLOWER)', pos: [0, 2.4, 0], tone: 'pin-red' });
        }
      } else {
        pill = 'WHEN IT HAPPENS';
        const u = (t - 126.960) / (149.302 - 126.960);
        updateBraessStage(t, 1.0, 1.0);
        camera.position.set(lerp(12.0, 13.5, u), 38.5, 44.5);
        camera.lookAt(12.0, 0.0, 1.5);
        pins.push({ text: 'SELFISH ROUTING EQUILIBRIUM', pos: [0, 2.2, 0], tone: 'pin-red' });
      }
    } else if (stage === 'seoul') {
      if (t < 187.422) {
        pill = 'SEOUL · CHEONGGYECHEON';
        const u = (t - 149.302) / (187.422 - 149.302);
        const demoProg = smoothstep(158.8, 166.8, t);
        const postJam =
          t < 168.0
            ? 0.45
            : t < 175.0
            ? lerp(0.45, 0.88, smoothstep(168.0, 171.5, t))
            : lerp(0.88, 0.28, smoothstep(175.0, 181.0, t));
        updateSeoulStage(t, demoProg, postJam);
        camera.position.set(lerp(-18, -11, u), lerp(15.5, 13.5, u), lerp(25.5, 23.0, u));
        camera.lookAt(11.5, lerp(2.2, 0.6, demoProg), -0.5);

        if (demoProg < 0.25) {
          pins.push({ text: 'ELEVATED EXPRESSWAY', pos: [-4, 6.8, 0], tone: 'pin-amber' });
        } else if (demoProg > 0.78) {
          pins.push({ text: 'RESTORED STREAM · 2 LANES/WAY', pos: [-3, 1.8, 0], tone: 'pin-green' });
        }
      } else {
        pill = 'THE BROADER POLICY MIX';
        const u = (t - 187.422) / (207.920 - 187.422);
        updateSeoulStage(t, 1.0, 0.22);
        camera.position.set(lerp(-11, -17, u), 13.0, 23.5);
        camera.lookAt(12.0, 0.8, -0.5);
        pins.push({ text: 'CHEONGGYECHEON CORRIDOR', pos: [-3, 1.8, 0], tone: 'pin-blue' });
      }
    }

    if (debugOverride) {
      camera.position.set(...debugOverride.pos);
      camera.lookAt(...debugOverride.target);
    }

    camera.updateMatrixWorld();
    updateWorldPins(debugOverride ? [] : pins, pinClamp);

    if (!debugOverride) {
      renderEp03Panel(ep03Panel, t);
    } else {
      ep03Panel.classList.remove('visible');
    }

    if (badgeText && !debugOverride) {
      ep03Badge.textContent = badgeText;
      ep03Badge.classList.add('visible');
    } else {
      ep03Badge.classList.remove('visible');
    }

    if (pill && !debugOverride) {
      labelPill.textContent = pill;
      labelPill.classList.add('visible');
    } else {
      labelPill.classList.remove('visible');
    }

    if (activeLine && !debugOverride) {
      const localProgress =
        (t - activeLine.startSec) / Math.max(0.1, activeLine.endSec - activeLine.startSec);
      speakerTag.style.display = 'none';
      captionText.textContent = splitCaptionPhrase(activeLine.text, localProgress);
      captionBox.classList.add('visible');
    } else {
      captionBox.classList.remove('visible');
    }

    renderer.render(scene, camera);
  }

  window.__SET_TIME__ = renderAtTime;
  window.__RENDER_THUMB__ = (m) => renderThumbnail(m);
  renderAtTime(0);
  window.__READY__ = true;
}

bootEp03();
