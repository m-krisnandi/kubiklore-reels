import * as THREE from 'three';

const GOLD = '#f5c24a';
const INK = '#e9eef7';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function tex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function flat(w, h, material) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
}

function box(w, h, d, color, opts = {}) {
  return new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.66, metalness: 0.08, ...opts }),
  );
}

function fuelDialTexture() {
  const S = 1024;
  const c = canvas(S, S);
  const g = c.getContext('2d');
  const cx = S / 2;
  const cy = S / 2;
  const R = S * 0.42;

  g.fillStyle = '#10141c';
  g.fillRect(0, 0, S, S);
  const halo = g.createRadialGradient(cx, cy * 0.9, R * 0.1, cx, cy, R * 1.15);
  halo.addColorStop(0, 'rgba(60,78,108,0.55)');
  halo.addColorStop(1, 'rgba(10,13,19,0.0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, S, S);

  const a0 = Math.PI * 0.78;
  const a1 = Math.PI * 2.22;

  g.strokeStyle = 'rgba(233,238,247,0.22)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(cx, cy, R, a0, a1);
  g.stroke();

  for (let i = 0; i <= 16; i++) {
    const a = a0 + ((a1 - a0) * i) / 16;
    const major = i % 4 === 0;
    const len = major ? R * 0.16 : R * 0.08;
    g.strokeStyle = major ? INK : 'rgba(233,238,247,0.55)';
    g.lineWidth = major ? 10 : 6;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * (R - len), cy + Math.sin(a) * (R - len));
    g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    g.stroke();
  }

  g.fillStyle = INK;
  g.font = `700 ${Math.round(S * 0.075)}px "Helvetica Neue", Arial, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const eA = a0;
  const fA = a1;
  g.fillText('E', cx + Math.cos(eA) * (R - S * 0.13), cy + Math.sin(eA) * (R - S * 0.13));
  g.fillStyle = GOLD;
  g.fillText('F', cx + Math.cos(fA) * (R - S * 0.13), cy + Math.sin(fA) * (R - S * 0.13));

  g.fillStyle = 'rgba(233,238,247,0.9)';
  g.font = `800 ${Math.round(S * 0.05)}px "Helvetica Neue", Arial, sans-serif`;
  g.fillText('FUEL', cx, cy + R * 0.52);

  const iy = cy + R * 0.78;
  const ix = cx - S * 0.055;
  g.fillStyle = GOLD;
  g.fillRect(ix - 34, iy - 30, 44, 60);
  g.fillRect(ix - 44, iy + 18, 64, 12);
  g.fillRect(ix + 10, iy - 46, 10, 26);

  g.beginPath();
  g.moveTo(ix + 78, iy - 34);
  g.lineTo(ix + 128, iy);
  g.lineTo(ix + 78, iy + 34);
  g.closePath();
  g.fillStyle = GOLD;
  g.fill();

  return tex(c);
}

function speedoTexture() {
  const S = 1024;
  const c = canvas(S, S);
  const g = c.getContext('2d');
  const cx = S / 2;
  const cy = S / 2;
  const R = S * 0.42;

  g.fillStyle = '#10141c';
  g.fillRect(0, 0, S, S);
  const halo = g.createRadialGradient(cx, cy * 0.9, R * 0.1, cx, cy, R * 1.15);
  halo.addColorStop(0, 'rgba(60,78,108,0.5)');
  halo.addColorStop(1, 'rgba(10,13,19,0.0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, S, S);

  const a0 = Math.PI * 0.78;
  const a1 = Math.PI * 2.22;
  g.strokeStyle = 'rgba(233,238,247,0.22)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(cx, cy, R, a0, a1);
  g.stroke();

  for (let i = 0; i <= 14; i++) {
    const a = a0 + ((a1 - a0) * i) / 14;
    const major = i % 2 === 0;
    const len = major ? R * 0.16 : R * 0.08;
    g.strokeStyle = major ? INK : 'rgba(233,238,247,0.5)';
    g.lineWidth = major ? 10 : 6;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * (R - len), cy + Math.sin(a) * (R - len));
    g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    g.stroke();
    if (major) {
      g.fillStyle = INK;
      g.font = `700 ${Math.round(S * 0.058)}px "Helvetica Neue", Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(i * 20), cx + Math.cos(a) * (R - S * 0.12), cy + Math.sin(a) * (R - S * 0.12));
    }
  }
  return tex(c);
}

function memoTexture() {
  const W = 900;
  const H = 1180;
  const c = canvas(W, H);
  const g = c.getContext('2d');
  g.fillStyle = '#f4efe2';
  g.fillRect(0, 0, W, H);

  g.fillStyle = '#cfc6b2';
  for (let i = 0; i < 26; i++) {
    g.fillRect(70, 300 + i * 30, W - 140, 2);
  }

  g.fillStyle = '#2a2f3a';
  g.font = '800 44px "Helvetica Neue", Arial, sans-serif';
  g.fillText('INTEROFFICE MEMORANDUM', 70, 110);
  g.font = '600 30px "Helvetica Neue", Arial, sans-serif';
  g.fillStyle = '#505769';
  g.fillText('FORD MOTOR COMPANY  ·  APRIL 1986', 70, 165);

  g.fillStyle = '#22262f';
  g.font = '600 34px "Helvetica Neue", Arial, sans-serif';
  const lines = [
    'The indicator I have in mind would sit',
    'beside the fuel gauge, and simply show',
    'the driver which side of the car carries',
  ];
  lines.forEach((line, i) => g.fillText(line, 70, 330 + i * 62));

  g.fillStyle = GOLD;
  g.font = '800 40px "Helvetica Neue", Arial, sans-serif';
  g.fillText('the fuel filler door.', 70, 330 + 3 * 62);

  g.fillStyle = '#22262f';
  g.font = '600 34px "Helvetica Neue", Arial, sans-serif';
  g.fillText('Low cost. Useful to drivers in', 70, 330 + 5 * 62);
  g.fillText('two car families, and to anyone', 70, 330 + 6 * 62);
  g.fillText('driving a car that is not their own.', 70, 330 + 7 * 62);

  g.fillStyle = '#505769';
  g.font = '600 28px "Helvetica Neue", Arial, sans-serif';
  g.fillText('J. MOYLAN  ·  INTERIOR DESIGN', 70, H - 90);

  return tex(c);
}

function makeArrow(len = 0.9) {
  const g = new THREE.Group();
  const shaft = box(len, 0.16, 0.16, GOLD, { emissive: new THREE.Color('#a8761c'), emissiveIntensity: 0.35 });
  g.add(shaft);
  const head = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.46, 4),
    new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.4, metalness: 0.15, emissive: new THREE.Color('#a8761c'), emissiveIntensity: 0.35 }),
  );
  head.rotation.z = -Math.PI / 2;
  head.position.x = len / 2 + 0.2;
  g.add(head);
  return g;
}

function buildCar() {
  const car = new THREE.Group();
  const paint = '#3f8fa3';

  const body = box(3.2, 0.56, 1.5, paint, { roughness: 0.38, metalness: 0.45 });
  body.position.y = 0.56;
  car.add(body);

  const sill = box(3.24, 0.16, 1.54, '#1d2a33', { roughness: 0.7 });
  sill.position.y = 0.32;
  car.add(sill);

  const cabin = box(1.72, 0.44, 1.34, '#16222e', { roughness: 0.18, metalness: 0.35 });
  cabin.position.set(-0.10, 1.04, 0);
  car.add(cabin);

  const roof = box(1.58, 0.09, 1.24, paint, { roughness: 0.38, metalness: 0.45 });
  roof.position.set(-0.10, 1.30, 0);
  car.add(roof);

  for (const [wx, wz] of [[1.06, 0.68], [1.06, -0.68], [-1.06, 0.68], [-1.06, -0.68]]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 0.22, 20),
      new THREE.MeshStandardMaterial({ color: '#151821', roughness: 0.85 }),
    );
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.33, wz);
    car.add(wheel);
    const hubcap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.24, 12),
      new THREE.MeshStandardMaterial({ color: '#9aa4b4', roughness: 0.35, metalness: 0.8 }),
    );
    hubcap.rotation.x = Math.PI / 2;
    hubcap.position.set(wx, 0.33, wz);
    car.add(hubcap);
  }

  for (const z of [0.48, -0.48]) {
    const head = box(0.08, 0.16, 0.3, '#ffeec2', {
      roughness: 0.25,
      emissive: new THREE.Color('#ffe08a'),
      emissiveIntensity: 1.1,
    });
    head.position.set(1.62, 0.68, z);
    car.add(head);
    const tail = box(0.08, 0.14, 0.26, '#e8573f', {
      roughness: 0.3,
      emissive: new THREE.Color('#7d2417'),
      emissiveIntensity: 0.8,
    });
    tail.position.set(-1.62, 0.66, z);
    car.add(tail);
  }

  const door = box(0.5, 0.32, 0.05, '#f2e8d6', { roughness: 0.45 });
  door.position.set(-0.62, 0.62, 0.77);
  car.add(door);

  return { car, door };
}

function buildStation() {
  const station = new THREE.Group();

  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 7),
    new THREE.MeshStandardMaterial({ color: '#3a4250', roughness: 0.92 }),
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = 0;
  station.add(apron);

  const island = box(0.5, 0.22, 4.2, '#e6e0d2', { roughness: 0.7 });
  island.position.set(-2.3, 0.11, 0);
  station.add(island);

  for (const z of [-1.1, 1.1]) {
    const pump = box(0.62, 1.42, 0.5, '#e4e8ef', { roughness: 0.55 });
    pump.position.set(-2.3, 0.93, z);
    station.add(pump);
    const screen = box(0.36, 0.3, 0.02, '#1c2634', { emissive: new THREE.Color('#1c3a52'), emissiveIntensity: 0.6 });
    screen.position.set(-2.28, 1.24, z + 0.26);
    station.add(screen);
    const hose = box(0.1, 0.62, 0.1, '#171a22');
    hose.position.set(-2.0, 0.92, z + 0.3);
    station.add(hose);
  }

  const bd = canvas(512, 512);
  const bg = bd.getContext('2d');
  const rg = bg.createRadialGradient(256, 300, 20, 256, 300, 340);
  rg.addColorStop(0, 'rgba(86,124,164,0.75)');
  rg.addColorStop(0.55, 'rgba(46,64,88,0.5)');
  rg.addColorStop(1, 'rgba(18,22,30,0)');
  bg.fillStyle = rg;
  bg.fillRect(0, 0, 512, 512);
  const backdrop = flat(14, 10, new THREE.MeshBasicMaterial({ map: tex(bd), transparent: true }));
  backdrop.position.set(0, 3.0, -13.4);
  station.add(backdrop);

  return station;
}

export function buildDashWorld() {
  const root = new THREE.Group();

  const dash = new THREE.Group();
  dash.position.set(0, 0, 0);
  root.add(dash);

  const panel = box(6.4, 1.6, 0.5, '#252d3a', { roughness: 0.85 });
  panel.position.set(0, 0.2, -0.28);
  dash.add(panel);

  const shroud = box(3.5, 1.15, 0.22, '#1b222c', { roughness: 0.9 });
  shroud.position.set(0, 0.3, 0.02);
  dash.add(shroud);

  const speedo = flat(1.06, 1.06, new THREE.MeshStandardMaterial({ map: speedoTexture(), roughness: 0.6 }));
  speedo.position.set(-0.63, 0.32, 0.14);
  dash.add(speedo);

  const fuel = flat(1.06, 1.06, new THREE.MeshStandardMaterial({ map: fuelDialTexture(), roughness: 0.6 }));
  fuel.position.set(0.63, 0.32, 0.14);
  dash.add(fuel);

  for (const x of [-0.63, 0.63]) {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.545, 0.022, 12, 48),
      new THREE.MeshStandardMaterial({ color: '#8d97a8', roughness: 0.35, metalness: 0.7 }),
    );
    rim.position.set(x, 0.32, 0.14);
    dash.add(rim);
  }

  const needle = box(0.035, 0.46, 0.03, '#ff6a4d', { emissive: new THREE.Color('#8c2a17'), emissiveIntensity: 0.5 });
  needle.geometry.translate(0, 0.2, 0);
  needle.position.set(0.63, 0.32, 0.17);
  needle.rotation.z = -Math.PI * 0.30;
  dash.add(needle);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20),
    new THREE.MeshStandardMaterial({ color: '#8d97a8', roughness: 0.3, metalness: 0.7 }),
  );
  hub.rotation.x = Math.PI / 2;
  hub.position.set(0.63, 0.32, 0.18);
  dash.add(hub);

  const arrowTarget = new THREE.Object3D();
  arrowTarget.position.set(0.63 + 0.16, 0.32 - 0.30, 0.17);
  dash.add(arrowTarget);

  const station = buildStation();
  station.position.set(0, 0, -9);
  root.add(station);

  const { car, door } = buildCar();
  car.position.set(0, 0, -9);
  car.rotation.y = Math.PI * 0.5;
  root.add(car);

  const carArrow = makeArrow(0.85);
  carArrow.position.set(2.60, 0.95, -8.38);
  carArrow.rotation.y = Math.PI;
  root.add(carArrow);

  const memo = flat(1.05, 1.38, new THREE.MeshStandardMaterial({ map: memoTexture(), roughness: 0.85 }));
  memo.position.set(0.9, 1.05, 0.62);
  memo.rotation.set(-0.32, -0.5, 0.02);
  root.add(memo);

  const desk = box(2.6, 0.06, 1.6, '#3a2f26', { roughness: 0.8 });
  desk.position.set(0.9, 0.42, 0.5);
  root.add(desk);

  const key = new THREE.DirectionalLight('#fff1d6', 2.1);
  key.position.set(-2.4, 4.6, 3.4);
  root.add(key);

  const fill = new THREE.DirectionalLight('#a9c6ff', 0.6);
  fill.position.set(3.2, 2.0, -2.4);
  root.add(fill);

  const glow = new THREE.PointLight('#ffcf7a', 8, 4.6, 2.2);
  glow.position.set(0.7, 0.9, 1.1);
  root.add(glow);

  root.add(new THREE.HemisphereLight('#e8eefc', '#141821', 0.78));

  const forecourt = new THREE.PointLight('#cfe4ff', 55, 18, 1.6);
  forecourt.position.set(1.2, 5.2, -8.4);
  root.add(forecourt);

  return {
    root,
    dash,
    station,
    car,
    carDoor: door,
    carArrow,
    memo,
    desk,
    needle,
    fuelDial: fuel,
    speedo,
    arrowTarget,
    arrowPos: new THREE.Vector3(0.63, 0.32, 0.2),
  };
}
