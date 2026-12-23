import React from 'react';
import { Atom, Zap, Gauge, Magnet, RotateCw, Thermometer } from 'lucide-react';

/**
 * Neutron Star Physics — educational section
 * Explains extreme density, strong gravity, rapid rotation, magnetic fields
 * Includes a visual mass vs size comparison (Sun → Neutron Star)
 */
export default function NeutronStarPhysics({ object, lang = 'en' }) {
  const isUz = lang === 'uz';

  const physicsItems = [
    {
      icon: Atom,
      title: isUz ? 'Ekstremal Zichlik' : 'Extreme Density',
      desc: isUz
        ? 'Neytron yulduzning moddasi shunchalik zichki, bir choy qoshiq massasi bir necha million tonnani tashkil etadi. Yerdagi biron bir moddaga o\'xshamaydi.'
        : 'A neutron star\'s matter is so dense that a single teaspoon would weigh millions of tons. Nothing on Earth compares.',
      color: '#67E8F9',
    },
    {
      icon: Gauge,
      title: isUz ? 'Kichik Radius' : 'Tiny Radius',
      desc: isUz
        ? 'Neytron yulduz atigi ~10-15 km radiusga ega, lekin Quyosh massasiga ega. Bu shahar o\'lchamidagi obyektga quyosh massasi sig\'imi.'
        : 'A neutron star has a radius of only ~10-15 km yet contains a Sun\'s worth of mass. A stellar mass in a city-sized object.',
      color: '#A5F3FC',
    },
    {
      icon: Zap,
      title: isUz ? 'Kuchli Gravitatsiya' : 'Strong Gravity',
      desc: isUz
        ? 'Gravitatsiya Yerdan 100 milliard marta kuchliroq. Yuzasidan qutqarib qolish tezligi yorug\'lik tezligining 40-50% ni tashkil etadi.'
        : 'Surface gravity is 100 billion times stronger than Earth\'s. Escape velocity reaches 40-50% the speed of light.',
      color: '#3B82F6',
    },
    {
      icon: RotateCw,
      title: isUz ? 'Tez Aylanish' : 'Rapid Rotation',
      desc: isUz
        ? 'Neytron yulduzlar soniyada yuzlab marta aylanishi mumkin. Impuls momenti saqlanishi tufayli yulduz qisqarganda aylanish tezlashadi.'
        : 'Neutron stars can spin hundreds of times per second. Conservation of angular momentum speeds rotation as the star collapses.',
      color: '#FCD34D',
    },
    {
      icon: Magnet,
      title: isUz ? 'Kuchli Magnit Maydon' : 'Magnetic Fields',
      desc: isUz
        ? 'Magnit maydon Yerdan trillionlab marta kuchliroq. Magnitarlarda u 10¹⁵ Gauss ga yetadi — koinotdagi eng kuchli magnit maydonlar.'
        : 'Magnetic fields are trillions of times stronger than Earth\'s. Magnetars reach 10¹⁵ Gauss — the strongest known in the universe.',
      color: '#EF4444',
    },
    {
      icon: Thermometer,
      title: isUz ? 'Yuqori Harorat' : 'High Temperature',
      desc: isUz
        ? 'Yuzasining harorati million darajaga yetadi. Sovib borayotgan neytron yulduzlar millionlab yillar davomida X-nurlar chiqaradi.'
        : 'Surface temperatures reach millions of degrees. Cooling neutron stars emit X-rays for millions of years.',
      color: '#F59E0B',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Physics grid */}
      <div className="grid grid-cols-2 gap-2">
        {physicsItems.map(item => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="bg-white/3 rounded-xl p-3 border border-white/5">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center mb-2"
                style={{ background: `${item.color}15`, border: `1px solid ${item.color}30` }}
              >
                <Icon className="w-3.5 h-3.5" style={{ color: item.color }} />
              </div>
              <p className="text-white text-xs font-heading font-bold mb-1">{item.title}</p>
              <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Mass vs Size comparison */}
      <div className="bg-gradient-to-br from-blue-500/5 to-violet-500/5 border border-blue-500/20 rounded-xl p-4">
        <p className="text-blue-400 text-xs font-heading font-bold uppercase tracking-widest mb-3">
          {isUz ? 'Massa va O\'lcham Taqqoslashi' : 'Mass vs Size Comparison'}
        </p>
        <div className="flex items-center justify-center gap-4 py-2">
          {/* Sun */}
          <div className="text-center">
            <div
              className="rounded-full mx-auto mb-2"
              style={{
                width: 60,
                height: 60,
                background: 'radial-gradient(circle, #FDE68A, #F59E0B)',
                boxShadow: '0 0 20px rgba(245,158,11,0.4)',
              }}
            />
            <p className="text-amber-400 text-xs font-heading font-bold">SUN</p>
            <p className="text-slate-500 text-xs">~1.4M km</p>
          </div>

          {/* Arrow */}
          <div className="flex flex-col items-center">
            <div className="text-slate-500 text-lg">→</div>
            <p className="text-slate-600 text-xs italic">
              {isUz ? 'siqiladi' : 'compressed'}
            </p>
          </div>

          {/* Neutron Star */}
          <div className="text-center">
            <div
              className="rounded-full mx-auto mb-2"
              style={{
                width: 6,
                height: 6,
                background: 'radial-gradient(circle, #A5F3FC, #0E7490)',
                boxShadow: '0 0 12px rgba(103,232,249,0.6), 0 0 24px rgba(103,232,249,0.3)',
              }}
            />
            <p className="text-cyan-400 text-xs font-heading font-bold">NEUTRON STAR</p>
            <p className="text-slate-500 text-xs">~20 km</p>
          </div>
        </div>
        <p className="text-slate-400 text-xs text-center mt-2 leading-relaxed">
          {isUz
            ? 'Quyosh massasi shahar o\'lchamidagi sohaga siqilgan. Agar Quyosh neytron yulduz bo\'lganida, u atigi 6 km radiusga ega bo\'lar edi.'
            : 'A Sun\'s mass compressed into a city-sized sphere. If the Sun were a neutron star, it would be only ~6 km in radius.'}
        </p>
        {object?.mass && (
          <p className="text-cyan-400 text-xs text-center mt-1 font-medium">
            {isUz ? 'Ushbu obyekt:' : 'This object:'} {object.mass}
          </p>
        )}
      </div>

      {/* Stellar evolution connection */}
      <div className="bg-white/3 rounded-xl p-3 border border-white/5">
        <p className="text-slate-400 text-xs font-heading font-bold uppercase tracking-widest mb-2">
          {isUz ? 'Yulduz Evolyutsiyasi' : 'Stellar Evolution'}
        </p>
        <div className="flex items-center justify-between text-xs">
          <div className="text-center flex-1">
            <p className="text-amber-400">⭐</p>
            <p className="text-slate-400 mt-1">{isUz ? 'Massiv Yulduz' : 'Massive Star'}</p>
          </div>
          <span className="text-slate-600">↓</span>
          <div className="text-center flex-1">
            <p className="text-orange-400">💥</p>
            <p className="text-slate-400 mt-1">{isUz ? 'Supernova' : 'Supernova'}</p>
          </div>
          <span className="text-slate-600">↓</span>
          <div className="text-center flex-1">
            <p className="text-cyan-400">🔵</p>
            <p className="text-slate-400 mt-1">{isUz ? 'Neytron Yulduz' : 'Neutron Star'}</p>
          </div>
          <span className="text-slate-600">↓</span>
          <div className="text-center flex-1">
            <p className="text-violet-400">📡</p>
            <p className="text-slate-400 mt-1">{isUz ? 'Pulsar / Magnitar' : 'Pulsar / Magnetar'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}