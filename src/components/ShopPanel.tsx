import React from 'react';
import { Upgrade } from '../types';
import * as Icons from 'lucide-react';
import { playCoin } from '../utils/audio';

interface ShopPanelProps {
  upgrades: Upgrade[];
  clicks: number;
  onBuyUpgrade: (id: string) => void;
}

export default function ShopPanel({ upgrades, clicks, onBuyUpgrade }: ShopPanelProps) {
  // Safe helper to render Lucide Icons dynamically
  const renderIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    if (IconComponent) {
      return <IconComponent className="w-5 h-5" />;
    }
    return <Icons.HelpCircle className="w-5 h-5" />;
  };

  return (
    <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4 shadow-xl flex flex-col h-full overflow-hidden select-none" id="upgrade-shop-panel">
      <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
        <h2 className="text-xl font-bold font-sans text-cyan-400 tracking-tight flex items-center gap-2">
          <Icons.ShoppingBag className="w-5 h-5 animate-pulse text-cyan-400" />
          Tienda de Basura Viral
        </h2>
        <span className="text-xs text-slate-400 font-mono text-right bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">
          {upgrades.length} Mejoras disponibles
        </span>
      </div>

      <p className="text-xs text-slate-400 mb-4 italic font-sans leading-relaxed">
        Adquiere cuestionables artilugios digitales, mano de obra barata y trucos del algoritmo para inflar tus números.
      </p>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin scrollbar-thumb-slate-700" style={{ maxHeight: 'calc(100vh - 280px)' }}>
        {upgrades.map((upgrade) => {
          const isAffordable = clicks >= upgrade.cost;
          return (
            <div
              key={upgrade.id}
              onClick={() => {
                if (isAffordable) {
                  onBuyUpgrade(upgrade.id);
                }
              }}
              className={`group flex items-start gap-3 p-3 rounded-lg border-2 transition-all cursor-pointer select-none ${
                isAffordable
                  ? 'bg-slate-800/80 hover:bg-slate-800 border-emerald-500/30 hover:border-emerald-400 text-slate-100 hover:shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-500 cursor-not-allowed opacity-75'
              }`}
              style={{ contentVisibility: 'auto' }}
              id={`shop-item-${upgrade.id}`}
            >
              {/* Icon / Counter badge container */}
              <div className="relative flex-shrink-0">
                <div className={`p-2.5 rounded-lg border ${
                  isAffordable 
                    ? 'bg-slate-700/50 text-emerald-400 border-emerald-500/20' 
                    : 'bg-slate-950 text-slate-650 border-slate-800'
                }`}>
                  {renderIcon(upgrade.icon)}
                </div>
                {upgrade.count > 0 && (
                  <span className="absolute -top-2 -right-2 bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow border border-slate-800 animate-bounce">
                    x{upgrade.count}
                  </span>
                )}
              </div>

              {/* Text content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-1">
                  <h3 className={`font-semibold text-sm truncate uppercase tracking-tight ${
                    isAffordable ? 'text-slate-100 group-hover:text-cyan-400' : 'text-slate-500'
                  }`}>
                    {upgrade.name}
                  </h3>
                  <div className={`flex items-center gap-0.5 text-xs font-mono font-bold ${
                    isAffordable ? 'text-emerald-400' : 'text-slate-500'
                  }`}>
                    <span>🪙</span>
                    <span>{upgrade.cost.toLocaleString('es-ES')}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {upgrade.description}
                </p>

                {/* Boost indicators */}
                <div className="flex flex-wrap gap-2 mt-2">
                  {upgrade.cpsBoost > 0 && (
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                      isAffordable ? 'bg-indigo-950/40 text-indigo-300 border border-indigo-900/40' : 'bg-slate-950 text-slate-600'
                    }`}>
                      <Icons.Flame className="w-3 h-3" /> +{upgrade.cpsBoost} Clicks/s
                    </span>
                  )}
                  {upgrade.clickBoost > 0 && (
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                      isAffordable ? 'bg-cyan-950/40 text-cyan-300 border border-cyan-900/40' : 'bg-slate-950 text-slate-600'
                    }`}>
                      <Icons.MousePointerClick className="w-3 h-3" /> +{upgrade.clickBoost} Click manual
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
