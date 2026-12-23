import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import { Play, Pause, RotateCcw, Eye, EyeOff } from 'lucide-react';

/**
 * Interactive 3D Pulsar Visualizer with Lighthouse Effect
 * Shows: rotating neutron star, magnetic axis, radiation beams, magnetic field lines
 * Demonstrates why a pulsar appears to pulse (beam sweeps through observer's line of sight)
 * Mobile-optimized: small canvas, limited geometry, simple materials
 */
export default function PulsarVisualizer({ object, onPulse }) {
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rotGroupRef = useRef(null);
  const magGroupRef = useRef(null);
  const beam1Ref = useRef(null);
  const beam2Ref = useRef(null);
  const fieldLineRef = useRef(null);
  const animIdRef = useRef(null);
  const clockRef = useRef(new THREE.Clock());
  const pulseActiveRef = useRef(false);
  const lastPulseTimeRef = useRef(0);

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [inclination, setInclination] = useState(30); // degrees — magnetic axis tilt
  const [showBeams, setShowBeams] = useState(true);
  const [showFieldLines, setShowFieldLines] = useState(true);
  const [timeAccel, setTimeAccel] = useState(1);

  // Calculate display period and time acceleration from real rotation period
  const periodMs = object?.rotationPeriodMs;
  const realPeriodSec = periodMs ? periodMs / 1000 : 1.337; // default to ~1.3s
  // Clamp display period to 0.5–4 seconds for visibility
  const displayPeriod = Math.max(0.5, Math.min(4, realPeriodSec));
  // timeAccel = real/display — <1 means slowed down, >1 means sped up
  const calculatedTimeAccel = realPeriodSec / displayPeriod;
  const isSlowed = calculatedTimeAccel < 0.9;
  const isSpedUp = calculatedTimeAccel > 1.1;
  const slowDownFactor = isSlowed ? Math.round(1 / calculatedTimeAccel) : 0;

  // Initialize Three.js scene
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.innerWidth < 768;
    const size = isMobile ? 240 : 300;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(2, 1.5, 4);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: 'default' });
    } catch (e) {
      return;
    }
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    // Ambient light
    scene.add(new THREE.AmbientLight(0x333355, 0.5));

    // ─── Neutron star — small bright sphere ───────────────────────────
    const starGeo = new THREE.SphereGeometry(0.25, isMobile ? 16 : 24, isMobile ? 16 : 24);
    const starColor = new THREE.Color(object?.color || '#A5F3FC');
    const starMat = new THREE.MeshBasicMaterial({ color: starColor });
    const star = new THREE.Mesh(starGeo, starMat);

    // Inner glow sprite
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 128; glowCanvas.height = 128;
    const gctx = glowCanvas.getContext('2d');
    const grad = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(165,243,252,0.8)');
    grad.addColorStop(0.3, 'rgba(103,232,249,0.4)');
    grad.addColorStop(0.7, 'rgba(14,116,144,0.1)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 128, 128);
    const glowTex = new THREE.CanvasTexture(glowCanvas);
    const glowMat = new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(1.2, 1.2, 1);

    // ─── Magnetic axis group (tilted from rotation axis) ──────────────
    const magGroup = new THREE.Group();
    magGroup.add(star);
    magGroup.add(glow);

    // ─── Radiation beams — two cones along magnetic axis ─────────────
    const beamGeo = new THREE.ConeGeometry(0.06, 2.5, isMobile ? 12 : 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(object?.glowColor || '#67E8F9'),
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beam1 = new THREE.Mesh(beamGeo, beamMat);
    beam1.position.y = 1.4;
    const beam2 = new THREE.Mesh(beamGeo, beamMat);
    beam2.position.y = -1.4;
    beam2.rotation.x = Math.PI;
    magGroup.add(beam1, beam2);
    beam1Ref.current = beam1;
    beam2Ref.current = beam2;

    // ─── Magnetic field lines — dipole shape ──────────────────────────
    const fieldLineGroup = new THREE.Group();
    const fieldMat = new THREE.LineBasicMaterial({
      color: 0x6B7280,
      transparent: true,
      opacity: 0.25,
    });
    // Create dipole field lines: r = r₀ * sin²(θ)
    for (let r0 = 0.4; r0 <= 0.9; r0 += 0.16) {
      for (const phi of [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]) {
        const pts = [];
        for (let theta = 0.15; theta < Math.PI - 0.15; theta += 0.08) {
          const r = r0 * Math.sin(theta) * Math.sin(theta);
          const x = r * Math.sin(theta) * Math.cos(phi);
          const y = r * Math.cos(theta);
          const z = r * Math.sin(theta) * Math.sin(phi);
          pts.push(new THREE.Vector3(x, y, z));
        }
        if (pts.length > 1) {
          const geo = new THREE.BufferGeometry().setFromPoints(pts);
          fieldLineGroup.add(new THREE.Line(geo, fieldMat));
        }
      }
    }
    magGroup.add(fieldLineGroup);
    fieldLineRef.current = fieldLineGroup;

    // ─── Rotation axis group (vertical Y) ──────────────────────────────
    const rotGroup = new THREE.Group();
    rotGroup.add(magGroup);
    scene.add(rotGroup);
    rotGroupRef.current = rotGroup;
    magGroupRef.current = magGroup;

    // Set initial magnetic inclination
    magGroup.rotation.z = (inclination * Math.PI) / 180;

    // ─── Observer line of sight indicator ─────────────────────────────
    const obsMat = new THREE.LineDashedMaterial({ color: 0x4B5563, dashSize: 0.15, gapSize: 0.1, transparent: true, opacity: 0.4 });
    const obsGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(2, 1.5, 4), // towards camera/observer
    ]);
    const obsLine = new THREE.Line(obsGeo, obsMat);
    obsLine.computeLineDistances();
    scene.add(obsLine);

    // Rotation axis indicator (subtle vertical line)
    const axisMat = new THREE.LineBasicMaterial({ color: 0x374151, transparent: true, opacity: 0.3 });
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -1.5, 0),
      new THREE.Vector3(0, 1.5, 0),
    ]);
    scene.add(new THREE.Line(axisGeo, axisMat));

    // Animation loop
    const animate = () => {
      animIdRef.current = requestAnimationFrame(animate);
      const delta = clockRef.current.getDelta();
      const elapsed = clockRef.current.getElapsedTime();

      if (playingRef.current) {
        // Rotation speed: one full rotation per displayPeriod
        const rotSpeed = (2 * Math.PI) / displayPeriod;
        rotGroup.rotation.y += rotSpeed * delta * speedRef.current;
      }

      // Pulse detection: check if beam1 direction aligns with observer
      beam1Ref.current.updateMatrixWorld();
      const beamDir = new THREE.Vector3(0, 1, 0);
      beamDir.applyQuaternion(beam1Ref.current.getWorldQuaternion(new THREE.Quaternion()));
      beamDir.normalize();

      const obsDir = new THREE.Vector3(2, 1.5, 4).normalize();
      const angle = beamDir.angleTo(obsDir);

      // Pulse when beam crosses observer line of sight (angle < threshold)
      if (angle < 0.25 && !pulseActiveRef.current) {
        pulseActiveRef.current = true;
        lastPulseTimeRef.current = elapsed;
        if (onPulseRef.current) onPulseRef.current(elapsed);
      } else if (angle > 0.4) {
        pulseActiveRef.current = false;
      }

      // Beam opacity pulse — brighter when pointing at observer
      const beamOpacity = showBeamsRef.current ? (0.25 + Math.max(0, 0.4 - angle) * 1.5) : 0;
      beam1Ref.current.material.opacity = beamOpacity;
      beam2Ref.current.material.opacity = beamOpacity;

      // Field line visibility
      if (fieldLineRef.current) {
        fieldLineRef.current.visible = showFieldLinesRef.current;
      }

      // Star subtle pulse
      const pulseGlow = 1 + Math.sin(elapsed * 3) * 0.05;
      glow.scale.set(1.2 * pulseGlow, 1.2 * pulseGlow, 1);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animIdRef.current);
      scene.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (child.material.map) child.material.map.dispose();
          child.material.dispose();
        }
      });
      glowTex.dispose();
      renderer.dispose();
      const gl = renderer.getContext();
      if (gl && gl.getExtension('WEBGL_lose_context')) {
        gl.getExtension('WEBGL_lose_context').loseContext();
      }
    };
  }, [object?.id]);

  // Refs for animation loop to access current state without re-init
  const playingRef = useRef(playing);
  const speedRef = useRef(speed);
  const showBeamsRef = useRef(showBeams);
  const showFieldLinesRef = useRef(showFieldLines);
  const onPulseRef = useRef(onPulse);

  useEffect(() => { playingRef.current = playing; }, [playing]);
  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { showBeamsRef.current = showBeams; }, [showBeams]);
  useEffect(() => { showFieldLinesRef.current = showFieldLines; }, [showFieldLines]);
  useEffect(() => { onPulseRef.current = onPulse; }, [onPulse]);

  // Update magnetic inclination when slider changes
  useEffect(() => {
    if (magGroupRef.current) {
      magGroupRef.current.rotation.z = (inclination * Math.PI) / 180;
    }
  }, [inclination]);

  useEffect(() => { setTimeAccel(calculatedTimeAccel); }, [calculatedTimeAccel]);

  const handleReset = useCallback(() => {
    if (rotGroupRef.current) rotGroupRef.current.rotation.y = 0;
    setSpeed(1.0);
    setInclination(30);
    setPlaying(true);
  }, []);

  const isMobile = window.innerWidth < 768;
  const isMagnetar = object?.category === 'magnetar';

  return (
    <div className="space-y-3">
      {/* 3D Canvas */}
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          className="rounded-xl"
          style={{ width: isMobile ? 240 : 300, height: isMobile ? 240 : 300 }}
        />
      </div>

      {/* Time acceleration notice */}
      {(isSlowed || isSpedUp) && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2 text-center">
          <p className="text-amber-400 text-xs font-medium">
            {isSlowed
              ? `⏱️ Time acceleration: 1/${slowDownFactor}× (slowed for visibility)`
              : `⏱️ Time acceleration: ${calculatedTimeAccel.toFixed(1)}× (sped up for visibility)`}
          </p>
          <p className="text-slate-500 text-xs mt-0.5">
            Real period: {object?.rotationPeriod || 'Data unavailable'}
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => setPlaying(p => !p)}
          className="glass-panel rounded-full w-10 h-10 flex items-center justify-center hover:bg-white/10 transition-all"
          title={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause className="w-4 h-4 text-blue-400" /> : <Play className="w-4 h-4 text-blue-400" />}
        </button>
        <button
          onClick={handleReset}
          className="glass-panel rounded-full w-10 h-10 flex items-center justify-center hover:bg-white/10 transition-all"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" />
        </button>
        <button
          onClick={() => setShowBeams(b => !b)}
          className={`glass-panel rounded-full w-10 h-10 flex items-center justify-center transition-all ${showBeams ? 'bg-blue-500/20' : ''}`}
          title={showBeams ? 'Hide beams' : 'Show beams'}
        >
          {showBeams ? <Eye className="w-4 h-4 text-blue-400" /> : <EyeOff className="w-4 h-4 text-slate-500" />}
        </button>
        <button
          onClick={() => setShowFieldLines(b => !b)}
          className={`glass-panel rounded-full w-10 h-10 flex items-center justify-center transition-all ${showFieldLines ? 'bg-violet-500/20' : ''}`}
          title={showFieldLines ? 'Hide field lines' : 'Show field lines'}
        >
          <span className="text-xs">🧲</span>
        </button>
      </div>

      {/* Speed slider */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-slate-400 text-xs">Rotation Speed</label>
          <span className="text-white text-xs font-medium">{speed.toFixed(1)}×</span>
        </div>
        <input
          type="range"
          min="0.1"
          max="3"
          step="0.1"
          value={speed}
          onChange={e => setSpeed(parseFloat(e.target.value))}
          className="w-full h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer accent-blue-500"
        />
      </div>

      {/* Magnetic inclination slider */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-slate-400 text-xs">Magnetic Axis Tilt</label>
          <span className="text-white text-xs font-medium">{inclination}°</span>
        </div>
        <input
          type="range"
          min="0"
          max="90"
          step="5"
          value={inclination}
          onChange={e => setInclination(parseInt(e.target.value))}
          className="w-full h-1.5 bg-slate-700 rounded-full appearance-none cursor-pointer accent-violet-500"
        />
        <p className="text-slate-500 text-xs mt-1">
          {inclination === 0
            ? 'Aligned axes — no pulsation observed (beam never crosses observer)'
            : inclination === 90
            ? 'Perpendicular axes — maximum pulsation effect'
            : 'Misaligned axes — lighthouse effect produces pulses'}
        </p>
      </div>

      {/* Lighthouse effect explanation */}
      <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-3 space-y-1.5">
        <p className="text-blue-400 text-xs font-heading font-bold tracking-wide">💡 LIGHTHOUSE EFFECT</p>
        <p className="text-slate-300 text-xs leading-relaxed">
          The magnetic axis is tilted {inclination}° from the rotation axis. As the neutron star spins,
          the radiation beams sweep through space like a lighthouse. When a beam crosses the observer's
          line of sight, a <span className="text-blue-400 font-medium">pulse is detected</span>.
          Between pulses, the beam points away and <span className="text-slate-500">no signal is seen</span>.
        </p>
        {inclination === 0 && (
          <p className="text-amber-400 text-xs font-medium">
            ⚠️ With aligned axes, the beam never crosses the observer — this star would NOT be seen as a pulsar.
          </p>
        )}
      </div>
    </div>
  );
}