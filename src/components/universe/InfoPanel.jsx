import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronRight, Globe, Ruler, Weight, Clock, Star, Info, Image as ImageIcon, Loader, Radio, Magnet as MagnetIcon, Atom, Zap } from 'lucide-react';
import { findObjectById } from '../../data/cosmicObjects';
import { STAR_SYSTEM_OBJECTS } from '../../data/starSystems';
import { EXOPLANETS } from '../../data/exoplanets';
import { findMilkyWayObject } from '../../data/milkyWay';
import { EXTREME_PHENOMENA } from '../../data/extremePhenomena';
import PulsarVisualizer from './PulsarVisualizer';
import PulseSignalGraph from './PulseSignalGraph';
import NeutronStarPhysics from './NeutronStarPhysics';
import OccultationSimulation from './OccultationSimulation';

// Universal lookup across all databases including expanded Milky Way
function findAnyObject(id) {
  const cosmic = findObjectById(id);
  if (cosmic) return cosmic;
  const star = STAR_SYSTEM_OBJECTS.find(o => o.id === id);
  if (star) return star;
  const exo = EXOPLANETS.find(o => o.id === id);
  if (exo) return exo;
  const extreme = EXTREME_PHENOMENA.find(o => o.id === id);
  if (extreme) return extreme;
  return findMilkyWayObject(id) || null;
}
import { useTranslation } from '../../lib/translations';
import { base44 } from '@/api/base44Client';
import { getApplicableEvents, COSMIC_EVENT_TYPES } from '../../data/cosmicEventTypes';
import { cosmicEventEngine } from '../../lib/cosmicEventEngine';

// Every 3D object (including the stylised planet textures) is a scientifically
// informed visualisation, not a photograph — the panel says so explicitly.

const TYPE_COLORS = {
  'Planet': 'text-blue-400', 'Natural Satellite': 'text-gray-300',
  'G-type Main Sequence Star': 'text-yellow-300', 'Red Dwarf Star': 'text-red-400',
  'Blue Supergiant Star': 'text-blue-300', 'Red Supergiant Star': 'text-red-300',
  'Binary Star System': 'text-yellow-300', 'Dwarf Planet': 'text-amber-400',
  'Emission Nebula': 'text-pink-400', 'Supernova Remnant': 'text-blue-400',
  'Planetary Nebula': 'text-cyan-400', 'Spiral Galaxy': 'text-purple-400',
  'Giant Elliptical Galaxy': 'text-yellow-400', 'Globular Star Cluster': 'text-yellow-300',
  'Open Star Cluster': 'text-blue-200', 'Supermassive Black Hole': 'text-violet-400',
  'Galaxy Cluster': 'text-red-300', 'Supercluster': 'text-orange-400',
  'Gas Giant': 'text-amber-400', 'Ice Giant': 'text-cyan-400',
  'Terrestrial Planet': 'text-blue-400', 'Irregular Dwarf Galaxy': 'text-yellow-300',
  'Large-Scale Structure': 'text-slate-300', 'Observable Universe': 'text-slate-200',
  'Periodic Comet': 'text-sky-300',
  // Expanded Milky Way types
  'O-type Star': 'text-blue-200', 'B-type Star': 'text-blue-300',
  'A-type Star': 'text-blue-100', 'F-type Star': 'text-yellow-100',
  'G-type Star': 'text-yellow-300', 'K-type Star': 'text-orange-300',
  'M-type Star': 'text-red-400', 'White Dwarf Star': 'text-slate-200',
  'Pulsar': 'text-cyan-300', 'Magnetar': 'text-red-300', 'Neutron Star': 'text-cyan-200',
  'Dark Nebula': 'text-purple-300', 'Reflection Nebula': 'text-blue-300',
  'Molecular Cloud': 'text-purple-300', 'Emission/Reflection Nebula': 'text-pink-300',
  'Stellar Black Hole': 'text-blue-400', 'Intermediate Black Hole': 'text-violet-300',
  'Galactic Region': 'text-amber-300', 'Exoplanet System': 'text-green-300',
  'Variable Star': 'text-yellow-200',
  'Ultra-hot Jupiter': 'text-red-400',
  'Candidate Giant Planet / Substellar Companion': 'text-amber-400',
};

const LANG_NAMES = {
  en: 'English', uz: "O'zbek", ru: 'Russian', tr: 'Turkish',
  ar: 'Arabic', fr: 'French', de: 'German', es: 'Spanish',
  zh: 'Chinese', ja: 'Japanese', ko: 'Korean', hi: 'Hindi',
};

// Cache to avoid re-translating same object+lang
const translationCache = new Map();

export default function InfoPanel({ object, onClose, onNavigate, lang = 'en', onSimulateEvent, onStellarEvolution }) {
  const t = useTranslation(lang);
  const [nasaImages, setNasaImages] = useState([]);
  const [loadingNasa, setLoadingNasa] = useState(false);
  const [translated, setTranslated] = useState(null);
  const [loadingTranslation, setLoadingTranslation] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [currentImage, setCurrentImage] = useState(0);
  const [pulseEvents, setPulseEvents] = useState(0);
  const isMobile = window.innerWidth < 768;
  const abortRef = useRef(null);

  useEffect(() => {
    if (!object) return;
    setNasaImages([]);
    setTranslated(null);
    setActiveTab('overview');
    setCurrentImage(0);

    fetchNasaImages(object);

    if (lang === 'en') {
      setTranslated({ description: object.description, facts: object.facts });
    } else if (lang === 'uz' && (object.descriptionUz || object.factsUz)) {
      // Use pre-existing Uzbek translation if available (Milky Way expansion objects)
      setTranslated({
        description: object.descriptionUz || object.description,
        facts: object.factsUz || object.facts,
        objectType: object.type,
      });
    } else {
      const cacheKey = `${object.id}_${lang}`;
      if (translationCache.has(cacheKey)) {
        setTranslated(translationCache.get(cacheKey));
      } else {
        translateAll(object, lang, cacheKey);
      }
    }
  }, [object?.id, lang]);

  const translateAll = async (obj, targetLang, cacheKey) => {
    setLoadingTranslation(true);
    try {
      const langName = LANG_NAMES[targetLang] || targetLang;
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a professional astronomical translator. Translate ALL the following content about the celestial object "${obj.name}" into ${langName}. 

IMPORTANT: 
- Every single word must be in ${langName}
- Keep scientific terms accurate  
- Do not leave any English text
- For Uzbek: use standard literary Uzbek (not Russian loan words)
- Return valid JSON only

Content to translate:

DESCRIPTION: ${obj.description}

FACTS (array of 5 items): ${JSON.stringify(obj.facts)}

OBJECT TYPE: ${obj.type}

Return this exact JSON:
{
  "description": "full description in ${langName}",
  "facts": ["fact1 in ${langName}", "fact2 in ${langName}", "fact3 in ${langName}", "fact4 in ${langName}", "fact5 in ${langName}"],
  "objectType": "type name in ${langName}"
}`,
        response_json_schema: {
          type: 'object',
          properties: {
            description: { type: 'string' },
            facts: { type: 'array', items: { type: 'string' } },
            objectType: { type: 'string' },
          },
          required: ['description', 'facts'],
        },
      });
      translationCache.set(cacheKey, result);
      setTranslated(result);
    } catch {
      // Fallback: show original
      setTranslated({ description: object.description, facts: object.facts, objectType: object.type });
    } finally {
      setLoadingTranslation(false);
    }
  };

  const fetchNasaImages = async (obj) => {
    setLoadingNasa(true);
    try {
      const query = encodeURIComponent(obj.nasaQuery || obj.name);
      const resp = await fetch(`https://images-api.nasa.gov/search?q=${query}&media_type=image&page_size=6`);
      const data = await resp.json();
      const imgs = (data?.collection?.items || [])
        .filter(item => item.links?.[0])
        .map(item => ({
          url: item.links[0].href,
          title: item.data?.[0]?.title || obj.name,
          date: item.data?.[0]?.date_created?.slice(0, 10) || '',
        }))
        .slice(0, 6);
      setNasaImages(imgs);
    } catch {
      setNasaImages([]);
    } finally {
      setLoadingNasa(false);
    }
  };

  if (!object) return null;

  const typeColor = TYPE_COLORS[object.type] || 'text-slate-300';
  const relatedObjects = (object.related || []).map(findAnyObject).filter(Boolean);
  const displayType = translated?.objectType || object.type;

  const isPulsarOrNS = object.category === 'pulsar' || object.category === 'magnetar' ||
    object.category === 'neutron_star' || object.type === 'Pulsar' || object.type === 'Magnetar' ||
    object.type === 'Neutron Star';
  const isMagnetar = object.category === 'magnetar' || object.type === 'Magnetar';

  const isBoyajianStar = object.textureType === 'boyajian_star';

  const tabs = [
    { id: 'overview', label: t.overview, icon: Info },
    ...(isPulsarOrNS ? [{ id: 'visualization', label: lang === 'uz' ? 'Pulsar' : 'Pulsar', icon: Radio }] : []),
    ...(isBoyajianStar ? [{ id: 'visualization', label: lang === 'uz' ? 'Simulyatsiya' : 'Simulation', icon: Zap }] : []),
    { id: 'images', label: t.images, icon: ImageIcon },
    { id: 'facts', label: t.facts, icon: Star },
  ];

  return (
    <>
      <div className="fixed inset-0 md:hidden bg-black/50 z-40" onClick={onClose} />
      <div
        className={`fixed z-50 glass-panel overflow-hidden ${
          isMobile
            ? 'bottom-0 left-0 right-0 rounded-t-3xl slide-in-up max-h-[85vh]'
            : 'top-4 right-4 bottom-4 rounded-2xl slide-in-right w-96'
        }`}
        style={{ border: `1px solid ${object.glowColor}25` }}
      >
        {/* Glow bar */}
        <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, transparent, ${object.glowColor}, transparent)` }} />

        {/* Header */}
        <div className="px-5 pt-5 pb-4 border-b border-white/5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center"
                style={{ background: `radial-gradient(circle, ${object.color}40, ${object.emissive}20)`, border: `1px solid ${object.glowColor}40`, boxShadow: `0 0 16px ${object.glowColor}40` }}>
                <div className="w-4 h-4 rounded-full" style={{ background: object.color }} />
              </div>
              <div>
                <h2 className="text-white font-heading font-bold text-base leading-tight">{object.name}</h2>
                <p className={`text-xs mt-0.5 font-medium ${typeColor}`}>
                  {loadingTranslation ? object.type : displayType}
                </p>
                <p className="mt-1 inline-block text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300/90 border border-amber-500/20" title={t.vizHint}>
                  {t.vizBadge}
                </p>
              </div>
            </div>
            <button onClick={onClose} aria-label="Yopish / Close" className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center flex-shrink-0">
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <div className="bg-white/3 rounded-lg px-3 py-2">
              <p className="text-slate-500 text-xs">{t.distanceFromEarth}</p>
              <p className="text-white text-xs font-medium mt-0.5">{object.distanceFromEarth}</p>
            </div>
            <div className="bg-white/3 rounded-lg px-3 py-2">
              <p className="text-slate-500 text-xs">{t.age}</p>
              <p className="text-white text-xs font-medium mt-0.5">{object.age}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5 px-2">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs font-medium transition-colors relative ${activeTab === tab.id ? 'text-white' : 'text-slate-500 hover:text-slate-300'}`}>
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
                {activeTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full" style={{ background: object.glowColor }} />}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="overflow-y-auto" style={{ maxHeight: isMobile ? '60vh' : 'calc(100% - 230px)' }}>
          
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="p-5 space-y-4">
              {loadingTranslation ? (
                <div className="flex flex-col items-center gap-3 py-8">
                  <Loader className="w-6 h-6 animate-spin text-blue-400" />
                  <p className="text-slate-400 text-sm">
                    {lang === 'uz' ? 'Tarjima qilinmoqda...' :
                     lang === 'ru' ? 'Переводится...' :
                     lang === 'ar' ? 'جارٍ الترجمة...' :
                     lang === 'zh' ? '翻译中...' :
                     lang === 'hi' ? 'अनुवाद हो रहा है...' :
                     'Translating...'}
                  </p>
                </div>
              ) : (
                <p className="text-slate-300 text-sm leading-relaxed">
                  {translated?.description || object.description}
                </p>
              )}

              <div>
                <h3 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">{t.physicalData}</h3>
                <div className="space-y-2">
                  {[
                    { icon: Ruler, label: t.size, value: object.size },
                    { icon: Weight, label: t.mass, value: object.mass },
                    { icon: Globe, label: t.distance, value: object.distanceFromEarth },
                    { icon: Clock, label: t.age, value: object.age },
                    object.orbitalPeriod ? { icon: Clock, label: lang === 'uz' ? 'Orbital davri' : 'Orbital Period', value: object.orbitalPeriod } : null,
                    object.discoveryYear ? { icon: Star, label: lang === 'uz' ? 'Kashfiyot yili' : 'Discovery Year', value: object.discoveryMethod ? `${object.discoveryYear} (${object.discoveryMethod})` : `${object.discoveryYear}` } : null,
                    object.surfaceTemp ? { icon: Globe, label: lang === 'uz' ? 'Sirt harorati' : 'Surface Temp', value: object.surfaceTemp } : null,
                    object.esi ? { icon: Star, label: 'Earth Similarity Index', value: `${object.esi} / 1.00 ${object.esi >= 0.8 ? '🟢' : object.esi >= 0.6 ? '🟡' : '🔴'}` } : null,
                    object.planetType ? { icon: Globe, label: lang === 'uz' ? 'Sayyora turi' : 'Planet Type', value: object.planetType } : null,
                    object.atmosphere ? { icon: Globe, label: lang === 'uz' ? 'Atmosfera' : 'Atmosphere', value: object.atmosphere } : null,
                    object.spectralClass ? { icon: Star, label: lang === 'uz' ? 'Spektral sinf' : 'Spectral Class', value: object.spectralClass } : null,
                    object.temperature ? { icon: Globe, label: lang === 'uz' ? 'Harorat' : 'Temperature', value: object.temperature } : null,
                    // Pulsar / Neutron Star scientific data
                    object.rotationPeriod ? { icon: Radio, label: lang === 'uz' ? 'Aylanish Davri' : 'Rotation Period', value: object.rotationPeriod } : null,
                    object.frequency ? { icon: Radio, label: lang === 'uz' ? 'Impuls Chastotasi' : 'Frequency', value: object.frequency } : null,
                    object.spinDownRate ? { icon: Zap, label: lang === 'uz' ? 'Aylanish Sekinlashuvi' : 'Spin-Down Rate', value: object.spinDownRate } : null,
                    object.magneticField ? { icon: MagnetIcon, label: lang === 'uz' ? 'Magnit Maydoni' : 'Magnetic Field', value: object.magneticField } : null,
                    object.dispersionMeasure ? { icon: Radio, label: lang === 'uz' ? 'Dispersiya O\'lchovi' : 'Dispersion Measure', value: object.dispersionMeasure } : null,
                    object.rightAscension ? { icon: Globe, label: lang === 'uz' ? 'O\'ng Ko\'tarilish' : 'Right Ascension', value: object.rightAscension } : null,
                    object.declination ? { icon: Globe, label: lang === 'uz' ? 'Og\'ish' : 'Declination', value: object.declination } : null,
                    object.galacticLongitude ? { icon: Globe, label: lang === 'uz' ? 'Galaktik Uzunlik' : 'Galactic Longitude', value: object.galacticLongitude } : null,
                    object.galacticLatitude ? { icon: Globe, label: lang === 'uz' ? 'Galaktik Kenglik' : 'Galactic Latitude', value: object.galacticLatitude } : null,
                    object.associatedSNR ? { icon: Star, label: lang === 'uz' ? 'Bog\'liq SNR' : 'Associated SNR', value: object.associatedSNR } : null,
                    object.dataSource ? { icon: Info, label: lang === 'uz' ? 'Ma\'lumot Manbai' : 'Data Source', value: object.dataSource } : null,
                    // Supernova Remnant scientific data
                    object.supernovaType ? { icon: Zap, label: lang === 'uz' ? 'Supernova Turi' : 'Supernova Type', value: object.supernovaType } : null,
                    object.expansionVelocity ? { icon: Zap, label: lang === 'uz' ? 'Kengayish Tezligi' : 'Expansion Velocity', value: object.expansionVelocity } : null,
                    object.progenitorStar ? { icon: Star, label: lang === 'uz' ? 'Ota Yulduz' : 'Progenitor Star', value: object.progenitorStar } : null,
                    object.remnantCore ? { icon: Atom, label: lang === 'uz' ? 'Qoldiq Yadrosi' : 'Remnant Core', value: object.remnantCore } : null,
                    object.neutronStarOrPulsar ? { icon: Radio, label: lang === 'uz' ? 'Neytron Yulduz/Pulsar' : 'Neutron Star/Pulsar', value: object.neutronStarOrPulsar } : null,
                    object.shockFront ? { icon: Zap, label: lang === 'uz' ? 'Zarb Fronti' : 'Shock Front', value: object.shockFront } : null,
                    object.ejecta ? { icon: Atom, label: lang === 'uz' ? 'Eyekta' : 'Ejecta', value: object.ejecta } : null,
                    object.gasComposition ? { icon: Globe, label: lang === 'uz' ? 'Gaz Tarkibi' : 'Gas Composition', value: object.gasComposition } : null,
                    object.magneticField ? { icon: MagnetIcon, label: lang === 'uz' ? 'Magnit Maydon' : 'Magnetic Field', value: object.magneticField } : null,
                    object.xRayEmission ? { icon: Zap, label: lang === 'uz' ? 'X-Nur Emissiya' : 'X-Ray Emission', value: object.xRayEmission } : null,
                    object.radioEmission ? { icon: Radio, label: lang === 'uz' ? 'Radio Emissiya' : 'Radio Emission', value: object.radioEmission } : null,
                    object.opticalEmission ? { icon: Globe, label: lang === 'uz' ? 'Optik Emissiya' : 'Optical Emission', value: object.opticalEmission } : null,
                    object.gammaRayEmission ? { icon: Zap, label: lang === 'uz' ? 'Gamma-Nur Emissiya' : 'Gamma-Ray Emission', value: object.gammaRayEmission } : null,
                    // Extreme phenomena data
                    object.commonName ? { icon: Star, label: lang === 'uz' ? 'Umumiy Nomi' : 'Common Name', value: object.commonName } : null,
                    object.scientificStatus ? { icon: Info, label: lang === 'uz' ? 'Ilmiy maqomi' : 'Scientific Status', value: object.scientificStatus } : null,
                    object.ringSystem ? { icon: Globe, label: lang === 'uz' ? 'Halqa Tizimi' : 'Ring System', value: object.ringSystem.comparison || object.ringSystem.estimatedRadius } : null,
                    object.atmosphericEscape ? { icon: Atom, label: lang === 'uz' ? 'Atmosfera Qochishi' : 'Atmospheric Escape', value: object.atmosphericEscape.rate } : null,
                    object.brightnessVariation ? { icon: Zap, label: lang === 'uz' ? 'Yorqinlik Oʻzgarishi' : 'Brightness Variation', value: object.brightnessVariation.maxDip } : null,
                  ].filter(Boolean).map(item => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="flex items-start gap-3 bg-white/3 rounded-lg px-3 py-2">
                        <Icon className="w-3.5 h-3.5 text-slate-500 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-slate-500 text-xs">{item.label}</p>
                          <p className="text-white text-xs font-medium">
                            {lang === 'uz' && typeof item.value === 'string'
                              ? item.value.replace(/light-years?/g, 'yorug‘lik yili')
                              : item.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {/* Confirmed/Candidate badge for pulsars and neutron stars */}
              {isPulsarOrNS && (
                <div className={`flex items-center gap-2 rounded-xl px-4 py-2.5 border ${
                  object.confirmed === false ? 'bg-amber-500/10 border-amber-500/30' : 'bg-green-500/10 border-green-500/30'
                }`}>
                  <span className="text-lg">{object.confirmed === false ? '⚠️' : '✓'}</span>
                  <div>
                    <p className={`text-xs font-heading font-bold ${object.confirmed === false ? 'text-amber-400' : 'text-green-400'}`}>
                      {object.confirmed === false
                        ? (lang === 'uz' ? 'NOMZOD — TASDIQLANMAGAN' : 'CANDIDATE — UNCONFIRMED')
                        : (lang === 'uz' ? 'TASDIQLANGAN' : 'CONFIRMED')}
                    </p>
                    <p className="text-slate-400 text-xs">
                      {object.confirmed === false
                        ? (lang === 'uz' ? 'Bu obyekt hali tasdiqlanmagan' : 'This object has not yet been confirmed')
                        : (lang === 'uz' ? 'Katalogda tasdiqlangan' : 'Catalogued and confirmed')}
                    </p>
                  </div>
                </div>
              )}

              {/* Scientific status badge for extreme phenomena */}
              {object.scientificStatus && (
                <div className={`flex items-center gap-2 rounded-xl px-4 py-2.5 border ${
                  object.scientificStatus === 'candidate' ? 'bg-amber-500/10 border-amber-500/30' :
                  object.scientificStatus === 'confirmed' ? 'bg-green-500/10 border-green-500/30' :
                  'bg-blue-500/10 border-blue-500/30'
                }`}>
                  <span className="text-lg">{object.scientificStatus === 'candidate' ? '⚠️' : object.scientificStatus === 'confirmed' ? '✓' : '🔬'}</span>
                  <div>
                    <p className={`text-xs font-heading font-bold ${
                      object.scientificStatus === 'candidate' ? 'text-amber-400' :
                      object.scientificStatus === 'confirmed' ? 'text-green-400' : 'text-blue-400'
                    }`}>
                      {object.scientificStatus === 'candidate' ? (lang === 'uz' ? 'NOMZOD — INFERENSIAL' : 'CANDIDATE — INFERRED') :
                       object.scientificStatus === 'confirmed' ? (lang === 'uz' ? 'TASDIQLANGAN' : 'CONFIRMED') :
                       (lang === 'uz' ? 'TASDIQLANGAN — TUSHUNARSIZ DIMMING' : 'CONFIRMED — UNEXPLAINED DIMMING')}
                    </p>
                    <p className="text-slate-400 text-xs">
                      {object.scientificStatus === 'candidate' ? (lang === 'uz' ? 'Halqa tizimi modelga asoslangan' : 'Ring system is model-based — not directly imaged') :
                       object.scientificStatus === 'confirmed' ? (lang === 'uz' ? 'Katalogda tasdiqlangan' : 'Catalogued and confirmed') :
                       (lang === 'uz' ? 'Dimming mexanizmi oʻrganilmoqda' : 'Dimming mechanism under investigation')}
                    </p>
                  </div>
                </div>
              )}

              {/* Scientific uncertainty */}
              {object.uncertainty && (
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl px-4 py-3">
                  <p className="text-amber-400 text-xs font-heading font-bold uppercase tracking-widest mb-1">
                    {lang === 'uz' ? 'Ilmiy noaniqlik' : 'Scientific Uncertainty'}
                  </p>
                  <p className="text-slate-400 text-xs leading-relaxed">{object.uncertainty}</p>
                </div>
              )}

              {/* J1407b — Uzbek visualization notice + ring view preset */}
              {object.id === 'j1407b' && (
                <div className="space-y-2">
                  <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl px-4 py-3">
                    <p className="text-blue-300 text-xs leading-relaxed">{object.uzbekNotice}</p>
                  </div>
                  <div className="flex items-center gap-2 bg-white/3 rounded-lg px-3 py-1.5">
                    <span className="text-xs">🔬</span>
                    <p className="text-slate-500 text-[10px] font-heading tracking-wide">{object.visualizationNote}</p>
                  </div>
                  <button
                    onClick={() => onNavigate(object)}
                    className="w-full bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-xl px-4 py-2.5 transition-colors flex items-center justify-center gap-2 group"
                  >
                    <span className="text-sm">🪐</span>
                    <span className="text-blue-300 text-xs font-heading font-bold tracking-wider">
                      {lang === 'uz' ? "HALQALAR KO'RINISHI" : 'RING VIEW'}
                    </span>
                  </button>
                </div>
              )}

              {/* Comparison cards — Saturn vs J1407b vs WASP-12b */}
              {(object.id === 'j1407b' || object.id === 'wasp-12b' || object.id === 'saturn') && (() => {
                const comparisons = [
                  { id: 'saturn', name: 'Saturn', icon: '🪐', fields: {
                    type: 'Gas Giant', scale: '1.0×', env: 'Cold outer solar system',
                    temp: '-178°C', rings: '282,000 km wide', atmosphere: 'H₂/He, stable',
                    dist: '9.5 AU from Sun', confidence: '✓ Confirmed',
                  }},
                  { id: 'j1407b', name: 'J1407b', icon: '💫', fields: {
                    type: 'Candidate (planet/brown dwarf)', scale: '~200× Saturn rings',
                    env: 'Young system (16 Myr)', temp: '~1,500 K (est.)',
                    rings: '~0.6 AU (inferred)', atmosphere: 'Unknown',
                    dist: '0.6 AU from star (est.)', confidence: '⚠ Candidate — inferred',
                  }},
                  { id: 'wasp-12b', name: 'WASP-12b', icon: '🔥', fields: {
                    type: 'Ultra-hot Jupiter', scale: '1.74 R_Jup', env: 'Extreme irradiation',
                    temp: '~2,580 K day side', rings: 'None',
                    atmosphere: 'Being stripped — escaping', dist: '0.023 AU from star',
                    confidence: '✓ Confirmed',
                  }},
                ].filter(c => c.id !== object.id);
                if (comparisons.length === 0) return null;
                return (
                  <div>
                    <h3 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">
                      {lang === 'uz' ? 'Qiyosiy Tahlil' : 'Comparison'}
                    </h3>
                    <div className="space-y-2">
                      {comparisons.map(c => (
                        <button key={c.id} onClick={() => onNavigate(findAnyObject(c.id))}
                          className="w-full bg-white/3 hover:bg-white/8 rounded-xl px-3 py-2.5 transition-colors text-left group">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-base">{c.icon}</span>
                            <p className="text-white text-xs font-heading font-bold">{c.name}</p>
                            <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-blue-400 ml-auto transition-colors" />
                          </div>
                          <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px]">
                            <p className="text-slate-500">Type: <span className="text-slate-300">{c.fields.type}</span></p>
                            <p className="text-slate-500">Temp: <span className="text-slate-300">{c.fields.temp}</span></p>
                            <p className="text-slate-500">Rings: <span className="text-slate-300">{c.fields.rings}</span></p>
                            <p className="text-slate-500">Atm: <span className="text-slate-300">{c.fields.atmosphere}</span></p>
                          </div>
                          <p className="text-slate-600 text-[10px] mt-1">{c.fields.confidence}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Habitable Zone Badge */}
              {object.inHabitableZone && (
                <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-2.5">
                  <span className="text-lg">🟢</span>
                  <div>
                    <p className="text-green-400 text-xs font-heading font-bold">HABITABLE ZONE</p>
                    <p className="text-green-300/70 text-xs">Liquid water may exist on the surface</p>
                  </div>
                </div>
              )}
              {object.parentStarName && (
                <div className="bg-white/3 rounded-xl px-4 py-2.5">
                  <p className="text-slate-500 text-xs">{lang === 'uz' ? 'Ona yulduz' : 'Parent Star'}</p>
                  <p className="text-white text-sm font-medium mt-0.5">⭐ {object.parentStarName}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{object.distanceFromEarth}</p>
                </div>
              )}

              {relatedObjects.length > 0 && (
                <div>
                  <h3 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">{t.relatedObjects}</h3>
                  <div className="flex flex-wrap gap-2">
                    {relatedObjects.map(rel => (
                      <button key={rel.id} onClick={() => onNavigate(rel)}
                        className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 rounded-full px-3 py-1.5 transition-colors text-xs text-slate-300 hover:text-white">
                        <div className="w-2 h-2 rounded-full" style={{ background: rel.color }} />
                        {rel.name}
                        <ChevronRight className="w-3 h-3 text-slate-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stellar Evolution Simulator — for star-type objects */}
              {(() => {
                const tt = object.textureType || '';
                const type = object.type || '';
                const isStar = tt === 'sun' || (type.includes('Star') &&
                  !type.includes('Neutron') && !type.includes('Pulsar') && !type.includes('Magnetar') && !type.includes('White Dwarf'));
                if (!isStar || !onStellarEvolution) return null;
                return (
                  <button
                    onClick={() => onStellarEvolution(object)}
                    className="w-full flex items-center gap-3 bg-gradient-to-r from-purple-500/15 to-blue-500/15 hover:from-purple-500/25 hover:to-blue-500/25 border border-purple-500/25 hover:border-purple-500/50 rounded-xl px-4 py-3 transition-all text-left group"
                  >
                    <span className="text-xl flex-shrink-0">⚛️</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-purple-300 text-sm font-heading font-bold">
                        {lang === 'uz' ? 'Yulduz Evolyutsiyasi' : 'Stellar Evolution'}
                      </p>
                      <p className="text-slate-500 text-xs mt-0.5">
                        {lang === 'uz'
                          ? "Yulduzning hayot siklini simulyatsiya qiling"
                          : 'Simulate the star\'s life cycle'}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-purple-500/40 group-hover:text-purple-400 transition-colors flex-shrink-0" />
                  </button>
                );
              })()}

              {/* Possible phenomena — events this object can participate in */}
              {(() => {
                const eventIds = getApplicableEvents(object);
                if (eventIds.length === 0) return null;
                return (
                  <div>
                    <h3 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-2">
                      {lang === 'uz' ? 'Mumkin boʻlgan hodisalar' : 'Possible phenomena'}
                    </h3>
                    <div className="space-y-2">
                      {eventIds.map(id => {
                        const ev = COSMIC_EVENT_TYPES[id];
                        if (!ev) return null;
                        return (
                          <button
                            key={id}
                            onClick={() => {
                              cosmicEventEngine.startEvent(id, object);
                              if (onSimulateEvent) onSimulateEvent();
                            }}
                            className="w-full flex items-center gap-3 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 hover:from-blue-500/20 hover:to-cyan-500/20 border border-blue-500/20 hover:border-blue-500/40 rounded-xl px-4 py-2.5 transition-all text-left group"
                          >
                            <span className="text-lg flex-shrink-0">{ev.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-blue-300 text-xs font-heading font-bold">{ev.label[lang] || ev.label.en}</p>
                              <p className="text-slate-500 text-[10px] truncate mt-0.5">
                                {ev.dataSource === 'educational_simulation'
                                  ? (lang === 'uz' ? "Taʼlimiy simulyatsiya" : "Educational simulation")
                                  : (lang === 'uz' ? "Illyustrativ vizualizatsiya" : "Illustrative visualization")}
                              </p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-blue-500/40 group-hover:text-blue-400 transition-colors flex-shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

              {/* Neutron Star Physics — educational section + mass vs size */}
              {isPulsarOrNS && (
                <NeutronStarPhysics object={object} lang={lang} />
              )}
            </div>
          )}

          {/* Visualization Tab — Pulsar interactive visualization */}
          {activeTab === 'visualization' && isPulsarOrNS && (
            <div className="p-5 space-y-4">
              {/* Pulsar type badge */}
              {object.pulsarType && (
                <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/30 rounded-xl px-4 py-2.5">
                  <Radio className="w-4 h-4 text-cyan-400" />
                  <div>
                    <p className="text-cyan-400 text-xs font-heading font-bold uppercase tracking-widest">
                      {object.pulsarType === 'millisecond' ? (lang === 'uz' ? 'MILLISEKUNDLI PULSAR' : 'MILLISECOND PULSAR') :
                       object.pulsarType === 'gamma-ray' ? (lang === 'uz' ? 'GAMMA-NURLI PULSAR' : 'GAMMA-RAY PULSAR') :
                       object.pulsarType === 'x-ray' ? (lang === 'uz' ? 'X-NURLI PULSAR' : 'X-RAY PULSAR') :
                       (lang === 'uz' ? 'RADIO PULSAR' : 'RADIO PULSAR')}
                    </p>
                    <p className="text-slate-400 text-xs mt-0.5">
                      {object.pulsarType === 'millisecond'
                        ? (lang === 'uz' ? 'Soniyada yuzlab marta aylanadi — "qayta ishlangan" pulsar' : 'Spins hundreds of times per second — a "recycled" pulsar')
                        : object.pulsarType === 'gamma-ray'
                        ? (lang === 'uz' ? 'Gamma-nurlarda yorqin, radio-da zaif yoki invisible' : 'Bright in gamma rays, faint or invisible in radio')
                        : (lang === 'uz' ? 'Radio to\'lqinlarda impulslar chiqaradi' : 'Emits pulses in radio waves')}
                    </p>
                  </div>
                </div>
              )}
              {isMagnetar && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-2.5">
                  <MagnetIcon className="w-4 h-4 text-red-400" />
                  <div>
                    <p className="text-red-400 text-xs font-heading font-bold uppercase tracking-widest">
                      {lang === 'uz' ? 'MAGNITAR' : 'MAGNETAR'}
                    </p>
                    <p className="text-slate-400 text-xs mt-0.5">
                      {object.magnetarType === 'SGR' ? (lang === 'uz' ? 'Soft Gamma Repeater — gigant portlashlar' : 'Soft Gamma Repeater — giant flares') :
                       object.magnetarType === 'AXP' ? (lang === 'uz' ? 'Anomaliya X-nurli Pulsar' : 'Anomalous X-ray Pulsar') :
                       (lang === 'uz' ? 'O\'tuvchi magnitar' : 'Transient magnetar')}
                    </p>
                  </div>
                </div>
              )}

              <PulsarVisualizer object={object} onPulse={() => setPulseEvents(e => e + 1)} />
              <PulseSignalGraph object={object} pulseEvents={pulseEvents} />

              {/* Discovery info */}
              {object.discoveryInfo && (
                <div className="bg-white/3 rounded-xl p-3 border border-white/5">
                  <p className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest mb-1">
                    {lang === 'uz' ? 'Kashfiyot Ma\'lumotlari' : 'Discovery Information'}
                  </p>
                  <p className="text-slate-300 text-xs leading-relaxed">{object.discoveryInfo}</p>
                </div>
              )}
            </div>
          )}

          {/* Visualization Tab — Boyajian's Star occultation simulation */}
          {activeTab === 'visualization' && isBoyajianStar && (
            <div className="p-5 space-y-4">
              <OccultationSimulation lang={lang} />
              {/* Scientific context */}
              <div className="bg-white/3 rounded-xl p-3 border border-white/5 space-y-2">
                <p className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest">
                  {lang === 'uz' ? 'Dimming Hodisasi' : 'The Dimming Phenomenon'}
                </p>
                <p className="text-slate-300 text-xs leading-relaxed">
                  {lang === 'uz'
                    ? "Boyajian yulduzida Kepler kosmik apparati tomonidan 22% gacha boʻlgan noregulyar dimming aniqlandi. Bu odatda sayyora tranzitlaridan (1%) ancha katta. Eng ehtimol izoh — yulduz atrofidagi chang/debri."
                    : "Boyajian's Star exhibited irregular brightness dips up to 22% — far deeper than typical planet transits (~1%). The leading explanation is circumstellar dust or debris passing in front of the star."}
                </p>
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mt-2">
                  <p className="text-red-300 text-[10px] font-medium">
                    {lang === 'uz'
                      ? "⚠ Bu yulduzda begona tsivilizatsiya megastrukturasi YOʻQ — bu infraqizil kuzatuvlar bilan istisno qilingan."
                      : "⚠ This star does NOT have an alien megastructure — this has been ruled out by infrared observations."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Images Tab */}
          {activeTab === 'images' && (
            <div className="p-5">
              {loadingNasa ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <Loader className="w-6 h-6 animate-spin text-blue-400" />
                  <p className="text-slate-500 text-sm">{t.loadingNasa}</p>
                </div>
              ) : nasaImages.length > 0 ? (
                <div className="space-y-4">
                  <div className="relative rounded-xl overflow-hidden">
                    <img src={nasaImages[currentImage]?.url} alt={nasaImages[currentImage]?.title}
                      className="w-full h-48 object-cover" onError={e => e.target.style.display='none'} />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                      <p className="text-white text-xs font-medium">{nasaImages[currentImage]?.title}</p>
                      {nasaImages[currentImage]?.date && <p className="text-slate-400 text-xs">{nasaImages[currentImage].date}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {nasaImages.map((img, idx) => (
                      <button key={idx} onClick={() => setCurrentImage(idx)}
                        className={`rounded-lg overflow-hidden transition-all ${idx === currentImage ? 'ring-2 ring-blue-500' : 'opacity-60 hover:opacity-100'}`}>
                        <img src={img.url} alt={img.title} className="w-full h-16 object-cover"
                          onError={e => e.target.parentElement.style.display='none'} />
                      </button>
                    ))}
                  </div>
                  <p className="text-slate-500 text-xs text-center">{t.nasaCredit}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-500">
                  <ImageIcon className="w-8 h-8 opacity-40" />
                  <p className="text-sm">{t.noImages}</p>
                </div>
              )}
            </div>
          )}

          {/* Facts Tab */}
          {activeTab === 'facts' && (
            <div className="p-5 space-y-3">
              <h3 className="text-slate-400 text-xs font-heading font-semibold uppercase tracking-widest">{t.scientificFacts}</h3>
              {loadingTranslation ? (
                <div className="flex flex-col items-center gap-3 py-8">
                  <Loader className="w-6 h-6 animate-spin text-blue-400" />
                  <p className="text-slate-400 text-sm">
                    {lang === 'uz' ? 'Faktlar tarjima qilinmoqda...' : 'Translating facts...'}
                  </p>
                </div>
              ) : (
                (translated?.facts || object.facts)?.map((fact, idx) => (
                  <div key={idx} className="flex gap-3 bg-white/3 rounded-xl px-4 py-3">
                    <div className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold"
                      style={{ background: `${object.glowColor}20`, border: `1px solid ${object.glowColor}40`, color: object.glowColor }}>
                      {idx + 1}
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed">{fact}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}