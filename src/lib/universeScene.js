import * as THREE from 'three';
import { COSMIC_OBJECTS, SCALE_ZONES } from '../data/cosmicObjects';
import { STAR_SYSTEM_OBJECTS } from '../data/starSystems';
import { EXOPLANETS } from '../data/exoplanets';
import { BLACK_HOLES } from '../data/blackHoles';
import { MILKY_WAY_OBJECTS } from '../data/milkyWay';
import { generateProceduralPlanetTexture, generateProceduralStarTexture, isStarObject, getPlanetCategory } from './proceduralTextures';
import { createMilkyWayGalaxy, updateMilkyWayFade } from './milkyWayGalaxy';
import { motionEngine, getMotionProfile } from './celestialMotionEngine';
import { cosmicEventEngine } from './cosmicEventEngine';
import { getEventType } from '../data/cosmicEventTypes';
import { CosmicEventVisual } from './cosmicEventVisuals';
import { createNebulaVolume } from './nebulaRenderer';
import { createGalaxyClusterVolume } from './galaxyClusterRenderer';
import { createStarClusterVolume } from './starClusterRenderer';
import { createSupernovaRemnantVolume } from './supernovaRemnantRenderer';
import { EXTREME_PHENOMENA } from '../data/extremePhenomena';
import { createJ1407bVolume } from './j1407bRenderer';
import { createWasp12bVolume } from './wasp12bRenderer';
import { createBoyajianStarVolume } from './boyajianStarRenderer';
import { GravitationalLensing, getLensProfile } from './gravitationalLensing';
import { createGalaxyVolume, createCosmicWebVolume } from './galaxyRenderer';
import { createStarMaterial, createAtmosphereMaterial, createCometTails, createCometNucleus } from './stellarMaterials';

// Merge all databases for rendering — existing 50+ objects + expanded Milky Way
// Deduplicate by ID so no existing object is replaced or duplicated
const _existingIds = new Set([
  ...COSMIC_OBJECTS.map(o => o.id),
  ...STAR_SYSTEM_OBJECTS.map(o => o.id),
  ...EXOPLANETS.map(o => o.id),
  ...BLACK_HOLES.map(o => o.id),
]);

const ALL_OBJECTS = [
  ...COSMIC_OBJECTS,
  ...STAR_SYSTEM_OBJECTS.filter(s => !COSMIC_OBJECTS.find(c => c.id === s.id)),
  ...EXOPLANETS.filter(e => !COSMIC_OBJECTS.find(c => c.id === e.id)),
  ...BLACK_HOLES.filter(b => !COSMIC_OBJECTS.find(c => c.id === b.id || c.name === b.name)),
  // Expanded Milky Way — only add objects not already present
  ...MILKY_WAY_OBJECTS.filter(o => !_existingIds.has(o.id)),
  ...EXTREME_PHENOMENA.filter(o => !_existingIds.has(o.id)),
];

// Milky Way sub-regions (not separate galaxies)
function isGalacticRegion(obj) {
  return /^(galactic-|spiral-arm-|orion-spur|stellar-halo)/.test(obj.id || '');
}

// ─── Orbital mechanics helpers ─────────────────────────────────────────────
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function parsePeriodDays(str) {
  if (!str) return Infinity;
  const s = String(str).toLowerCase().replace(/,/g, '');
  const m = s.match(/[\d.]+/);
  if (!m) return Infinity;
  const val = parseFloat(m[0]);
  return s.includes('year') ? val * 365 : val;
}

// PBR material properties per planet surface category
function getMaterialProps(category) {
  switch (category) {
    case 'gas_giant':   return { roughness: 0.95, metalness: 0.0 };
    case 'ice':         return { roughness: 0.3,  metalness: 0.1 };
    case 'ocean':       return { roughness: 0.25, metalness: 0.0 };
    case 'lava':        return { roughness: 0.5,  metalness: 0.4, emissive: 0.15 };
    case 'super_earth': return { roughness: 0.7,  metalness: 0.1 };
    case 'desert':      return { roughness: 0.95, metalness: 0.05 };
    case 'barren':      return { roughness: 0.9,  metalness: 0.1 };
    default:            return { roughness: 0.8,  metalness: 0.1 };
  }
}

// Canvas texture generators extracted to src/lib/canvasTextures.js
import {
  makeCanvas, canvasToTexture,
  createSunTexture, createEarthTexture, createMarsTexture, createJupiterTexture,
  createSaturnTexture, createSaturnRingTexture, createVenusTexture, createMercuryTexture,
  createMoonTexture, createNeptuneTexture, createUranusTexture, createPlutoTexture,
  createRedStarTexture, createBlueStarTexture, createYellowStarTexture, createGenericColorTexture,
  createSunGlowSprite, createGlowSprite,
} from './canvasTextures';

// ─── Universe Scene ────────────────────────────────────────────────────────────
const ZOOM_SCALE = 11;

export class UniverseScene {
  constructor(canvas, onObjectClick, onZoneChange, onHover) {
    this.canvas = canvas;
    this.onObjectClick = onObjectClick;
    this.onZoneChange = onZoneChange;
    this.onHover = onHover;

    this.clock = new THREE.Clock();
    this.zoomLevel = 0.2;
    this.currentZone = 0;
    this.targetZoom = 0.2;

    this.isDragging = false;
    this.isFreeFlight = false;
    this.lastMouse = { x: 0, y: 0 };
    this.spherical = new THREE.Spherical(10, Math.PI / 2.2, 0);
    this.targetSpherical = new THREE.Spherical(10, Math.PI / 2.2, 0);

    this.objectMeshes = new Map();
    this.objectMeshRefs = new Map(); // inner mesh/group for rotation (distinct from outer group for axial tilt)
    this.motionProfiles = new Map();
    this.glowSprites = new Map();
    this.hoveredObject = null;
    this.freeFlight = { keys: new Set() };

    this.raycaster = new THREE.Raycaster();
    this.raycaster.params.Line = { threshold: 2.5 };
    this.mouse = new THREE.Vector2();

    this.orbitData = new Map();
    this.starOrbitGroups = new Map();
    this.orbitLines = [];

    // Cosmic event visual system
    this.eventVisual = null;
    this._eventUnsub = null;

    this.cameraTarget = new THREE.Vector3(0, 0, 0);
    this.focusedObjectId = null;
    this.isAnimatingToObject = false;
    this.animationProgress = 0;
    this.animStartPos = new THREE.Vector3();
    this.animStartTarget = new THREE.Vector3();
    this.animEndPos = new THREE.Vector3();
    this.animEndTarget = new THREE.Vector3();
    this.animDuration = 1.8;

    this.init();
  }

  init() {
    const w = window.innerWidth, h = window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x03040a);

    // Camera with generous near/far to prevent clipping
    this.camera = new THREE.PerspectiveCamera(55, w / h, 0.001, 200000);
    this.camera.position.set(0, 2, 12);

    try {
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance', logarithmicDepthBuffer: true, failIfMajorPerformanceCaveat: false });
    } catch (e) {
      // Retry without antialias / high-performance hints — some browsers reject these
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, logarithmicDepthBuffer: true });
    }
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // PBR lighting — moderate ambient fill; per-star PointLights provide directional lighting
    this.scene.add(new THREE.AmbientLight(0x222244, 0.5));
    this.scene.add(new THREE.HemisphereLight(0x224488, 0x442210, 0.4));

    // Frustum culling — objects outside view are skipped by the renderer
    this.scene.matrixWorldAutoUpdate = true;

    this.isMobile = window.innerWidth < 768 || /Android|iPhone|iPad/i.test(navigator.userAgent);
    this.ALL_OBJECTS = ALL_OBJECTS;
    this.objectById = new Map(ALL_OBJECTS.map(o => [o.id, o]));
    this._timedMaterials = []; // shader materials with a uTime uniform (stars)
    this._visibleMeshes = [];
    this.buildOrbitalSystems();
    this.createStarfield();
    this.createMilkyWayGalaxy();
    this.createObjects();
    this.createOrbitVisuals();
    // Start focused on Earth. Earth orbits the Sun in the simulation, so with a
    // fixed camera target at the origin it drifted out of view within seconds
    // and the opening "EARTH" screen showed only stars.
    const earth = this.objectById.get('earth');
    if (earth) {
      const ep = this.getScaledPosition(earth);
      this.cameraTarget.set(ep.x, ep.y, ep.z);
      this.focusedObjectId = 'earth';
      // Open on Earth's day side
      const off = this._sunlitOffset('earth', this.cameraTarget, 1);
      if (off) {
        const sph = new THREE.Spherical().setFromVector3(off);
        this.spherical.theta = this.targetSpherical.theta = sph.theta;
        this.spherical.phi = this.targetSpherical.phi = sph.phi;
      }
    }
    this._initLensing();
    this.bindEvents();
    this._initEventSystem();
    this.animate();
  }

  // Build the list of lens-capable objects (black holes, galaxy clusters,
  // massive galaxies, neutron stars) once, with their lens profiles.
  _initLensing() {
    // Gravitational-lensing post-processing is TEMPORARILY DISABLED.
    // The screen-space lensing shader produced a full-screen blue portal
    // around Sagittarius A* and forced surrounding stars into concentric
    // circular patterns. The base 3D black-hole object (event horizon +
    // photon ring + accretion disk) is physically correct on its own.
    // Lensing will be reintroduced as a strictly localized effect only after
    // the base object is verified. Setting this.lensing = null makes the
    // render loop fall back to a direct, undistorted render of the scene.
    this.lensCandidates = [];
    this.lensing = null;
  }

  setEducationalLensing(on) {
    if (this.lensing) this.lensing.setEducationalMode(on);
  }

  createStarfield() {
    const addLayer = (count, minR, maxR, size) => {
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      const starColors = [[1,1,1],[1,.93,.87],[.87,.93,1],[1,1,.87],[1,.8,.8],[.7,.8,1]];
      for (let i = 0; i < count; i++) {
        const theta = Math.random()*Math.PI*2, phi = Math.acos(2*Math.random()-1);
        const r = minR + Math.random()*(maxR-minR);
        pos[i*3]=r*Math.sin(phi)*Math.cos(theta); pos[i*3+1]=r*Math.sin(phi)*Math.sin(theta); pos[i*3+2]=r*Math.cos(phi);
        const sc = starColors[Math.floor(Math.random()*starColors.length)];
        const b = 0.5+Math.random()*0.5;
        col[i*3]=sc[0]*b; col[i*3+1]=sc[1]*b; col[i*3+2]=sc[2]*b;
      }
      geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
      geo.setAttribute('color',new THREE.BufferAttribute(col,3));
      const mat = new THREE.PointsMaterial({ size, vertexColors:true, transparent:true, opacity:0.9, sizeAttenuation:false });
      this.scene.add(new THREE.Points(geo, mat));
    };
    addLayer(14000, 500, 8000, 0.7);
    addLayer(3000,  100, 500,  1.4);
    addLayer(500,   20,  100,  2.5);
  }

  // ─── Milky Way barred spiral galaxy ────────────────────────
  // Procedurally generated barred spiral: bulge, bar, 4 logarithmic arms,
  // disk, halo, dust lanes, H II clumps, central glow, and Solar marker.
  createMilkyWayGalaxy() {
    const isMobile = window.innerWidth < 768 || /Android|iPhone|iPad/i.test(navigator.userAgent);
    this.galaxyGroup = createMilkyWayGalaxy(isMobile);
    this.scene.add(this.galaxyGroup);
  }

  getProcedualTexture(id) {
    const map = {
      'sun': createSunTexture, 'earth': createEarthTexture, 'mars': createMarsTexture,
      'jupiter': createJupiterTexture, 'saturn': createSaturnTexture, 'venus': createVenusTexture,
      'mercury': createMercuryTexture, 'moon': createMoonTexture, 'uranus': createUranusTexture,
      'neptune': createNeptuneTexture, 'pluto': createPlutoTexture,
    };
    if (map[id]) return map[id]();
    return null;
  }

  createObjects() {
    this.ALL_OBJECTS.forEach(obj => {
      const group = new THREE.Group();
      group.userData = { cosmicId: obj.id, cosmicData: obj };

      const radius = this.getScaledRadius(obj);
      const pos = this.getScaledPosition(obj);
      group.position.set(pos.x, pos.y, pos.z);

      let mesh;
      if (obj.textureType === 'black_hole') {
        mesh = this.createBlackHoleMesh(obj, radius);
      } else if (obj.textureType === 'sun') {
        mesh = this.createSunMesh(obj, radius);
        const glowSprite = createSunGlowSprite(radius);
        group.add(glowSprite);
        this.glowSprites.set(obj.id + '_corona', glowSprite);
      } else if (obj.textureType && obj.textureType.startsWith('nebula')) {
        mesh = createNebulaVolume(obj, radius, this.isMobile);
      } else if (obj.textureType === 'supernova_remnant') {
        mesh = createSupernovaRemnantVolume(obj, radius, this.isMobile);
      } else if (obj.textureType === 'j1407b') {
        mesh = createJ1407bVolume(obj, radius, this.isMobile);
      } else if (obj.textureType === 'wasp12b') {
        mesh = createWasp12bVolume(obj, radius, this.isMobile);
      } else if (obj.textureType === 'boyajian_star') {
        mesh = createBoyajianStarVolume(obj, radius, this.isMobile);
      } else if (obj.textureType === 'galaxy_cluster' || obj.textureType === 'galaxy_group') {
        mesh = createGalaxyClusterVolume(obj, radius, this.isMobile);
      } else if (obj.textureType === 'supercluster' || obj.textureType === 'universe' || obj.textureType === 'large_scale') {
        // Cosmic web: galaxy nodes + filaments + voids (not a single galaxy disk)
        mesh = createCosmicWebVolume(obj, radius, this.isMobile);
      } else if (isGalacticRegion(obj)) {
        // Regions INSIDE the Milky Way (centre, bulge, arms, disk, halo) are
        // already drawn by the Milky Way model. Drawing each as its own galaxy
        // stacked bright copies on top of it, so they get an invisible
        // anchor here; the faint glow sprite below keeps them clickable.
        mesh = new THREE.Group();
      } else if (obj.textureType && obj.textureType.startsWith('galaxy')) {
        // Morphology-aware particle galaxy (spiral / barred / elliptical / irregular / edge-on)
        mesh = createGalaxyVolume(obj, radius, this.isMobile);
      } else if (obj.textureType === 'comet') {
        mesh = createCometNucleus(obj, radius);
      } else if (obj.textureType === 'cluster') {
        mesh = createStarClusterVolume(obj, radius, this.isMobile);
      } else if (obj.textureType === 'pulsar') {
        mesh = this.createPulsarMesh(obj, radius);
      } else if (obj.textureType === 'neutron_star') {
        mesh = this.createNeutronStarMesh(obj, radius);
      } else if (obj.textureType === 'magnetar') {
        mesh = this.createMagnetarMesh(obj, radius);
      } else {
        mesh = this.createPlanetMesh(obj, radius);
      }

      mesh.userData = { ...mesh.userData, cosmicId: obj.id };
      group.add(mesh);
      this.objectMeshRefs.set(obj.id, mesh);

      // ─── Axial tilt — tilt the group so the rotation axis is physically correct ──
      const profile = getMotionProfile(obj);
      this.motionProfiles.set(obj.id, profile);
      const canTilt = obj.textureType !== 'black_hole' && obj.textureType !== 'pulsar' &&
        obj.textureType !== 'neutron_star' && obj.textureType !== 'magnetar' &&
        obj.textureType !== 'sun' && !obj.textureType?.startsWith('nebula') &&
        !obj.textureType?.startsWith('galaxy') && obj.textureType !== 'cluster' &&
        !obj.textureType?.startsWith('large_scale') && obj.textureType !== 'universe' &&
        !obj.textureType?.startsWith('supercluster') &&
        obj.textureType !== 'j1407b' && obj.textureType !== 'wasp12b' &&
        obj.textureType !== 'boyajian_star' && obj.textureType !== 'comet';
      if (canTilt && profile.axialTilt && profile.axialTilt !== 0) {
        group.rotation.z = (profile.axialTilt * Math.PI) / 180;
      }

      // Local point light for stars with planets — gives proper PBR directional lighting
      const isStar = obj.textureType === 'sun' || isStarObject(obj);
      const hasPlanets = [...this.orbitData.values()].some(od => od.starId === obj.id);
      if (isStar && hasPlanets) {
        const lightColor = new THREE.Color(obj.color || '#FFF5CC');
        const intensity = obj.textureType === 'sun' ? 3.5 : 2.5;
        const starLight = new THREE.PointLight(lightColor, intensity, 0, 0); // infinite range, no decay
        if (obj.textureType === 'sun') {
          // The Sun's group is hidden in the Earth / Earth–Moon zones, and a light
          // inside a hidden group is switched off — Earth and the Moon were lit
          // only by ambient light (almost black). Keep sunlight in the scene root.
          starLight.position.copy(group.position);
          this.scene.add(starLight);
          this.sunLight = starLight;
        } else {
          group.add(starLight);
        }
      }

      // Saturn rings
      if (obj.hasRings) {
        const ringMesh = this.createSaturnRings(radius);
        group.add(ringMesh);
      }

      // Comet tails always point away from the parent star (solar wind and
      // radiation pressure), so they are attached to the outer group and do
      // not spin with the nucleus.
      if (obj.textureType === 'comet') {
        const star = this.objectById.get(obj.parentStar || 'sun');
        const starPos = star ? this.staticScaledPosition(star) : { x: 0, y: 0, z: 0 };
        const away = new THREE.Vector3(pos.x - starPos.x, pos.y - starPos.y, pos.z - starPos.z);
        if (away.lengthSq() < 1e-6) away.set(1, 0, 0);
        group.add(createCometTails(obj, radius, away, this.isMobile));
      }

      // Atmospheric rim glow — subtle halo for planets with atmospheres
      if (obj.textureType !== 'sun' && !isStarObject(obj) && obj.textureType !== 'black_hole') {
        const hasAtmosphere = obj.atmosphere && !obj.atmosphere.toLowerCase().includes('no ') &&
                              !obj.atmosphere.toLowerCase().includes('unknown');
        if (hasAtmosphere || obj.textureType === 'earth' || obj.textureType === 'venus' ||
            obj.id === 'earth' || obj.id === 'venus' || obj.id === 'jupiter' ||
            obj.id === 'saturn' || obj.id === 'uranus' || obj.id === 'neptune' ||
            (obj.inHabitableZone && obj.liquidWaterPossible)) {
          const atmoColor = obj.glowColor || obj.color || '#6BB6FF';
          // Thin Fresnel limb glow instead of a flat translucent shell.
          // Earth gets Rayleigh-blue, thick atmospheres a stronger rim.
          const isEarth = obj.id === 'earth';
          const thick = obj.id === 'venus' || obj.id === 'titan';
          const atmoGeo = new THREE.SphereGeometry(radius * (isEarth ? 1.025 : 1.03), 48, 48);
          const atmoMat = createAtmosphereMaterial(isEarth ? '#5AA9FF' : atmoColor, thick ? 1.4 : isEarth ? 1.2 : 0.8);
          const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
          atmoMesh.userData = { isAtmosphere: true };
          group.add(atmoMesh);
        }
      }

      // Glow sprite for non-sun, non-black-hole objects.
      // Black holes stay dark and compact — no outer glow halo (avoids portal look).
      if (obj.textureType !== 'sun' && obj.textureType !== 'black_hole' && obj.textureType !== 'boyajian_star') {
        const glow = createGlowSprite(obj, radius);
        // Particle galaxies / cosmic web carry their own light; the sprite is
        // kept almost invisible but still serves as the tap/click target.
        const tt = obj.textureType || '';
        if (tt.startsWith('galaxy') && tt !== 'galaxy_cluster' && tt !== 'galaxy_group') glow.material.opacity = 0.06;
        if (isGalacticRegion(obj)) { glow.material.opacity = 0.04; glow.scale.multiplyScalar(0.3); }
        if (tt === 'supercluster' || tt === 'universe' || tt === 'large_scale') glow.material.opacity = 0.0;
        if (tt === 'comet') glow.material.opacity = 0.25;
        // Compact stars: the camera flies in close, so a full-strength halo
        // washed out the whole screen and hid the beams / field lines.
        if (tt === 'pulsar' || tt === 'magnetar' || tt === 'neutron_star') glow.material.opacity = 0.12;
        group.add(glow);
        this.glowSprites.set(obj.id, glow);
      }

      group.visible = false;
      this.scene.add(group);
      this.objectMeshes.set(obj.id, group);
    });
  }

  createSunMesh(obj, radius) {
    const geo = new THREE.SphereGeometry(radius, 48, 48);
    const tex = canvasToTexture(createSunTexture());
    const mat = new THREE.MeshBasicMaterial({ map: tex }); // BasicMaterial = always full bright
    return new THREE.Mesh(geo, mat);
  }

  createPlanetMesh(obj, radius) {
    // LOD: smaller / distant objects get fewer geometry segments
    const segments = radius > 3 ? 64 : radius > 1 ? 48 : 32;
    const geo = new THREE.SphereGeometry(radius, segments, segments);
    const canvasTex = this.getProcedualTexture(obj.id);
    let mat;
    if (isStarObject(obj)) {
      // Stars: temperature colour + limb darkening + animated granulation
      mat = createStarMaterial(obj);
      this._timedMaterials.push(mat);
    } else if (canvasTex) {
      // Named solar-system body with a hand-crafted texture → PBR shading
      const tex = canvasToTexture(canvasTex);
      const cat = getPlanetCategory(obj);
      const props = getMaterialProps(cat);
      mat = new THREE.MeshStandardMaterial({ map: tex, roughness: props.roughness, metalness: props.metalness });
    } else {
      // Exoplanet — enrich with textureType hint, then generate procedural surface + PBR material
      const texHint = obj.textureType;
      let enriched = obj;
      if (texHint === 'gas_giant') {
        enriched = { ...obj, planetType: 'Gas Giant ' + (obj.planetType || '') };
      } else if (texHint === 'lava') {
        enriched = { ...obj, planetType: 'Lava ' + (obj.planetType || ''), surfaceTemp: obj.surfaceTemp || '800°C' };
      } else if (texHint === 'ice') {
        enriched = { ...obj, planetType: 'Ice ' + (obj.planetType || ''), surfaceTemp: obj.surfaceTemp || '-150°C' };
      }
      const tex = canvasToTexture(generateProceduralPlanetTexture(enriched));
      const cat = getPlanetCategory(enriched);
      const props = getMaterialProps(cat);
      const matOpts = { map: tex, roughness: props.roughness, metalness: props.metalness };
      if (props.emissive) matOpts.emissive = new THREE.Color(obj.color || '#FF4400'), matOpts.emissiveIntensity = props.emissive;
      mat = new THREE.MeshStandardMaterial(matOpts);
    }
    return new THREE.Mesh(geo, mat);
  }

  createBlackHoleMesh(obj, radius) {
    // Compact, realistic supermassive black hole:
    //   - deep black event-horizon sphere
    //   - thin warm photon ring
    //   - thin, asymmetric, warm accretion disk (no blue, no giant glow)
    // No screen-space portal, no giant glow sprite — the object stays dark and
    // compact so the surrounding Milky Way renders naturally at every scale.
    const group = new THREE.Group();
    const bhRng = mulberry32(hashSeed(obj.id || 'blackhole'));

    // Event horizon — pure black sphere
    const bhGeo = new THREE.SphereGeometry(radius, 48, 48);
    const bhMat = new THREE.MeshBasicMaterial({ color: 0x000000, depthWrite: true });
    const horizon = new THREE.Mesh(bhGeo, bhMat);
    horizon.userData = { isBlackHoleHorizon: true };
    group.add(horizon);

    // Photon ring — thin, subtle, warm-white (NOT blue)
    const photonGeo = new THREE.RingGeometry(radius * 1.05, radius * 1.12, 96);
    const photonMat = new THREE.MeshBasicMaterial({
      color: 0xFFE8C8, side: THREE.DoubleSide, transparent: true,
      depthWrite: false, opacity: 0.45, blending: THREE.AdditiveBlending,
    });
    const photonRing = new THREE.Mesh(photonGeo, photonMat);
    photonRing.rotation.x = Math.PI / 2;
    photonRing.userData = { isPhotonRing: true };
    group.add(photonRing);

    // Accretion disk — thin, warm, asymmetric (Doppler beamed), irregular
    const diskGroup = new THREE.Group();
    diskGroup.rotation.x = -Math.PI * 0.38; // ~69° tilt
    diskGroup.userData = { isAccretionDisk: true };

    // Disk texture — warm temperature gradient (white-hot → orange → red),
    // NO blue. Plus Doppler beaming and turbulence streaks for irregularity.
    const diskC = makeCanvas(512); diskC.height = 64;
    const dctx = diskC.getContext('2d');
    const dg = dctx.createLinearGradient(0, 0, 512, 0);
    dg.addColorStop(0, 'rgba(0,0,0,0)');
    dg.addColorStop(0.08, 'rgba(255,240,210,0.5)');  // Inner edge — white-hot
    dg.addColorStop(0.25, 'rgba(255,220,150,0.85)');
    dg.addColorStop(0.45, 'rgba(255,170,80,0.9)');   // Peak
    dg.addColorStop(0.7, 'rgba(230,110,40,0.6)');    // Cooling
    dg.addColorStop(0.9, 'rgba(140,40,10,0.25)');
    dg.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = dg; dctx.fillRect(0, 0, 512, 64);

    // Doppler beaming — approaching side brighter, receding dimmed
    const beamGrad = dctx.createLinearGradient(0, 0, 0, 64);
    beamGrad.addColorStop(0, 'rgba(255,240,200,0.3)');
    beamGrad.addColorStop(0.5, 'rgba(255,255,255,0)');
    beamGrad.addColorStop(1, 'rgba(0,0,0,0.2)');
    dctx.fillStyle = beamGrad; dctx.fillRect(0, 0, 512, 64);

    // Turbulence streaks — plasma filaments (irregular structure)
    dctx.strokeStyle = 'rgba(255,230,180,0.1)';
    for (let i = 0; i < 50; i++) {
      dctx.lineWidth = 0.5 + bhRng() * 1.2;
      const x = bhRng() * 512;
      dctx.beginPath(); dctx.moveTo(x, 0); dctx.lineTo(x + (bhRng() - 0.5) * 18, 64); dctx.stroke();
    }
    const diskTex = new THREE.CanvasTexture(diskC);

    // 3 thin concentric rings — compact (1.4× to 3× radius), inner spins faster
    const diskLayers = [
      { inner: 1.4, outer: 1.9, opacity: 0.8, speed: 0.7 },
      { inner: 1.9, outer: 2.4, opacity: 0.55, speed: 0.4 },
      { inner: 2.4, outer: 3.0, opacity: 0.3, speed: 0.2 },
    ];
    diskLayers.forEach((layer) => {
      const ringGeo = new THREE.RingGeometry(radius * layer.inner, radius * layer.outer, 128, 2);
      const posAttr = ringGeo.attributes.position;
      const uvAttr = ringGeo.attributes.uv;
      for (let j = 0; j < posAttr.count; j++) {
        const x = posAttr.getX(j), y = posAttr.getY(j);
        const r = Math.sqrt(x * x + y * y);
        uvAttr.setXY(j, (r - radius * layer.inner) / (radius * (layer.outer - layer.inner)), 0.5);
      }
      uvAttr.needsUpdate = true;
      const ringMat = new THREE.MeshBasicMaterial({
        map: diskTex, side: THREE.DoubleSide, transparent: true,
        depthWrite: false, opacity: layer.opacity, blending: THREE.AdditiveBlending,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.userData = { isDiskRing: true, spinSpeed: layer.speed };
      diskGroup.add(ring);
    });
    group.add(diskGroup);

    // Top arc — subtle Interstellar halo (light from far disk bent over hole)
    const arcGeo = new THREE.RingGeometry(radius * 1.12, radius * 1.4, 96, 2);
    const arcMat = new THREE.MeshBasicMaterial({
      map: diskTex, side: THREE.DoubleSide, transparent: true,
      depthWrite: false, opacity: 0.28, blending: THREE.AdditiveBlending,
    });
    const topArc = new THREE.Mesh(arcGeo, arcMat);
    topArc.rotation.x = Math.PI / 2;
    topArc.userData = { isDiskRing: true, spinSpeed: 0.5 };
    group.add(topArc);

    // NO giant lens-glow sprite — the black hole stays compact and dark.
    return group;
  }

  createGalaxyMesh(obj, radius) {
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    const c = makeCanvas(256);
    const ctx = c.getContext('2d');
    // Spiral-ish radial glow
    const g = ctx.createRadialGradient(128,128,0,128,128,128);
    const col = obj.color || '#aaaaff';
    g.addColorStop(0, col + 'ff');
    g.addColorStop(0.3, col + 'cc');
    g.addColorStop(0.6, col + '66');
    g.addColorStop(1, col + '00');
    ctx.fillStyle=g; ctx.fillRect(0,0,256,256);
    // Spiral arm hint
    ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth=3;
    for (let t=0; t<Math.PI*4; t+=0.1) {
      const r=t*15, x=128+Math.cos(t)*r, y=128+Math.sin(t)*r;
      if (t < 0.1) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshBasicMaterial({ map:tex, transparent:true, side:THREE.DoubleSide, depthWrite:false, opacity:0.9 });
    return new THREE.Mesh(geo, mat);
  }

  // ─── Pulsar mesh — small bright sphere + rotating radiation beams ───────
  createPulsarMesh(obj, radius) {
    const group = new THREE.Group();
    const rng = mulberry32(hashSeed(obj.id || 'pulsar'));

    // Neutron star core — very small, very bright
    const coreGeo = new THREE.SphereGeometry(radius * 0.5, 24, 24);
    const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(obj.color || '#A5F3FC') });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Glow sprite
    const glow = createGlowSprite(obj, radius * 1.2);
    glow.material.opacity = 0.3;
    group.add(glow);

    // Magnetic axis group (tilted from rotation axis)
    const magGroup = new THREE.Group();
    const inclination = (15 + rng() * 45) * Math.PI / 180; // 15-60° tilt
    magGroup.rotation.z = inclination;

    // Two radiation beams — cones along magnetic axis
    const beamColor = new THREE.Color(obj.glowColor || '#67E8F9');
    const beamGeo = new THREE.ConeGeometry(radius * 0.35, radius * 4, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: beamColor, transparent: true, opacity: 0.16,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    // Beams widen AWAY from the star: cone apex sits at the magnetic pole.
    const beam1 = new THREE.Mesh(beamGeo, beamMat);
    beam1.position.y = radius * 2.2;
    beam1.rotation.x = Math.PI;
    const beam2 = new THREE.Mesh(beamGeo, beamMat);
    beam2.position.y = -radius * 2.2;
    magGroup.add(beam1, beam2);

    // Magnetic field lines — dipole shape
    const fieldMat = new THREE.LineBasicMaterial({ color: 0x6B7280, transparent: true, opacity: 0.2 });
    for (let r0 = 0.3; r0 <= 0.7; r0 += 0.2) {
      for (const phi of [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]) {
        const pts = [];
        for (let theta = 0.2; theta < Math.PI - 0.2; theta += 0.1) {
          const r = r0 * radius * Math.sin(theta) * Math.sin(theta);
          pts.push(new THREE.Vector3(
            r * Math.sin(theta) * Math.cos(phi),
            r * Math.cos(theta),
            r * Math.sin(theta) * Math.sin(phi)
          ));
        }
        if (pts.length > 1) {
          const geo = new THREE.BufferGeometry().setFromPoints(pts);
          magGroup.add(new THREE.Line(geo, fieldMat));
        }
      }
    }

    group.add(magGroup);
    group.userData = { isPulsar: true, magGroup, spinSpeed: 0.5 + rng() * 1.5 };
    return group;
  }

  // ─── Neutron star mesh — small bright sphere with subtle glow ──────────
  createNeutronStarMesh(obj, radius) {
    const group = new THREE.Group();

    // Core — small bright sphere
    const coreGeo = new THREE.SphereGeometry(radius * 0.5, 24, 24);
    const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(obj.color || '#DBEAFE') });
    group.add(new THREE.Mesh(coreGeo, coreMat));

    // Thermal glow — slightly larger
    const glow = createGlowSprite(obj, radius * 1.8);
    group.add(glow);

    group.userData = { isNeutronStar: true, spinSpeed: 0.1 };
    return group;
  }

  // ─── Magnetar mesh — small reddish sphere with strong field lines ──────
  createMagnetarMesh(obj, radius) {
    const group = new THREE.Group();
    const rng = mulberry32(hashSeed(obj.id || 'magnetar'));

    // Core — small bright reddish sphere
    const coreGeo = new THREE.SphereGeometry(radius * 0.5, 24, 24);
    const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(obj.color || '#EF4444') });
    group.add(new THREE.Mesh(coreGeo, coreMat));

    // Strong glow
    const glow = createGlowSprite(obj, radius * 2.5);
    group.add(glow);

    // Strong magnetic field lines — more prominent than pulsar
    const magGroup = new THREE.Group();
    const inclination = (20 + rng() * 40) * Math.PI / 180;
    magGroup.rotation.z = inclination;

    const fieldMat = new THREE.LineBasicMaterial({ color: 0xEF4444, transparent: true, opacity: 0.3 });
    for (let r0 = 0.25; r0 <= 0.9; r0 += 0.16) {
      for (const phi of [0, Math.PI / 3, 2 * Math.PI / 3, Math.PI, 4 * Math.PI / 3, 5 * Math.PI / 3]) {
        const pts = [];
        for (let theta = 0.15; theta < Math.PI - 0.15; theta += 0.08) {
          const r = r0 * radius * Math.sin(theta) * Math.sin(theta);
          pts.push(new THREE.Vector3(
            r * Math.sin(theta) * Math.cos(phi),
            r * Math.cos(theta),
            r * Math.sin(theta) * Math.sin(phi)
          ));
        }
        if (pts.length > 1) {
          const geo = new THREE.BufferGeometry().setFromPoints(pts);
          magGroup.add(new THREE.Line(geo, fieldMat));
        }
      }
    }
    group.add(magGroup);

    group.userData = { isMagnetar: true, magGroup, spinSpeed: 0.15 + rng() * 0.2 };
    return group;
  }

  createSaturnRings(radius) {
    const inner = radius * 1.25, outer = radius * 2.6;
    const geo = new THREE.RingGeometry(inner, outer, 128, 4);
    // Fix UVs for gradient texture
    const posAttr = geo.attributes.position;
    const uvAttr = geo.attributes.uv;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i), y = posAttr.getY(i);
      const r = Math.sqrt(x*x + y*y);
      uvAttr.setXY(i, (r - inner) / (outer - inner), 0.5);
    }
    uvAttr.needsUpdate = true;
    const tex = canvasToTexture(createSaturnRingTexture());
    const mat = new THREE.MeshBasicMaterial({ map:tex, side:THREE.DoubleSide, transparent:true, depthWrite:false, opacity:0.92 });
    const ring = new THREE.Mesh(geo, mat);
    // Rings lie in the planet's equatorial plane. The outer group already
    // carries the axial tilt (Saturn 26.7°), so no extra tilt here — the
    // old extra 76° rotation made the rings cross the planet at a wrong angle.
    ring.rotation.x = Math.PI / 2;
    return ring;
  }

  getScaledRadius(obj) {
    const scales = [0.8, 2.5, 7, 14, 22, 38, 52, 62, 78, 115, 170, 240];
    return obj.radius * (scales[obj.scaleZone] || 1);
  }

  staticScaledPosition(obj) {
    const scales = [0.8, 2.5, 7, 14, 22, 38, 52, 62, 78, 115, 170, 240];
    const s = scales[obj.scaleZone] || 1;
    return { x: obj.position.x * s, y: obj.position.y * s, z: obj.position.z * s };
  }

  getScaledPosition(obj) {
    const od = this.orbitData.get(obj.id);
    if (od) {
      const star = this.objectById.get(od.starId);
      const starPos = star ? this.staticScaledPosition(star) : { x: 0, y: 0, z: 0 };
      const ecc = od.eccentricity || 0;
      const semiMinor = od.radius * Math.sqrt(1 - ecc * ecc);
      const xr = od.radius * Math.cos(od.angle);
      const zr = semiMinor * Math.sin(od.angle);
      const y = zr * Math.sin(od.inclination);
      const z = zr * Math.cos(od.inclination);
      return { x: starPos.x + xr, y: starPos.y + y, z: starPos.z + z };
    }
    return this.staticScaledPosition(obj);
  }

  // Computes the distance to the nearest neighbouring star — used to cap orbit sizes
  // so that no planetary system overlaps another.
  // IMPORTANT: excludes the star's own planets (children with parentStar === starId)
  // — those are not neighbours, they orbit this star.
  getNearestNeighborDistance(starId) {
    const star = this.objectById.get(starId);
    if (!star) return Infinity;
    const myPos = this.staticScaledPosition(star);
    let minDist = Infinity;
    this.ALL_OBJECTS.forEach(o => {
      if (o.id === starId) return;
      if (o.parentStar === starId) return; // own children are not neighbours
      if (o.scaleZone !== star.scaleZone) return;
      const sp = this.staticScaledPosition(o);
      const d = Math.hypot(sp.x - myPos.x, sp.y - myPos.y, sp.z - myPos.z);
      if (d < minDist) minDist = d;
    });
    return minDist;
  }

  // Builds real orbital paths for every planet around its parent star:
  // increasing radii (no overlap), Keplerian-ish speed, slight inclination.
  buildOrbitalSystems() {
    const byStar = new Map();
    this.ALL_OBJECTS.forEach(obj => {
      if (!obj.parentStar) return;
      if (!byStar.has(obj.parentStar)) byStar.set(obj.parentStar, []);
      byStar.get(obj.parentStar).push(obj);
    });

    byStar.forEach((planets, starId) => {
      const star = this.objectById.get(starId);
      if (!star) return;
      const starRadius = this.getScaledRadius(star);
      const ordered = [...planets].sort((a, b) => parsePeriodDays(a.orbitalPeriod) - parsePeriodDays(b.orbitalPeriod));
      // Cap orbit radius to 40% of nearest-neighbour distance — prevents system overlap
      const neighborDist = this.getNearestNeighborDistance(starId);
      const maxOrbitRadius = neighborDist * 0.4;

      let cursor = starRadius * 3.5;
      ordered.forEach(p => {
        const pRadius = this.getScaledRadius(p);
        cursor += pRadius * 2 + starRadius * 0.8;
        // Clamp to prevent overlap with neighbouring systems
        cursor = Math.min(cursor, maxOrbitRadius - pRadius * 1.5);
        const rng = mulberry32(hashSeed(p.id));
        const speed = (0.3 / Math.sqrt(cursor)) * (0.85 + rng() * 0.3);
        const inclination = (rng() - 0.5) * 0.5;
        const phase = rng() * Math.PI * 2;
        const eccentricity = rng() * 0.12; // 0–12% eccentricity — stable elliptical orbits
        // Real orbital period in days (from data) — used by the simulation clock for physically accurate motion
        const periodDays = parsePeriodDays(p.orbitalPeriod) || (2 * Math.PI * cursor / speed);
        this.orbitData.set(p.id, { starId, radius: cursor, speed, inclination, phase, angle: phase, eccentricity, periodDays });
        cursor += pRadius * 2 + starRadius * 0.6;
      });
    });
  }

  // Draws translucent orbital paths + a habitable-zone ring for every star system
  createOrbitVisuals() {
    const starIds = new Set([...this.orbitData.values()].map(od => od.starId));
    starIds.forEach(starId => {
      const star = this.objectById.get(starId);
      if (!star) return;
      const starPos = this.staticScaledPosition(star);
      const orbitGroup = new THREE.Group();
      orbitGroup.position.set(starPos.x, starPos.y, starPos.z);
      orbitGroup.visible = false;

      const children = [...this.orbitData.entries()].filter(([, od]) => od.starId === starId);

      // Habitable zone ring — spans from innermost to outermost habitable planet orbit
      const habitablePlanets = children.filter(([id]) => {
        const p = this.objectById.get(id);
        return p?.inHabitableZone;
      });
      const radii = children.map(([, od]) => od.radius);

      if (habitablePlanets.length > 0) {
        const hzRadii = habitablePlanets.map(([id]) => this.orbitData.get(id)?.radius || 0).filter(Boolean);
        const hzInner = Math.min(...hzRadii) * 0.85;
        const hzOuter = Math.max(...hzRadii) * 1.15;

        // Create canvas gradient for HZ ring
        const hzCanvas = document.createElement('canvas');
        hzCanvas.width = 256; hzCanvas.height = 16;
        const hzCtx = hzCanvas.getContext('2d');
        const hzGrad = hzCtx.createLinearGradient(0, 0, 256, 0);
        hzGrad.addColorStop(0, 'rgba(74,222,128,0)');
        hzGrad.addColorStop(0.25, 'rgba(74,222,128,0.18)');
        hzGrad.addColorStop(0.5, 'rgba(134,239,172,0.28)');
        hzGrad.addColorStop(0.75, 'rgba(74,222,128,0.18)');
        hzGrad.addColorStop(1, 'rgba(74,222,128,0)');
        hzCtx.fillStyle = hzGrad; hzCtx.fillRect(0, 0, 256, 16);
        const hzTex = new THREE.CanvasTexture(hzCanvas);

        const hzGeo = new THREE.RingGeometry(hzInner, hzOuter, 96, 2);
        // Remap UVs
        const posAttr = hzGeo.attributes.position;
        const uvAttr = hzGeo.attributes.uv;
        for (let i = 0; i < posAttr.count; i++) {
          const x = posAttr.getX(i), y = posAttr.getY(i);
          const r = Math.sqrt(x * x + y * y);
          uvAttr.setXY(i, (r - hzInner) / (hzOuter - hzInner), 0.5);
        }
        uvAttr.needsUpdate = true;

        const hzMat = new THREE.MeshBasicMaterial({ map: hzTex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
        const hzRing = new THREE.Mesh(hzGeo, hzMat);
        hzRing.rotation.x = Math.PI / 2;
        orbitGroup.add(hzRing);
      }

      // Orbit path lines — dashed appearance via segment skipping
      children.forEach(([planetId, od]) => {
        const segments = 120;
        const ecc = od.eccentricity || 0;
        const semiMinor = od.radius * Math.sqrt(1 - ecc * ecc);
        const pts = [];
        for (let i = 0; i <= segments; i++) {
          const a = (i / segments) * Math.PI * 2;
          const xr = od.radius * Math.cos(a);
          const zr = semiMinor * Math.sin(a);
          const y = zr * Math.sin(od.inclination);
          const z = zr * Math.cos(od.inclination);
          pts.push(new THREE.Vector3(xr, y, z));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const planet = this.objectById.get(planetId);
        const isHZ = planet?.inHabitableZone;
        const color = isHZ ? 0x4ADE80 : 0x60A5FA;
        const opacity = isHZ ? 0.45 : 0.22;
        const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
        const line = new THREE.LineLoop(geo, mat);
        line.userData.cosmicId = planetId;
        orbitGroup.add(line);
        this.orbitLines.push(line);
      });

      this.scene.add(orbitGroup);
      this.starOrbitGroups.set(starId, orbitGroup);
    });
  }

  getZoomForZone(zoneId) {
    const zone = SCALE_ZONES.find(z => z.id === zoneId);
    return zone ? (zone.minZoom + zone.maxZoom) / 2 : 0;
  }

  getCurrentZone() {
    // When focused on an object (via flyToObject), the zone reflects that object's scale
    // — not the raw zoom level, which may be high to frame a large system.
    if (this.focusedObjectId) {
      const obj = this.objectById.get(this.focusedObjectId);
      if (obj) return obj.scaleZone;
    }
    for (const zone of SCALE_ZONES) {
      if (this.zoomLevel >= zone.minZoom && this.zoomLevel < zone.maxZoom) return zone.id;
    }
    return 11;
  }

  getCameraDistance() {
    const minDist = 4, maxDist = 60000;
    const t = this.zoomLevel / ZOOM_SCALE;
    return minDist * Math.pow(maxDist / minDist, t);
  }

  // Inverse of getCameraDistance — converts a desired camera distance to a zoom level.
  // Used by flyToObject so the spherical camera maintains the correct distance after animation.
  getZoomForDistance(dist) {
    const minDist = 4, maxDist = 60000;
    const t = Math.log(dist / minDist) / Math.log(maxDist / minDist);
    return Math.max(0, Math.min(ZOOM_SCALE, t * ZOOM_SCALE));
  }

  updateObjectVisibility() {
    const zone = this.getCurrentZone();
    const meshes = [];
    this.ALL_OBJECTS.forEach(obj => {
      const group = this.objectMeshes.get(obj.id);
      if (!group) return;
      let visible = Math.abs(obj.scaleZone - zone) <= 1;
      // Always show the focused object and its planetary system (children)
      if (this.focusedObjectId) {
        if (obj.id === this.focusedObjectId) visible = true;
        if (obj.parentStar === this.focusedObjectId) visible = true;
      }
      group.visible = visible;
      if (visible) group.children.forEach(ch => { if (ch.isMesh || ch.isPoints || ch.isSprite) meshes.push(ch); });
      const orbitGroup = this.starOrbitGroups.get(obj.id);
      if (orbitGroup) orbitGroup.visible = visible;
    });
    this._visibleMeshes = meshes;
    // Galaxy visibility — visible from Nearby Stars through Neighboring Galaxies
    if (this.galaxyGroup) {
      this.galaxyGroup.visible = (zone >= 4 && zone <= 8);
    }
    if (zone !== this.currentZone) {
      this.currentZone = zone;
      this.onZoneChange && this.onZoneChange(zone);
    }
  }

  updateLabelPositions() {
    const labels = [];
    const w = window.innerWidth, h = window.innerHeight;
    const camPos = this.camera.position;
    this.ALL_OBJECTS.forEach(obj => {
      const group = this.objectMeshes.get(obj.id);
      if (!group || !group.visible) { labels.push({ id: obj.id, visible: false }); return; }
      const worldPos = new THREE.Vector3();
      group.getWorldPosition(worldPos);
      const dist = camPos.distanceTo(worldPos);
      worldPos.project(this.camera);
      const x = (worldPos.x * 0.5 + 0.5) * w;
      const y = (-worldPos.y * 0.5 + 0.5) * h;
      const visible = worldPos.z < 1 && x > 0 && x < w && y > 0 && y < h;
      // Carry the object itself so the label overlay never has to search the
      // databases again on every render.
      labels.push({ id: obj.id, x, y, visible, name: obj.name, type: obj.type, dist, obj });
    });
    // Collision avoidance — closer labels take priority, overlapping ones are hidden
    const cellSize = 70;
    const occupied = new Set();
    labels
      .filter(l => l.visible)
      .sort((a, b) => a.dist - b.dist)
      .forEach(l => {
        const cx = Math.floor(l.x / cellSize);
        const cy = Math.floor(l.y / cellSize);
        const key = `${cx},${cy}`;
        if (occupied.has(key)) { l.visible = false; }
        else { occupied.add(key); }
      });
    return labels;
  }

  animate() {
    this.animationId = requestAnimationFrame(this.animate.bind(this));
    // A full-screen 2D view (Solar System / Observatory) is open: skip the
    // whole 3D frame so the device is not rendering two scenes at once.
    if (this.paused) { this.clock.getDelta(); return; }
    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();

    this.zoomLevel += (this.targetZoom - this.zoomLevel) * 0.08;

    // Star granulation evolves slowly in real time (visual only)
    for (let i = 0; i < this._timedMaterials.length; i++) {
      this._timedMaterials[i].uniforms.uTime.value = elapsed;
    }

    if (this.isAnimatingToObject) {
      this.animationProgress += delta / this.animDuration;
      if (this.animationProgress >= 1) {
        this.animationProgress = 1;
        this.isAnimatingToObject = false;
        if (this.objectMeshRefs.get(this.focusedObjectId)?.userData?.isJ1407b) {
          this.zoomLevel = this.targetZoom;
        }
      }
      const t = this.easeInOutCubic(this.animationProgress);
      this.camera.position.lerpVectors(this.animStartPos, this.animEndPos, t);
      this.cameraTarget.lerpVectors(this.animStartTarget, this.animEndTarget, t);
      this.camera.lookAt(this.cameraTarget);
      const rel = this.camera.position.clone().sub(this.cameraTarget);
      this.spherical.setFromVector3(rel);
      this.targetSpherical.copy(this.spherical);
    } else if (!this.isFreeFlight) {
      this.spherical.phi += (this.targetSpherical.phi - this.spherical.phi) * 0.1;
      this.spherical.theta += (this.targetSpherical.theta - this.spherical.theta) * 0.1;
      const dist = this.getCameraDistance();
      this.spherical.radius += (dist - this.spherical.radius) * 0.08;
      // Clamp radius so camera stays outside the smallest object
      this.spherical.radius = Math.max(this.spherical.radius, 0.5);
      const camPos = new THREE.Vector3().setFromSpherical(this.spherical);
      this.camera.position.copy(camPos.add(this.cameraTarget));
      this.camera.lookAt(this.cameraTarget);
    } else {
      this.updateFreeFlight(delta);
    }

    // Animate sun glow — fade corona when camera is close so it never covers the screen
    const sunCorona = this.glowSprites.get('sun_corona');
    if (sunCorona) {
      const sunGroup = this.objectMeshes.get('sun');
      if (sunGroup) {
        const sunPos = new THREE.Vector3();
        sunGroup.getWorldPosition(sunPos);
        const camDistToSun = this.camera.position.distanceTo(sunPos);
        const sunRadius = this.getScaledRadius(this.objectById.get('sun'));
        // Fade the corona opacity as camera approaches the Sun surface
        const fadeStart = sunRadius * 30;
        const fadeEnd = sunRadius * 5;
        const fade = Math.max(0, Math.min(1, (camDistToSun - fadeEnd) / (fadeStart - fadeEnd)));
        sunCorona.material.opacity = (0.7 + Math.sin(elapsed * 1.3) * 0.15) * fade;
      }
    }

    // Slow galaxy rotation — ambient motion, gives the galaxy life.
    // Respects simulation pause state.
    if (this.galaxyGroup && this.galaxyGroup.visible && !motionEngine.isPaused) {
      this.galaxyGroup.rotation.y += delta * 0.004;
    }
    // Camera inside a nebula / supernova remnant (e.g. looking at the Crab
    // Pulsar at the heart of the Crab Nebula): fade the surrounding gas so it
    // doesn't white-out the screen. Outside the cloud nothing changes.
    if (!this._volumeIds) {
      this._volumeIds = this.ALL_OBJECTS
        .filter(o => (o.textureType || '').startsWith('nebula') || o.textureType === 'supernova_remnant')
        .map(o => o.id);
    }
    for (const vid of this._volumeIds) {
      const g = this.objectMeshes.get(vid);
      if (!g || !g.visible) continue;
      const extent = this.getScaledRadius(this.objectById.get(vid)) * 2.5;
      const d = this.camera.position.distanceTo(g.position);
      const t = Math.min(1, Math.max(0, (d - extent * 0.3) / (extent * 0.9)));
      const fade = 0.1 + 0.9 * t * t * (3 - 2 * t);
      if (g.userData._lastFade !== undefined && Math.abs(g.userData._lastFade - fade) < 0.005) continue;
      g.userData._lastFade = fade;
      g.traverse(c => {
        const m = c.material;
        if (!m) return;
        if (m.uniforms && m.uniforms.uFade) m.uniforms.uFade.value = fade;
        else if (c.isSprite) {
          if (c.userData.baseOpacity === undefined) c.userData.baseOpacity = m.opacity;
          m.opacity = c.userData.baseOpacity * fade;
        }
      });
    }

    // Galaxy glow/marker pulsation — visual effect, continues even when paused
    if (this.galaxyGroup && this.galaxyGroup.visible) {
      updateMilkyWayFade(this.galaxyGroup, this.camera);
      this.galaxyGroup.children.forEach(child => {
        if (child.userData?.isSolarMarker) {
          child.material.opacity = 0.6 + Math.sin(elapsed * 1.5) * 0.25;
        }
        if (child.userData?.isGalaxyGlow) {
          child.material.opacity = (0.7 + Math.sin(elapsed * 0.8) * 0.08) * (child.userData.fade ?? 1);
        }
      });
    }

    // Advance orbital motion — every planet continuously orbits its star.
    // Uses the shared simulation clock: angle is absolute from simTime,
    // so motion automatically pauses when the engine is paused (simTime frozen).
    const simTime = motionEngine.getTime();
    this.orbitData.forEach((od, planetId) => {
      if (od.periodDays) {
        od.angle = (simTime / od.periodDays) * Math.PI * 2 + od.phase;
      } else {
        od.angle += delta * od.speed; // fallback for objects without real period
      }
      const group = this.objectMeshes.get(planetId);
      if (group) {
        const pos = this.getScaledPosition({ id: planetId });
        group.position.set(pos.x, pos.y, pos.z);
      }
    });

    // Follow the focused object while it orbits: shift the camera target (and
    // the fly-to destination) by however far the object moved this frame.
    // Without this every planet and moon slid out of view after a few seconds.
    const followId = this.focusedObjectId && this.orbitData.has(this.focusedObjectId) ? this.focusedObjectId : null;
    if (followId) {
      const g = this.objectMeshes.get(followId);
      if (g) {
        if (this._followId !== followId || !this._followPrev) {
          this._followId = followId;
          this._followPrev = g.position.clone();
          // Snap onto the object's current position (the orbit may have
          // advanced since the target was computed, e.g. at start-up).
          if (this.isAnimatingToObject) {
            const fix = g.position.clone().sub(this.animEndTarget);
            this.animEndTarget.add(fix);
            this.animEndPos.add(fix);
          } else {
            const fix = g.position.clone().sub(this.cameraTarget);
            this.cameraTarget.add(fix);
            this.camera.position.add(fix);
          }
        } else {
          const d = g.position.clone().sub(this._followPrev);
          if (this.isAnimatingToObject) {
            this.animEndTarget.add(d);
            this.animEndPos.add(d);
          } else {
            this.cameraTarget.add(d);
            // Move the camera in the same frame too (the spherical camera is
            // positioned before orbits advance; on slow phones the lag was large)
            this.camera.position.add(d);
            // Co-rotate the view with the orbit so the lit side stays in view
            const star = this.objectMeshes.get(this.orbitData.get(followId).starId);
            if (star && !this.isFreeFlight) {
              const a0 = Math.atan2(this._followPrev.x - star.position.x, this._followPrev.z - star.position.z);
              const a1 = Math.atan2(g.position.x - star.position.x, g.position.z - star.position.z);
              let da = a1 - a0;
              if (da > Math.PI) da -= Math.PI * 2;
              if (da < -Math.PI) da += Math.PI * 2;
              this.spherical.theta += da;
              this.targetSpherical.theta += da;
            }
          }
          this._followPrev.copy(g.position);
        }
      }
    } else {
      this._followId = null;
      this._followPrev = null;
    }

    // Rotation — uses the shared simulation clock for physically accurate rotation periods.
    // Rotation is applied to the inner mesh (not the outer group) so axial tilt is preserved.
    // Motion automatically pauses when the engine is paused (simTime frozen).
    this.ALL_OBJECTS.forEach(obj => {
      const group = this.objectMeshes.get(obj.id);
      if (!group || !group.visible) return;
      const mesh = this.objectMeshRefs.get(obj.id);
      const profile = this.motionProfiles.get(obj.id);
      if (mesh && profile && profile.rotationPeriodDays > 0) {
        // Absolute rotation from simulation time — physically accurate
        mesh.rotation.y = motionEngine.getRotationAngle(profile.rotationPeriodDays, profile.direction);
      }
    });

    // Animate all black hole accretion disks — inner rings spin faster (Keplerian shear).
    // Respects simulation pause state.
    if (!motionEngine.isPaused) {
      this.ALL_OBJECTS.forEach(obj => {
        if (obj.textureType !== 'black_hole') return;
        const bhGroup = this.objectMeshes.get(obj.id);
        if (bhGroup && bhGroup.visible) {
          bhGroup.traverse(child => {
            if (child.userData?.isDiskRing) {
              child.rotation.z += delta * (child.userData.spinSpeed || 0.3);
            }
            if (child.userData?.isPhotonRing) {
              child.material.opacity = 0.9 + Math.sin(elapsed * 3) * 0.1;
            }
          });
        }
      });

      // Animate pulsar and magnetar beams — rotate magnetic axis around rotation axis.
      // magGroup lives on the inner mesh (objectMeshRefs); the outer group's
      // userData only holds the cosmic id, so the old lookup never spun them.
      this.ALL_OBJECTS.forEach(obj => {
        if (obj.textureType !== 'pulsar' && obj.textureType !== 'magnetar') return;
        const group = this.objectMeshes.get(obj.id);
        const inner = this.objectMeshRefs.get(obj.id);
        const ud = inner?.userData;
        if (group && group.visible && ud?.magGroup) {
          ud.magGroup.rotation.y += delta * (ud.spinSpeed || 0.5);
        }
      });

      // Particle galaxies — slow differential-looking spin of the disk
      this.ALL_OBJECTS.forEach(obj => {
        const tt = obj.textureType || '';
        if (!tt.startsWith('galaxy') && tt !== 'supercluster' && tt !== 'universe' && tt !== 'large_scale') return;
        const group = this.objectMeshes.get(obj.id);
        if (!group || !group.visible) return;
        const ud = this.objectMeshRefs.get(obj.id)?.userData;
        if (ud?.isGalaxyVolume && ud.disk) ud.disk.rotation.y += delta * ud.spin;
        else if (ud?.isCosmicWeb) this.objectMeshRefs.get(obj.id).rotation.y += delta * ud.spin;
      });

      // Animate neutron star subtle rotation
      this.ALL_OBJECTS.forEach(obj => {
        if (obj.textureType !== 'neutron_star') return;
        const group = this.objectMeshes.get(obj.id);
        if (group && group.visible) {
          const mesh = this.objectMeshRefs.get(obj.id);
          if (mesh) mesh.rotation.y += delta * 0.3;
        }
      });

      // Slow ambient rotation for volumetric nebulae and galaxy clusters
      this.ALL_OBJECTS.forEach(obj => {
        if (!obj.textureType) return;
        const isNebula = obj.textureType.startsWith('nebula');
        const isCluster = obj.textureType === 'galaxy_cluster' || obj.textureType === 'galaxy_group';
        if (!isNebula && !isCluster) return;
        const group = this.objectMeshes.get(obj.id);
        if (group && group.visible) {
          group.rotation.y += delta * 0.015;
        }
      });
    }

    // ─── Supernova Remnant animation — expansion + LOD + pulsar beams ──────
    // SNRs are EXPANDING structures (not rotating). The group scale grows
    // slowly with the simulation clock — imperceptible at 1× speed, clearly
    // visible at 1,000,000× speed. Pulsar beams rotate if a pulsar is present.
    // LOD toggles layer visibility based on camera distance to the remnant.
    this.ALL_OBJECTS.forEach(obj => {
      if (obj.textureType !== 'supernova_remnant') return;
      const group = this.objectMeshes.get(obj.id);
      if (!group || !group.visible) return;
      // The SNR renderer's userData (layers, morphology, etc.) lives on the
      // inner mesh (objectMeshRefs), not the outer positioning group.
      const snrMesh = this.objectMeshRefs.get(obj.id);
      const ud = snrMesh?.userData;
      if (!ud?.isSupernovaRemnant) return;
      const L = ud.layers;

      // Expansion — slow radial growth driven by the shared simulation clock
      if (!motionEngine.isPaused) {
        const simTime = motionEngine.getTime();
        const expansion = Math.min(1.5, simTime * ud.expansionRate);
        snrMesh.scale.setScalar(1 + expansion);
      }

      // Pulsar beam rotation — compact object's magnetic axis spins
      if (ud.hasPulsar && L.compactObject?.userData?.isPulsar && !motionEngine.isPaused) {
        L.compactObject.userData.magGroup.rotation.y += delta * (L.compactObject.userData.spinSpeed || 0.5);
      }

      // LOD — 4 levels based on camera distance / remnant extent
      const worldPos = new THREE.Vector3();
      group.getWorldPosition(worldPos);
      const distRatio = this.camera.position.distanceTo(worldPos) / ud.extent;
      if (distRatio > 12) {
        // LOD 0 — extreme distance: faint glow only
        L.glow.visible = true; L.shockFront.visible = false;
        L.ejecta.visible = false; L.filaments.visible = false;
        L.plasma.visible = false; L.compactObject.visible = false;
      } else if (distRatio > 6) {
        // LOD 1 — galactic scale: shell structure + glow
        L.glow.visible = true; L.shockFront.visible = true;
        L.ejecta.visible = false; L.filaments.visible = false;
        L.plasma.visible = false; L.compactObject.visible = false;
      } else if (distRatio > 2.5) {
        // LOD 2 — remnant scale: full shell + ejecta + filaments + plasma
        L.glow.visible = false; L.shockFront.visible = true;
        L.ejecta.visible = true; L.filaments.visible = true;
        L.plasma.visible = true; L.compactObject.visible = false;
      } else {
        // LOD 3 — close exploration: all layers + compact object
        L.glow.visible = false; L.shockFront.visible = true;
        L.ejecta.visible = true; L.filaments.visible = true;
        L.plasma.visible = true; L.compactObject.visible = true;
      }
    });

    // ─── Extreme phenomena animation ──────────────────────────────────────
    // J1407b: differential ring rotation (Keplerian — inner bands faster)
    // WASP-12b: tail always points away from host star (Roche lobe overflow)
    // Boyajian's Star: dust cloud orbits + brightness tracking
    if (!motionEngine.isPaused) {
      this.ALL_OBJECTS.forEach(obj => {
        const group = this.objectMeshes.get(obj.id);
        if (!group || !group.visible) return;
        const mesh = this.objectMeshRefs.get(obj.id);
        const ud = mesh?.userData;
        if (!ud) return;

        if (ud.isJ1407b) {
          // GPU orbital motion — just advance the time uniform
          if (ud.ringParticleMat) ud.ringParticleMat.uniforms.uTime.value += delta;
          if (ud.planet) ud.planet.rotation.y += delta * 0.03;
          // Planet's shadow on the rings always points away from the host star.
          // The companion orbits, so the strip is re-aimed every frame.
          if (ud.shadowMesh && ud.ringGroup) {
            const star = this.objectById.get(obj.parentStar);
            if (star) {
              const sp = this.getScaledPosition(star);
              const planetWorld = new THREE.Vector3();
              mesh.getWorldPosition(planetWorld);
              ud.ringGroup.updateWorldMatrix(true, false);
              const toStar = new THREE.Vector3(
                sp.x - planetWorld.x,
                sp.y - planetWorld.y,
                sp.z - planetWorld.z
              ).normalize();
              const toStarLocal = toStar.transformDirection(
                new THREE.Matrix4().copy(ud.ringGroup.matrixWorld).invert()
              );
              // Strip's long axis is +X: aim it opposite the star, in the ring plane
              ud.shadowMesh.rotation.y = Math.atan2(toStarLocal.z, -toStarLocal.x);
            }
          }
        }

        else if (ud.isWasp12b) {
          // Rotate tail to always point away from host star
          const star = this.objectById.get(obj.parentStar);
          if (star) {
            const starPos = this.getScaledPosition(star);
            const planetPos = this.getScaledPosition(obj);
            const dx = planetPos.x - starPos.x;
            const dz = planetPos.z - starPos.z;
            mesh.rotation.y = Math.atan2(dz, dx);
          }
          if (ud.planet) ud.planet.rotation.y += delta * 0.1;
        }

        else if (ud.isBoyajianStar) {
          // Orbit dust clouds around the star
          const elapsed = this.clock.getElapsedTime();
          ud.dustClouds.forEach(cloud => {
            const angle = cloud.userData.phase + elapsed * cloud.userData.speed;
            cloud.position.x = Math.cos(angle) * cloud.userData.orbitRadius;
            cloud.position.y = Math.sin(angle) * cloud.userData.orbitRadius * 0.3;
            cloud.position.z = Math.sin(angle) * cloud.userData.orbitRadius * Math.cos(cloud.userData.inclination);
          });
          // Compute brightness — clouds between star and camera reduce it
          const starWorld = new THREE.Vector3();
          ud.star.getWorldPosition(starWorld);
          const camDir = new THREE.Vector3().subVectors(this.camera.position, starWorld).normalize();
          let occlusion = 0;
          ud.dustClouds.forEach(cloud => {
            const cloudWorld = new THREE.Vector3();
            cloud.getWorldPosition(cloudWorld);
            const toCloud = new THREE.Vector3().subVectors(cloudWorld, starWorld);
            const dist = toCloud.length();
            toCloud.normalize();
            const dot = toCloud.dot(camDir);
            if (dot > 0.85 && dist < this.getScaledRadius(obj) * 8) {
              occlusion += (dot - 0.85) / 0.15 * 0.25 * cloud.material.opacity;
            }
          });
          ud.brightness = Math.max(0.4, 1 - occlusion);
          if (ud.star) ud.star.rotation.y += delta * 0.08;
        }
      });
    }

    // Dynamic near/far plane — prevents clipping at all zoom levels
    const camDist = this.camera.position.distanceTo(this.cameraTarget);
    this.camera.near = Math.max(0.0005, camDist * 0.0008);
    this.camera.far = camDist * 200 + 300000;
    this.camera.updateProjectionMatrix();

    // ─── Update cosmic event visual ──────────────────────────────────────
    if (this.eventVisual && cosmicEventEngine.isEventActive()) {
      const ev = cosmicEventEngine.getActiveEvent();
      if (ev) this.eventVisual.update(ev.progress, delta);
    }

    this.updateObjectVisibility();
    // Label projection + the React state update it triggers is the most
    // expensive part of a frame (one projection per object, then a re-render
    // of the whole overlay). Run it at ~16 fps instead of 60 — labels still
    // follow the camera smoothly and the UI stops stuttering on mobile.
    const nowMs = performance.now();
    if (!this._lastLabelAt || nowMs - this._lastLabelAt >= 60) {
      this._lastLabelAt = nowMs;
      const labelData = this.updateLabelPositions();
      this.onHover && this.onHover(this.hoveredObject, labelData);
    }

    // Gravitational lensing post-processing — only active when a massive
    // object is near enough to produce a visible Einstein radius. Reuses
    // the existing renderer/context (no second WebGL context). When no lens
    // is active, render directly to screen at full quality/performance.
    if (this.lensing) {
      this.lensing.update(this.camera, this.lensCandidates, this.objectMeshes, this.getScaledRadius.bind(this), this.getScaledPosition.bind(this));
      if (this.lensing.isActive() && this.lensing.renderSceneToTarget(this.scene, this.camera)) {
        this.lensing.apply();
        this.lensing.renderOverlay(this.camera);
      } else {
        this.renderer.render(this.scene, this.camera);
        this.lensing.renderOverlay(this.camera);
      }
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  easeInOutCubic(t) {
    return t < 0.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  }

  // ─── Cosmic event system ────────────────────────────────────────────────
  _initEventSystem() {
    this._eventUnsub = cosmicEventEngine.subscribe((event, type) => {
      if (type === 'start' && event) {
        this._startEventVisual(event);
      } else if (type === 'stop') {
        this._stopEventVisual();
      } else if (type === 'complete') {
        // Visual stays until stopEvent clears it
      }
    });
  }

  _startEventVisual(event) {
    // Clean up any existing visual
    this._stopEventVisual();

    const def = getEventType(event.eventType);
    if (!def) return;
    const group = this.objectMeshes.get(event.sourceObjectId);
    if (!group) return;

    const obj = this.objectById.get(event.sourceObjectId);
    if (!obj) return;

    const radius = this.getScaledRadius(obj);
    this.eventVisual = new CosmicEventVisual(def, group, obj, this.scene, radius);

    // Camera follow — smoothly focus on the event source
    if (event.cameraFollow) {
      this.flyToObject(obj);
    }
  }

  _stopEventVisual() {
    if (this.eventVisual) {
      this.eventVisual.dispose();
      this.eventVisual = null;
    }
  }

  updateFreeFlight(delta) {
    const speed = this.getCameraDistance() * 0.5;
    const dir = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(0,1,0);
    this.camera.getWorldDirection(dir);
    right.crossVectors(dir, up).normalize();
    const k = this.freeFlight.keys;
    const move = new THREE.Vector3();
    if (k.has('w')||k.has('arrowup')) move.addScaledVector(dir, speed*delta);
    if (k.has('s')||k.has('arrowdown')) move.addScaledVector(dir, -speed*delta);
    if (k.has('a')||k.has('arrowleft')) move.addScaledVector(right, -speed*delta);
    if (k.has('d')||k.has('arrowright')) move.addScaledVector(right, speed*delta);
    if (k.has('q')) move.addScaledVector(up, speed*delta);
    if (k.has('e')) move.addScaledVector(up, -speed*delta);

    // Collision detection — prevent flying inside any visible object
    const newCamPos = this.camera.position.clone().add(move);
    let blocked = false;
    for (const [id, group] of this.objectMeshes) {
      if (!group.visible) continue;
      const obj = this.objectById.get(id);
      if (!obj) continue;
      const objPos = this.getScaledPosition(obj);
      const objRadius = this.getScaledRadius(obj);
      const distToObj = newCamPos.distanceTo(new THREE.Vector3(objPos.x, objPos.y, objPos.z));
      // Stop the camera at 1.5× the object's radius — never enters the surface
      if (distToObj < objRadius * 1.5) { blocked = true; break; }
    }
    if (!blocked) this.camera.position.copy(newCamPos);
  }

  flyToObject(obj) {
    // Only objects that actually exist in the 3D scene can be framed. Moons,
    // comets and other small bodies live in the 2D Solar System explorer —
    // flying to them used to send the camera millions of units into empty space.
    if (!obj || !this.objectMeshes.has(obj.id)) return false;
    const pos = this.getScaledPosition(obj);
    const targetPos = new THREE.Vector3(pos.x, pos.y, pos.z);
    const radius = this.getScaledRadius(obj);
    // If this is a star with its own planetary system, frame the whole system
    const systemOrbits = [...this.orbitData.values()].filter(od => od.starId === obj.id);
    let viewDist;
    let ringDirection;
    if (systemOrbits.length > 0) {
      const maxOrbitRadius = Math.max(...systemOrbits.map(od => od.radius));
      viewDist = Math.max(maxOrbitRadius * 1.8, radius * 5, 4);
    } else if (obj.textureType === 'black_hole') {
      // Black hole — frame the full accretion disk (4.5× radius) + lensing halo (5× radius)
      viewDist = Math.max(radius * 7, 4);
    } else if (obj.textureType === 'pulsar' || obj.textureType === 'neutron_star' || obj.textureType === 'magnetar') {
      // Pulsar / neutron star / magnetar — get close enough to see beams and field lines
      viewDist = Math.max(radius * 3.5, 3);
    } else if (obj.textureType && obj.textureType.startsWith('nebula')) {
      // Nebula — volumetric cloud extends to ~2.5× radius; frame the full extent
      viewDist = Math.max(radius * 8, 20);
    } else if (obj.textureType === 'supernova_remnant') {
      // Supernova remnant — 5-layer volume extends to ~2.5× radius; frame full structure
      viewDist = Math.max(radius * 8, 20);
    } else if (obj.textureType === 'j1407b') {
      const { ringExtent = radius * 12, ringGroup } = this.objectMeshRefs.get(obj.id)?.userData ?? {};
      const elevation = THREE.MathUtils.degToRad(28);
      const rise = Math.sin(elevation);
      const depth = Math.cos(elevation);
      ringDirection = new THREE.Vector3(0, rise, depth);
      if (ringGroup) ringDirection.applyQuaternion(ringGroup.getWorldQuaternion(new THREE.Quaternion()));

      // A circle seen obliquely needs room for both its width and its nearer edge.
      const verticalSlope = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * 0.86;
      const horizontalSlope = verticalSlope * this.camera.aspect;
      const widthDistance = ringExtent * Math.hypot(depth, 1 / horizontalSlope);
      const heightDistance = ringExtent * (depth + rise / verticalSlope);
      viewDist = Math.max(widthDistance, heightDistance, 12);
    } else if (obj.textureType === 'wasp12b') {
      // WASP-12b — planet + atmospheric escape tail extends to ~5× radius
      viewDist = Math.max(radius * 10, 15);
    } else if (obj.textureType === 'boyajian_star') {
      // Boyajian's Star — star + dust clouds extend to ~4× radius
      viewDist = Math.max(radius * 5, 8);
    } else if (obj.textureType === 'galaxy_cluster' || obj.textureType === 'galaxy_group') {
      // Galaxy cluster — 3D distribution extends to ~1.5× radius; frame all galaxies
      viewDist = Math.max(radius * 6, 20);
    } else if (obj.textureType === 'cluster') {
      // Star cluster — individual stars extend to ~2.2× radius
      viewDist = Math.max(radius * 5.5, 8);
    } else if (obj.textureType === 'supercluster' || obj.textureType === 'universe' || obj.textureType === 'large_scale') {
      // Cosmic web — get inside the structure so filaments and voids read clearly
      viewDist = Math.max(radius * 2.2, 6);
    } else if (obj.textureType && obj.textureType.startsWith('galaxy')) {
      // Particle galaxy — disk fills most of the screen
      viewDist = Math.max(radius * 2.4, 4);
    } else if (obj.textureType === 'comet') {
      // Comet — frame nucleus, coma and the start of the tails
      viewDist = Math.max(radius * 30, 4);
    } else {
      // Ensure camera stays well outside the object surface — never enters it
      viewDist = Math.max(radius * 4.5, 2);
    }
    // Planets and moons: look from the star's side so we see the lit hemisphere.
    const offset = ringDirection
      ? ringDirection.multiplyScalar(viewDist)
      : this._sunlitOffset(obj.id, targetPos, viewDist * 1.27)
        ?? new THREE.Vector3(viewDist * 0.7, viewDist * 0.35, viewDist);
    this.animStartPos.copy(this.camera.position);
    this.animStartTarget.copy(this.cameraTarget);
    this.animEndTarget.copy(targetPos);
    this.animEndPos.copy(targetPos).add(offset);
    this.animationProgress = 0;
    this.isAnimatingToObject = true;
    this.focusedObjectId = obj.id;
    // Set zoom to match the desired camera distance — prevents the spherical
    // camera from drifting away from the framed position after animation ends.
    this.targetZoom = this.getZoomForDistance(viewDist);
    return true;
  }

  // Camera offset pointing mostly toward the object's parent star.
  _sunlitOffset(objId, objPos, dist) {
    const od = this.orbitData.get(objId);
    if (!od) return null;
    const starGroup = this.objectMeshes.get(od.starId);
    if (!starGroup) return null;
    const toStar = starGroup.position.clone().sub(objPos);
    if (toStar.lengthSq() < 1e-9) return null;
    toStar.normalize();
    const side = new THREE.Vector3(0, 1, 0).cross(toStar);
    if (side.lengthSq() < 1e-9) side.set(1, 0, 0);
    side.normalize();
    return toStar.multiplyScalar(0.75)
      .add(side.multiplyScalar(0.55))
      .add(new THREE.Vector3(0, 0.3, 0))
      .normalize()
      .multiplyScalar(dist);
  }

  bindEvents() {
    this._bMD = this.onMouseDown.bind(this);
    this._bMM = this.onMouseMove.bind(this);
    this._bMU = this.onMouseUp.bind(this);
    this._bW  = this.onWheel.bind(this);
    this._bCL = this.onCanvasClick.bind(this);
    this._bTS = this.onTouchStart.bind(this);
    this._bTM = this.onTouchMove.bind(this);
    this._bTE = this.onTouchEnd.bind(this);
    this._bR  = this.onResize.bind(this);
    this._bKD = (e) => this.freeFlight.keys.add(e.key.toLowerCase());
    this._bKU = (e) => this.freeFlight.keys.delete(e.key.toLowerCase());
    // GPU context can be dropped (phone backgrounded, memory pressure).
    // preventDefault lets the browser restore it; three.js rebuilds resources.
    this._bCtxLost = (e) => { e.preventDefault(); this._ctxLost = true; this.paused = true; };
    this._bCtxRestored = () => { this._ctxLost = false; this.setPaused(false); };
    this.canvas.addEventListener('webglcontextlost', this._bCtxLost);
    this.canvas.addEventListener('webglcontextrestored', this._bCtxRestored);
    this.canvas.addEventListener('mousedown', this._bMD);
    this.canvas.addEventListener('mousemove', this._bMM);
    this.canvas.addEventListener('mouseup', this._bMU);
    this.canvas.addEventListener('wheel', this._bW, { passive: false });
    this.canvas.addEventListener('click', this._bCL);
    this.canvas.addEventListener('touchstart', this._bTS, { passive: false });
    this.canvas.addEventListener('touchmove', this._bTM, { passive: false });
    this.canvas.addEventListener('touchend', this._bTE);
    window.addEventListener('resize', this._bR);
    window.addEventListener('keydown', this._bKD);
    window.addEventListener('keyup', this._bKU);
  }

  onMouseDown(e) {
    this.isDragging = false;
    this.lastMouse.x = e.clientX; this.lastMouse.y = e.clientY;
    this._mouseDownPos = { x: e.clientX, y: e.clientY };
  }

  onMouseMove(e) {
    const dx = e.clientX - this.lastMouse.x, dy = e.clientY - this.lastMouse.y;
    if (e.buttons === 1 && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
      this.isDragging = true;
      if (this.isFreeFlight) {
        this.camera.rotation.y -= dx * 0.003;
        this.camera.rotation.x -= dy * 0.003;
      } else {
        this.targetSpherical.theta -= dx * 0.005;
        this.targetSpherical.phi = Math.max(0.15, Math.min(Math.PI - 0.15, this.targetSpherical.phi - dy * 0.005));
        this.isAnimatingToObject = false;
      }
    }
    this.lastMouse.x = e.clientX; this.lastMouse.y = e.clientY;
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    this.detectHover();
  }

  onMouseUp() { this.isDragging = false; }

  detectHover() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const meshes = this._visibleMeshes.slice();
    this.orbitLines.forEach(line => { if (line.parent && line.parent.visible) meshes.push(line); });
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) {
      let o = hits[0].object;
      while (o.parent && !o.userData.cosmicId) o = o.parent;
      if (!o.userData.cosmicId && o.parent) o = o.parent;
      const id = o.userData.cosmicId;
      if (id && id !== this.hoveredObject) { this.hoveredObject = id; this.canvas.style.cursor = 'pointer'; }
    } else {
      if (this.hoveredObject) { this.hoveredObject = null; this.canvas.style.cursor = this.isFreeFlight ? 'crosshair' : 'grab'; }
    }
  }

  onCanvasClick(e) {
    const dist = Math.hypot(e.clientX-(this._mouseDownPos?.x||0), e.clientY-(this._mouseDownPos?.y||0));
    if (dist > 8) return;
    this.mouse.x = (e.clientX/window.innerWidth)*2-1;
    this.mouse.y = -(e.clientY/window.innerHeight)*2+1;
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const meshes = this._visibleMeshes.slice();
    this.orbitLines.forEach(line => { if (line.parent && line.parent.visible) meshes.push(line); });
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) {
      let o = hits[0].object;
      while (o.parent && !o.userData.cosmicId) o = o.parent;
      if (!o.userData.cosmicId && o.parent) o = o.parent;
      const id = o.userData.cosmicId;
      if (id) {
        const cosmicObj = this.objectById.get(id);
        if (cosmicObj) { this.flyToObject(cosmicObj); this.onObjectClick && this.onObjectClick(cosmicObj); }
      }
    }
  }

  onWheel(e) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.18 : -0.18;
    this.targetZoom = Math.max(0, Math.min(ZOOM_SCALE, this.targetZoom + delta));
    this.isAnimatingToObject = false;
    this.focusedObjectId = null; // user takes manual control — release focus
  }

  _lastTouchDist = 0;
  onTouchStart(e) {
    e.preventDefault();
    if (e.touches.length === 2) {
      this._lastTouchDist = Math.hypot(e.touches[1].clientX-e.touches[0].clientX, e.touches[1].clientY-e.touches[0].clientY);
    } else {
      this.lastMouse.x = e.touches[0].clientX; this.lastMouse.y = e.touches[0].clientY;
      this._mouseDownPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  }
  onTouchMove(e) {
    e.preventDefault();
    if (e.touches.length === 2) {
      const dist = Math.hypot(e.touches[1].clientX-e.touches[0].clientX, e.touches[1].clientY-e.touches[0].clientY);
      this.targetZoom = Math.max(0, Math.min(ZOOM_SCALE, this.targetZoom + (this._lastTouchDist-dist)*0.01));
      this._lastTouchDist = dist; this.isAnimatingToObject = false; this.focusedObjectId = null;
    } else if (e.touches.length === 1) {
      const dx = e.touches[0].clientX-this.lastMouse.x, dy = e.touches[0].clientY-this.lastMouse.y;
      this.targetSpherical.theta -= dx*0.007;
      this.targetSpherical.phi = Math.max(0.15, Math.min(Math.PI-0.15, this.targetSpherical.phi - dy*0.007));
      this.isDragging = true; this.isAnimatingToObject = false;
      this.lastMouse.x = e.touches[0].clientX; this.lastMouse.y = e.touches[0].clientY;
    }
  }
  onTouchEnd(e) {
    if (!this.isDragging && e.changedTouches.length === 1) {
      const t = e.changedTouches[0];
      if (Math.hypot(t.clientX-(this._mouseDownPos?.x||0), t.clientY-(this._mouseDownPos?.y||0)) < 15) {
        this.onCanvasClick({ clientX: t.clientX, clientY: t.clientY });
      }
    }
    this.isDragging = false;
  }

  onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.lensing) this.lensing.resize();
  }

  setFreeFlight(enabled) { this.isFreeFlight = enabled; this.canvas.style.cursor = enabled ? 'crosshair' : 'grab'; }

  // Stop rendering while a full-screen 2D view covers the scene.
  setPaused(paused) {
    // While the GPU context is lost, never resume rendering.
    this.paused = !!paused || !!this._ctxLost;
    if (!this.paused) this.clock.getDelta(); // discard time spent paused
  }

  dispose() {
    cancelAnimationFrame(this.animationId);
    this._stopEventVisual();
    if (this._eventUnsub) this._eventUnsub();
    if (this.lensing) { this.lensing.dispose(); this.lensing = null; }
    this.canvas.removeEventListener('webglcontextlost', this._bCtxLost);
    this.canvas.removeEventListener('webglcontextrestored', this._bCtxRestored);
    this.canvas.removeEventListener('mousedown', this._bMD);
    this.canvas.removeEventListener('mousemove', this._bMM);
    this.canvas.removeEventListener('mouseup', this._bMU);
    this.canvas.removeEventListener('wheel', this._bW);
    this.canvas.removeEventListener('click', this._bCL);
    this.canvas.removeEventListener('touchstart', this._bTS);
    this.canvas.removeEventListener('touchmove', this._bTM);
    this.canvas.removeEventListener('touchend', this._bTE);
    window.removeEventListener('resize', this._bR);
    window.removeEventListener('keydown', this._bKD);
    window.removeEventListener('keyup', this._bKU);
    // Dispose all geometries, materials, and textures to prevent memory leaks
    this.objectMeshes.forEach(group => {
      group.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (child.material.map) child.material.map.dispose();
          child.material.dispose();
        }
      });
    });
    this.starOrbitGroups.forEach(group => {
      group.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
    });
    // Dispose galaxy — geometries, materials, and textures
    if (this.galaxyGroup) {
      this.galaxyGroup.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (child.material.map) child.material.map.dispose();
          child.material.dispose();
        }
      });
    }
    this.renderer.dispose();
    // Force-release the WebGL context so the browser can reclaim it —
    // prevents "Error creating WebGL context" when the component remounts.
    const gl = this.renderer.getContext();
    if (gl && gl.getExtension('WEBGL_lose_context')) {
      gl.getExtension('WEBGL_lose_context').loseContext();
    }
  }
}