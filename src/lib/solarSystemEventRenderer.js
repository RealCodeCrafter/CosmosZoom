// Solar System Event Renderer — Canvas 2D rendering functions for astronomical events
// Called by SolarSystemCanvas during its render loop.
// All functions take a canvas 2D context and event state data.

// ─── Solar Eclipse: Moon's shadow projected onto Earth ──────────────────────
// Draws umbra (dark) and penumbra (lighter) on Earth's disk.
export function renderSolarEclipse(ctx, eclipseData, earthScreen, earthRadius) {
  if (!eclipseData.isEclipse) return;
  const { alignment, moonPerpAU } = eclipseData;

  // Convert perpendicular offset to screen pixels
  // Moon's offset in AU → relative to Earth's radius (6371 km = 0.0000426 AU)
  // The shadow offset is scaled to be visible
  const shadowOffsetMax = earthRadius * 0.8;
  const shadowOffset = Math.min(shadowOffsetMax, Math.abs(moonPerpAU) * 20000) * Math.sign(moonPerpAU);

  // Umbra radius — grows with alignment (total eclipse = large umbra)
  const umbraRadius = earthRadius * 0.35 * alignment;
  // Penumbra radius — always larger than umbra
  const penumbraRadius = earthRadius * (0.6 + 0.3 * alignment);

  const shadowX = earthScreen.x + shadowOffset;
  const shadowY = earthScreen.y;

  ctx.save();

  // Clip to Earth's disk
  ctx.beginPath();
  ctx.arc(earthScreen.x, earthScreen.y, earthRadius, 0, Math.PI * 2);
  ctx.clip();

  // Penumbra — soft gradient shadow
  const penGrad = ctx.createRadialGradient(shadowX, shadowY, umbraRadius * 0.8, shadowX, shadowY, penumbraRadius);
  penGrad.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
  penGrad.addColorStop(0.6, 'rgba(0, 0, 0, 0.25)');
  penGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = penGrad;
  ctx.fillRect(earthScreen.x - earthRadius, earthScreen.y - earthRadius, earthRadius * 2, earthRadius * 2);

  // Umbra — dark center
  if (umbraRadius > 0.5) {
    const umbGrad = ctx.createRadialGradient(shadowX, shadowY, 0, shadowX, shadowY, umbraRadius);
    umbGrad.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
    umbGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.7)');
    umbGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = umbGrad;
    ctx.beginPath();
    ctx.arc(shadowX, shadowY, umbraRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ─── Lunar Eclipse: Earth's shadow on the Moon ──────────────────────────────
// Darkens the Moon progressively and adds a subtle reddish tint during totality.
export function renderLunarEclipse(ctx, eclipseData, moonScreen, moonRadius) {
  if (!eclipseData.isEclipse) return;
  const { umbralDepth, alignment } = eclipseData;

  ctx.save();

  // Clip to Moon's disk
  ctx.beginPath();
  ctx.arc(moonScreen.x, moonScreen.y, moonRadius, 0, Math.PI * 2);
  ctx.clip();

  // Progressive darkening — increases with umbral depth
  const darkness = umbralDepth * 0.75;
  ctx.fillStyle = `rgba(15, 10, 20, ${darkness})`;
  ctx.fillRect(moonScreen.x - moonRadius, moonScreen.y - moonRadius, moonRadius * 2, moonRadius * 2);

  // Reddish tint during deep umbra (blood moon effect)
  // Rayleigh scattering of sunlight through Earth's atmosphere
  if (umbralDepth > 0.6) {
    const redIntensity = (umbralDepth - 0.6) / 0.4;
    ctx.fillStyle = `rgba(130, 40, 25, ${redIntensity * 0.35})`;
    ctx.fillRect(moonScreen.x - moonRadius, moonScreen.y - moonRadius, moonRadius * 2, moonRadius * 2);
  }

  ctx.restore();
}

// ─── Moon Phase: shadow on the Moon showing illuminated portion ─────────────
// illuminatedFraction: 0 (new) to 1 (full)
// isWaxing: true = waxing (dark on left), false = waning (dark on right)
export function renderMoonPhase(ctx, illuminatedFraction, isWaxing, x, y, r) {
  if (illuminatedFraction > 0.99) return; // Full moon — no shadow

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();

  if (illuminatedFraction < 0.02) {
    // New moon — nearly fully dark
    ctx.fillStyle = 'rgba(15, 15, 25, 0.82)';
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
    return;
  }

  // Terminator: ellipse with width = r * cos(phaseAngle)
  // cos(phaseAngle) = 1 - 2 * illuminatedFraction
  const cosPhase = 1 - 2 * illuminatedFraction;
  const termWidth = Math.abs(r * cosPhase);

  ctx.fillStyle = 'rgba(15, 15, 25, 0.78)';

  // Build the shadow path: semicircle + half-ellipse (terminator)
  ctx.beginPath();
  if (isWaxing) {
    // Dark on LEFT — semicircle from top to bottom via left
    ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, true);
    // Terminator from bottom back to top
    if (illuminatedFraction < 0.5) {
      // Crescent: shadow extends right (ellipse bulges right)
      ctx.ellipse(x, y, termWidth, r, 0, Math.PI / 2, -Math.PI / 2, false);
    } else {
      // Gibbous: shadow reduced (ellipse bulges left)
      ctx.ellipse(x, y, termWidth, r, 0, Math.PI / 2, -Math.PI / 2, true);
    }
  } else {
    // Dark on RIGHT — semicircle from top to bottom via right
    ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, false);
    if (illuminatedFraction < 0.5) {
      // Crescent: shadow extends left
      ctx.ellipse(x, y, termWidth, r, 0, Math.PI / 2, -Math.PI / 2, true);
    } else {
      // Gibbous: shadow reduced
      ctx.ellipse(x, y, termWidth, r, 0, Math.PI / 2, -Math.PI / 2, false);
    }
  }
  ctx.fill();

  ctx.restore();
}

// ─── Comet: coma + dust tail + ion tail ─────────────────────────────────────
// Tail always points away from the Sun, not behind the comet's direction of travel.
export function renderComet(ctx, cometState, cometScreen, sunScreen, pixelPerAU) {
  if (!cometState || cometState.activityLevel < 0.02) return;

  const { activityLevel, tailLength, tailDir, activity } = cometState;
  const { dustColor, ionColor } = activity;

  // Direction from Sun to comet (away from Sun) in screen space
  const dx = cometScreen.x - sunScreen.x;
  const dy = cometScreen.y - sunScreen.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return;
  const awayX = dx / dist;
  const awayY = dy / dist;

  // Tail length in pixels
  const tailPx = tailLength * pixelPerAU;
  if (tailPx < 2) return;

  ctx.save();

  // ── Dust tail — curved, wider, warm-colored ──
  // Slightly offset from the anti-solar direction (curves along orbit)
  const dustTailLen = tailPx * 0.7;
  const dustTailWidth = 3 + activityLevel * 8;
  const dustGrad = ctx.createLinearGradient(
    cometScreen.x, cometScreen.y,
    cometScreen.x + awayX * dustTailLen, cometScreen.y + awayY * dustTailLen
  );
  dustGrad.addColorStop(0, dustColor + 'CC');
  dustGrad.addColorStop(0.3, dustColor + '80');
  dustGrad.addColorStop(1, dustColor + '00');
  ctx.fillStyle = dustGrad;
  ctx.beginPath();
  ctx.moveTo(cometScreen.x - awayY * dustTailWidth, cometScreen.y + awayX * dustTailWidth);
  ctx.lineTo(cometScreen.x + awayX * dustTailLen, cometScreen.y + awayY * dustTailLen);
  ctx.lineTo(cometScreen.x + awayX * dustTailLen, cometScreen.y - awayY * dustTailLen);
  ctx.lineTo(cometScreen.x + awayY * dustTailWidth, cometScreen.y - awayX * dustTailWidth);
  ctx.closePath();
  ctx.fill();

  // ── Ion tail — straight, narrow, blue-ish, longer ──
  const ionTailLen = tailPx;
  const ionTailWidth = 1.5 + activityLevel * 3;
  const ionGrad = ctx.createLinearGradient(
    cometScreen.x, cometScreen.y,
    cometScreen.x + awayX * ionTailLen, cometScreen.y + awayY * ionTailLen
  );
  ionGrad.addColorStop(0, ionColor + 'AA');
  ionGrad.addColorStop(0.5, ionColor + '50');
  ionGrad.addColorStop(1, ionColor + '00');
  ctx.fillStyle = ionGrad;
  ctx.beginPath();
  ctx.moveTo(cometScreen.x - awayY * ionTailWidth, cometScreen.y + awayX * ionTailWidth);
  ctx.lineTo(cometScreen.x + awayX * ionTailLen, cometScreen.y + awayY * ionTailWidth);
  ctx.lineTo(cometScreen.x + awayX * ionTailLen, cometScreen.y - awayY * ionTailWidth);
  ctx.lineTo(cometScreen.x + awayY * ionTailWidth, cometScreen.y - awayX * ionTailWidth);
  ctx.closePath();
  ctx.fill();

  // ── Coma — fuzzy atmosphere around nucleus ──
  const comaRadius = 2 + activityLevel * 6;
  const comaGrad = ctx.createRadialGradient(cometScreen.x, cometScreen.y, 0, cometScreen.x, cometScreen.y, comaRadius * 2);
  comaGrad.addColorStop(0, 'rgba(255, 255, 230, 0.8)');
  comaGrad.addColorStop(0.4, 'rgba(220, 210, 180, 0.4)');
  comaGrad.addColorStop(1, 'rgba(200, 200, 180, 0)');
  ctx.fillStyle = comaGrad;
  ctx.beginPath();
  ctx.arc(cometScreen.x, cometScreen.y, comaRadius * 2, 0, Math.PI * 2);
  ctx.fill();

  // ── Nucleus — bright point ──
  ctx.fillStyle = 'rgba(255, 255, 240, 0.9)';
  ctx.beginPath();
  ctx.arc(cometScreen.x, cometScreen.y, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ─── Meteor Shower: stream particles + individual meteors ───────────────────
// At Solar System scale: shows the meteoroid stream orbit.
// At close zoom: shows individual meteoroids near Earth.
export function renderMeteorShowerStream(ctx, showerState, cx, cy, auToPixels, maxRadius, simTime) {
  if (!showerState || !showerState.isActive) return;

  const { shower, activity } = showerState;
  const a = shower.streamAU;
  const e = shower.streamEcc;
  const b = a * Math.sqrt(1 - e * e);

  // Draw the stream orbit as a faint elliptical band
  const streamR = auToPixels(a, maxRadius);
  const streamB = auToPixels(b, maxRadius);
  const offsetX = -auToPixels(a * e, maxRadius);

  ctx.save();
  ctx.strokeStyle = shower.color + '20';
  ctx.lineWidth = 2 + activity * 3;
  ctx.beginPath();
  ctx.ellipse(cx + offsetX, cy, streamR, streamB, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Draw stream particles
  const particleCount = Math.floor(30 + activity * 50);
  ctx.fillStyle = shower.color + '60';
  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2 + simTime * 0.001;
    const px = cx + offsetX + streamR * Math.cos(angle);
    const py = cy + streamB * Math.sin(angle);
    const size = 0.5 + Math.random() * 1.5;
    ctx.beginPath();
    ctx.arc(px, py, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ─── Meteor: individual meteor entering atmosphere ──────────────────────────
// Rendered at close zoom when Earth is visible.
export function renderMeteors(ctx, showerState, earthScreen, earthRadius, simTime) {
  if (!showerState || !showerState.isActive) return;

  const { shower, activity } = showerState;
  const meteorCount = Math.floor(activity * 8);

  ctx.save();
  for (let i = 0; i < meteorCount; i++) {
    // Random angle from radiant direction
    const seed = simTime * 0.5 + i * 137.5;
    const angle = (seed % (Math.PI * 2));
    const dist = earthRadius * (1.5 + (seed % 3));

    // Meteor start position (above Earth's surface)
    const startX = earthScreen.x + Math.cos(angle) * dist;
    const startY = earthScreen.y + Math.sin(angle) * dist;

    // Meteor direction: from radiant toward Earth (simplified — radially inward)
    const dirX = (earthScreen.x - startX) / dist;
    const dirY = (earthScreen.y - startY) / dist;

    // Trail length
    const trailLen = 15 + (seed % 20);
    const endX = startX + dirX * trailLen;
    const endY = startY + dirY * trailLen;

    // Brightness varies
    const brightness = 0.4 + (seed % 0.5);
    const meteorColor = shower.color;

    // Draw meteor trail — gradient from bright head to dim tail
    const grad = ctx.createLinearGradient(startX, startY, endX, endY);
    grad.addColorStop(0, meteorColor + Math.floor(brightness * 255).toString(16).padStart(2, '0'));
    grad.addColorStop(1, meteorColor + '00');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Bright head
    ctx.fillStyle = `rgba(255, 255, 240, ${brightness})`;
    ctx.beginPath();
    ctx.arc(startX, startY, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ─── Planetary Transit: planet crossing the Sun's disk ──────────────────────
// Shows the planet as a small dark dot on the Sun's disk from Earth's perspective.
export function renderPlanetaryTransit(ctx, transitData, sunScreen, sunRadius) {
  if (!transitData || !transitData.isTransit) return;

  const { planetPerpAU, alignment, planetId } = transitData;

  // Planet position on the Sun's disk (perpendicular offset)
  // Scale the offset to be visible on the Sun's disk
  const maxOffset = sunRadius * 0.9;
  const offset = Math.min(maxOffset, Math.abs(planetPerpAU) * 50000) * Math.sign(planetPerpAU);

  const planetX = sunScreen.x + offset;
  const planetY = sunScreen.y;

  // Planet apparent size (very small compared to Sun)
  const planetRadius = planetId === 'mercury' ? 1.5 : 2.5;

  ctx.save();
  // Draw planet as a dark dot on the Sun's disk
  ctx.fillStyle = 'rgba(20, 20, 20, 0.85)';
  ctx.beginPath();
  ctx.arc(planetX, planetY, planetRadius, 0, Math.PI * 2);
  ctx.fill();

  // Subtle ring around the planet for visibility
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.arc(planetX, planetY, planetRadius + 1, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// ─── Event indicator badge (shown near Earth when an event is active) ───────
export function renderEventBadge(ctx, text, x, y, color = '#60A5FA') {
  ctx.save();
  ctx.font = '10px Inter, sans-serif';
  ctx.textAlign = 'center';
  const textWidth = ctx.measureText(text).width;
  const padding = 6;
  const badgeW = textWidth + padding * 2;
  const badgeH = 16;
  const badgeX = x - badgeW / 2;
  const badgeY = y - badgeH / 2;

  // Background
  ctx.fillStyle = 'rgba(8, 12, 26, 0.85)';
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 8);
  ctx.fill();

  // Border
  ctx.strokeStyle = color + '60';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 8);
  ctx.stroke();

  // Text
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 3);
  ctx.restore();
}