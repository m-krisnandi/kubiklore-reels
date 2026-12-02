import * as THREE from 'three';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(c) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const FONT = '"Helvetica Neue", Arial, sans-serif';

function cardTexture(mode) {
  const W = 900;
  const H = 1200;
  const [c, g] = canvas(W, H);
  g.clearRect(0, 0, W, H);

  const title = (text, sub, y = 150) => {
    g.fillStyle = '#ffd75e';
    g.font = `800 44px ${FONT}`;
    g.textAlign = 'left';
    g.fillText(text, 70, y);
    g.fillStyle = 'rgba(232,240,250,0.66)';
    g.font = `600 29px ${FONT}`;
    g.fillText(sub, 70, y + 44);
  };

  const label = (text, x, y, color, size = 28, align = 'left') => {
    g.fillStyle = color;
    g.font = `700 ${size}px ${FONT}`;
    g.textAlign = align;
    g.fillText(text, x, y);
  };

  const glass = (x, y, w, h) => {
    g.fillStyle = 'rgba(170,205,225,0.16)';
    g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(190,220,240,0.55)';
    g.lineWidth = 3;
    g.strokeRect(x, y, w, h);
  };

  if (mode === 'band') {
    title('THE BAND', 'printed on the glass', 150);

    g.save();
    g.translate(450, 660);
    g.beginPath();
    g.moveTo(-300, -300);
    g.quadraticCurveTo(-260, -400, -180, -400);
    g.lineTo(180, -400);
    g.quadraticCurveTo(260, -400, 300, -300);
    g.lineTo(320, 330);
    g.lineTo(-320, 330);
    g.closePath();
    g.fillStyle = 'rgba(150,190,215,0.16)';
    g.fill();
    g.strokeStyle = 'rgba(200,225,245,0.6)';
    g.lineWidth = 4;
    g.stroke();

    // solid frit edge
    g.strokeStyle = '#12151b';
    g.lineWidth = 34;
    g.stroke();

    // dotted fade inside the band
    g.fillStyle = '#12151b';
    for (let row = 0; row < 6; row++) {
      const inset = 34 + row * 26;
      const r = 7 - row * 0.8;
      for (let x = -320 + inset; x <= 320 - inset; x += 30) {
        g.beginPath();
        g.arc(x, -400 + inset + 4, Math.max(1.6, r), 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(x, 330 - inset, Math.max(1.6, r), 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
    label('solid frit', 120, 1080, 'rgba(232,240,250,0.85)', 30);
    return toTexture(c);
  }

  if (mode === 'glue') {
    title('UNDER THE BAND', 'glass, glue, body', 150);

    // body panel
    g.fillStyle = '#3a4757';
    g.fillRect(180, 560, 700, 90);
    // urethane bead
    g.fillStyle = '#c9b48c';
    g.fillRect(250, 520, 460, 44);
    // glass
    glass(120, 400, 720, 110);
    // frit layer on the underside
    g.fillStyle = '#12151b';
    g.fillRect(120, 486, 720, 16);

    label('glass', 150, 372, 'rgba(232,240,250,0.85)', 30);
    label('frit band', 500, 372, '#ffd75e', 28);
    label('urethane glue', 215, 645, 'rgba(232,240,250,0.85)', 26);
    g.strokeStyle = 'rgba(232,240,250,0.55)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(250, 630);
    g.lineTo(300, 566);
    g.stroke();
    label('body', 700, 610, 'rgba(232,240,250,0.85)', 26);

    g.strokeStyle = '#ffd75e';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(570, 384);
    g.lineTo(600, 484);
    g.stroke();
    return toTexture(c);
  }

  if (mode === 'uv') {
    title('THE SUN', 'ultraviolet, blocked first', 150);

    // sun
    g.fillStyle = '#ffcf5a';
    g.beginPath();
    g.arc(760, 320, 54, 0, Math.PI * 2);
    g.fill();

    for (let i = 0; i < 5; i++) {
      g.strokeStyle = 'rgba(255,207,90,0.7)';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(690, 380 + i * 26);
      g.lineTo(420, 700 + i * 26);
      g.stroke();
    }

    glass(120, 520, 720, 100);
    g.fillStyle = '#12151b';
    g.fillRect(120, 592, 720, 18);
    g.fillStyle = '#c9b48c';
    g.fillRect(250, 630, 400, 40);
    g.fillStyle = '#3a4757';
    g.fillRect(180, 670, 700, 70);

    label('UV', 700, 470, '#ffcf5a', 30);
    label('frit', 130, 500, '#ffd75e', 28);
    label('glue, spared', 700, 660, 'rgba(232,240,250,0.9)', 26);
    return toTexture(c);
  }

  if (mode === 'dots') {
    title('THE FADE', 'why not a hard edge', 150);

    // left: hard edge
    g.fillStyle = '#12151b';
    g.fillRect(80, 300, 300, 380);
    g.fillStyle = 'rgba(170,205,225,0.16)';
    g.fillRect(380, 300, 260, 380);
    label('hard edge', 90, 730, '#e8532a', 30);

    // right: dotted fade
    g.fillStyle = '#12151b';
    g.fillRect(680, 300, 120, 380);
    for (let row = 0; row < 11; row++) {
      for (let i = 0; i < 12; i++) {
        const x = 680 - i * 28;
        const r = 9 * (1 - i / 13);
        g.beginPath();
        g.arc(x, 330 + row * 32, r, 0, Math.PI * 2);
        g.fill();
      }
    }
    label('dotted fade', 520, 730, '#9fe08a', 30);
    return toTexture(c);
  }

  if (mode === 'heat') {
    title('THE BEND', 'heat has to even out', 150);

    g.fillStyle = 'rgba(255,140,60,0.18)';
    g.fillRect(80, 360, 740, 420);
    g.fillStyle = 'rgba(255,140,60,0.35)';
    g.fillRect(260, 430, 380, 280);

    g.strokeStyle = 'rgba(255,170,90,0.8)';
    g.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(120, 410 + i * 62);
      g.lineTo(780, 410 + i * 62);
      g.stroke();
    }

    // dot density gradient
    g.fillStyle = '#12151b';
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 22; i++) {
        const x = 760 - i * 30;
        const r = Math.max(1.5, 8 - row * 1.2 - i * 0.25);
        g.beginPath();
        g.arc(x, 690 + row * 20, r, 0, Math.PI * 2);
        g.fill();
      }
    }

    label('the dots thin out', 130, 330, '#ffd75e', 30);
    return toTexture(c);
  }

  if (mode === 'aerial') {
    title('THE ANTENNA', 'printed in the same ceramic', 150);

    g.save();
    g.translate(450, 660);
    g.beginPath();
    g.moveTo(-300, -300);
    g.quadraticCurveTo(-260, -400, -180, -400);
    g.lineTo(180, -400);
    g.quadraticCurveTo(260, -400, 300, -300);
    g.lineTo(320, 330);
    g.lineTo(-320, 330);
    g.closePath();
    g.strokeStyle = 'rgba(200,225,245,0.5)';
    g.lineWidth = 4;
    g.stroke();
    g.restore();

    // antenna trace printed in the top band: a thin meander
    g.strokeStyle = '#ffcf5a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(230, 300);
    g.lineTo(660, 300);
    for (let i = 0; i < 6; i++) {
      const x = 300 + i * 56;
      g.moveTo(x, 300);
      g.lineTo(x, 262);
    }
    g.stroke();

    label('aerial trace', 470, 360, '#ffcf5a', 30);
    label('in the frit band', 470, 400, 'rgba(232,240,250,0.7)', 26);
    return toTexture(c);
  }

  // hero: three jobs
  title('THREE JOBS', 'one band', 150);
  const jobs = [
    ['hide the glue', 'the bead never shows'],
    ['block the sun', 'UV kills urethane'],
    ['carry the signal', 'the aerial is printed'],
  ];
  jobs.forEach((j, i) => {
    const y = 300 + i * 250;
    g.fillStyle = '#ffd75e';
    g.font = `800 46px ${FONT}`;
    g.textAlign = 'left';
    g.fillText(j[0], 110, y);
    g.fillStyle = 'rgba(232,240,250,0.66)';
    g.font = `600 28px ${FONT}`;
    g.fillText(j[1], 110, y + 44);
    g.fillStyle = 'rgba(255,207,90,0.5)';
    g.fillRect(80, y + 74, 90, 4);
  });
  return toTexture(c);
}

export function buildFritWorld() {
  const root = new THREE.Group();

  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 44),
    new THREE.MeshBasicMaterial({ color: '#0d1219' })
  );
  bg.position.set(0, 0, -8);
  root.add(bg);

  const glowTex = (() => {
    const [c, g] = canvas(512, 512);
    const rg = g.createRadialGradient(256, 256, 10, 256, 256, 250);
    rg.addColorStop(0, 'rgba(120,170,220,0.30)');
    rg.addColorStop(0.6, 'rgba(70,110,160,0.10)');
    rg.addColorStop(1, 'rgba(40,70,110,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 512, 512);
    return toTexture(c);
  })();

  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false })
  );
  pool.position.set(0, 0, -4);
  root.add(pool);

  const group = new THREE.Group();
  group.position.set(0, 0, 0);
  root.add(group);

  const geo = new THREE.PlaneGeometry(9.4, 12.5);
  const cards = {};
  for (const mode of ['band', 'glue', 'uv', 'dots', 'heat', 'aerial', 'hero']) {
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        map: cardTexture(mode),
        transparent: true,
        depthWrite: false,
      })
    );
    mesh.visible = false;
    group.add(mesh);
    cards[mode] = mesh;
  }

  let stage = 'band';

  function setStage(next) {
    stage = next;
    for (const [mode, mesh] of Object.entries(cards)) {
      mesh.visible = mode === stage;
    }
  }

  function update(t, shot) {
    const drift = Math.sin(t * 0.32) * 0.10;
    group.position.y = drift * 0.4;
    group.rotation.z = Math.sin(t * 0.24) * 0.004;
  }

  return { root, setStage, update };
}
