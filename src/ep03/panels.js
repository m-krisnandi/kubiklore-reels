let stylesInjected = false;

export function ensureEp03PanelStyles() {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.textContent = `
    .ep3-card {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #f4efe4;
    }
    .ep3-kicker {
      font-size: 15px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #e8b34f;
      margin-bottom: 6px;
    }
    .ep3-title {
      font-size: 32px;
      font-weight: 900;
      line-height: 1.12;
      letter-spacing: -0.01em;
      color: #ffffff;
      margin-bottom: 12px;
    }
    .ep3-sub {
      font-size: 17px;
      font-weight: 500;
      line-height: 1.4;
      color: #c8d2e0;
      margin-bottom: 14px;
    }
    .ep3-foot {
      margin-top: 14px;
      padding-top: 10px;
      border-top: 1px solid rgba(255,255,255,0.14);
      font-size: 14px;
      font-weight: 600;
      color: #9fb0c7;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .ep3-pill {
      display: inline-block;
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      background: rgba(232,179,79,0.18);
      border: 1px solid rgba(232,179,79,0.65);
      color: #ffd787;
    }
    .ep3-pill.red {
      background: rgba(224,106,90,0.22);
      border-color: rgba(224,106,90,0.85);
      color: #ffb2a6;
    }
    .ep3-pill.green {
      background: rgba(88,179,123,0.22);
      border-color: rgba(88,179,123,0.85);
      color: #a9f0c4;
    }
    .ep3-pill.blue {
      background: rgba(94,181,232,0.20);
      border-color: rgba(94,181,232,0.80);
      color: #b7e4ff;
    }
    .ep3-bar-row {
      margin: 12px 0;
    }
    .ep3-bar-top {
      display: flex;
      justify-content: space-between;
      font-size: 16px;
      font-weight: 800;
      margin-bottom: 6px;
      color: #eef3f9;
    }
    .ep3-bar-track {
      width: 100%;
      height: 22px;
      border-radius: 8px;
      background: rgba(255,255,255,0.08);
      overflow: hidden;
      border: 1px solid rgba(255,255,255,0.12);
    }
    .ep3-bar-fill {
      height: 100%;
      border-radius: 7px;
      transition: none;
    }
    .ep3-big-stat {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: rgba(232,179,79,0.12);
      border: 2px solid rgba(232,179,79,0.75);
      border-radius: 14px;
      padding: 14px 18px;
      margin-top: 14px;
    }
    .ep3-big-num {
      font-size: 40px;
      font-weight: 900;
      color: #ffd479;
      line-height: 1;
    }
    .ep3-box {
      background: rgba(255,255,255,0.05);
      border: 1.5px solid rgba(255,255,255,0.14);
      border-radius: 12px;
      padding: 12px 15px;
      margin-top: 10px;
    }
    .ep3-box.active-amber {
      background: rgba(232,179,79,0.15);
      border-color: rgba(232,179,79,0.88);
    }
    .ep3-box.active-red {
      background: rgba(224,106,90,0.18);
      border-color: rgba(224,106,90,0.92);
    }
    .ep3-box.active-green {
      background: rgba(88,179,123,0.16);
      border-color: rgba(88,179,123,0.88);
    }
    .ep3-box.muted {
      opacity: 0.48;
    }
    .ep3-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 10px;
    }
    .ep3-grid-3 {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 10px;
    }
    .ep3-thumb-a {
      position: relative;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    .ep3-thumb-divider {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: 8px;
      transform: translateX(-50%);
      background: #e8b34f;
      box-shadow: 0 0 28px rgba(0,0,0,0.85);
    }
    .ep3-thumb-a-top {
      position: absolute;
      top: 48px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 21, 32, 0.94);
      border: 4px solid #e8b34f;
      border-radius: 22px;
      padding: 16px 42px;
      font-size: 94px;
      font-weight: 900;
      letter-spacing: 0.02em;
      color: #ffffff;
      white-space: nowrap;
      box-shadow: 0 18px 46px rgba(0,0,0,0.65);
    }
    .ep3-thumb-a-top span {
      color: #ffd166;
    }
    .ep3-thumb-a-bot {
      position: absolute;
      bottom: 58px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(168, 34, 30, 0.96);
      border: 4px solid #ffd4cc;
      border-radius: 22px;
      padding: 14px 44px;
      font-size: 86px;
      font-weight: 900;
      letter-spacing: 0.04em;
      color: #ffffff;
      white-space: nowrap;
      box-shadow: 0 18px 46px rgba(0,0,0,0.65);
    }
    .ep3-thumb-a-side {
      position: absolute;
      top: 235px;
      background: rgba(15, 21, 32, 0.88);
      border: 2px solid rgba(255,255,255,0.28);
      border-radius: 14px;
      padding: 8px 22px;
      font-size: 32px;
      font-weight: 900;
      letter-spacing: 0.08em;
      color: #f4efe4;
    }
    .ep3-thumb-b {
      position: relative;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, rgba(16,22,33,0.94) 0%, rgba(16,22,33,0.82) 38%, rgba(16,22,33,0.0) 68%);
    }
    .ep3-thumb-b-copy {
      position: absolute;
      top: 50%;
      left: 72px;
      transform: translateY(-50%);
      max-width: 720px;
    }
    .ep3-thumb-b-num {
      font-size: 138px;
      font-weight: 950;
      line-height: 0.95;
      color: #ffffff;
      text-shadow: 0 10px 30px rgba(0,0,0,0.6);
      margin-bottom: 24px;
      white-space: nowrap;
    }
    .ep3-thumb-b-num .bad { color: #ff6b5b; }
    .ep3-thumb-b-num .arr { color: #e8b34f; margin: 0 10px; }
    .ep3-thumb-b-sub {
      font-size: 84px;
      font-weight: 900;
      line-height: 1.02;
      color: #f7f4ec;
      text-shadow: 0 8px 24px rgba(0,0,0,0.6);
    }
    .ep3-thumb-b-tag {
      display: inline-block;
      margin-top: 26px;
      padding: 10px 24px;
      border-radius: 999px;
      background: rgba(45, 212, 191, 0.22);
      border: 3px solid #2dd4bf;
      color: #a7f3d0;
      font-size: 30px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
  `;
  document.head.appendChild(style);
}

const US_DOTS = [
  [36, 44], [48, 36], [56, 72], [86, 86], [70, 128],
  [112, 58], [134, 96], [156, 134], [184, 72], [202, 118],
  [218, 62], [238, 102], [250, 74], [268, 116], [284, 62],
  [298, 92], [318, 52], [336, 74], [326, 114], [308, 146],
  [244, 142], [188, 148], [138, 144], [274, 152], [352, 58],
];

export function renderEp03Panel(panelEl, t) {
  if (!panelEl) return;

  // Scene 1 (0 - 20.59s): No right HUD panel (pure 3D diorama hook + ILLUSTRATION badge)
  if (t < 20.594) {
    panelEl.classList.remove('visible');
    panelEl.innerHTML = '';
    return;
  }

  panelEl.classList.add('visible');

  // Scene 2 (20.594 - 38.776s): Duranton & Turner US Metro Study
  if (t < 38.776) {
    const p = Math.min(1, Math.max(0, (t - 20.594) / 14.0));
    const shownDots = Math.max(4, Math.floor(p * US_DOTS.length));
    const dotsSvg = US_DOTS.slice(0, shownDots)
      .map(
        ([x, y], i) =>
          `<circle cx="${x}" cy="${y}" r="${i % 4 === 0 ? 5.2 : 3.6}" fill="${i % 3 === 0 ? '#ffd166' : '#5eb5e8'}" opacity="0.92" />`
      )
      .join('');
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">Empirical Study · US Interstates</div>
        <div class="ep3-title">228 Metro Areas<br/><span style="color:#ffd166">1983 – 2003</span></div>
        <svg viewBox="0 0 390 185" style="width:100%;height:auto;background:rgba(9,14,22,0.55);border-radius:12px;border:1px solid rgba(255,255,255,0.12);">
          <path d="M26,38 L108,32 L180,38 L244,32 L302,48 L342,32 L368,48 L352,82 L338,118 L314,162 L292,150 L264,132 L222,138 L194,162 L162,148 L128,154 L94,138 L52,132 L24,96 Z"
                fill="#1d283a" stroke="#475b78" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M50,70 L175,84 L295,78 M88,125 L210,115 L324,104 M192,45 L198,152"
                fill="none" stroke="rgba(232,179,79,0.32)" stroke-width="1.6" stroke-dasharray="4 4"/>
          ${dotsSvg}
        </svg>
        <div class="ep3-grid-2">
          <div class="ep3-box">
            <div style="font-size:12px;color:#9fb0c7;font-weight:800;letter-spacing:0.08em;">ROAD SUPPLY</div>
            <div style="font-size:18px;font-weight:800;margin-top:2px;">Interstate Lane-Km</div>
          </div>
          <div class="ep3-box">
            <div style="font-size:12px;color:#9fb0c7;font-weight:800;letter-spacing:0.08em;">DRIVING VOLUME</div>
            <div style="font-size:18px;font-weight:800;margin-top:2px;">Vehicle-Km Traveled</div>
          </div>
        </div>
        <div class="ep3-foot">
          <span>Gilles Duranton &amp; Matthew Turner</span>
          <span class="ep3-pill">AER 2011</span>
        </div>
      </div>
    `;
    return;
  }

  // Scene 3 (38.776 - 51.234s): Elasticity ~ 1.03 (+10% lanes -> +10% driving)
  if (t < 51.234) {
    const p = Math.min(1, Math.max(0, (t - 39.2) / 5.5));
    const drivePct = (p * 10.3).toFixed(1);
    const wLane = Math.round(p * 68);
    const wDrive = Math.round(p * 70);
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">The Fundamental Law Result</div>
        <div class="ep3-title">Capacity Builds Demand</div>
        <div class="ep3-bar-row">
          <div class="ep3-bar-top"><span>+10% INTERSTATE LANES</span><span style="color:#5eb5e8;">+10.0%</span></div>
          <div class="ep3-bar-track">
            <div class="ep3-bar-fill" style="width:${wLane}%;background:linear-gradient(90deg,#3b82f6,#60a5fa);"></div>
          </div>
        </div>
        <div class="ep3-bar-row">
          <div class="ep3-bar-top"><span>≈ +10% DRIVING (VKT)</span><span style="color:#ff897a;">+${drivePct}%</span></div>
          <div class="ep3-bar-track">
            <div class="ep3-bar-fill" style="width:${wDrive}%;background:linear-gradient(90deg,#e06a5a,#ff9878);"></div>
          </div>
        </div>
        <div class="ep3-big-stat">
          <div>
            <div style="font-size:13px;font-weight:800;letter-spacing:0.1em;color:#ffd479;">PREFERRED ELASTICITY</div>
            <div style="font-size:20px;font-weight:800;color:#ffffff;margin-top:3px;">IV ESTIMATE ≈ 1.03</div>
          </div>
          <div class="ep3-big-num">1.03</div>
        </div>
        <div class="ep3-foot">
          <span>New lane space fills nearly 1-for-1</span>
          <span class="ep3-pill red">FULL AGAIN</span>
        </div>
      </div>
    `;
    return;
  }

  // Scene 4 (51.234 - 69.088s): Where Extra Traffic Comes From (Section IV.E)
  if (t < 69.088) {
    const step = t < 56.0 ? 1 : t < 60.5 ? 2 : t < 64.5 ? 3 : 4;
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">Accounting Exercise · Section IV.E</div>
        <div class="ep3-title" style="font-size:28px;">ESTIMATED SHARE OF EXTRA TRAFFIC</div>
        <div class="ep3-bar-row">
          <div class="ep3-bar-top"><span>1. PEOPLE DRIVE MORE (Households)</span><span style="color:#ffd166;">9–39%</span></div>
          <div class="ep3-bar-track">
            <div class="ep3-bar-fill" style="width:${step >= 1 ? 78 : 0}%;background:#e8b34f;"></div>
          </div>
        </div>
        <div class="ep3-bar-row">
          <div class="ep3-bar-top"><span>2. MORE TRUCKS &amp; FREIGHT</span><span style="color:#5eb5e8;">19–29%</span></div>
          <div class="ep3-bar-track">
            <div class="ep3-bar-fill" style="width:${step >= 2 ? 62 : 0}%;background:#5eb5e8;"></div>
          </div>
        </div>
        <div class="ep3-bar-row">
          <div class="ep3-bar-top"><span>3. PEOPLE &amp; FIRMS MOVE IN</span><span style="color:#58b37b;">5–21%</span></div>
          <div class="ep3-bar-track">
            <div class="ep3-bar-fill" style="width:${step >= 3 ? 44 : 0}%;background:#58b37b;"></div>
          </div>
        </div>
        <div class="ep3-bar-row" style="opacity:${step >= 4 ? 1 : 0.35};">
          <div class="ep3-bar-top"><span>OTHER ROADS EMPTYING <span class="ep3-pill" style="font-size:11px;padding:2px 8px;">SMALL</span></span><span style="color:#b8c4d4;">0–10%</span></div>
          <div class="ep3-bar-track" style="height:14px;">
            <div class="ep3-bar-fill" style="width:${step >= 4 ? 16 : 0}%;background:#94a3b8;"></div>
          </div>
        </div>
        <div class="ep3-foot">
          <span>Not mainly diversion from side streets</span>
          <span>AER 2011</span>
        </div>
      </div>
    `;
    return;
  }

  // Scene 5 (69.088 - 91.686s): Bus Service & Interstate Evidence Caveat
  if (t < 91.686) {
    const showCaveat = t >= 80.492;
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">Testing Alternatives &amp; Scope</div>
        <div class="ep3-title" style="font-size:29px;">Why Buses Alone Didn't Empty Roads</div>
        <div class="ep3-box ${!showCaveat ? 'active-amber' : 'muted'}">
          <div style="font-size:13px;font-weight:800;letter-spacing:0.08em;color:#ffd166;">PEAK BUS SERVICE</div>
          <div style="font-size:19px;font-weight:800;margin-top:4px;">No evidence more buses cut total driving</div>
          <div style="font-size:15px;color:#cbd5e1;margin-top:4px;">Road space left by transit riders gets taken by other drivers.</div>
        </div>
        <div class="ep3-box ${showCaveat ? 'active-amber' : 'muted'}">
          <div style="font-size:13px;font-weight:800;letter-spacing:0.08em;color:#ffb2a6;">EVIDENCE BOUNDARY</div>
          <div style="font-size:21px;font-weight:900;margin-top:4px;color:#ffffff;">STRONGEST EVIDENCE: INTERSTATES</div>
          <div style="font-size:15px;color:#cbd5e1;margin-top:4px;">Other major roads show a similar pattern, but the authors call that evidence suggestive.</div>
        </div>
        <div class="ep3-foot">
          <span>Duranton &amp; Turner (2011)</span>
          <span class="ep3-pill">${showCaveat ? 'INTERSTATES' : 'BUS VARIABLE'}</span>
        </div>
      </div>
    `;
    return;
  }

  // Scene 6 (91.686 - 108.428s): Braess 1968 Intro
  if (t < 108.428) {
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">Mechanism #2 · Network Game Theory</div>
        <div class="ep3-title">BRAESS, 1968</div>
        <div class="ep3-sub">Zero extra drivers needed. Each commuter simply picks the fastest route for themselves.</div>
        <svg viewBox="0 0 380 156" style="width:100%;height:auto;background:rgba(9,14,22,0.58);border-radius:12px;border:1px solid rgba(255,255,255,0.12);">
          <line x1="48" y1="78" x2="190" y2="28" stroke="#5eb5e8" stroke-width="5" stroke-linecap="round"/>
          <line x1="190" y1="28" x2="332" y2="78" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
          <line x1="48" y1="78" x2="190" y2="128" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
          <line x1="190" y1="128" x2="332" y2="78" stroke="#5eb5e8" stroke-width="5" stroke-linecap="round"/>
          <circle cx="48" cy="78" r="16" fill="#3b82f6" stroke="#ffffff" stroke-width="2.5"/>
          <text x="48" y="83" text-anchor="middle" fill="#fff" font-size="14" font-weight="900">A</text>
          <circle cx="190" cy="28" r="14" fill="#e8b34f" stroke="#ffffff" stroke-width="2"/>
          <text x="190" y="33" text-anchor="middle" fill="#111" font-size="13" font-weight="900">2</text>
          <circle cx="190" cy="128" r="14" fill="#e8b34f" stroke="#ffffff" stroke-width="2"/>
          <text x="190" y="133" text-anchor="middle" fill="#111" font-size="13" font-weight="900">3</text>
          <circle cx="332" cy="78" r="16" fill="#49b675" stroke="#ffffff" stroke-width="2.5"/>
          <text x="332" y="83" text-anchor="middle" fill="#fff" font-size="14" font-weight="900">B</text>
          <text x="112" y="42" fill="#b7e4ff" font-size="12" font-weight="800">Route p1</text>
          <text x="255" y="118" fill="#b7e4ff" font-size="12" font-weight="800">Route p2</text>
        </svg>
        <div class="ep3-foot">
          <span>Dietrich Braess · Unternehmensforschung</span>
          <span class="ep3-pill blue">FIXED FLOW</span>
        </div>
      </div>
    `;
    return;
  }

  // Scene 7 (108.428 - 126.960s): 83 -> 92 Classic Textbook Example
  if (t < 126.960) {
    const phase = t < 112.4 ? 'before' : t < 117.6 ? 'opening' : 'after';
    const cost = phase === 'before' ? 83 : phase === 'opening' ? 88 : 92;
    const isWorse = phase === 'after';
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">CLASSIC TEXTBOOK EXAMPLE</div>
        <div class="ep3-title" style="font-size:29px;">Travel Time: <span style="color:${isWorse ? '#ff7b6b' : '#58b37b'}">83</span> → <span style="color:${isWorse ? '#ff7b6b' : '#ffd166'}">${cost}</span></div>
        <div class="ep3-grid-2">
          <div class="ep3-box ${phase === 'before' ? 'active-green' : ''}">
            <div style="font-size:12px;font-weight:800;color:#a9f0c4;">BEFORE SHORTCUT</div>
            <div style="font-size:26px;font-weight:900;margin-top:2px;">83 <span style="font-size:14px;color:#cbd5e1;">time</span></div>
            <div style="font-size:14px;color:#cbd5e1;margin-top:4px;">Flow splits: <b>3 + 3</b></div>
          </div>
          <div class="ep3-box ${phase !== 'before' ? 'active-red' : ''}">
            <div style="font-size:12px;font-weight:800;color:#ffb2a6;">WITH SHORTCUT (70 EMPTY)</div>
            <div style="font-size:26px;font-weight:900;margin-top:2px;color:#ff9082;">${isWorse ? '92' : 'SWITCHING...'}</div>
            <div style="font-size:14px;color:#cbd5e1;margin-top:4px;">${isWorse ? 'Equilibrium: <b>2 + 2 + 2</b>' : 'Drivers chase shortcut'}</div>
          </div>
        </div>
        <div class="ep3-box" style="margin-top:12px;">
          <div style="font-size:15px;font-weight:700;color:#f4efe4;">
            ${isWorse ? 'Shared links clog up. No single driver can improve by switching back.' : 'Total demand stays fixed at 6 units.'}
          </div>
        </div>
        <div class="ep3-foot">
          <span>Braess / Nagurney &amp; Wakolbinger (2005)</span>
          <span class="ep3-pill ${isWorse ? 'red' : 'green'}">${isWorse ? '+9 WORSE FOR ALL' : 'BALANCED 3 + 3'}</span>
        </div>
      </div>
    `;
    return;
  }

  // Scene 8 (126.960 - 149.302s): Conditions & Separate From Induced Demand
  if (t < 149.302) {
    const showSep = t >= 137.436;
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">Important Nuance</div>
        <div class="ep3-title" style="font-size:28px;">When Braess's Paradox Happens</div>
        <div class="ep3-box ${!showSep ? 'active-amber' : ''}">
          <div style="font-size:16px;font-weight:800;color:#ffd166;">1. SELFISH ROUTE CHOICE</div>
          <div style="font-size:14px;color:#cbd5e1;margin-top:2px;">Drivers pick the fastest path without coordinating.</div>
        </div>
        <div class="ep3-box ${!showSep ? 'active-amber' : ''}">
          <div style="font-size:16px;font-weight:800;color:#ffd166;">2. CERTAIN NETWORKS &amp; TRAFFIC LEVELS</div>
          <div style="font-size:14px;color:#cbd5e1;margin-top:2px;">Disappears at very low or very high traffic volumes.</div>
        </div>
        <div class="ep3-box ${showSep ? 'active-red' : 'muted'}" style="margin-top:12px;">
          <div style="font-size:13px;font-weight:800;letter-spacing:0.08em;color:#ffb2a6;">SEPARATE MECHANISM</div>
          <div style="font-size:19px;font-weight:900;color:#ffffff;margin-top:2px;">SEPARATE FROM INDUCED DEMAND</div>
          <div style="font-size:14px;color:#e2e8f0;margin-top:3px;">Duranton &amp; Turner set it aside as an unusual case.</div>
        </div>
      </div>
    `;
    return;
  }

  // Scene 9 (149.302 - 187.422s): Seoul Cheonggyecheon Restoration
  if (t < 187.422) {
    const stage = t < 168.038 ? 0 : t < 174.5 ? 1 : 2;
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">Case Study · Seoul (2003–2005)</div>
        <div class="ep3-title" style="font-size:29px;">Cheonggyecheon Removal</div>
        <div class="ep3-grid-2">
          <div class="ep3-box">
            <div style="font-size:12px;font-weight:800;color:#9fb0c7;">BEFORE REMOVAL</div>
            <div style="font-size:22px;font-weight:900;color:#ffd166;">≈168,000 / day</div>
          </div>
          <div class="ep3-box">
            <div style="font-size:12px;font-weight:800;color:#9fb0c7;">ROAD CAPACITY</div>
            <div style="font-size:22px;font-weight:900;color:#5eb5e8;">4 → 2 lanes/way</div>
          </div>
        </div>
        <div class="ep3-box ${stage === 1 ? 'active-red' : stage === 0 ? 'muted' : ''}">
          <div style="font-size:13px;font-weight:800;color:#ffb2a6;">RIGHT AFTER CONSTRUCTION</div>
          <div style="font-size:18px;font-weight:800;margin-top:2px;">Speeds fell ↓ &nbsp;·&nbsp; Traffic volume rose ↑</div>
        </div>
        <div class="ep3-box ${stage === 2 ? 'active-green' : 'muted'}">
          <div style="font-size:13px;font-weight:800;color:#a9f0c4;">LATER ADJUSTMENT</div>
          <div style="font-size:18px;font-weight:800;margin-top:2px;">Subway riders up ↑ &nbsp;·&nbsp; Road trips down ↓</div>
        </div>
        <div class="ep3-foot">
          <span>Chung, Hwang &amp; Bae (2012)</span>
          <span class="ep3-pill blue">BEHAVIOR SHIFTED</span>
        </div>
      </div>
    `;
    return;
  }

  // Scene 10 (187.422 - 207.920s): Citywide Context, Not Proof
  if (t < 207.920) {
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">Full City Context · 2003–2008</div>
        <div class="ep3-title" style="font-size:28px;">CITYWIDE RIDERSHIP</div>
        <div class="ep3-grid-2">
          <div class="ep3-box active-green">
            <div style="font-size:13px;font-weight:800;color:#a9f0c4;">CITYWIDE BUS</div>
            <div style="font-size:34px;font-weight:900;color:#ffffff;">≈ +15%</div>
          </div>
          <div class="ep3-box active-green">
            <div style="font-size:13px;font-weight:800;color:#a9f0c4;">CITYWIDE SUBWAY</div>
            <div style="font-size:34px;font-weight:900;color:#ffffff;">≈ +3%</div>
          </div>
        </div>
        <div class="ep3-box" style="margin-top:12px;">
          <div style="font-size:13px;font-weight:800;color:#ffd166;">ALSO HAPPENING AT THE SAME TIME</div>
          <div style="font-size:17px;font-weight:800;margin-top:3px;">Bus System Reform · Downtown Car Restraint</div>
        </div>
        <div class="ep3-box active-red" style="margin-top:12px;">
          <div style="font-size:20px;font-weight:900;letter-spacing:0.06em;color:#ffffff;">CONTEXT, NOT PROOF</div>
          <div style="font-size:14px;color:#ffe4e0;margin-top:2px;">Does not prove removing one road caused the citywide shift.</div>
        </div>
      </div>
    `;
    return;
  }

  // Scene 11 (207.920 - 236.824s): Congestion Pricing & Tradeoffs
  if (t < 236.824) {
    const phase = t < 221.312 ? 'pricing' : t < 230.488 ? 'tradeoffs' : 'takeaway';
    panelEl.innerHTML = `
      <div class="ep3-card">
        <div class="ep3-kicker">Policy Conclusion &amp; Limits</div>
        <div class="ep3-title" style="font-size:28px;">
          ${phase === 'takeaway' ? 'What The Evidence Shows' : "Authors' Conclusion: Congestion Pricing"}
        </div>
        <div class="ep3-box ${phase === 'pricing' ? 'active-green' : ''}">
          <div style="font-size:13px;font-weight:800;color:#a9f0c4;">PRICING BUSY ROAD SPACE</div>
          <div style="font-size:17px;font-weight:800;margin-top:3px;">Direct way to balance scarce lane capacity</div>
          <div style="font-size:14px;color:#cbd5e1;margin-top:3px;">Policy conclusion — not tested directly in their AER data.</div>
        </div>
        <div class="ep3-box ${phase === 'tradeoffs' ? 'active-amber' : ''}">
          <div style="font-size:13px;font-weight:800;color:#ffd166;">REAL-WORLD TRADEOFFS</div>
          <div class="ep3-grid-3" style="margin-top:6px;">
            <div style="background:rgba(255,255,255,0.08);border-radius:8px;padding:7px;text-align:center;font-weight:800;font-size:14px;">Fairness</div>
            <div style="background:rgba(255,255,255,0.08);border-radius:8px;padding:7px;text-align:center;font-weight:800;font-size:14px;">Acceptance</div>
            <div style="background:rgba(255,255,255,0.08);border-radius:8px;padding:7px;text-align:center;font-weight:800;font-size:14px;">Who Pays</div>
          </div>
        </div>
        <div class="ep3-foot">
          <span>More asphalt alone rarely saves time</span>
          <span class="ep3-pill green">PRICING</span>
        </div>
      </div>
    `;
    return;
  }

  // Final End Card (236.824 - 240.32s)
  panelEl.innerHTML = `
    <div class="ep3-card">
      <div class="ep3-kicker">KubikLore · Up Next</div>
      <div class="ep3-title" style="font-size:28px;">Why Traffic Stops With Zero Crash</div>
      <div class="ep3-box active-amber">
        <div style="font-size:13px;font-weight:800;color:#ffd166;">WATCH RELATED VIDEO</div>
        <div style="font-size:20px;font-weight:900;margin-top:4px;">Ep 02: Phantom Traffic Jams Explained</div>
        <div style="font-size:14px;color:#dbe4f0;margin-top:4px;">How one 0.5-second brake tap creates a backward stop wave.</div>
      </div>
      <div class="ep3-box" style="margin-top:12px;">
        <div style="font-size:12px;font-weight:800;color:#9fb0c7;letter-spacing:0.08em;">PRIMARY SOURCES</div>
        <div style="font-size:14px;color:#e2e8f0;margin-top:4px;line-height:1.45;">
          • Duranton &amp; Turner, <i>AER</i> 2011<br/>
          • Braess (1968) / <i>Transp. Sci.</i> 2005<br/>
          • Chung, Hwang &amp; Bae, <i>Transp. Policy</i> 2012
        </div>
      </div>
    </div>
  `;
}

export function renderEp03ThumbOverlay(thumbEl, mode) {
  if (!thumbEl) return;
  if (!mode) {
    thumbEl.classList.remove('visible');
    thumbEl.innerHTML = '';
    return;
  }
  thumbEl.classList.add('visible');
  if (mode === 'A') {
    thumbEl.innerHTML = `
      <div class="ep3-thumb-a">
        <div class="ep3-thumb-divider"></div>
        <div class="ep3-thumb-a-side" style="left:64px;">BEFORE · 2 LANES</div>
        <div class="ep3-thumb-a-side" style="right:64px;border-color:#ffd166;color:#ffd166;">AFTER · 4 LANES</div>
        <div class="ep3-thumb-a-top">2 <span>→</span> 4 LANES</div>
        <div class="ep3-thumb-a-bot">SAME JAM</div>
      </div>
    `;
  } else if (mode === 'B') {
    thumbEl.innerHTML = `
      <div class="ep3-thumb-b">
        <div class="ep3-thumb-b-copy">
          <div class="ep3-thumb-b-num">83<span class="arr">→</span><span class="bad">92</span></div>
          <div class="ep3-thumb-b-sub">NEW ROAD,<br/>SLOWER TRAFFIC</div>
          <div class="ep3-thumb-b-tag">BRAESS'S PARADOX</div>
        </div>
      </div>
    `;
  }
}
