import * as THREE from 'three';
import { PALETTE } from '../palette.js';

const M = {
  wall: '#e9dfc9',
  wallLower: '#d8cbb2',
  trim: '#d8cbb4',
  ceiling: '#f4eee1',
  floor: '#b9c3cb',
  floorDark: '#a3aeb8',
  brass: '#c9a24d',
  door: '#bfc8cf',
  doorTrim: '#8b97a1',
  panelDark: '#2b333d',
  green: '#4fbf7a',
  red: '#e05a4e',
  wheelchair: '#2e3642',
  wheel: '#232932',
};

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.88,
    metalness: opts.metalness ?? 0,
    emissive: opts.emissive ?? '#000000',
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
}

function box(w, h, d, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts.material || {}));
  m.receiveShadow = true;
  return m;
}

function add(parent, mesh, x, y, z) {
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function buildLiftWorld(scene) {
  const root = new THREE.Group();
  scene.add(root);

  const ROOM = { w: 3.6, d: 3.0, h: 2.75 };
  const halfW = ROOM.w / 2;
  const halfD = ROOM.d / 2;
  const mirrorZ = -halfD;

  // ---------- light: a lift is one of the brightest rooms you stand in ----------
  scene.add(new THREE.HemisphereLight(PALETTE.lighting.hemiSky, PALETTE.lighting.hemiGround, 0.95));
  scene.add(new THREE.AmbientLight('#fff1d8', 0.3));

  const key = new THREE.PointLight('#fff2d6', 16, 12, 1.4);
  key.position.set(0, 2.6, -0.2);
  const fill = new THREE.PointLight('#dfeeff', 4.5, 10, 1.5);
  fill.position.set(-1.2, 2.1, 1.4);
  const rim = new THREE.PointLight('#ffdca6', 4.5, 10, 1.5);
  rim.position.set(1.3, 2.2, 0.2);
  scene.add(key, fill, rim);

  // ---------- shell ----------
  const shell = new THREE.Group();
  root.add(shell);

  add(shell, box(ROOM.w, 0.14, ROOM.d, M.floor, { material: { roughness: 0.32, metalness: 0.04 } }), 0, -0.07, 0);
  const ceiling = box(ROOM.w + 0.24, 0.18, ROOM.d + 0.24, M.ceiling);
  add(shell, ceiling, 0, ROOM.h + 0.09, 0);

  // terrazzo checker
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 4; j++) {
      if ((i + j) % 2 !== 0) continue;
      const tile = box(ROOM.w / 5 - 0.03, 0.01, ROOM.d / 4 - 0.03, M.floorDark, {
        material: { roughness: 0.38 },
      });
      add(shell, tile, -halfW + (i + 0.5) * (ROOM.w / 5), 0.004, -halfD + (j + 0.5) * (ROOM.d / 4));
    }
  }

  // ceiling light panels
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.06, 0.85),
        new THREE.MeshStandardMaterial({
          color: '#fffdf6',
          emissive: '#fff3d4',
          emissiveIntensity: 2.6,
          roughness: 1,
        })
      );
      add(shell, panel, sx * 0.86, ROOM.h - 0.02, sz * 0.68);
    }
  }

  const wallL = box(0.14, ROOM.h, ROOM.d, M.wall);
  add(shell, wallL, -halfW - 0.07, ROOM.h / 2, 0);

  const wallR = box(0.14, ROOM.h, ROOM.d, M.wall);
  add(shell, wallR, halfW + 0.07, ROOM.h / 2, 0);

  // wall wainscot stripe for depth
  for (const sx of [-1, 1]) {
    add(shell, box(0.03, 0.06, ROOM.d - 0.2, M.trim), sx * (halfW - 0.01), 0.92, 0);
  }
  add(shell, box(ROOM.w, 0.08, 0.03, M.trim), 0, 0.92, mirrorZ + 0.01);

  // handrails
  for (const sx of [-1, 1]) {
    const rail = box(0.08, 0.08, ROOM.d - 0.4, M.brass, { material: { roughness: 0.32, metalness: 0.55 } });
    add(shell, rail, sx * (halfW - 0.08), 1.02, 0.05);
  }

  // mirror opening: wall ring around it
  const ringBottom = box(ROOM.w, 0.62, 0.14, M.wallLower);
  add(shell, ringBottom, 0, 0.31, mirrorZ - 0.07);
  const ringTop = box(ROOM.w, 0.42, 0.14, M.wallLower);
  add(shell, ringTop, 0, ROOM.h - 0.21, mirrorZ - 0.07);
  for (const sx of [-1, 1]) {
    add(shell, box(0.3, ROOM.h, 0.14, M.wallLower), sx * (halfW - 0.15), ROOM.h / 2, mirrorZ - 0.07);
  }

  // ---------- doors + landing ----------
  const doorGroup = new THREE.Group();
  root.add(doorGroup);

  add(doorGroup, box(0.34, ROOM.h, 0.16, M.doorTrim), -halfW + 0.17, ROOM.h / 2, halfD);
  add(doorGroup, box(0.34, ROOM.h, 0.16, M.doorTrim), halfW - 0.17, ROOM.h / 2, halfD);
  add(doorGroup, box(ROOM.w, 0.34, 0.16, M.doorTrim), 0, ROOM.h - 0.17, halfD);

  const doorW = ROOM.w / 2 - 0.18;
  const doorL = box(doorW, ROOM.h - 0.36, 0.1, M.door, { material: { roughness: 0.4, metalness: 0.28 } });
  const doorR = box(doorW, ROOM.h - 0.36, 0.1, M.door, { material: { roughness: 0.4, metalness: 0.28 } });
  doorL.position.set(-doorW / 2 - 0.02, (ROOM.h - 0.36) / 2, halfD - 0.02);
  doorR.position.set(doorW / 2 + 0.02, (ROOM.h - 0.36) / 2, halfD - 0.02);
  doorGroup.add(doorL, doorR);

  add(doorGroup, box(0.86, 0.26, 0.06, M.panelDark), 0, ROOM.h - 0.05, halfD + 0.06);

  // landing behind the doors
  const landing = new THREE.Group();
  add(landing, box(5.2, 0.12, 3.4, '#e8eef1'), 0, -0.06, halfD + 1.7);
  add(landing, box(5.2, 3.4, 0.14, '#f6f2e9'), 0, 1.7, halfD + 3.2);
  for (const sx of [-1, 1]) {
    add(landing, box(0.14, 3.4, 3.4, '#f6f2e9'), sx * 2.6, 1.7, halfD + 1.7);
  }
  add(landing, box(5.0, 0.08, 0.8, '#fff4d6', { emissive: '#fff4d6', emissiveIntensity: 1.4 }), 0, 3.0, halfD + 1.6);
  root.add(landing);
  landing.visible = false;

  // ---------- mirror ----------
  const mirror = new THREE.Group();
  root.add(mirror);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 2.0),
    new THREE.MeshStandardMaterial({
      color: '#e9f1f5',
      roughness: 0.22,
      metalness: 0.0,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide,
    })
  );
  glass.position.set(0, 1.36, mirrorZ - 0.01);
  mirror.add(glass);

  const mirrorBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 2.6),
    new THREE.MeshStandardMaterial({ color: '#c6d2d8', roughness: 1 })
  );
  mirrorBackdrop.position.set(0, 1.36, mirrorZ - 2.5);
  mirror.add(mirrorBackdrop);

  const frameMat = { roughness: 0.28, metalness: 0.6 };
  add(mirror, box(3.05, 0.08, 0.09, M.brass, { material: frameMat }), 0, 2.4, mirrorZ + 0.03);
  add(mirror, box(3.05, 0.08, 0.09, M.brass, { material: frameMat }), 0, 0.32, mirrorZ + 0.03);
  for (const sx of [-1, 1]) {
    add(mirror, box(0.08, 2.16, 0.09, M.brass, { material: frameMat }), sx * 1.49, 1.36, mirrorZ + 0.03);
  }

  const mirrorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 2.0),
    new THREE.MeshBasicMaterial({ color: '#ffe6a8', transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  mirrorGlow.position.set(0, 1.36, mirrorZ + 0.05);
  mirror.add(mirrorGlow);

  // ---------- diagram paths ----------
  const diagram = new THREE.Group();
  root.add(diagram);

  function makePath(points, color) {
    const g = new THREE.Group();
    for (let i = 0; i < points.length - 1; i++) {
      const a = new THREE.Vector3(...points[i]);
      const b = new THREE.Vector3(...points[i + 1]);
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.014, a.distanceTo(b)),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.4 })
      );
      seg.position.copy(a).add(b).multiplyScalar(0.5);
      seg.lookAt(b);
      g.add(seg);
    }
    return g;
  }

  const noTurnPath = makePath([[0, 0.02, 1.05], [0.95, 0.02, 1.05], [0.95, 0.02, 0.2]], M.red);
  const mirrorPath = makePath([[0, 0.02, 1.05], [0, 0.02, 0.35], [-0.75, 0.02, -0.1], [-0.95, 0.02, -0.85]], M.green);
  diagram.add(noTurnPath, mirrorPath);

  // ---------- wheelchair ----------
  const props = new THREE.Group();
  root.add(props);

  function buildWheelchair() {
    const g = new THREE.Group();
    add(g, box(0.58, 0.08, 0.56, M.wheelchair), 0, 0.52, 0);
    add(g, box(0.58, 0.56, 0.07, M.wheelchair), 0, 0.8, -0.28);
    for (const sx of [-1, 1]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.04, 8, 20), mat(M.wheel, { roughness: 0.6 }));
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(sx * 0.35, 0.33, -0.02);
      g.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.07, 12), mat(M.brass, { metalness: 0.5 }));
      hub.rotation.z = Math.PI / 2;
      hub.position.set(sx * 0.35, 0.33, -0.02);
      g.add(hub);
      add(g, box(0.12, 0.05, 0.34, M.wheelchair), sx * 0.17, 0.12, 0.26);
      add(g, box(0.05, 0.42, 0.05, M.wheelchair), sx * 0.29, 0.72, -0.2);
    }
    add(g, box(0.56, 0.05, 0.06, M.wheelchair), 0, 0.14, 0.44);
    return g;
  }
  const chair = buildWheelchair();
  props.add(chair);

  return {
    root,
    shell,
    wallR,
    doorGroup,
    landing,
    doorL,
    doorR,
    mirror,
    mirrorBackdrop,
    glass,
    mirrorGlow,
    diagram,
    noTurnPath,
    mirrorPath,
    chair,
    mirrorZ,
    room: ROOM,
    lights: { key, fill, rim },
    setCutaway(on) {
      wallR.visible = !on;
      ceiling.visible = !on;
    },
    setDoorsOpen(amount) {
      const k = Math.max(0, Math.min(1, amount));
      doorL.position.x = -doorW / 2 - 0.02 - k * (doorW - 0.04);
      doorR.position.x = doorW / 2 + 0.02 + k * (doorW - 0.04);
      landing.visible = k > 0.02;
    },
  };
}
