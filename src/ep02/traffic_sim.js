// Deterministic 60Hz car-following shockwave simulation for Episode 02.
// Equilibrium initial headway => zero false braking at t=0; true sequential domino delay;
// realistic standstill dwell at 0 MPH; hard minimum bumper clearance >= 1.35m.

const CAR_LEN = 4.45;
const MIN_GAP = 1.40;
const DT = 1 / 60;

function integrateQueue({
  duration,
  vCruise,
  initialHeadX,
  spacing,
  tapStart,
  tapEnd,
  tapAccel,
  reactDelay,
  overBrake,
  standstillDwell = 3.2,
}) {
  const steps = Math.ceil(duration / DT) + 2;
  const numCars = 6;
  const x = Array.from({ length: numCars }, () => new Float32Array(steps));
  const v = Array.from({ length: numCars }, () => new Float32Array(steps));
  const brake = Array.from({ length: numCars }, () => new Float32Array(steps));
  const dist = Array.from({ length: numCars }, () => new Float32Array(steps));
  const stoppedTimer = new Float32Array(numCars);

  const initialBumperGap = spacing - CAR_LEN;
  const s0 = 1.65;
  const timeHeadway = Math.max(0.15, (initialBumperGap - s0) / Math.max(1, vCruise));

  for (let i = 0; i < numCars; i++) {
    x[i][0] = initialHeadX - i * spacing;
    v[i][0] = vCruise;
    brake[i][0] = 0;
    dist[i][0] = 0;
  }

  const delaySteps = Math.round(reactDelay / DT);

  for (let s = 1; s < steps; s++) {
    const t = s * DT;

    // Leader Car 0: steady -> brief brake tap -> smooth recovery back to vCruise
    let a0 = 0;
    let b0 = 0;
    if (t >= tapStart && t <= tapEnd) {
      a0 = tapAccel;
      b0 = 1.0;
    } else if (t > tapEnd && v[0][s - 1] < vCruise) {
      a0 = Math.min(3.2, (vCruise - v[0][s - 1]) * 1.55);
      b0 = 0;
    }
    const v0 = Math.max(0.8, Math.min(vCruise, v[0][s - 1] + a0 * DT));
    v[0][s] = v0;
    x[0][s] = x[0][s - 1] + 0.5 * (v[0][s - 1] + v0) * DT;
    dist[0][s] = dist[0][s - 1] + (x[0][s] - x[0][s - 1]);
    brake[0][s] = b0;

    // Followers 1..5: zero reaction until delayed leader actually slows or gap shrinks
    for (let i = 1; i < numCars; i++) {
      const ds = Math.max(0, s - delaySteps);
      const leadXDelayed = x[i - 1][ds];
      const leadVDelayed = v[i - 1][ds];
      const selfVDelayed = v[i][ds];
      const selfXDelayed = x[i][ds];

      const delayedGap = leadXDelayed - selfXDelayed - CAR_LEN;
      const desiredGap = s0 + selfVDelayed * timeHeadway;
      const closing = selfVDelayed - leadVDelayed;
      const leaderSlowing = leadVDelayed < vCruise - 0.35;

      let ai = 0;
      let bi = 0;

      if (v[i][s - 1] <= 0.05 && stoppedTimer[i] < standstillDwell) {
        stoppedTimer[i] += DT;
        ai = 0;
        bi = 1.0; // Holding foot on brake at 0 MPH!
      } else if (leaderSlowing || closing > 0.25 || delayedGap < desiredGap - 0.15) {
        const gapErr = Math.max(0, desiredGap - delayedGap);
        const rawBrake = Math.max(0, closing) * 1.55 * overBrake + gapErr * 1.35 * overBrake;
        if (rawBrake > 0.22) {
          ai = -Math.min(7.8, rawBrake);
          bi = Math.min(1, Math.max(0.35, rawBrake / 3.4));
        }
      }

      const liveGap = x[i - 1][s] - x[i][s - 1] - CAR_LEN;
      if (ai >= 0 && stoppedTimer[i] >= standstillDwell || (ai >= 0 && v[i][s - 1] > 0.05 && liveGap > initialBumperGap + 0.4)) {
        if (v[i][s - 1] < vCruise && liveGap > 2.2) {
          ai = Math.min(2.4, (liveGap - 1.9) * 0.55, (vCruise - v[i][s - 1]) * 1.15);
          bi = 0;
        }
      }

      let vi = Math.max(0, Math.min(vCruise, v[i][s - 1] + ai * DT));
      if (v[i][s - 1] <= 0.05 && stoppedTimer[i] < standstillDwell) vi = 0;
      let xi = x[i][s - 1] + 0.5 * (v[i][s - 1] + vi) * DT;

      const maxAllowedX = x[i - 1][s] - (CAR_LEN + MIN_GAP);
      if (xi > maxAllowedX) {
        xi = maxAllowedX;
        vi = Math.min(vi, v[i - 1][s] * 0.8);
        bi = Math.max(bi, 0.9);
      }

      x[i][s] = xi;
      v[i][s] = vi;
      dist[i][s] = dist[i][s - 1] + Math.max(0, xi - x[i][s - 1]);
      brake[i][s] = bi;
    }
  }

  return function sample(t) {
    const clamped = Math.max(0, Math.min(duration, t));
    const fIdx = clamped / DT;
    const i0 = Math.floor(fIdx);
    const i1 = Math.min(steps - 1, i0 + 1);
    const alpha = fIdx - i0;
    const out = [];
    for (let i = 0; i < numCars; i++) {
      out.push({
        x: x[i][i0] + (x[i][i1] - x[i][i0]) * alpha,
        v: v[i][i0] + (v[i][i1] - v[i][i0]) * alpha,
        brake: brake[i][i0] + (brake[i][i1] - brake[i][i0]) * alpha,
        dist: dist[i][i0] + (dist[i][i1] - dist[i][i0]) * alpha,
      });
    }
    return out;
  };
}

// Phase A (0.00s - 13.34s): Car 1 taps brakes at 0.2s -> Car 3-6 stop near crosswalk (x ~ -16..+2) during Beat 2 (4.5-13.3s)
export const samplePhaseA = integrateQueue({
  duration: 14.0,
  vCruise: 7.5,
  initialHeadX: 6.0,
  spacing: 8.2,
  tapStart: 0.20,
  tapEnd: 0.85,
  tapAccel: -6.8,
  reactDelay: 0.78,
  overBrake: 1.55,
  standstillDwell: 6.5,
});

// Phase B (13.34s - 26.84s): Elevated Domino Replay showing sequential wave from Car 1 -> Car 6 over 0..10s
export const samplePhaseB = integrateQueue({
  duration: 14.0,
  vCruise: 7.2,
  initialHeadX: 5.5,
  spacing: 7.8,
  tapStart: 0.30,
  tapEnd: 0.90,
  tapAccel: -7.0,
  reactDelay: 0.82,
  overBrake: 1.62,
  standstillDwell: 6.5,
});

// Phase C (26.84s - 33.0s): Outer-lane 2-Car Cushion Demo (green safe gap absorbs brief slowdown)
export function sampleCushionPair(localT) {
  const t = Math.max(0, localT);
  const baseSpeed = 6.2;
  const steps = Math.round(t / DT);
  let curV = baseSpeed;
  let curX = -14.0;
  let brakeA = 0;
  for (let s = 1; s <= steps; s++) {
    const st = s * DT;
    if (st >= 1.15 && st <= 1.70) {
      curV = Math.max(3.6, curV - 4.2 * DT);
      brakeA = 0.85;
    } else if (st > 1.70 && curV < baseSpeed) {
      curV = Math.min(baseSpeed, curV + 2.6 * DT);
      brakeA = 0;
    } else {
      brakeA = 0;
    }
    curX += curV * DT;
  }
  const xB = -23.8 + baseSpeed * t - Math.max(0, Math.sin(Math.min(Math.PI, Math.max(0, (t - 1.5) * 1.1)))) * 0.45;
  return {
    carA: { x: curX, v: curV, brake: brakeA, dist: curX + 14.0 },
    carB: { x: xB, v: baseSpeed, brake: 0, dist: xB + 23.8 },
  };
}
