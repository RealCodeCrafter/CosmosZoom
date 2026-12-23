// GravitationalLensing — camera-dependent, physics-inspired light bending
// integrated into the EXISTING rendering pipeline as a screen-space
// post-processing pass. Reuses the single WebGLRenderer context (no second
// canvas). Uses the thin-lens deflection α = θE²/b (point-mass approximation
// of α ≈ 4GM/(c²b)) with adaptive mobile quality tiers.
import * as THREE from 'three';

// ─── Device quality detection ─────────────────────────────────────────────
export function detectQualityLevel() {
  const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  if (!isMobile) {
    if (cores >= 8 && mem >= 8) return 'ULTRA';
    return 'HIGH';
  }
  if (cores >= 8 && mem >= 6) return 'HIGH';
  if (cores >= 4 && mem >= 3) return 'MEDIUM';
  return 'LOW';
}

// maxScreenE caps the screen-space Einstein radius so even a very close black
// hole cannot produce a full-screen influence region. Thresholds are in square
// space; lensing only activates when a black hole is close enough to matter.
// minLensScreenRadius gates lensing on the black hole's OWN render radius on
// screen (not its Einstein radius). At large-scale views (Observable Universe)
// a black hole is sub-pixel, so lensing stays OFF and the scene renders
// naturally. Lensing only activates once the BH itself is resolvable — i.e.
// when the observer is actually exploring that black hole.
export const QUALITY = {
  LOW:    { maxLenses: 1, renderScale: 0.70, screenThreshold: 0.035, maxScreenE: 0.12, minLensScreenRadius: 0.010, multiImage: false },
  MEDIUM: { maxLenses: 1, renderScale: 0.85, screenThreshold: 0.030, maxScreenE: 0.13, minLensScreenRadius: 0.008, multiImage: false },
  HIGH:   { maxLenses: 2, renderScale: 0.95, screenThreshold: 0.025, maxScreenE: 0.15, minLensScreenRadius: 0.006, multiImage: true  },
  ULTRA:  { maxLenses: 2, renderScale: 1.00, screenThreshold: 0.022, maxScreenE: 0.15, minLensScreenRadius: 0.005, multiImage: true  },
};

// ─── Lens profile per object type ─────────────────────────────────────────
// Returns null for non-lensing objects. strength = relative lensing strength,
// einsteinFactor = Einstein radius as multiple of the object's scaled render
// radius, shadowFactor = black-hole shadow (photon capture) radius as a
// multiple of the render radius (0 for non-BH).
// Gravitational lensing is restricted to BLACK HOLES ONLY.
// Galaxies, galaxy clusters, superclusters, nebulae and star clusters are
// NOT treated as screen-space lenses — doing so caused the entire viewport
// (Milky Way, star clusters, Observable Universe) to warp into a tunnel.
// Only a black hole produces a localized, physically meaningful lens.
export function getLensProfile(obj) {
  if ((obj.textureType || '') !== 'black_hole') return null;
  const type = obj.type || '';
  const isSuper = type.includes('Supermassive') || type.includes('Ultramassive') ||
    obj.category === 'supermassive' || obj.category === 'ultramassive';
  return {
    strength: isSuper ? 1.0 : 0.55,
    einsteinFactor: isSuper ? 9 : 6,
    shadowFactor: 2.5,
    isBlackHole: true,
  };
}

// ─── Shaders ──────────────────────────────────────────────────────────────
const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Fragment shader: LOCALIZED thin-lens gravitational deflection in screen space.
// Gravitational lensing is a LOCAL effect — only light rays passing within
// ~2x the Einstein radius of a black hole are meaningfully deflected (point-
// mass magnification mu < 7% beyond that). Pixels outside every lens's
// influence region pass through UNDISTORTED, so the rest of the scene (Milky
// Way, star clusters, galaxy clusters, Observable Universe) renders naturally.
const fragmentShader = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform float uAspect;
uniform int uLensCount;
uniform vec4 uLens0; uniform vec4 uLens1; uniform vec4 uLens2; uniform vec4 uLens3;
uniform vec2 uShadow0; uniform vec2 uShadow1; uniform vec2 uShadow2; uniform vec2 uShadow3;
uniform float uMultiImage;

void main() {
  vec2 uv = vUv;
  if (uLensCount == 0) {
    gl_FragColor = texture2D(tScene, uv);
    return;
  }
  vec4 lenses[4];
  lenses[0] = uLens0; lenses[1] = uLens1; lenses[2] = uLens2; lenses[3] = uLens3;
  vec2 shadows[4];
  shadows[0] = uShadow0; shadows[1] = uShadow1; shadows[2] = uShadow2; shadows[3] = uShadow3;

  // Aspect-corrected centered coordinates (square space)
  vec2 centered = uv - vec2(0.5);
  vec2 aspectCoord = vec2(centered.x * uAspect, centered.y);

  vec3 accumColor = vec3(0.0);
  float accumWeight = 0.0;

  for (int i = 0; i < 4; i++) {
    if (i >= uLensCount) break;
    vec4 lens = lenses[i];
    vec2 lensCentered = lens.xy - vec2(0.5);
    vec2 lensAspect = vec2(lensCentered.x * uAspect, lensCentered.y);
    vec2 fromLens = aspectCoord - lensAspect;
    float b = length(fromLens);

    float thetaE = lens.z;
    float strength = lens.w;
    float shadowR = shadows[i].x;
    float isBH = shadows[i].y;

    // LOCALIZED: skip pixels outside the lens influence region entirely.
    // Beyond 2x the Einstein radius the point-mass deflection is negligible,
    // so the background renders undistorted there.
    float influenceR = thetaE * 2.0;
    if (b > influenceR) continue;

    // Smooth falloff toward the edge of the influence region
    float localWeight = 1.0 - smoothstep(thetaE * 1.5, influenceR, b);

    // Clamp impact parameter — for black holes, can't resolve below the
    // photon-capture (shadow) radius; floor avoids the singularity at b = 0.
    float bMin = mix(0.0015, shadowR, step(0.5, isBH));
    float bSafe = max(b, bMin);

    // Thin-lens deflection alpha = thetaE^2 / b, scaled by per-lens strength.
    float deflection = (thetaE * thetaE) / bSafe * strength;
    deflection = min(deflection, 0.25);
    vec2 dir = fromLens / bSafe;
    vec2 sourceAspect = aspectCoord - dir * deflection;
    vec2 sourceUV = vec2(sourceAspect.x / uAspect, sourceAspect.y) + vec2(0.5);

    // Point-mass magnification mu = 1 / |1 - (thetaE/b)^4|
    float ratio = thetaE / bSafe;
    float mu = 1.0 / abs(1.0 - pow(clamp(ratio, 0.0, 0.985), 4.0));
    mu = clamp(mu, 0.6, 6.0);

    vec3 c = texture2D(tScene, sourceUV).rgb;
    accumColor += c * mu * localWeight;
    accumWeight += mu * localWeight;

    // Secondary (strong-lensing) image on the opposite side of the lens
    if (uMultiImage > 0.5 && ratio > 0.55) {
      vec2 secAspect = aspectCoord + dir * deflection * (1.0 + ratio);
      vec2 secUV = vec2(secAspect.x / uAspect, secAspect.y) + vec2(0.5);
      vec3 c2 = texture2D(tScene, secUV).rgb;
      float mu2 = clamp(1.0 / abs(1.0 - pow(ratio, 4.0)) * 0.35, 0.0, 2.5);
      accumColor += c2 * mu2 * localWeight;
      accumWeight += mu2 * localWeight;
    }
  }

  if (accumWeight > 0.0) {
    gl_FragColor = vec4(accumColor / accumWeight, 1.0);
  } else {
    gl_FragColor = texture2D(tScene, uv);
  }
}
`;

// ─── Helper: project a world point to screen UV (0..1) ────────────────────
const _projV = new THREE.Vector3();
function projectToScreen(worldPos, camera) {
  _projV.copy(worldPos).project(camera);
  return { x: (_projV.x + 1) / 2, y: (_projV.y + 1) / 2, z: _projV.z, visible: _projV.z > -1 && _projV.z < 1 };
}

// ─── GravitationalLensing engine ──────────────────────────────────────────
export class GravitationalLensing {
  constructor(renderer, scene) {
    this.renderer = renderer;
    this.scene = scene;
    this.quality = detectQualityLevel();
    this.config = QUALITY[this.quality];
    this.enabled = true;
    this.educationalMode = false;

    this.renderTarget = null;
    this.quadScene = new THREE.Scene();
    this.orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.lensMaterial = null;
    this._activeCount = 0;
    this._activeLenses = []; // resolved lens descriptors
    this._failed = false;

    // Educational light-path visualization group — rendered as a separate
    // overlay pass AFTER lensing so the light paths/labels are NOT distorted.
    this.eduGroup = new THREE.Group();
    this.eduGroup.visible = false;

    try {
      this._initRenderTarget();
      this._initQuad();
    } catch (e) {
      // GPU/render-target unavailable — gracefully disable lensing
      this._failed = true;
      this.enabled = false;
    }
  }

  _initRenderTarget() {
    const scale = this.config.renderScale;
    const w = Math.max(2, Math.floor(window.innerWidth * scale));
    const h = Math.max(2, Math.floor(window.innerHeight * scale));
    this.renderTarget = new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: true,
      stencilBuffer: false,
    });
  }

  _initQuad() {
    const geo = new THREE.PlaneGeometry(2, 2);
    this.lensMaterial = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        tScene: { value: this.renderTarget.texture },
        uAspect: { value: window.innerWidth / window.innerHeight },
        uLensCount: { value: 0 },
        uLens0: { value: new THREE.Vector4(0, 0, 0, 0) },
        uLens1: { value: new THREE.Vector4(0, 0, 0, 0) },
        uLens2: { value: new THREE.Vector4(0, 0, 0, 0) },
        uLens3: { value: new THREE.Vector4(0, 0, 0, 0) },
        uShadow0: { value: new THREE.Vector2(0, 0) },
        uShadow1: { value: new THREE.Vector2(0, 0) },
        uShadow2: { value: new THREE.Vector2(0, 0) },
        uShadow3: { value: new THREE.Vector2(0, 0) },
        uMultiImage: { value: this.config.multiImage ? 1.0 : 0.0 },
      },
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(geo, this.lensMaterial);
    quad.frustumCulled = false;
    this.quadScene.add(quad);
  }

  setEnabled(v) { this.enabled = v && !this._failed; }
  setEducationalMode(v) {
    this.educationalMode = v;
    this.eduGroup.visible = false;
    if (!v) this._clearEduGroup();
  }

  resize() {
    if (this._failed || !this.renderTarget) return;
    const scale = this.config.renderScale;
    const w = Math.max(2, Math.floor(window.innerWidth * scale));
    const h = Math.max(2, Math.floor(window.innerHeight * scale));
    this.renderTarget.setSize(w, h);
    if (this.lensMaterial) this.lensMaterial.uniforms.uAspect.value = window.innerWidth / window.innerHeight;
  }

  // Resolve active lenses each frame from the candidate list.
  // candidates: array of objects with id + lens profile
  // objectMeshes: Map id -> Group (for world position)
  // getScaledRadius(obj), getScaledPosition(obj): scene helpers
  update(camera, candidates, objectMeshes, getScaledRadius, getScaledPosition) {
    if (this._failed || !this.enabled) { this._activeCount = 0; this._setUniforms(); return; }

    const camRight = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const camUp = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const threshold = this.config.screenThreshold;
    const resolved = [];

    for (const c of candidates) {
      const group = objectMeshes.get(c.id);
      if (!group) continue;
      // Only lens black holes that are actually VISIBLE at the current scale.
      // The scene sets group.visible based on scale-zone (±1) and focus, so a
      // galactic-center black hole does NOT lens the Observable Universe view,
      // and a distant black hole does NOT lens the Earth-surface view.
      if (!group.visible) continue;
      const worldPos = new THREE.Vector3();
      group.getWorldPosition(worldPos);
      const sp = projectToScreen(worldPos, camera);
      if (!sp.visible) continue; // behind camera / out of view

      const r = getScaledRadius(c);
      const profile = c._lensProfile;
      const aspect = window.innerWidth / window.innerHeight;

      // GATE: only activate lensing when the black hole's own render sphere is
      // resolvable on screen. At large-scale views (Observable Universe,
      // superclusters) the BH is sub-pixel, so lensing stays off and the scene
      // renders naturally. Project the render radius (not the Einstein radius).
      const renderOff = worldPos.clone().add(camRight.clone().multiplyScalar(r));
      const spRender = projectToScreen(renderOff, camera);
      const renderScreenR = Math.hypot((spRender.x - sp.x) * aspect, (spRender.y - sp.y));
      if (renderScreenR < this.config.minLensScreenRadius) continue;

      const RE = r * profile.einsteinFactor; // Einstein radius in world units
      // Project an offset point to measure the screen-space Einstein radius
      const offsetPoint = worldPos.clone().add(camRight.clone().multiplyScalar(RE));
      const spOff = projectToScreen(offsetPoint, camera);
      // Convert UV-space delta to the same SQUARE SPACE the shader uses
      // (aspectCoord = centered.x * aspect). The offset is along camRight, so
      // the horizontal UV delta must be scaled by aspect. This fixes the
      // portrait-phone bug that previously over-inflated the radius on mobile.
      const screenE = Math.hypot((spOff.x - sp.x) * aspect, (spOff.y - sp.y));
      if (!isFinite(screenE) || screenE <= 0) continue;

      if (screenE < threshold) continue;

      // Shadow radius (black holes only), also in square space
      let shadowScreen = 0;
      if (profile.isBlackHole) {
        const shadowWorld = r * profile.shadowFactor;
        const shadowOff = worldPos.clone().add(camRight.clone().multiplyScalar(shadowWorld));
        const shOff = projectToScreen(shadowOff, camera);
        shadowScreen = Math.hypot((shOff.x - sp.x) * aspect, (shOff.y - sp.y));
      }

      resolved.push({
        id: c.id,
        worldPos,
        screen: { x: sp.x, y: sp.y },
        screenE,
        shadowScreen,
        strength: profile.strength,
        isBH: profile.isBlackHole,
      });
    }

    // Keep the strongest (closest / largest screen Einstein) lenses
    resolved.sort((a, b) => b.screenE - a.screenE);
    this._activeLenses = resolved.slice(0, this.config.maxLenses);
    this._activeCount = this._activeLenses.length;
    this._setUniforms();

    if (this.educationalMode) this._updateLightPaths(camera);
  }

  _setUniforms() {
    const u = this.lensMaterial.uniforms;
    const aspect = window.innerWidth / window.innerHeight;
    const lensSlots = [u.uLens0, u.uLens1, u.uLens2, u.uLens3];
    const shadowSlots = [u.uShadow0, u.uShadow1, u.uShadow2, u.uShadow3];
    const maxE = this.config.maxScreenE;
    for (let i = 0; i < 4; i++) {
      const l = this._activeLenses[i];
      if (l) {
        // Cap the screen Einstein radius so a very close black hole cannot
        // produce a full-screen influence region (keeps lensing LOCAL).
        const cappedE = Math.min(l.screenE, maxE);
        lensSlots[i].value.set(l.screen.x, l.screen.y, cappedE, l.strength);
        shadowSlots[i].value.set(Math.min(l.shadowScreen, maxE), l.isBH ? 1.0 : 0.0);
      } else {
        lensSlots[i].value.set(0, 0, 0, 0);
        shadowSlots[i].value.set(0, 0);
      }
    }
    u.uLensCount.value = this._activeCount;
  }

  isActive() { return this._failed ? false : (this.enabled && this._activeCount > 0); }

  // Render the scene into the lensing render target (same renderer/context)
  renderSceneToTarget(scene, camera) {
    if (this._failed || !this.renderTarget) return false;
    this.renderer.setRenderTarget(this.renderTarget);
    this.renderer.clear();
    this.renderer.render(scene, camera);
    this.renderer.setRenderTarget(null);
    return true;
  }

  // Apply the lensing shader pass to the screen
  apply() {
    if (this._failed) return;
    this.renderer.render(this.quadScene, this.orthoCam);
  }

  // Render educational overlays on top of the lensed image (undistorted)
  renderOverlay(camera) {
    if (this._failed || !this.educationalMode || !this.eduGroup.visible) return;
    const prev = this.renderer.autoClear;
    this.renderer.autoClear = false;
    this.renderer.render(this.eduGroup, camera);
    this.renderer.autoClear = prev;
  }

  // ─── Educational light-path visualization ───────────────────────────────
  _clearEduGroup() {
    while (this.eduGroup.children.length) {
      const ch = this.eduGroup.children[0];
      this.eduGroup.remove(ch);
      if (ch.geometry) ch.geometry.dispose();
      if (ch.material) {
        if (ch.material.map) ch.material.map.dispose();
        ch.material.dispose();
      }
    }
  }

  _makeTextSprite(text, color) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.fillText(text, 128, 32);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
    const s = new THREE.Sprite(mat);
    s.scale.set(2.5, 0.6, 1);
    return s;
  }

  _updateLightPaths(camera) {
    this._clearEduGroup();
    // Primary black-hole lens for the educational diagram
    const bh = this._activeLenses.find(l => l.isBH);
    if (!bh) { this.eduGroup.visible = false; return; }
    this.eduGroup.visible = true;

    const L = bh.worldPos.clone();
    const C = camera.position.clone();
    const d = C.clone().sub(L).normalize();
    const dist = L.distanceTo(C);
    const Dsrc = dist * 0.7; // source plane behind the lens
    // Perpendicular basis to the view direction
    let perp = new THREE.Vector3(0, 1, 0);
    if (Math.abs(d.dot(perp)) > 0.95) perp.set(1, 0, 0);
    perp.crossVectors(d, perp).normalize();

    const lineMat = new THREE.LineBasicMaterial({ color: 0x67E8F9, transparent: true, opacity: 0.9, depthTest: false });
    // 6 illustrative light paths with different impact parameters
    const impactParams = [-0.06, -0.03, -0.012, 0.012, 0.03, 0.06];
    impactParams.forEach((bFrac) => {
      const b = bFrac * dist; // impact parameter in world units
      const source = L.clone().sub(d.clone().multiplyScalar(Dsrc)).add(perp.clone().multiplyScalar(b));
      // Quadratic Bezier: source -> control near lens (offset toward impact side) -> camera
      const ctrl = L.clone().add(perp.clone().multiplyScalar(b * 0.5));
      const curve = new THREE.QuadraticBezierCurve3(source, ctrl, C);
      const pts = curve.getPoints(48);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, lineMat);
      line.renderOrder = 999;
      this.eduGroup.add(line);
    });

    // Einstein ring (circle around lens in the plane perpendicular to view)
    const ringR = Math.max(bh.screenE * dist * 0.5, 0.5); // approximate world Einstein radius
    const ringGeo = new THREE.RingGeometry(ringR * 0.96, ringR * 1.04, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xFBBF24, side: THREE.DoubleSide, transparent: true, opacity: 0.65,
      depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(L);
    ring.lookAt(C);
    ring.renderOrder = 999;
    this.eduGroup.add(ring);

    // Labels — positioned along the view axis so they stay visible to the camera
    const srcLabel = this._makeTextSprite('BACKGROUND SOURCE', '#67E8F9');
    srcLabel.position.copy(L).sub(d.clone().multiplyScalar(Dsrc));
    srcLabel.renderOrder = 1000;
    this.eduGroup.add(srcLabel);
    const lensLabel = this._makeTextSprite('GRAVITATIONAL LENS', '#FBBF24');
    lensLabel.position.copy(L).add(perp.clone().multiplyScalar(ringR * 1.5)).add(d.clone().multiplyScalar(-ringR * 0.3));
    lensLabel.renderOrder = 1000;
    this.eduGroup.add(lensLabel);
    const obsLabel = this._makeTextSprite('OBSERVER', '#A5F3FC');
    // Place observer label in front of the camera (toward the lens), offset to the side
    obsLabel.position.copy(C).add(d.clone().multiplyScalar(-dist * 0.15)).add(perp.clone().multiplyScalar(dist * 0.08));
    obsLabel.renderOrder = 1000;
    this.eduGroup.add(obsLabel);
  }

  dispose() {
    this._clearEduGroup();
    this.scene.remove(this.eduGroup);
    if (this.renderTarget) this.renderTarget.dispose();
    if (this.lensMaterial) {
      if (this.lensMaterial.uniforms.tScene.value) this.lensMaterial.uniforms.tScene.value.dispose();
      this.lensMaterial.dispose();
    }
    this.quadScene.children.forEach(ch => { if (ch.geometry) ch.geometry.dispose(); });
  }
}