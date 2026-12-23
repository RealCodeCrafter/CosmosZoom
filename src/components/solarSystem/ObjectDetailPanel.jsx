// ObjectDetailPanel — Scientific detail view for any solar system object
import { uzObject } from '../../data/localUz';
import React, { useState } from 'react';
import { X, Globe, Moon as MoonIcon, Sparkles, Sun, Mountain, Orbit } from 'lucide-react';
import { getMoonsOfParent, getSolarSystemObjectById } from '../../data/solarSystem';

function formatValue(value, unit = '') {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'number') {
    if (Math.abs(value) > 1e6) return `${value.toExponential(3)} ${unit}`.trim();
    if (Math.abs(value) < 0.001 && value !== 0) return `${value.toExponential(3)} ${unit}`.trim();
    return `${value.toLocaleString()} ${unit}`.trim();
  }
  return `${value} ${unit}`.trim();
}

function DataField({ label, value, unit }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-white/5">
      <span className="text-xs text-slate-400">{label}</span>
      <span className="text-xs text-white font-body text-right">
        {value === null || value === undefined ? (
          <span className="text-slate-600">Data unavailable</span>
        ) : (
          formatValue(value, unit)
        )}
      </span>
    </div>
  );
}

const TYPE_ICONS = {
  'Planet': Globe,
  'Natural Satellite': MoonIcon,
  'Dwarf Planet': Globe,
  'Asteroid': Mountain,
  'Comet': Sparkles,
  'Centaur': Mountain,
  'Trans-Neptunian Object': Globe,
  'Star': Sun,
  'Region': Orbit,
};

export default function ObjectDetailPanel({ object, onClose, onNavigate, lang = 'en' }) {
  const [tab, setTab] = useState('overview');

  if (!object) return null;

  const localized = lang === 'uz' ? uzObject(object) : object;
  const description = lang === 'uz' ? localized.descriptionUz : object.description;
  const facts = lang === 'uz' ? localized.factsUz : object.facts;
  const Icon = TYPE_ICONS[object.objectType] || Globe;
  const childMoons = getMoonsOfParent(object.id);
  const isRegion = object.objectType === 'Region';

  // Scientific status — distinguishes observed data from inferred/conceptual
  const scientificStatus = object.isConceptual
    ? { label: 'CONCEPTUAL', color: 'amber', desc: 'Inferred region — individual objects not directly observed' }
    : object.population?.includes('Oort Cloud') || object.population?.includes('Detached')
    ? { label: 'INFERRED', color: 'amber', desc: 'Properties inferred from indirect observations' }
    : object.discoveryDate && object.discoveryDate !== 'Prehistoric'
    ? { label: 'OBSERVED', color: 'green', desc: 'Directly observed and catalogued' }
    : { label: 'OBSERVED', color: 'green', desc: 'Known since antiquity' };
  const statusColorMap = {
    green: 'bg-green-500/10 border-green-500/30 text-green-400',
    amber: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  };

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full max-w-md slide-in-right">
      <div className="h-full glass-panel border-l border-white/10 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-black/60 backdrop-blur-xl px-5 py-4 border-b border-white/10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center"
                style={{
                  background: `radial-gradient(circle, ${object.color || '#666'}40, transparent 70%)`,
                  border: `1px solid ${object.color || '#666'}40`,
                }}
              >
                <Icon className="w-6 h-6" style={{ color: object.color || '#999' }} />
              </div>
              <div>
                <h2 className="text-lg font-heading font-bold text-white">{object.name}</h2>
                <p className="text-xs text-slate-400">{object.objectType}</p>
                {object.parentBody && (
                  <p className="text-xs text-blue-400/70">Orbits {object.parentBody}</p>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-4">
            {['overview', 'data', 'facts'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-heading font-bold tracking-wider transition-all ${
                  tab === t
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-4">
          {tab === 'overview' && (
            <div className="space-y-4">
              {/* Classification badge */}
              {object.classification && (
                <div className="inline-block px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20">
                  <span className="text-xs text-purple-300 font-body">{object.classification}</span>
                </div>
              )}

              {/* Scientific status badge — OBSERVED / INFERRED / CONCEPTUAL */}
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border ${statusColorMap[scientificStatus.color]}`}>
                <span className="text-xs font-heading font-bold tracking-wider">{scientificStatus.label}</span>
                <span className="text-xs text-slate-400 font-body hidden sm:inline">{scientificStatus.desc}</span>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-300 leading-relaxed font-body">
                {description || 'No description available.'}
              </p>

              {/* Key stats */}
              {!isRegion && (
                <div className="grid grid-cols-2 gap-3">
                  {object.diameter && (
                    <div className="glass-panel rounded-xl p-3">
                      <p className="text-xs text-slate-500">Diameter</p>
                      <p className="text-sm text-white font-body">{formatValue(object.diameter, 'km')}</p>
                    </div>
                  )}
                  {object.orbitalRadius != null && (
                    <div className="glass-panel rounded-xl p-3">
                      <p className="text-xs text-slate-500">Orbital Radius</p>
                      <p className="text-sm text-white font-body">
                        {object.orbitalRadius < 1000
                          ? `${object.orbitalRadius} AU`
                          : `${formatValue(object.orbitalRadius, 'km')}`}
                      </p>
                    </div>
                  )}
                  {object.orbitalPeriod && (
                    <div className="glass-panel rounded-xl p-3">
                      <p className="text-xs text-slate-500">Orbital Period</p>
                      <p className="text-sm text-white font-body">
                        {Math.abs(object.orbitalPeriod) > 365
                          ? `${(Math.abs(object.orbitalPeriod) / 365.25).toFixed(2)} years`
                          : `${formatValue(Math.abs(object.orbitalPeriod), 'days')}`}
                      </p>
                    </div>
                  )}
                  {object.moonCount !== undefined && object.moonCount > 0 && (
                    <div className="glass-panel rounded-xl p-3">
                      <p className="text-xs text-slate-500">Known Moons</p>
                      <p className="text-sm text-white font-body">{object.moonCount}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Region-specific info */}
              {isRegion && (
                <div className="glass-panel rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Mountain className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-heading text-amber-400 tracking-wider">REGION INFO</span>
                  </div>
                  <div className="space-y-1 text-xs text-slate-400">
                    {object.orbitalRadiusMin && (
                      <p>Inner boundary: {object.orbitalRadiusMin} AU</p>
                    )}
                    {object.orbitalRadiusMax && (
                      <p>Outer boundary: {object.orbitalRadiusMax} AU</p>
                    )}
                    {object.isConceptual && (
                      <p className="text-amber-400/70 mt-2 italic">
                        ⚠ Conceptual visualization — individual objects not directly observed
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Child moons */}
              {childMoons.length > 0 && (
                <div>
                  <h3 className="text-xs font-heading text-slate-400 tracking-wider mb-2">
                    NATURAL SATELLITES ({childMoons.length})
                  </h3>
                  <div className="space-y-1 max-h-48 overflow-y-auto">
                    {childMoons.map(moon => (
                      <button
                        key={moon.id}
                        onClick={() => onNavigate && onNavigate(moon)}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-left"
                      >
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ background: moon.color || '#888' }}
                        />
                        <span className="text-sm text-white flex-1">{moon.name}</span>
                        {moon.diameter && (
                          <span className="text-xs text-slate-500">{moon.diameter} km</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Parent body navigation */}
              {object.parentBody && object.parentBody !== 'Sun' && (
                <button
                  onClick={() => {
                    const parent = getSolarSystemObjectById(object.parentBody.toLowerCase());
                    if (parent && onNavigate) onNavigate(parent);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                >
                  <Orbit className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-white">Go to {object.parentBody}</span>
                </button>
              )}
            </div>
          )}

          {tab === 'data' && (
            <div className="space-y-1">
              <DataField label="Diameter" value={object.diameter} unit="km" />
              <DataField label="Radius" value={object.radius} unit="km" />
              <DataField label="Mass" value={object.mass} unit="kg" />
              <DataField label="Density" value={object.density} unit="g/cm³" />
              <DataField label="Surface Gravity" value={object.gravity} unit="m/s²" />
              <DataField label="Escape Velocity" value={object.escapeVelocity} unit="km/s" />
              <DataField label="Orbital Period" value={object.orbitalPeriod} unit="days" />
              <DataField label="Orbital Radius" value={object.orbitalRadius} unit="AU" />
              <DataField label="Eccentricity" value={object.eccentricity} />
              <DataField label="Inclination" value={object.inclination} unit="°" />
              <DataField label="Rotation Period" value={object.rotationPeriodHours} unit="hours" />
              <DataField label="Discovery Date" value={object.discoveryDate} />
              <DataField label="Discoverer" value={object.discoverySource} />
              <DataField label="Atmosphere" value={object.atmosphere} />
              <DataField label="Temperature" value={object.temperature} />
              <DataField label="Surface Composition" value={object.surfaceComposition} />
              <DataField label="Classification" value={object.classification} />
              {object.hasRings && (
                <div className="mt-3 glass-panel rounded-xl p-3">
                  <p className="text-xs font-heading text-amber-400 tracking-wider mb-1">RING SYSTEM</p>
                  <p className="text-xs text-slate-300">{object.ringInfo?.width || 'Present'}</p>
                  {object.ringInfo?.innerRadius && (
                    <p className="text-xs text-slate-500 mt-1">
                      Inner: {object.ringInfo.innerRadius} km · Outer: {object.ringInfo.outerRadius} km
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'facts' && (
            <div className="space-y-2">
              {facts && facts.length > 0 ? (
                facts.map((fact, i) => (
                  <div key={i} className="flex gap-3 items-start glass-panel rounded-xl p-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs text-blue-400 font-bold">{i + 1}</span>
                    </div>
                    <p className="text-sm text-slate-300 font-body">{fact}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No facts available for this object.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
