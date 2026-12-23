import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, Play, Pause, RotateCcw, ChevronRight, Atom, Layers, Info, Zap, Clock, Weight, Star } from 'lucide-react';
import { StellarEvolutionScene } from '../../lib/stellarEvolutionVisuals';
import { stellarEvolutionEngine } from '../../lib/stellarEvolutionEngine';
import { MASS_PRESETS, TIME_SCALES, METALLICITY_OPTIONS, ROTATION_OPTIONS,
  FUSION_SEQUENCES, getEvolutionPath,
} from '../../data/stellarEvolutionStages';

export default function StellarEvolutionPanel({ sourceObject, onClose, lang = 'uz' }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const [state, setState] = useState(stellarEvolutionEngine.state);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [interiorMode, setInteriorMode] = useState(false);
  const isMobile = window.innerWidth < 768;

  const uz = lang === 'uz';

  // ─── Initialize scene ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!canvasRef.current || sceneRef.current) return;

    if (sourceObject) {
      stellarEvolutionEngine.initFromObject(sourceObject);
    }

    const scene = new StellarEvolutionScene(canvasRef.current);
    sceneRef.current = scene;

    const unsub = stellarEvolutionEngine.subscribe((newState, event) => {
      setState({ ...newState });
      if (event === 'stage' || event === 'init' || event === 'reset') {
        scene.setStage(newState.currentStageId, newState.localProgress, newState.stellarMass);
      }
    });

    scene.setStage(stellarEvolutionEngine.state.currentStageId, 0, stellarEvolutionEngine.state.stellarMass);

    return () => {
      unsub();
      scene.dispose();
      sceneRef.current = null;
    };
  }, [sourceObject]);

  // ─── Interior mode toggle ──────────────────────────────────────────────────
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.setInteriorMode(interiorMode);
    }
  }, [interiorMode]);

  // ─── Controls ───────────────────────────────────────────────────────────────
  const handlePlayPause = useCallback(() => stellarEvolutionEngine.togglePause(), []);
  const handleReset = useCallback(() => stellarEvolutionEngine.reset(), []);
  const handleProgress = useCallback((e) => {
    stellarEvolutionEngine.setProgress(parseFloat(e.target.value));
  }, []);
  const handleMass = useCallback((e) => {
    stellarEvolutionEngine.setMass(parseFloat(e.target.value));
  }, []);
  const handleMassPreset = useCallback((mass) => {
    stellarEvolutionEngine.setMass(mass);
  }, []);
  const handleTimeScale = useCallback((scale) => {
    stellarEvolutionEngine.setTimeScale(scale);
  }, []);
  const handleMetallicity = useCallback((val) => stellarEvolutionEngine.setMetallicity(val), []);
  const handleRotation = useCallback((val) => stellarEvolutionEngine.setRotation(val), []);

  // ─── Derived data ──────────────────────────────────────────────────────────
  const path = getEvolutionPath(state.stellarMass);
  const pathStages = stellarEvolutionEngine.getPathStages();
  const currentStage = stellarEvolutionEngine.getCurrentStage();
  const lifetime = stellarEvolutionEngine.getFormattedLifetime();
  const age = stellarEvolutionEngine.getFormattedAge();
  const isHighMass = state.stellarMass >= 8;
  const fusionKey = isHighMass ? 'high_mass' : 'low_mass';
  const fusion = FUSION_SEQUENCES[fusionKey];

  const isRealStar = !!sourceObject;
  const realStarName = sourceObject?.name;

  const finalRemnantLabel = path.finalRemnant === 'white_dwarf'
    ? (uz ? 'Oq mitti' : 'White Dwarf')
    : path.finalRemnant === 'neutron_star'
    ? (uz ? 'Neytron yulduzi' : 'Neutron Star')
    : (uz ? 'Qora tuynuk' : 'Black Hole');

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden">
      {/* 3D Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* ─── Top bar ──────────────────────────────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
            <Atom className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-white font-heading font-bold text-sm md:text-base">
              {uz ? 'Yulduz Evolyutsiyasi Simulyatori' : 'Stellar Evolution Simulator'}
            </h2>
            <p className="text-slate-400 text-xs">
              {isRealStar
                ? (uz ? `${realStarName} — kuzatilgan ma'lumotlar + ta'limiy model` : `${realStarName} — observed data + educational model`)
                : (uz ? "Ta'limiy simulyatsiya" : 'Educational simulation')}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
          <X className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* ─── Educational/Simulation badge ─────────────────────────────────── */}
      <div className="absolute top-20 left-4 z-10">
        <div className="glass-panel rounded-lg px-3 py-1.5 border border-amber-500/30">
          <p className="text-amber-400 text-xs font-heading font-bold uppercase tracking-wider">
            {uz ? "Ta'limiy evolyutsion model" : 'Educational evolutionary model'}
          </p>
        </div>
      </div>

      {/* ─── Right panel — stage info ────────────────────────────────────── */}
      <div className={`absolute z-10 glass-panel overflow-hidden ${
        isMobile
          ? 'bottom-36 left-2 right-2 rounded-2xl max-h-[38vh]'
          : 'top-20 right-4 bottom-36 w-80 rounded-2xl'
      }`}>
        {/* Stage header */}
        <div className="px-4 pt-4 pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{currentStage.icon}</span>
            <div>
              <h3 className="text-white font-heading font-bold text-sm">
                {uz ? currentStage.label.uz : currentStage.label.en}
              </h3>
              <p className="text-slate-400 text-xs">
                {uz ? `Bosqich ${state.currentStageIndex + 1} / ${path.stages.length}` : `Stage ${state.currentStageIndex + 1} / ${path.stages.length}`}
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto p-4 space-y-4" style={{ maxHeight: isMobile ? '32vh' : 'calc(100% - 80px)' }}>
          {/* Description */}
          <p className="text-slate-300 text-xs leading-relaxed">
            {uz ? currentStage.description.uz : currentStage.description.en}
          </p>

          {/* Physics data */}
          <div>
            <h4 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">
              {uz ? 'Jismoniy parametrlar' : 'Physical Parameters'}
            </h4>
            <div className="space-y-1.5">
              {currentStage.physics && Object.entries(currentStage.physics).map(([key, val]) => (
                <div key={key} className="flex items-center gap-2 bg-white/3 rounded-lg px-3 py-1.5">
                  <span className="text-slate-500 text-xs flex-1">{key}</span>
                  <span className="text-white text-xs font-medium">{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stellar properties */}
          <div>
            <h4 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">
              {uz ? "Yulduz xususiyatlari" : 'Stellar Properties'}
            </h4>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 bg-white/3 rounded-lg px-3 py-1.5">
                <Weight className="w-3 h-3 text-slate-500" />
                <span className="text-slate-500 text-xs flex-1">{uz ? 'Boshlangʻich massa' : 'Initial Mass'}</span>
                <span className="text-white text-xs font-medium">{state.stellarMass} M☉</span>
              </div>
              <div className="flex items-center gap-2 bg-white/3 rounded-lg px-3 py-1.5">
                <Clock className="w-3 h-3 text-slate-500" />
                <span className="text-slate-500 text-xs flex-1">{uz ? "Taxminiy umr" : 'Estimated Lifetime'}</span>
                <span className="text-white text-xs font-medium">{lifetime}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/3 rounded-lg px-3 py-1.5">
                <Clock className="w-3 h-3 text-slate-500" />
                <span className="text-slate-500 text-xs flex-1">{uz ? "Simulyatsiya yoshi" : 'Simulated Age'}</span>
                <span className="text-white text-xs font-medium">{age}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/3 rounded-lg px-3 py-1.5">
                <Star className="w-3 h-3 text-slate-500" />
                <span className="text-slate-500 text-xs flex-1">{uz ? "Yakuniy qoldiq" : 'Final Remnant'}</span>
                <span className="text-white text-xs font-medium">{finalRemnantLabel}</span>
              </div>
            </div>
          </div>

          {/* Nuclear fusion */}
          <div>
            <h4 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2 flex items-center gap-1">
              <Zap className="w-3 h-3" />
              {uz ? "Yadro sintezi" : 'Nuclear Fusion'}
            </h4>
            <p className="text-slate-300 text-xs leading-relaxed mb-2">
              {uz ? fusion.description.uz : fusion.description.en}
            </p>
            <div className="space-y-1">
              {fusion.steps.map((step, i) => (
                <div key={i} className="flex items-center gap-1.5 bg-white/3 rounded-lg px-3 py-1.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-medium">{step.input}</p>
                    <p className="text-slate-400 text-xs">→ {step.output}</p>
                  </div>
                  <span className="text-slate-500 text-xs flex-shrink-0">{uz ? step.note.uz : step.note.en}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interior view toggle */}
          <button
            onClick={() => setInteriorMode(!interiorMode)}
            className={`w-full flex items-center gap-2 rounded-xl px-4 py-2.5 transition-all text-left ${
              interiorMode ? 'bg-purple-500/20 border border-purple-500/40' : 'bg-white/5 border border-white/10'
            }`}
          >
            <Layers className={`w-4 h-4 ${interiorMode ? 'text-purple-400' : 'text-slate-400'}`} />
            <div className="flex-1">
              <p className={`text-xs font-heading font-bold ${interiorMode ? 'text-purple-400' : 'text-slate-300'}`}>
                {uz ? "Ichki tuzilma" : 'Interior View'}
              </p>
              <p className="text-slate-500 text-xs">
                {interiorMode
                  ? (uz ? "Kesim ko'rinishi yoqilgan" : 'Cutaway enabled')
                  : (uz ? "Kesim ko'rinishini yoqish" : 'Enable cutaway view')}
              </p>
            </div>
          </button>

          {/* Advanced mode toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 transition-all text-left"
          >
            <Info className="w-4 h-4 text-slate-400" />
            <div className="flex-1">
              <p className="text-slate-300 text-xs font-heading font-bold">
                {uz ? "Qo'shimcha parametrlar" : 'Advanced Parameters'}
              </p>
              <p className="text-slate-500 text-xs">
                {showAdvanced
                  ? (uz ? "Yopish" : 'Hide')
                  : (uz ? "Metallik, aylanish" : 'Metallicity, rotation')}
              </p>
            </div>
            <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${showAdvanced ? 'rotate-90' : ''}`} />
          </button>

          {/* Advanced parameters */}
          {showAdvanced && (
            <div className="space-y-3 fade-in">
              {/* Metallicity */}
              <div>
                <p className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">
                  {uz ? "Metallik" : 'Metallicity'}
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {METALLICITY_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleMetallicity(opt.value)}
                      className={`rounded-lg px-2 py-1.5 text-xs transition-all ${
                        state.metallicity === opt.value
                          ? 'bg-blue-500/20 border border-blue-500/40 text-blue-300'
                          : 'bg-white/5 border border-white/10 text-slate-400'
                      }`}
                    >
                      {uz ? opt.label.uz : opt.label.en}
                    </button>
                  ))}
                </div>
                <p className="text-slate-500 text-xs mt-1">
                  {uz
                    ? METALLICITY_OPTIONS.find(o => o.value === state.metallicity)?.desc.uz
                    : METALLICITY_OPTIONS.find(o => o.value === state.metallicity)?.desc.en}
                </p>
              </div>

              {/* Rotation */}
              <div>
                <p className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">
                  {uz ? "Aylanish" : 'Rotation'}
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {ROTATION_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleRotation(opt.value)}
                      className={`rounded-lg px-2 py-1.5 text-xs transition-all ${
                        state.rotation === opt.value
                          ? 'bg-blue-500/20 border border-blue-500/40 text-blue-300'
                          : 'bg-white/5 border border-white/10 text-slate-400'
                      }`}
                    >
                      {uz ? opt.label.uz : opt.label.en}
                    </button>
                  ))}
                </div>
                <p className="text-slate-500 text-xs mt-1">
                  {uz
                    ? ROTATION_OPTIONS.find(o => o.value === state.rotation)?.desc.uz
                    : ROTATION_OPTIONS.find(o => o.value === state.rotation)?.desc.en}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Bottom controls — timeline + playback ──────────────────────── */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gradient-to-t from-black/90 to-transparent pt-4 pb-4 px-4">
        {/* Timeline stages */}
        <div className="flex items-center justify-between gap-1 mb-3 overflow-x-auto pb-1">
          {pathStages.map((ps, i) => (
            <div key={i} className="flex items-center gap-1 flex-shrink-0">
              <div className={`flex flex-col items-center gap-1 transition-all ${
                ps.isActive ? 'scale-110' : ps.isPast ? 'opacity-60' : 'opacity-30'
              }`}>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all ${
                    ps.isActive
                      ? 'bg-white/15 border-2'
                      : ps.isPast
                        ? 'bg-white/5 border border-white/10'
                        : 'bg-white/3 border border-white/5'
                  }`}
                  style={ps.isActive ? { borderColor: ps.stage.color, boxShadow: `0 0 12px ${ps.stage.color}80` } : {}}
                >
                  {ps.stage.icon}
                </div>
                <span className={`text-xs font-medium whitespace-nowrap ${
                  ps.isActive ? 'text-white' : 'text-slate-500'
                }`} style={ps.isActive ? { color: ps.stage.color } : {}}>
                  {uz ? ps.stage.label.uz : ps.stage.label.en}
                </span>
              </div>
              {i < pathStages.length - 1 && (
                <div className={`h-0.5 w-4 md:w-8 rounded ${ps.isPast ? 'bg-blue-500/40' : 'bg-white/10'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Progress slider */}
        <div className="flex items-center gap-3 mb-3">
          <span className="text-slate-500 text-xs font-mono w-12">{(state.progress * 100).toFixed(0)}%</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.001"
            value={state.progress}
            onChange={handleProgress}
            className="flex-1 h-1.5 rounded-full appearance-none bg-white/10 cursor-pointer"
            style={{ accentColor: '#3B82F6' }}
          />
        </div>

        {/* Playback controls */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Play/Pause/Reset */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePlayPause}
              className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center hover:bg-blue-500/30 transition-all"
            >
              {state.isPaused ? <Play className="w-4 h-4 text-blue-400" /> : <Pause className="w-4 h-4 text-blue-400" />}
            </button>
            <button
              onClick={handleReset}
              className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all"
            >
              <RotateCcw className="w-4 h-4 text-slate-400" />
            </button>
          </div>

          {/* Time scale */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-xs hidden md:inline">{uz ? "Tezlik" : 'Speed'}:</span>
            {TIME_SCALES.map(ts => (
              <button
                key={ts.value}
                onClick={() => handleTimeScale(ts.value)}
                className={`px-2 py-1 rounded-lg text-xs font-mono transition-all ${
                  state.timeScale === ts.value
                    ? 'bg-amber-500/20 border border-amber-500/40 text-amber-400'
                    : 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                {ts.label}
              </button>
            ))}
          </div>

          {/* Mass controller */}
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-slate-500 text-xs">{uz ? "Massa" : 'Mass'}:</span>
            <input
              type="range"
              min="0.1"
              max="50"
              step="0.1"
              value={state.stellarMass}
              onChange={handleMass}
              className="w-20 md:w-28 h-1.5 rounded-full appearance-none bg-white/10 cursor-pointer"
              style={{ accentColor: '#F59E0B' }}
            />
            <span className="text-amber-400 text-xs font-mono font-bold w-12">{state.stellarMass.toFixed(1)} M☉</span>
          </div>
        </div>

        {/* Mass presets */}
        <div className="flex items-center gap-1.5 mt-2 overflow-x-auto">
          {MASS_PRESETS.map(preset => (
            <button
              key={preset.value}
              onClick={() => handleMassPreset(preset.value)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all flex-shrink-0 ${
                Math.abs(state.stellarMass - preset.value) < 0.05
                  ? 'bg-amber-500/20 border border-amber-500/40 text-amber-400'
                  : 'bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}