import React from 'react';
import { ChevronRight, Globe } from 'lucide-react';
import { useTranslation } from '../../lib/translations';

const LANG_OPTIONS = [
  { code: 'en', label: 'EN' }, { code: 'uz', label: 'UZ' }, { code: 'ru', label: 'RU' },
  { code: 'tr', label: 'TR' }, { code: 'ar', label: 'AR' }, { code: 'fr', label: 'FR' },
  { code: 'de', label: 'DE' }, { code: 'es', label: 'ES' }, { code: 'zh', label: '中' },
  { code: 'ja', label: 'JA' }, { code: 'ko', label: 'KO' }, { code: 'hi', label: 'HI' },
];

export default function WelcomeOverlay({ onDismiss, lang = 'en', onLangChange }) {
  const t = useTranslation(lang);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="glass-panel rounded-3xl p-8 max-w-lg w-full mx-4 border border-blue-500/20 glow-blue fade-in">
        <div className="flex justify-center mb-5">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{
              background: 'radial-gradient(circle, rgba(59,130,246,0.3), rgba(139,92,246,0.15))',
              border: '1px solid rgba(59,130,246,0.3)',
              boxShadow: '0 0 40px rgba(59,130,246,0.3), 0 0 80px rgba(139,92,246,0.15)',
            }}
          >
            <span className="text-4xl">🌌</span>
          </div>
        </div>

        <h1 className="text-white font-display font-bold text-3xl text-center mb-2 text-glow-blue tracking-wide">
          {t.welcomeTitle}
        </h1>
        <p className="text-slate-400 text-center text-sm mb-6 leading-relaxed">
          {t.welcomeSubtitle}
        </p>

        <div className="grid grid-cols-2 gap-2 mb-6">
          {t.welcomeFeatures.map((f) => (
            <div key={f.label} className="flex items-start gap-2.5 bg-white/3 rounded-xl px-3 py-2.5">
              <span className="text-lg flex-shrink-0">{f.icon}</span>
              <div>
                <p className="text-white text-xs font-medium">{f.label}</p>
                <p className="text-slate-500 text-xs leading-tight mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onDismiss}
          className="w-full py-3.5 rounded-2xl font-heading font-bold text-sm tracking-widest text-white flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
            boxShadow: '0 0 30px rgba(59,130,246,0.4), 0 0 60px rgba(139,92,246,0.2)',
          }}
        >
          {t.welcomeButton}
          <ChevronRight className="w-4 h-4" />
        </button>

        <p className="text-slate-600 text-xs text-center mt-3">
          {t.welcomeFooter}
        </p>

        {/* Language selector */}
        {onLangChange && (
          <div className="mt-4 flex items-center gap-2 flex-wrap justify-center">
            <Globe className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
            {LANG_OPTIONS.map(l => (
              <button
                key={l.code}
                onClick={() => onLangChange(l.code)}
                className={`text-xs px-2 py-0.5 rounded-md font-heading font-bold transition-all ${
                  lang === l.code
                    ? 'text-blue-400 bg-blue-500/20 border border-blue-500/40'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}