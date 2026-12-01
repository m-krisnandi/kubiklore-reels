import * as THREE from 'three';

const KEY_W = 0.62;
const KEY_D = 0.62;
const KEY_H = 0.14;
const GAP = 0.07;
const PITCH = KEY_W + GAP;

const ROWS = 5;
const COLS = 8;
const HOME_ROW = 2;
const HOME_COL_L = 3;
const HOME_COL_R = 6;

const LEGENDS = [
  ['1', '2', '3', '4', '5', '6', '7', '8'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '.'],
  ['', '', '', '', '', '', '', ''],
];

function keyFaceTexture(label, base) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');

  g.fillStyle = base;
  g.fillRect(0, 0, S, S);

  const bevel = g.createLinearGradient(0, 0, S, S);
  bevel.addColorStop(0, 'rgba(255,255,255,0.40)');
  bevel.addColorStop(0.45, 'rgba(255,255,255,0.02)');
  bevel.addColorStop(1, 'rgba(0,0,0,0.20)');
  g.fillStyle = bevel;
  g.fillRect(0, 0, S, S);

  g.strokeStyle = 'rgba(26,30,40,0.18)';
  g.lineWidth = 10;
  g.strokeRect(5, 5, S - 10, S - 10);

  if (label) {
    g.save();
    g.translate(S / 2, S / 2);
    g.rotate(Math.PI);
    g.fillStyle = 'rgba(38,44,58,0.92)';
    g.font = '700 108px "Helvetica Neue", Arial, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, 0, 6);
    g.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function keycap(label, base) {
  const side = new THREE.MeshStandardMaterial({ color: base, roughness: 0.74, metalness: 0.03 });
  const top = new THREE.MeshStandardMaterial({
    map: keyFaceTexture(label, base),
    roughness: 0.66,
    metalness: 0.03,
  });
  return new THREE.Mesh(new THREE.BoxGeometry(KEY_W, KEY_H, KEY_D), [side, side, top, side, side, side]);
}

function box(w, h, d, color) {
  return new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.04 }),
  );
}

export function buildKeyboardWorld() {
  const root = new THREE.Group();

  const boardW = COLS * PITCH + 0.5;
  const boardD = ROWS * PITCH + 0.5;
  const midX = ((COLS - 1) * PITCH) / 2;
  const midZ = ((ROWS - 1) * PITCH) / 2;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: '#20242e', roughness: 0.95 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.001;
  root.add(floor);

  const body = box(boardW, 0.28, boardD, '#181c25');
  body.position.set(midX, 0.14, midZ);
  root.add(body);

  const keyTopY = 0.28 + KEY_H;
  const keys = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const isHome = r === HOME_ROW;
      const label = LEGENDS[r][c];
      const shade = isHome ? '#f6e7c4' : (label ? '#dfe3ea' : '#c9cfda');
      const key = keycap(label, shade);
      key.position.set(c * PITCH, 0.28 + KEY_H / 2, r * PITCH);
      root.add(key);
      keys.push({ mesh: key, row: r, col: c });
      if (isHome && (c === HOME_COL_L || c === HOME_COL_R)) {
        const bump = box(KEY_W * 0.44, 0.038, 0.085, '#c08a34');
        bump.position.set(
          key.position.x,
          keyTopY + 0.019,
          key.position.z + KEY_D * 0.16,
        );
        bump.material.emissive = new THREE.Color('#f0b23c');
        bump.material.emissiveIntensity = 0.3;
        bump.material.roughness = 0.4;
        root.add(bump);
        key.bump = bump;
      }
    }
  }

  const fKey = keys.find((k) => k.row === HOME_ROW && k.col === HOME_COL_L);
  const jKey = keys.find((k) => k.row === HOME_ROW && k.col === HOME_COL_R);

  const homeRow = new THREE.Mesh(
    new THREE.PlaneGeometry(boardW - 0.3, KEY_D * 1.06),
    new THREE.MeshBasicMaterial({ color: '#ffcf5a', transparent: true, opacity: 0.2 }),
  );
  homeRow.rotation.x = -Math.PI / 2;
  homeRow.position.set(midX, keyTopY + 0.006, HOME_ROW * PITCH);
  homeRow.visible = false;
  root.add(homeRow);

  const homeStripe = new THREE.Mesh(
    new THREE.PlaneGeometry(0.05, boardD - 0.4),
    new THREE.MeshBasicMaterial({ color: '#3fd08a', transparent: true, opacity: 0.45 }),
  );
  homeStripe.rotation.x = -Math.PI / 2;
  homeStripe.position.set(midX, keyTopY + 0.008, midZ);
  homeStripe.visible = false;
  root.add(homeStripe);

  const key = new THREE.DirectionalLight('#fff2d8', 2.2);
  key.position.set(-3.4, 6.2, 3.2);
  key.target.position.set(midX, 0, midZ);
  root.add(key, key.target);

  const fill = new THREE.DirectionalLight('#bcd2ff', 0.7);
  fill.position.set(4.5, 3.0, -3.6);
  root.add(fill);

  const pool = new THREE.PointLight('#ffd9a0', 12, 5.2, 2.2);
  pool.position.set(midX, 1.35, midZ);
  root.add(pool);

  root.add(new THREE.HemisphereLight('#f3e6cf', '#171a22', 0.5));

  return {
    root,
    keys,
    fKey,
    jKey,
    fTop: new THREE.Vector3(fKey.mesh.position.x, keyTopY, fKey.mesh.position.z),
    jTop: new THREE.Vector3(jKey.mesh.position.x, keyTopY, jKey.mesh.position.z),
    mid: new THREE.Vector3(midX, keyTopY, midZ),
    homeRow,
    homeStripe,
    boardW,
    boardD,
  };
}
