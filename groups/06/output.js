// Speak to Score! — Meta-vation Commons Group 6
// The Commons calls make() once, then update(value, dt, time) every frame.
// `value` is the live normalized sound amount (0.0 to 1.0).
// A fresh target is chosen for each round. Reach it and hold it for 1.5 seconds
// to ring the side bell and trigger a short confetti celebration.

export function make({ THREE, anchor, hue }) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rand = (lo, hi) => lo + Math.random() * (hi - lo);
  const mainColor = new THREE.Color(`hsl(${hue}, 94%, 62%)`);
  const accentColor = new THREE.Color(`hsl(${(hue + 42) % 360}, 100%, 72%)`);
  // Fixed warm yellow: the goal light should read as golden/amber, not as a hue-shifted group colour.
  const goldColor = new THREE.Color('hsl(47, 100%, 62%)');

  const glowMat = (color, opacity = 0.4) => new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const softMat = (color, opacity = 0.22) => new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false
  });

  // The floor platform and its rim.
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(3.15, 3.3, 0.18, 64),
    glowMat(mainColor, 0.18)
  );
  base.position.y = 0.09;
  anchor.add(base);

  const baseRim = new THREE.Mesh(
    new THREE.TorusGeometry(3.12, 0.055, 8, 72),
    glowMat(accentColor, 0.42)
  );
  baseRim.rotation.x = Math.PI / 2;
  baseRim.position.y = 0.20;
  anchor.add(baseRim);

  // Central sound column. The moving orb and five hoops show the live level.
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 9.1, 16),
    glowMat(mainColor, 0.25)
  );
  mast.position.y = 5.4;
  anchor.add(mast);

  // WARM AMBIENT GLOW FROM THE MAIN OBJECT (not from the side scale).
  // These additive yellow layers stay subtle while idle and build together
  // as the live sound approaches the randomized target and is held.
  const warmGlowMaterial = (opacity) => new THREE.MeshBasicMaterial({
    color: goldColor,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const objectGlowShell = new THREE.Mesh(
    new THREE.SphereGeometry(2.30, 32, 24),
    warmGlowMaterial(0.018)
  );
  objectGlowShell.position.set(0, 4.95, 0);
  anchor.add(objectGlowShell);

  const objectGlowColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(1.72, 2.05, 9.0, 40, 1, true),
    warmGlowMaterial(0.024)
  );
  objectGlowColumn.position.y = 4.75;
  anchor.add(objectGlowColumn);

  // Layered floor wash makes the yellow illumination feel like it is spilling
  // outward from the base of the central object into the surrounding room.
  const objectGlowFloor = [];
  for (const layer of [
    { radius: 1.55, opacity: 0.040 },
    { radius: 2.35, opacity: 0.023 },
    { radius: 3.05, opacity: 0.012 }
  ]) {
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(layer.radius, 64),
      warmGlowMaterial(layer.opacity)
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.y = 0.225;
    anchor.add(disc);
    objectGlowFloor.push({ mesh: disc, baseOpacity: layer.opacity });
  }

  const levelY = value => 0.85 + value * 9.1;
  const categoryHoops = [];
  const categoryValues = [0.03, 0.20, 0.40, 0.60, 0.80];
  for (let i = 0; i < 5; i++) {
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(1.30, 0.072, 10, 64),
      glowMat(i % 2 ? accentColor : mainColor, 0.12)
    );
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = levelY([0.10, 0.30, 0.50, 0.70, 0.90][i]);
    anchor.add(hoop);
    categoryHoops.push(hoop);
  }

  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 28, 20),
    glowMat(accentColor, 0.84)
  );
  marker.position.y = levelY(0);
  anchor.add(marker);

  const markerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.045, 8, 48),
    glowMat(accentColor, 0.52)
  );
  markerHalo.rotation.x = Math.PI / 2;
  markerHalo.position.y = levelY(0);
  anchor.add(markerHalo);

  // SIDE CHALLENGE INDICATOR. The current sound dot travels along this rail.
  // The gold horizontal line is the randomized target for the current round.
  const sideX = 2.55;
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 9.25, 0.13),
    glowMat(mainColor, 0.26)
  );
  rail.position.set(sideX, 5.40, 0.05);
  anchor.add(rail);

  const railBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 9.55, 0.12),
    softMat(mainColor, 0.075)
  );
  railBack.position.set(sideX, 5.40, -0.035);
  anchor.add(railBack);

  // Small side ticks make the vertical scale easier to read.
  const sideTicks = [];
  for (let i = 0; i <= 10; i++) {
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(i % 2 === 0 ? 0.62 : 0.34, 0.045, 0.12),
      glowMat(i % 2 === 0 ? accentColor : mainColor, 0.22)
    );
    tick.position.set(sideX, levelY(i / 10), 0.12);
    anchor.add(tick);
    sideTicks.push(tick);
  }

  const sideCurrent = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 24, 16),
    glowMat(accentColor, 0.95)
  );
  sideCurrent.position.set(sideX, levelY(0), 0.30);
  anchor.add(sideCurrent);

  const sideCurrentHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.30, 0.035, 8, 40),
    glowMat(accentColor, 0.58)
  );
  sideCurrentHalo.rotation.x = Math.PI / 2;
  sideCurrentHalo.position.set(sideX, levelY(0), 0.30);
  anchor.add(sideCurrentHalo);

  // Target line and marker. Both move together when a new random target is chosen.
  const targetLine = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 0.095, 0.18),
    glowMat(goldColor, 0.92)
  );
  targetLine.position.set(sideX + 0.10, levelY(0.5), 0.28);
  anchor.add(targetLine);

  const targetGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    glowMat(goldColor, 0.98)
  );
  targetGem.position.set(sideX - 0.03, levelY(0.5), 0.43);
  anchor.add(targetGem);

  // A small floating readout makes the randomized target explicit.
  // Sprite text is used so it remains readable from the room camera angle.
  let targetLabel = null;
  let targetLabelTexture = null;
  let targetLabelCanvas = null;
  let targetLabelContext = null;
  if (typeof document !== "undefined" && THREE.CanvasTexture && THREE.Sprite && THREE.SpriteMaterial) {
    targetLabelCanvas = document.createElement('canvas');
    targetLabelCanvas.width = 512;
    targetLabelCanvas.height = 128;
    targetLabelContext = targetLabelCanvas.getContext('2d');
    if (targetLabelContext) {
      targetLabelTexture = new THREE.CanvasTexture(targetLabelCanvas);
      targetLabelTexture.needsUpdate = true;
      targetLabel = new THREE.Sprite(new THREE.SpriteMaterial({
        map: targetLabelTexture,
        transparent: true,
        depthWrite: false
      }));
      targetLabel.scale.set(2.10, 0.52, 1);
      targetLabel.position.set(sideX + 0.08, 10.88, 0.32);
      anchor.add(targetLabel);
    }
  }
  const redrawTargetLabel = () => {
    if (!targetLabelContext || !targetLabelTexture) return;
    const ctx = targetLabelContext;
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = 'rgba(5, 10, 18, 0.74)';
    ctx.fillRect(4, 8, 504, 112);
    ctx.strokeStyle = 'rgba(255, 218, 112, 0.95)';
    ctx.lineWidth = 5;
    ctx.strokeRect(5, 9, 502, 110);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('VOICE TARGET', 24, 43);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffe58a';
    ctx.font = 'bold 58px Arial, sans-serif';
    ctx.fillText(`${Math.round(target * 100)}%`, 488, 83);
    targetLabelTexture.needsUpdate = true;
  };

  // A short progress meter fills while the player holds the target.
  const holdTrack = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.105, 0.14),
    softMat(accentColor, 0.18)
  );
  holdTrack.position.set(sideX, 0.46, 0.22);
  anchor.add(holdTrack);
  const holdFill = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.105, 0.16),
    glowMat(goldColor, 0.90)
  );
  holdFill.position.set(sideX - 0.589, 0.46, 0.30);
  holdFill.scale.x = 0.001;
  anchor.add(holdFill);

  // The bell is mounted immediately beside the target line on the side rail.
  const bellGroup = new THREE.Group();
  bellGroup.position.set(sideX + 1.02, levelY(0.5), 0.30);
  anchor.add(bellGroup);

  const bellBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.43, 0.48, 32, 1, true),
    glowMat(goldColor, 0.60)
  );
  bellBody.position.y = 0.02;
  bellGroup.add(bellBody);

  const bellRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.055, 8, 40),
    glowMat(goldColor, 0.88)
  );
  bellRim.rotation.x = Math.PI / 2;
  bellRim.position.y = -0.22;
  bellGroup.add(bellRim);

  const bellCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 20, 14),
    glowMat(accentColor, 0.82)
  );
  bellCap.position.y = 0.30;
  bellGroup.add(bellCap);

  const clapper = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 12),
    glowMat(goldColor, 0.92)
  );
  clapper.position.y = -0.34;
  bellGroup.add(clapper);

  // Concentric visual sound waves make the bell's ring easy to notice.
  const bellWaves = [];
  for (let i = 0; i < 3; i++) {
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(0.48 + i * 0.15, 0.025, 6, 40),
      glowMat(goldColor, 0)
    );
    wave.position.set(0.28, 0.02, 0.02);
    wave.rotation.y = Math.PI / 2;
    bellGroup.add(wave);
    bellWaves.push(wave);
  }

  // Floor ripples are subtle between rounds and stronger during celebrations.
  const floorRipples = [];
  for (let i = 0; i < 3; i++) {
    const ripple = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.035, 8, 64),
      glowMat(mainColor, 0)
    );
    ripple.rotation.x = Math.PI / 2;
    ripple.position.y = 0.25 + i * 0.02;
    anchor.add(ripple);
    floorRipples.push(ripple);
  }

  // Confetti pieces are created once and reused for every celebration.
  const confetti = [];
  const confettiGeometry = [
    new THREE.BoxGeometry(0.13, 0.22, 0.045),
    new THREE.TetrahedronGeometry(0.13, 0),
    new THREE.OctahedronGeometry(0.12, 0)
  ];
  for (let i = 0; i < 44; i++) {
    const confettiColor = new THREE.Color(`hsl(${(hue + i * 29) % 360}, 100%, 68%)`);
    const material = glowMat(confettiColor, 0);
    const piece = new THREE.Mesh(confettiGeometry[i % confettiGeometry.length], material);
    piece.visible = false;
    anchor.add(piece);
    confetti.push({ mesh: piece, velocity: new THREE.Vector3(), spin: new THREE.Vector3(), life: 0 });
  }

  // Challenge timing and state.
  const HOLD_SECONDS = 1.5;
  const CELEBRATION_SECONDS = 2.8;
  const randomTarget = () => rand(0.05, 0.95);
  let target = randomTarget();
  let holdTime = 0;
  let celebrationTime = 0;
  let ringTime = 0;
  let elapsed = 0;
  let smoothed = 0;
  let previous = 0;
  let pulse = 0;
  let mustRelease = false;
  let celebrationSerial = 0;

  const setTargetPosition = () => {
    const y = levelY(target);
    targetLine.position.y = y;
    targetGem.position.y = y;
    bellGroup.position.y = y;
    redrawTargetLabel();
  };
  setTargetPosition();

  function launchConfetti() {
    celebrationSerial++;
    for (const item of confetti) {
      const mesh = item.mesh;
      mesh.visible = true;
      mesh.position.set(rand(-1.55, 1.55), rand(6.6, 9.0), rand(-1.7, 1.7));
      item.velocity.set(rand(-2.8, 2.8), rand(2.8, 5.2), rand(-2.8, 2.8));
      item.spin.set(rand(-8, 8), rand(-8, 8), rand(-8, 8));
      item.life = rand(2.0, CELEBRATION_SECONDS);
      item.mesh.material.opacity = rand(0.72, 0.98);
      item.mesh.scale.setScalar(rand(0.72, 1.18));
    }
  }

  function startCelebration() {
    celebrationTime = CELEBRATION_SECONDS;
    ringTime = 1.35;
    holdTime = HOLD_SECONDS;
    launchConfetti();
  }

  return {
    update(value, dt, time) {
      const raw = clamp(Number.isFinite(value) ? value : 0, 0, 1);
      const step = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.1);
      elapsed += step;

      // Smooth small mic fluctuations while keeping the meter responsive.
      smoothed += (raw - smoothed) * (1 - Math.exp(-step * 10));

      const y = levelY(smoothed);
      marker.position.y = y;
      markerHalo.position.y = y;
      sideCurrent.position.y = y;
      sideCurrentHalo.position.y = y;
      marker.scale.setScalar(0.82 + smoothed * 0.42);
      marker.material.opacity = 0.28 + smoothed * 0.70;
      markerHalo.material.opacity = 0.12 + smoothed * 0.58;
      sideCurrentHalo.material.opacity = 0.20 + smoothed * 0.52;

      const rise = Math.max(0, raw - previous);
      if (rise > 0.07) pulse = Math.min(1, pulse + rise * 4.0);
      pulse *= Math.exp(-step * 2.5);
      previous = raw;

      // Update the five bands in response to the current sound amount.
      for (let i = 0; i < categoryHoops.length; i++) {
        const passed = smoothed >= categoryValues[i];
        const nearBand = Math.max(0, 1 - Math.abs(smoothed - categoryValues[i]) / 0.22);
        categoryHoops[i].material.opacity = passed ? 0.28 + smoothed * 0.35 : 0.10 + nearBand * 0.10;
        categoryHoops[i].scale.setScalar(1 + (passed ? 0.025 : 0.008) * Math.sin(elapsed * 2.1 + i));
      }

      // Has the user released below the new target after the last celebration?
      if (mustRelease && smoothed < Math.max(0, target - 0.045)) mustRelease = false;

      if (celebrationTime > 0) {
        celebrationTime = Math.max(0, celebrationTime - step);
        if (celebrationTime === 0) {
          target = randomTarget();
          holdTime = 0;
          mustRelease = true;
          setTargetPosition();
        }
      } else if (!mustRelease) {
        if (smoothed >= target) {
          holdTime = Math.min(HOLD_SECONDS, holdTime + step);
          if (holdTime >= HOLD_SECONDS) startCelebration();
        } else {
          holdTime = 0;
        }
      } else {
        holdTime = 0;
      }

      const holding = holdTime / HOLD_SECONDS;
      const holdFillAmount = clamp(holding, 0, 1);
      holdFill.scale.x = Math.max(0.001, holdFillAmount);
      holdFill.position.x = sideX - 0.589 + 0.589 * holdFillAmount;
      holdFill.material.opacity = 0.34 + holdFillAmount * 0.62;
      const inApproachZone = clamp((smoothed - (target - 0.30)) / 0.30, 0, 1);
      const approachGlow = inApproachZone;
      const holdGlow = holding * 0.42;
      const celebration = celebrationTime > 0 ? celebrationTime / CELEBRATION_SECONDS : 0;

      // Keep the right-side threshold scale readable and steady. The growing
      // yellow illumination is emitted by the central object and its base.
      targetLine.material.opacity = 0.86;
      targetGem.material.opacity = 0.90;
      targetGem.rotation.y += step * 1.25;
      targetGem.scale.setScalar(0.94 + 0.035 * Math.sin(elapsed * 2.0));
      sideTicks.forEach((tick, i) => {
        const tickValue = i / 10;
        tick.material.opacity = tickValue <= smoothed ? 0.25 + smoothed * 0.30 : 0.13;
      });

      // Bell sits beside the target marker; it rocks and flashes after a successful hold.
      if (ringTime > 0) ringTime = Math.max(0, ringTime - step);
      const ringing = ringTime > 0 ? ringTime / 1.35 : 0;
      const bellMotion = ringing * (0.16 + pulse * 0.08) + holding * 0.045;
      bellGroup.rotation.z = Math.sin(elapsed * (ringing > 0 ? 24 : 4) ) * bellMotion;
      bellGroup.rotation.x = Math.cos(elapsed * 18) * ringing * 0.07;
      bellBody.material.opacity = clamp(0.38 + approachGlow * 0.48 + holdGlow + ringing * 0.42, 0.28, 0.96);
      bellRim.material.opacity = clamp(0.48 + approachGlow * 0.40 + holdGlow + ringing * 0.45, 0.30, 1);
      clapper.position.x = Math.sin(elapsed * 25) * ringing * 0.19;
      for (let i = 0; i < bellWaves.length; i++) {
        const phase = (elapsed * 1.3 + i / 3) % 1;
        bellWaves[i].scale.setScalar(0.45 + phase * (0.9 + ringing * 1.5));
        bellWaves[i].material.opacity = ringing * (1 - phase) * 0.82;
      }

      // The side rail stays subdued; the separate current-value dot and hold
      // bar communicate progress without turning the scale into the light source.
      rail.material.opacity = 0.22;
      sideCurrent.material.opacity = 0.42 + inApproachZone * 0.22 + holding * 0.18;
      sideCurrent.scale.setScalar(0.88 + inApproachZone * 0.15 + holding * 0.12);

      // Animate confetti with gentle gravity, rotation, and a short fade.
      for (const item of confetti) {
        if (item.life <= 0) continue;
        item.life = Math.max(0, item.life - step);
        item.velocity.y -= 5.2 * step;
        item.mesh.position.addScaledVector(item.velocity, step);
        item.mesh.rotation.x += item.spin.x * step;
        item.mesh.rotation.y += item.spin.y * step;
        item.mesh.rotation.z += item.spin.z * step;
        item.mesh.material.opacity = Math.min(0.95, item.life * 0.55);
        if (item.life <= 0) {
          item.mesh.visible = false;
          item.mesh.material.opacity = 0;
        }
      }

      // Floor waves react to rises, holding, and the celebration.
      const waveEnergy = Math.max(pulse, holding * 0.35, celebration * 0.75);
      for (let i = 0; i < floorRipples.length; i++) {
        const phase = (elapsed * 0.38 + i / 3) % 1;
        floorRipples[i].scale.setScalar(0.48 + phase * (1.3 + waveEnergy * 2.0));
        floorRipples[i].material.opacity = waveEnergy * (1 - phase) * 0.42;
      }

      // A slow golden pulse comes from the main object at every sound level.
      // It grows gradually through the approach zone, builds during the full
      // 1.5-second hold, then reaches a warm, capped celebration brightness.
      const pulseWave = 0.5 + 0.5 * Math.sin(elapsed * 2.7);
      const winGlow = celebrationTime > 0 ? 0.36 : 0;
      const glowStage = clamp(0.10 + inApproachZone * 0.30 + holding * 0.32 + winGlow, 0.08, 0.78);
      const pulseFactor = 0.84 + pulseWave * 0.16;
      const emittedGlow = glowStage * pulseFactor;

      objectGlowShell.material.opacity = 0.012 + emittedGlow * 0.12;
      objectGlowColumn.material.opacity = 0.018 + emittedGlow * 0.15;
      objectGlowShell.scale.setScalar(1.0 + pulseWave * (0.018 + inApproachZone * 0.035));
      objectGlowColumn.scale.set(1.0 + inApproachZone * 0.035, 1.0, 1.0 + inApproachZone * 0.035);
      for (const layer of objectGlowFloor) {
        layer.mesh.material.opacity = layer.baseOpacity * (0.75 + emittedGlow * 2.0) * (0.88 + pulseWave * 0.12);
        layer.mesh.scale.setScalar(1.0 + inApproachZone * 0.055 + holding * 0.025);
      }

      // This is the Commons' environmental station light. Position it at the
      // central object so the yellow mesh glow is accompanied by a soft room wash.
      const roomLight = clamp((0.055 + inApproachZone * 0.22 + holding * 0.22 + winGlow * 0.65) * pulseFactor, 0.045, 0.76);
      anchor.userData.light = roomLight;
      anchor.userData.lightY = 4.8;
    },

    dispose() {
      // The Commons removes the anchor and its objects when this piece is switched off.
    }
  };
}
