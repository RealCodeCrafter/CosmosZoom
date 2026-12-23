import React from 'react';
import { COSMIC_OBJECTS } from '../../data/cosmicObjects';
import { STAR_SYSTEM_OBJECTS } from '../../data/starSystems';
import { EXOPLANETS } from '../../data/exoplanets';
import { findMilkyWayObject } from '../../data/milkyWay';

// Universal lookup across all databases
function findAnyObject(id) {
  const cosmic = COSMIC_OBJECTS.find(o => o.id === id);
  if (cosmic) return cosmic;
  const star = STAR_SYSTEM_OBJECTS.find(o => o.id === id);
  if (star) return star;
  const exo = EXOPLANETS.find(o => o.id === id);
  if (exo) return exo;
  return findMilkyWayObject(id) || null;
}

const TYPE_COLORS = {
  'Planet': '#60A5FA',
  'Natural Satellite': '#9CA3AF',
  'G-type Main Sequence Star': '#FCD34D',
  'Red Dwarf Star': '#FCA5A5',
  'Blue Supergiant Star': '#93C5FD',
  'Red Supergiant Star': '#FCA5A5',
  'Binary Star System': '#FDE68A',
  'Dwarf Planet': '#FCD34D',
  'Emission Nebula': '#F9A8D4',
  'Supernova Remnant': '#93C5FD',
  'Planetary Nebula': '#67E8F9',
  'Spiral Galaxy': '#C4B5FD',
  'Giant Elliptical Galaxy': '#FDE68A',
  'Globular Star Cluster': '#FDE68A',
  'Open Star Cluster': '#DBEAFE',
  'Supermassive Black Hole': '#A78BFA',
  'Galaxy Cluster': '#FCA5A5',
  'Supercluster': '#FDBA74',
  'Gas Giant': '#FDE68A',
  'Ice Giant': '#67E8F9',
  'Terrestrial Planet': '#60A5FA',
  'Irregular Dwarf Galaxy': '#FDE68A',
  'Large-Scale Structure': '#E2E8F0',
  'Observable Universe': '#F8FAFC',
  'Periodic Comet': '#E0F2FE',
  'Molecular Cloud / Stellar Nursery': '#C4B5FD',
  'H II Region': '#6EE7B7',
  'Galaxy Group': '#CBD5E1',
  // Pulsars, Neutron Stars, Magnetars
  'Pulsar': '#67E8F9',
  'Magnetar': '#FCA5A5',
  'Neutron Star': '#93C5FD',
  // Additional Milky Way types
  'O-type Star': '#DBEAFE', 'B-type Star': '#93C5FD',
  'A-type Star': '#E0F2FE', 'F-type Star': '#FEF3C7',
  'G-type Star': '#FCD34D', 'K-type Star': '#FDBA74',
  'M-type Star': '#FCA5A5', 'White Dwarf Star': '#E2E8F0',
  'Dark Nebula': '#C4B5FD', 'Reflection Nebula': '#93C5FD',
  'Molecular Cloud': '#C4B5FD', 'Emission/Reflection Nebula': '#F9A8D4',
  'Stellar Black Hole': '#60A5FA', 'Intermediate Black Hole': '#A78BFA',
  'Galactic Region': '#FCD34D', 'Exoplanet System': '#6EE7B7',
  'Unbarred Spiral Galaxy': '#C4B5FD',
};

export default function ObjectLabels({ labels, hoveredId, onLabelClick }) {
  if (!labels) return null;

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 10 }}>
      {labels.map(label => {
        if (!label.visible || !label.name) return null;

        // The scene already knows the object — fall back to a database lookup
        // only for labels that arrive without it.
        const obj = label.obj || findAnyObject(label.id);
        if (!obj) return null;

        const color = TYPE_COLORS[obj.type] || '#E2E8F0';
        const isHovered = hoveredId === label.id;

        return (
          <div
            key={label.id}
            className="absolute pointer-events-auto cursor-pointer transition-opacity duration-300"
            style={{
              left: label.x + 12,
              top: label.y - 10,
              opacity: isHovered ? 1 : 0.7,
            }}
            onClick={() => onLabelClick(obj)}
          >
            {/* Dot connector */}
            <div className="flex items-center gap-1.5">
              <div
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ background: color, boxShadow: `0 0 6px ${color}` }}
              />
              <span
                className="text-xs font-heading font-medium whitespace-nowrap tracking-wide"
                style={{ color, textShadow: `0 0 8px ${color}40` }}
              >
                {obj.name}
              </span>
            </div>

            {/* Hover tooltip */}
            {isHovered && (
              <div className="absolute left-4 top-5 glass-panel rounded-lg px-3 py-2 fade-in border border-white/10 min-w-36">
                <p className="text-white text-xs font-medium font-heading">{obj.name}</p>
                <p className="text-xs mt-0.5" style={{ color }}>{obj.type}</p>
                <p className="text-slate-400 text-xs mt-1">{obj.distanceFromEarth}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}