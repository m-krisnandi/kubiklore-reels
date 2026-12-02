import * as THREE from 'three';

const PRONG_W = 0.055;
const PRONG_T = 0.012;
const PRONG_L = 0.30;
const HOLE_R = 0.013;
const HOLE_Z = 0.045;

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function radialBackdrop() {
  const W = 512;
  const c = canvas(W, W);
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(W / 2, W * 0.4, W * 0.05, W / 2, W * 0.5, W * 0.62);
  grad.addColorStop(0, '#2a3a4c');
  grad.addColorStop(0.55, '#141c26');
  grad.addColorStop(1, '#070a0f');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, W);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function labelFont(g, size) {
  g.font = `700 ${size}px "Helvetica Neue", Arial, sans-serif`;
}

function diagramTexture() {
  const W = 900;
  const H = 1300;
  const c = canvas(W, H);
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#141d2b');
  bg.addColorStop(0.5, '#0e141d');
  bg.addColorStop(1, '#080b11');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  g.textAlign = 'left';
  g.fillStyle = '#ffd75e';
  labelFont(g, 32);
  g.fillText('1913', 60, 250);
  g.fillStyle = '#eef4fb';
  labelFont(g, 28);
  g.fillText('a notch the socket gripped', 60, 296);
  g.fillText('the plug stayed put', 60, 338);

  g.strokeStyle = 'rgba(238,244,251,0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(60, 400);
  g.lineTo(840, 400);
  g.stroke();

  g.fillStyle = '#ffd75e';
  labelFont(g, 32);
  g.fillText('TODAY', 60, 500);
  g.fillStyle = '#eef4fb';
  labelFont(g, 28);
  g.fillText('no socket pin. no grip.', 60, 546);
  g.fillText('just a moulding pin', 60, 588);

  // plug blade with hole and a moulding pin through it
  const bladeY = 760;
  g.fillStyle = '#b98f3d';
  g.beginPath();
  g.roundRect(120, bladeY - 46, 520, 92, 10);
  g.fill();
  g.fillStyle = '#0b0f15';
  g.beginPath();
  g.arc(300, bladeY, 26, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#ffd75e';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(300, bladeY, 26, 0, Math.PI * 2);
  g.stroke();

  g.strokeStyle = '#9fd0ff';
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(300, bladeY - 150);
  g.lineTo(300, bladeY + 150);
  g.stroke();

  g.fillStyle = '#9fd0ff';
  labelFont(g, 26);
  g.textAlign = 'right';
  g.fillText('steel pin', 258, bladeY + 8);
  g.fillStyle = '#ffe9a8';
  g.textAlign = 'left';
  g.fillText('the hole', 350, bladeY - 24);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildPlugWorld() {
  const root = new THREE.Group();

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ map: radialBackdrop() })
  );
  backdrop.position.set(0, 0, -3.4);
  root.add(backdrop);

  root.add(new THREE.AmbientLight(0xa9c2dd, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(0.9, 1.5, 1.6);
  root.add(key);
  const rim = new THREE.DirectionalLight(0x8fc8ff, 1.6);
  rim.position.set(-1.2, -0.6, -1.0);
  root.add(rim);

  const brass = new THREE.MeshStandardMaterial({ color: '#c9a24a', roughness: 0.32, metalness: 0.95 });
  const plastic = new THREE.MeshStandardMaterial({ color: '#2b3038', roughness: 0.55, metalness: 0.05 });
  const wall = new THREE.MeshStandardMaterial({ color: '#d9dde3', roughness: 0.85, metalness: 0.02 });

  // Plug body + two blades
  const plug = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.22), plastic);
  body.position.z = 0.22;
  plug.add(body);

  const bladeGeo = new THREE.BoxGeometry(PRONG_W, PRONG_T, PRONG_L);
  const bladeA = new THREE.Mesh(bladeGeo, brass);
  const bladeB = new THREE.Mesh(bladeGeo, brass);
  bladeA.position.set(-0.06, 0.0, 0.0);
  bladeB.position.set(0.06, 0.0, 0.0);
  plug.add(bladeA, bladeB);

  // Holes: dark cylinders through each blade, with a gold ring on the face
  const holeMat = new THREE.MeshBasicMaterial({ color: '#0a0d12' });
  const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd75e' });
  for (const blade of [bladeA, bladeB]) {
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(HOLE_R, HOLE_R, PRONG_T * 1.6, 24),
      holeMat
    );
    hole.position.set(0, 0, HOLE_Z);
    blade.add(hole);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(HOLE_R, 0.0022, 8, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, PRONG_T * 0.56, HOLE_Z);
    blade.add(ring);
  }

  root.add(plug);

  // Moulding pins passing through the holes
  const pinMat = new THREE.MeshStandardMaterial({ color: '#9fd0ff', roughness: 0.3, metalness: 0.7 });
  const pins = new THREE.Group();
  for (const x of [-0.06, 0.06]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 20), pinMat);
    pin.position.set(x, 0.0, HOLE_Z);
    pins.add(pin);
  }
  pins.visible = false;
  root.add(pins);

  // Translucent mould block around the plug base
  const mouldMat = new THREE.MeshStandardMaterial({
    color: '#7f8b9c',
    roughness: 0.5,
    transparent: true,
    opacity: 0.22,
    metalness: 0.0,
    depthWrite: false,
  });
  const mould = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.30, 0.26), mouldMat);
  mould.position.z = 0.20;
  mould.visible = false;
  root.add(mould);

  // Wall socket
  const socket = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.04), wall);
  socket.add(plate);
  const slotMat = new THREE.MeshBasicMaterial({ color: '#10151c' });
  for (const x of [-0.06, 0.06]) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(PRONG_W + 0.012, PRONG_T + 0.02, 0.06), slotMat);
    slot.position.set(x, 0, 0.01);
    socket.add(slot);
  }
  socket.position.set(0, 0, -0.42);
  root.add(socket);

  const diagram = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 1.62),
    new THREE.MeshBasicMaterial({ map: diagramTexture() })
  );
  diagram.position.set(0, 0.24, -0.45);
  diagram.visible = false;
  root.add(diagram);

  let stage = 'prongs';

  function setStage(next) {
    stage = next;
    const inDiagram = stage === 'diagram';
    diagram.visible = inDiagram;
    backdrop.visible = !inDiagram;
    plug.visible = !inDiagram && stage !== 'socket';
    socket.visible = !inDiagram && (stage === 'socket' || stage === 'bind');
    pins.visible = stage === 'mould';
    mould.visible = stage === 'mould';
    plug.position.set(0, 0, stage === 'bind' ? -0.10 : 0.0);
    const skewed = stage === 'skew' || stage === 'bind';
    bladeA.rotation.y = skewed ? 0.10 : 0;
    bladeB.rotation.y = skewed ? -0.13 : 0;
  }

  function update(t) {
    if (stage === 'mould') {
      mould.material.opacity = 0.14 + Math.sin(t * 1.8) * 0.05;
    }
  }

  setStage('prongs');

  return { root, setStage, update, plug, bladeA, bladeB };
}
