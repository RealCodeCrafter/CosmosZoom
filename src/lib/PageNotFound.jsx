import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home } from 'lucide-react';

// Shown for any unknown route. Styled to match the dark cosmic UI, and it
// reports a real 404 status to crawlers once it has rendered.
export default function PageNotFound() {
  const location = useLocation();
  const pageName = location.pathname.substring(1);

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, []);

  return (
    <div className="fixed inset-0 overflow-y-auto bg-black">
      <div
        className="fixed inset-0 pointer-events-none opacity-60"
        style={{
          background: `
            radial-gradient(1px 1px at 20% 30%, rgba(255,255,255,0.45), transparent),
            radial-gradient(1px 1px at 60% 70%, rgba(200,220,255,0.35), transparent),
            radial-gradient(1.5px 1.5px at 80% 20%, rgba(255,255,255,0.35), transparent),
            radial-gradient(1px 1px at 40% 80%, rgba(200,220,255,0.25), transparent),
            radial-gradient(1px 1px at 90% 50%, rgba(255,255,255,0.3), transparent)
          `,
        }}
      />

      <div className="relative z-10 min-h-full flex items-center justify-center p-6">
        <div className="glass-panel rounded-3xl px-8 py-10 max-w-md w-full text-center border border-blue-500/20">
          <p className="font-heading font-black text-7xl tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-b from-blue-300 to-blue-700">
            404
          </p>
          <p className="text-slate-600 text-xs font-mono mt-2 truncate">/{pageName}</p>

          <h1 className="text-white font-heading font-bold text-lg mt-6">Sahifa topilmadi</h1>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            Bu manzil mavjud emas yoki ko‘chirilgan. Koinot xaritasiga qaytib, qidiruvdan
            foydalanib ko‘ring.
          </p>
          <p className="text-slate-600 text-xs mt-1.5">Page not found</p>

          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-2 rounded-full px-5 py-2.5 bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 transition-colors"
          >
            <Home className="w-4 h-4 text-blue-300" />
            <span className="text-blue-200 text-sm font-heading font-bold tracking-wider">
              BOSH SAHIFA
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}