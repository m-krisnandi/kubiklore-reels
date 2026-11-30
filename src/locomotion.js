// Shared blocky-locomotion-v1 controller
// Stylized LEGO/Roblox-inspired toy walk: alternating hip swings, crisp blocky knee bends,
// lifted swing shoes, opposite arm swing, stride-to-displacement lock, zero treadmill walking.

export function lerp(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

export function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + diff * Math.max(0, Math.min(1, t));
}

export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Sample a piecewise-linear path with smooth braking and exact world displacement.
 * waypoints: [{ t, x, z, rotY? }]
 */
export function sampleActorPath(waypoints, time) {
  if (!waypoints || waypoints.length === 0) {
    return { x: 0, z: 0, rotY: 0, speed: 0, distTraveled: 0, state: 'idle' };
  }
  if (time <= waypoints[0].t) {
    return {
      x: waypoints[0].x,
      z: waypoints[0].z,
      rotY: waypoints[0].rotY ?? 0,
      speed: 0,
      distTraveled: 0,
      state: 'idle',
    };
  }

  let totalDist = 0;
  for (let i = 1; i < waypoints.length; i++) {
    const p0 = waypoints[i - 1];
    const p1 = waypoints[i];
    const dx = p1.x - p0.x;
    const dz = p1.z - p0.z;
    const segDist = Math.hypot(dx, dz);
    const dt = Math.max(1e-4, p1.t - p0.t);

    if (time <= p1.t) {
      const rawU = (time - p0.t) / dt;
      const u = segDist > 0.05 ? smoothstep(0, 1, rawU) : rawU;
      const duDt = segDist > 0.05 ? (6 * rawU * (1 - rawU)) / dt : 0;
      const speed = segDist * duDt;
      const x = lerp(p0.x, p1.x, u);
      const z = lerp(p0.z, p1.z, u);
      const distHere = totalDist + segDist * u;

      let rotY = p0.rotY ?? 0;
      if (segDist > 0.05) {
        const heading = Math.atan2(dx, dz);
        rotY = p1.rotY != null && rawU > 0.85
          ? lerpAngle(heading, p1.rotY, (rawU - 0.85) / 0.15)
          : lerpAngle(p0.rotY ?? heading, heading, Math.min(1, rawU * 4));
      } else if (p1.rotY != null) {
        rotY = lerpAngle(p0.rotY ?? 0, p1.rotY, smoothstep(0, 1, rawU));
      }

      const state = speed >= 0.08 ? 'walk' : 'idle';
      return { x, z, rotY, speed, distTraveled: distHere, state };
    }
    totalDist += segDist;
  }

  const last = waypoints[waypoints.length - 1];
  return {
    x: last.x,
    z: last.z,
    rotY: last.rotY ?? 0,
    speed: 0,
    distTraveled: totalDist,
    state: 'idle',
  };
}

/**
 * Apply blocky-locomotion-v1 pose to a character rig.
 */
export function applyBlockyPose(rig, opts) {
  const {
    time = 0,
    x = 0,
    z = 0,
    rotY = 0,
    surfaceTopY = 0,
    speed = 0,
    distTraveled = 0,
    strideLength = 0.68,
    headYaw = 0,
    headPitch = 0,
    viseme = 'rest',
    mouthOpen = 0,
    browTilt = 0,
    gesture = null,
    gestureProgress = 0,
    carryingBasket = false,
    carryingMilk = false,
    carryingChips = false,
  } = opts;

  rig.root.position.set(x, surfaceTopY, z);
  rig.root.rotation.set(0, rotY, 0);

  const walkBlend = Math.min(1, Math.max(0, (speed - 0.04) / 0.45));
  const phase = (distTraveled / Math.max(0.3, strideLength)) * Math.PI * 2;
  const s = Math.sin(phase);
  const hipSwingAmp = 0.52 * walkBlend;

  const leftHipX = s * hipSwingAmp;
  const rightHipX = -s * hipSwingAmp;

  const leftKneeX = walkBlend * Math.max(0, -Math.cos(phase) * 0.46 + 0.14);
  const rightKneeX = walkBlend * Math.max(0, Math.cos(phase) * 0.46 + 0.14);

  const leftAnkleX = -leftHipX * 0.35 - leftKneeX * 0.45;
  const rightAnkleX = -rightHipX * 0.35 - rightKneeX * 0.45;

  rig.pivots.leftHip.rotation.x = leftHipX;
  rig.pivots.rightHip.rotation.x = rightHipX;
  rig.pivots.leftKnee.rotation.x = leftKneeX;
  rig.pivots.rightKnee.rotation.x = rightKneeX;
  rig.pivots.leftAnkle.rotation.x = leftAnkleX;
  rig.pivots.rightAnkle.rotation.x = rightAnkleX;

  const upperL = rig.metrics.upperLegLen;
  const lowerL = rig.metrics.lowerLegLen;
  const leftFootOffset =
    upperL * Math.cos(leftHipX) + lowerL * Math.cos(leftHipX + leftKneeX);
  const rightFootOffset =
    upperL * Math.cos(rightHipX) + lowerL * Math.cos(rightHipX + rightKneeX);
  const maxReach = Math.max(leftFootOffset, rightFootOffset);
  const baseReach = upperL + lowerL;
  const hipDrop = maxReach - baseReach;
  const bobY = walkBlend * 0.022 * Math.abs(s);

  const idleBreath = (1 - walkBlend) * 0.004 * (0.5 + 0.5 * Math.sin(time * 2.1 + rig.seed));
  rig.bodyGroup.position.y = hipDrop + bobY + idleBreath;
  rig.bodyGroup.rotation.z = walkBlend * 0.028 * s;

  let lArmX = -0.78 * s * hipSwingAmp;
  let rArmX = 0.78 * s * hipSwingAmp;
  let lArmZ = 0.06;
  let rArmZ = -0.06;
  let lElbowX = -0.16 * walkBlend - 0.08;
  let rElbowX = -0.16 * walkBlend - 0.08;

  if (carryingBasket) {
    rArmX = -0.62;
    rElbowX = -0.82;
    rArmZ = -0.12;
  } else if (carryingChips) {
    rArmX = -0.58;
    rElbowX = -0.82;
    rArmZ = -0.10;
  }
  if (carryingMilk) {
    lArmX = -0.58;
    lElbowX = -0.78;
    lArmZ = 0.14;
  }

  if (gesture && gestureProgress > 0 && gestureProgress < 1) {
    const bell = Math.sin(gestureProgress * Math.PI);
    if (gesture === 'point_target') {
      rArmX = lerp(rArmX, -1.15, bell);
      rElbowX = lerp(rElbowX, -0.25, bell);
    } else if (gesture === 'point_left_back') {
      lArmX = lerp(lArmX, -1.15, bell);
      lElbowX = lerp(lElbowX, -0.25, bell);
    } else if (gesture === 'open_hand_explain') {
      lArmX = lerp(lArmX, -0.65, bell);
      rArmX = lerp(rArmX, -0.55, bell);
      lArmZ = lerp(lArmZ, 0.28, bell);
      rArmZ = lerp(rArmZ, -0.28, bell);
      lElbowX = lerp(lElbowX, -0.75, bell);
      rElbowX = lerp(rElbowX, -0.75, bell);
    } else if (gesture === 'recoil_surprised') {
      rig.torsoPivot.rotation.x = -0.08 * bell;
      lArmX = lerp(lArmX, -0.45, bell);
      rArmX = lerp(rArmX, -0.45, bell);
    }
  } else {
    rig.torsoPivot.rotation.x = 0;
  }

  rig.pivots.leftShoulder.rotation.set(lArmX, 0, lArmZ);
  rig.pivots.rightShoulder.rotation.set(rArmX, 0, rArmZ);
  rig.pivots.leftElbow.rotation.x = lElbowX;
  rig.pivots.rightElbow.rotation.x = rElbowX;

  const nodOffset =
    gesture === 'subtle_nod' && gestureProgress > 0 && gestureProgress < 1
      ? 0.16 * Math.sin(gestureProgress * Math.PI * 2)
      : 0;
  rig.pivots.neck.rotation.set(headPitch + nodOffset, headYaw, 0);

  const blinkCycle = (time + rig.seed * 1.7) % 3.6;
  const blinkScaleY = blinkCycle > 3.46 ? 0.12 : 1.0;
  rig.face.leftEye.scale.y = blinkScaleY;
  rig.face.rightEye.scale.y = blinkScaleY;

  rig.face.leftBrow.rotation.z = browTilt;
  rig.face.rightBrow.rotation.z = -browTilt * 0.6;
  rig.face.leftBrow.position.y = rig.face.baseBrowY + Math.max(0, browTilt) * 0.015;
  rig.face.rightBrow.position.y = rig.face.baseBrowY + Math.max(0, browTilt) * 0.012;

  const open = Math.max(0, Math.min(1, mouthOpen));
  let sx = 1.0;
  let sy = 0.25;
  if (viseme === 'A') {
    sx = 1.1;
    sy = 0.4 + 0.9 * open;
  } else if (viseme === 'E' || viseme === 'I') {
    sx = 1.35;
    sy = 0.3 + 0.55 * open;
  } else if (viseme === 'O' || viseme === 'U') {
    sx = 0.65;
    sy = 0.45 + 0.85 * open;
  } else if (viseme === 'M_B_P') {
    sx = 1.05;
    sy = 0.16;
  } else if (viseme === 'F_V' || viseme === 'L_N_T') {
    sx = 1.1;
    sy = 0.25 + 0.45 * open;
  }
  rig.face.mouth.scale.set(sx, sy, 1);

  if (rig.props?.basket) rig.props.basket.visible = carryingBasket;
  if (rig.props?.milk) rig.props.milk.visible = carryingMilk;
  if (rig.props?.chips) rig.props.chips.visible = !carryingBasket && carryingChips;
}
