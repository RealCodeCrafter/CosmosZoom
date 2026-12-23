import React from 'react';
import { X, Instagram, Star } from 'lucide-react';
import { useTranslation } from '../../lib/translations';

export default function CreatorCard({ onClose, lang = 'en' }) {
  const t = useTranslation(lang);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="glass-panel rounded-3xl p-8 max-w-sm w-full mx-4 border border-blue-500/20 glow-blue fade-in relative">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4 text-slate-400" />
        </button>

        {/* Avatar */}
        <div className="flex justify-center mb-5">
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center relative"
            style={{
              background: 'radial-gradient(circle, rgba(139,92,246,0.4), rgba(59,130,246,0.2))',
              border: '2px solid rgba(139,92,246,0.5)',
              boxShadow: '0 0 40px rgba(139,92,246,0.4), 0 0 80px rgba(59,130,246,0.2)',
            }}
          >
            <span className="text-4xl">👨‍🚀</span>
            {/* Orbit ring */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                border: '1px dashed rgba(139,92,246,0.3)',
                transform: 'scale(1.3)',
              }}
            />
          </div>
        </div>

        {/* Name */}
        <h2 className="text-white font-display font-bold text-2xl text-center mb-1 text-glow-blue tracking-wide">
          Mammatsaliyevich
        </h2>

        {/* Role */}
        <p className="text-slate-400 text-center text-sm mb-1">{t.creatorRole}</p>

        {/* Stars decoration */}
        <div className="flex justify-center gap-1 mb-5">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
          ))}
        </div>

        {/* Credit text */}
        <div
          className="rounded-xl px-4 py-3 mb-5 text-center"
          style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.15)' }}
        >
          <p className="text-slate-300 text-sm leading-relaxed">
            {t.creatorCredit}{' '}
            <span className="text-blue-400 font-semibold">Mammatsaliyevich</span>
          </p>
        </div>

        {/* Instagram button */}
        <a
          href="https://instagram.com/mammatsaliyevich"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl font-heading font-bold text-sm tracking-wider text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, #833AB4, #FD1D1D, #F77737)',
            boxShadow: '0 0 30px rgba(131,58,180,0.4)',
          }}
        >
          <Instagram className="w-4 h-4" />
          @mammatsaliyevich
        </a>

        {/* Footer note */}
        <p className="text-slate-600 text-xs text-center mt-4">
          {t.tapInstagram}
        </p>
      </div>
    </div>
  );
}