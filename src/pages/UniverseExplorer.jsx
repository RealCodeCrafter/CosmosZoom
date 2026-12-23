import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { UniverseScene } from '../lib/universeScene';
import { findCatalogObject } from '../data/findCatalogObject';
import { uzObject } from '../data/localUz';
import RingDiagram from '../components/universe/RingDiagram';
import SearchBar from '../components/universe/SearchBar';
import ScaleHUD from '../components/universe/ScaleHUD';
import InfoPanel from '../components/universe/InfoPanel';
import ObjectLabels from '../components/universe/ObjectLabels';
import ControlsHUD from '../components/universe/ControlsHUD';
import WelcomeOverlay from '../components/universe/WelcomeOverlay';
import CreatorCard from '../components/universe/CreatorCard';
import AutoTour from '../components/universe/AutoTour';
import AIAssistant from '../components/universe/AIAssistant';
import ExoplanetPanel from '../components/universe/ExoplanetPanel';
import BlackHolePanel from '../components/universe/BlackHolePanel';
import CosmicTimelinePanel from '../components/universe/CosmicTimelinePanel';
import AudioControls from '../components/universe/AudioControls';
import CosmicOverlay from '../components/universe/CosmicOverlay';
import SimulationControls from '../components/universe/SimulationControls';
import SolarSystemExplorer from '../components/solarSystem/SolarSystemExplorer';
import ObservatoryExplorer from '../components/observatory/ObservatoryExplorer';
import CosmicEventsPanel from '../components/universe/CosmicEventsPanel';
import EventNotification from '../components/universe/EventNotification';
import StellarEvolutionPanel from '../components/universe/StellarEvolutionPanel';
import AutoTranslateRegion from '../components/AutoTranslateRegion';
import { audioEngine } from '../lib/audioEngine';
import { detectLanguage, translations } from '../lib/translations';
import { getSolarSystemObjectById } from '../data/solarSystem';

function writeObjectUrl(id) {
  const url = new URL(window.location.href);
  if (url.searchParams.get('object') === (id || null)) return;
  if (id) url.searchParams.set('object', id);
  else url.searchParams.delete('object');
  window.history.pushState(window.history.state, '', url);
}

export default function UniverseExplorer() {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  const [currentZone, setCurrentZone] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(0.2);
  const [selectedObject, setSelectedObject] = useState(null);
  const [labels, setLabels] = useState([]);
  const [hoveredId, setHoveredId] = useState(null);
  const [isFreeFlight, setIsFreeFlight] = useState(false);
  const [showWelcome, setShowWelcome] = useState(() => !localStorage.getItem('cz_welcome_seen'));
  const [showCreator, setShowCreator] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [showExoplanets, setShowExoplanets] = useState(false);
  const [showBlackHoles, setShowBlackHoles] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showSolarSystem, setShowSolarSystem] = useState(false);
  const [solarSystemInitialObject, setSolarSystemInitialObject] = useState(null);
  const [showObservatory, setShowObservatory] = useState(false);
  const [showEvents, setShowEvents] = useState(false);
  const [showStellarEvolution, setShowStellarEvolution] = useState(false);
  const [evolutionSourceObject, setEvolutionSourceObject] = useState(null);
  const [showLensingEdu, setShowLensingEdu] = useState(false);
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem('cz_lang');
    return saved && translations[saved] ? saved : detectLanguage();
  });
  useEffect(() => { localStorage.setItem('cz_lang', lang); }, [lang]);
  const [simState, setSimState] = useState({ paused: false, scale: 10 });

  // Keep <html lang/dir> in sync with the chosen language (Arabic is right-to-left).
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Poll zoom level from scene. Rounded so React skips re-rendering
  // the whole page when the zoom has not visibly changed.
  useEffect(() => {
    const interval = setInterval(() => {
      if (sceneRef.current) {
        const z = Math.round((sceneRef.current.zoomLevel || 0) * 100) / 100;
        setZoomLevel(prev => (prev === z ? prev : z));
      }
    }, 120);
    return () => clearInterval(interval);
  }, []);

  const handleObjectClick = useCallback((obj) => {
    writeObjectUrl(obj?.id);
    setSelectedObject(obj);
    audioEngine.playSelect();
    audioEngine.setObjectAmbience(obj);
  }, []);

  const handleZoneChange = useCallback((zone) => {
    setCurrentZone(zone);
  }, []);

  const handleHover = useCallback((hoveredId, labelData) => {
    setHoveredId(hoveredId);
    setLabels(labelData || []);
  }, []);

  const [webglError, setWebglError] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [ringDiagram, setRingDiagram] = useState(false);
  const sceneUnavailable = webglError || contextLost;

  useEffect(() => {
    if (!canvasRef.current || sceneRef.current) return;

    let scene;
    try {
      scene = new UniverseScene(
        canvasRef.current,
        handleObjectClick,
        handleZoneChange,
        handleHover
      );
    } catch (e) {
      setWebglError(true);
      return;
    }
    const canvas = canvasRef.current;
    const lost = event => { event.preventDefault(); setContextLost(true); };
    const restored = () => setContextLost(false);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    sceneRef.current = scene;
    if (import.meta.env.DEV) window.__cosmosScene = scene; // dev-only debugging hook

    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // The Solar System and Observatory views are full-screen 2D canvases. While
  // one is open, stop the 3D render loop so phones are not drawing two scenes.
  useEffect(() => {
    if (sceneRef.current) sceneRef.current.setPaused(showSolarSystem || showObservatory);
  }, [showSolarSystem, showObservatory]);

  // Focus an object from search, labels, related links or the tour.
  // Objects that are not part of the 3D scene (moons, comets, asteroids) live
  // in the 2D Solar System explorer, so open that instead of flying into space.
  const handleSelectFromSearch = useCallback((obj) => {
    if (!obj) return;
    setRingDiagram(false);
    writeObjectUrl(obj.id);
    const enriched = {
      color: obj.color || '#888888',
      emissive: obj.emissive || '#333333',
      glowColor: obj.glowColor || '#aaaaaa',
      ...obj,
    };
    const inScene = !!sceneRef.current && !sceneRef.current.renderer?.getContext()?.isContextLost() && sceneRef.current.objectById.has(enriched.id);
    if (inScene) {
      sceneRef.current.flyToObject(enriched);
      setSelectedObject(enriched);
    } else if (getSolarSystemObjectById(enriched.id)) {
      // The 2D explorer has its own detail panel for these objects.
      setSelectedObject(null);
      setSolarSystemInitialObject(enriched.id);
      setShowSolarSystem(true);
    } else {
      setSelectedObject(enriched);
    }
    audioEngine.playSelect();
    audioEngine.setObjectAmbience(enriched);
  }, []);

  const handleNavigateToRelated = obj => {
    if (selectedObject?.id === 'j1407b' && obj?.id === 'j1407b') {
      const scene = sceneRef.current;
      if (sceneUnavailable || !scene || scene.renderer.getContext().isContextLost()
          || !scene.flyToObject(selectedObject)) {
        setRingDiagram(true);
      } else {
        // Let the entire canvas show through while keeping the shareable object link.
        setSelectedObject(null);
      }
      return;
    }
    handleSelectFromSearch(findCatalogObject(obj.id) || obj);
  };

  // Shareable link: ?object=<id> opens that object; the URL follows the selection.
  useEffect(() => {
    function restoreSelection() {
      const id = new URLSearchParams(window.location.search).get('object');
      setRingDiagram(false);
      setSelectedObject(null);
      setShowSolarSystem(false);
      setSolarSystemInitialObject(null);
      if (!id) return;
      const obj = sceneRef.current?.objectById.get(id) || findCatalogObject(id);
      if (obj) { setShowWelcome(false); handleSelectFromSearch(obj); }
    }
    restoreSelection();
    window.addEventListener('popstate', restoreSelection);
    return () => window.removeEventListener('popstate', restoreSelection);
  }, [handleSelectFromSearch]);

  const handleReturnToEarth = () => {
    const earth = sceneRef.current?.objectById.get('earth') || getSolarSystemObjectById('earth');
    handleSelectFromSearch(earth);
  };

  // Earth → Sky → Space transition: when user taps a sky object in the
  // Observatory, close the observatory and open the Solar System explorer
  // focused on that object — creating a unified scale experience.
  const handleNavigateFromObservatory = useCallback((objectId, objectType) => {
    setShowObservatory(false);
    writeObjectUrl(objectId);
    setSolarSystemInitialObject(objectId);
    setShowSolarSystem(true);
  }, []);

  const handleToggleFreeFlight = useCallback(() => {
    setIsFreeFlight(prev => {
      const next = !prev;
      if (sceneRef.current) sceneRef.current.setFreeFlight(next);
      return next;
    });
  }, []);

  const handleZoomIn = useCallback(() => {
    if (sceneRef.current) {
      sceneRef.current.targetZoom = Math.min(11, sceneRef.current.targetZoom + 0.5);
      sceneRef.current.isAnimatingToObject = false;
      sceneRef.current.focusedObjectId = null;
      audioEngine.playZoom();
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (sceneRef.current) {
      sceneRef.current.targetZoom = Math.max(0, sceneRef.current.targetZoom - 0.5);
      sceneRef.current.isAnimatingToObject = false;
      sceneRef.current.focusedObjectId = null;
      audioEngine.playZoom();
    }
  }, []);

  const handleLabelClick = useCallback((obj) => {
    handleSelectFromSearch(obj);
  }, [handleSelectFromSearch]);

  // Toggle educational gravitational-lensing light-path overlay
  const handleToggleLensingEdu = useCallback(() => {
    setShowLensingEdu(prev => {
      const next = !prev;
      if (sceneRef.current) sceneRef.current.setEducationalLensing(next);
      return next;
    });
  }, []);

  const t = translations[lang] || translations.en;

  return (
    <div className="fixed inset-0 overflow-hidden bg-black">
      {/* Three.js Canvas — if WebGL is unavailable, explain it instead of a black screen */}
      {!webglError && <canvas ref={canvasRef} id="universe-canvas" />}
      {sceneUnavailable && (
        <div className="fixed inset-0 z-10 flex items-center justify-center p-6 pointer-events-none">
          <div className="glass-panel rounded-2xl p-6 max-w-sm text-center border border-amber-500/20">
            <p className="text-3xl mb-3">🔭</p>
            <p className="text-white font-heading font-bold text-sm mb-2">{t.webglTitle}</p>
            <p className="text-slate-400 text-xs leading-relaxed">{t.webglText}</p>
          </div>
        </div>
      )}

      {/* Cinematic atmospheric overlay — stars, nebula drift, meteors, vignette */}
      <CosmicOverlay />

      {/* Welcome overlay */}
      {showWelcome && (
        <WelcomeOverlay onDismiss={() => { localStorage.setItem('cz_welcome_seen', '1'); setShowWelcome(false); }} lang={lang} onLangChange={setLang} />
      )}

      {/* Object labels overlay */}
      <ObjectLabels
        labels={labels}
        hoveredId={hoveredId}
        onLabelClick={handleLabelClick}
      />

      {/* Top bar — search + about button */}
      <div className="fixed top-3 md:top-4 left-0 right-0 z-20 flex flex-col md:flex-row items-stretch md:items-center justify-center px-3 md:px-4 gap-2 md:gap-3 pointer-events-none">
        <div className="pointer-events-auto w-full md:max-w-md">
          <SearchBar lang={lang} onSelectObject={handleSelectFromSearch} />
        </div>
        {/* Toolbar — scrolls sideways on narrow screens instead of overflowing */}
        <div
          className="pointer-events-auto flex items-center gap-2 md:gap-3 overflow-x-auto md:overflow-visible max-w-full pb-1 md:pb-0"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
        >
        {/* Language cycle toggle */}
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="pointer-events-auto glass-panel h-10 px-3 rounded-full flex-shrink-0 bg-transparent text-xs font-heading font-bold text-blue-400 tracking-wider uppercase outline-none cursor-pointer"
          title={t.switchLang}
          aria-label={t.switchLang}
        >
          {['en','uz','ru','tr','ar','fr','de','es','zh','ja','ko','hi'].map(l => (
            <option key={l} value={l} className="bg-slate-900 text-white">{l.toUpperCase()}</option>
          ))}
        </select>

        <button
          onClick={() => { setShowExoplanets(e => !e); setShowBlackHoles(false); setShowTimeline(false); }}
          className={`pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${showExoplanets ? 'bg-green-500/20 border-green-500/40' : 'hover:bg-white/10'}`}
          title={t.exoplanets} aria-label={t.exoplanets}
        >
          <span className="text-base">🪐</span>
        </button>
        <button
          onClick={() => { setShowBlackHoles(b => !b); setShowExoplanets(false); setShowTimeline(false); }}
          className={`pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${showBlackHoles ? 'bg-violet-500/20 border-violet-500/40' : 'hover:bg-white/10'}`}
          title={t.blackHoles} aria-label={t.blackHoles}
        >
          <span className="text-base">🕳️</span>
        </button>
        <button
          onClick={() => { setShowTimeline(t => !t); setShowExoplanets(false); setShowBlackHoles(false); }}
          className={`pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${showTimeline ? 'bg-amber-500/20 border-amber-500/40' : 'hover:bg-white/10'}`}
          title={t.timeline} aria-label={t.timeline}
        >
          <span className="text-base">⏳</span>
        </button>
        <button
          onClick={() => setShowSolarSystem(s => !s)}
          className={`pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${showSolarSystem ? 'bg-blue-500/20 border-blue-500/40' : 'hover:bg-white/10'}`}
          title={t.solarSystem}
          aria-label={t.solarSystem}
        >
          <span className="text-base">☀️</span>
        </button>
        <button
          onClick={() => setShowObservatory(o => !o)}
          className={`pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${showObservatory ? 'bg-green-500/20 border-green-500/40' : 'hover:bg-white/10'}`}
          title={t.observatory}
          aria-label={t.observatory}
        >
          <span className="text-base">🌍</span>
        </button>
        <button
          onClick={() => setShowEvents(e => !e)}
          className={`pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${showEvents ? 'bg-cyan-500/20 border-cyan-500/40' : 'hover:bg-white/10'}`}
          title={t.events}
          aria-label={t.events}
        >
          <span className="text-base">⚡</span>
        </button>
        <button
          hidden={sceneUnavailable}
          disabled={sceneUnavailable}
          onClick={handleToggleLensingEdu}
          className={`pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${showLensingEdu ? 'bg-amber-500/20 border-amber-500/40' : 'hover:bg-white/10'}`}
          title={t.lensing}
          aria-label={t.lensing}
        >
          <span className="text-base">🔭</span>
        </button>
        <button
          onClick={() => setShowTour(t => !t)}
          className={`pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${showTour ? 'bg-amber-500/20 border-amber-500/40' : 'hover:bg-white/10'}`}
          title={t.tour} aria-label={t.tour}
        >
          <span className="text-base">🎬</span>
        </button>
        <button
          onClick={() => setShowAI(a => !a)}
          className={`pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${showAI ? 'border-purple-500/40 bg-purple-500/20' : 'hover:bg-white/10'}`}
          title={t.ai} aria-label={t.ai}
        >
          <span className="text-base">🤖</span>
        </button>
        <AudioControls />
        {!sceneUnavailable && <SimulationControls compact />}
        <Link
          to="/connect"
          className="pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-white/10 transition-all"
          title={t.connectAI}
          aria-label={t.connectAI}
        >
          <span className="text-base">🔗</span>
        </Link>
        <button
          onClick={() => setShowCreator(true)}
          className="pointer-events-auto glass-panel w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 hover:bg-white/10 transition-all"
          title={t.about} aria-label={t.about}
        >
          <span className="text-base">👨‍🚀</span>
        </button>
        </div>
      </div>

      {/* Feature labels strip — just below top bar, hidden on mobile */}
      <div className="hidden md:flex fixed top-[72px] left-0 right-0 z-10 justify-center gap-6 pointer-events-none px-4">
        {[
          { icon: '🪐', label: t.exoplanets },
          { icon: '🕳️', label: t.blackHoles },
          { icon: '⏳', label: t.timeline },
          { icon: '⚡', label: t.events },
          { icon: '🎬', label: t.tour },
          { icon: '🤖', label: t.ai },
        ].map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-1 opacity-30">
            <span className="text-xs">{icon}</span>
            <span className="text-xs text-slate-400 font-body">{label}</span>
          </div>
        ))}
      </div>

      {/* Bottom HUD — scale indicator */}
      <div hidden={sceneUnavailable} className="fixed bottom-16 md:bottom-4 left-0 right-0 flex justify-center z-20 pointer-events-none px-4">
        <div className="pointer-events-auto">
          <ScaleHUD currentZone={currentZone} zoomLevel={zoomLevel} lang={lang} />
        </div>
      </div>

      <button
        onClick={handleReturnToEarth}
        className="fixed bottom-24 md:bottom-28 right-4 z-20 glass-panel h-10 px-3 rounded-full flex items-center gap-1.5 hover:bg-white/10"
        aria-label="Yerga qaytish"
        title="Yerga qaytish"
      >
        <span className="text-base">🌍</span>
        <span className="text-xs font-heading font-bold text-blue-300 tracking-wider">YER</span>
      </button>

      {/* Bottom-right controls */}
      <div hidden={sceneUnavailable} className="fixed bottom-4 right-4 z-20">
        <ControlsHUD
          isFreeFlight={isFreeFlight}
          onToggleFreeFlight={handleToggleFreeFlight}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          lang={lang}
        />
      </div>


      {/* Free-flight mode banner */}
      {isFreeFlight && (
        <div className="fixed top-28 md:top-14 left-0 right-0 flex justify-center z-20 pointer-events-none">
          <div className="glass-panel rounded-full px-4 py-1.5 border border-amber-500/30 glow-amber fade-in">
            <p className="text-amber-400 text-xs font-heading tracking-widest">
              {t.freeFlight}
            </p>
          </div>
        </div>
      )}

      {/* Footer credit */}
      <div className="hidden md:block fixed bottom-4 left-4 z-20 pointer-events-none">
        <button
          onClick={() => setShowCreator(true)}
          className="pointer-events-auto flex items-center gap-1.5 opacity-50 hover:opacity-100 transition-opacity"
        >
          <span className="text-xs text-slate-500 font-body">{t.createdBy}</span>
          <span className="text-xs font-semibold text-blue-400 font-body">@mammatsaliyevich</span>
        </button>
      </div>

      {/* New panels */}
      {showExoplanets && (
        <AutoTranslateRegion lang={lang} skipLangs={['en']}>
          <ExoplanetPanel onClose={() => setShowExoplanets(false)} lang={lang} />
        </AutoTranslateRegion>
      )}
      {showBlackHoles && <BlackHolePanel onClose={() => setShowBlackHoles(false)} lang={lang} />}
      {showTimeline && <CosmicTimelinePanel onClose={() => setShowTimeline(false)} lang={lang} />}

      {/* Auto tour */}
      {showTour && (
        <AutoTour
          onNavigate={handleSelectFromSearch}
          onClose={() => setShowTour(false)}
          lang={lang}
        />
      )}

      {/* AI Assistant */}
      {showAI && (
        <AIAssistant
          onClose={() => setShowAI(false)}
          lang={lang}
          t={t}
        />
      )}

      {/* Creator card */}
      {showCreator && <CreatorCard onClose={() => setShowCreator(false)} lang={lang} />}

      {/* Solar System Explorer — lightweight 2D, no WebGL required */}
      {showSolarSystem && (
        <AutoTranslateRegion lang={lang} skipLangs={['en']}>
          <SolarSystemExplorer
            onClose={() => { setShowSolarSystem(false); setSolarSystemInitialObject(null); writeObjectUrl(null); }}
            onSelectionChange={writeObjectUrl}
            initialObjectId={solarSystemInitialObject}
            lang={lang}
          />
        </AutoTranslateRegion>
      )}

      {/* Earth Observatory — ground-based sky observation (2D Canvas, no WebGL) */}
      {showObservatory && (
        <AutoTranslateRegion lang={lang} skipLangs={['uz']}>
          <ObservatoryExplorer
            onClose={() => setShowObservatory(false)}
            onNavigateToObject={handleNavigateFromObservatory}
            lang={lang}
          />
        </AutoTranslateRegion>
      )}

      {/* Cosmic Events Engine — dynamic phenomena visualization */}
      <AutoTranslateRegion lang={lang} skipLangs={['en', 'uz']}>
        <EventNotification lang={lang} />
        {showEvents && (
          <CosmicEventsPanel
            selectedObject={selectedObject}
            onClose={() => setShowEvents(false)}
            lang={lang}
          />
        )}
      </AutoTranslateRegion>

      {ringDiagram && <RingDiagram lang={lang} onClose={() => setRingDiagram(false)} />}
      {/* Info Panel */}
      {selectedObject && (
        <InfoPanel
          key={selectedObject.id + lang}
          object={lang === "uz" ? uzObject(selectedObject) : selectedObject}
          onClose={() => { setSelectedObject(null); writeObjectUrl(null); }}
          onNavigate={handleNavigateToRelated}
          lang={lang}
          onSimulateEvent={() => setShowEvents(true)}
          onStellarEvolution={(obj) => {
            setEvolutionSourceObject(obj);
            setShowStellarEvolution(true);
          }}
        />
      )}

      {/* Stellar Evolution Simulator */}
      {showStellarEvolution && (
        <AutoTranslateRegion lang={lang} skipLangs={['en', 'uz']}>
        <StellarEvolutionPanel
          sourceObject={evolutionSourceObject}
          onClose={() => {
            setShowStellarEvolution(false);
            setEvolutionSourceObject(null);
          }}
          lang={lang}
        />
        </AutoTranslateRegion>
      )}
    </div>
  );
}
