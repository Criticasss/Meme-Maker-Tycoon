import React, { useState, useEffect } from 'react';
import { GameCrisis, CrisisOption } from '../types';
import * as Icons from 'lucide-react';
import { playAlarm, playSuccess, playFail } from '../utils/audio';

interface CrisisCenterProps {
  activeCrisis: GameCrisis | null;
  onSolveCrisis: (option: CrisisOption) => void;
  onExpireCrisis: () => void;
}

export default function CrisisCenter({ activeCrisis, onSolveCrisis, onExpireCrisis }: CrisisCenterProps) {
  const [timeLeft, setTimeLeft] = useState(0);

  // Set local timer when a crisis appears
  useEffect(() => {
    if (activeCrisis) {
      playAlarm();
      setTimeLeft(activeCrisis.durationSeconds);
    }
  }, [activeCrisis]);

  // Handle ticking timer
  useEffect(() => {
    if (timeLeft > 0 && activeCrisis) {
      const timer = setTimeout(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && activeCrisis) {
      onExpireCrisis();
      playFail();
    }
  }, [timeLeft, activeCrisis]);

  if (!activeCrisis) {
    return (
      <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-6 shadow-md flex flex-col items-center justify-center text-center h-48 select-none" id="crisis-center-inactive">
        <Icons.Sprout className="w-8 h-8 text-emerald-600 mb-2 animate-bounce" />
        <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest block">
          🍃 ESTUDIO EN ARMONÍA ZEN
        </span>
        <span className="text-[11px] text-slate-400 max-w-xs mt-1">
          Todo fluye en paz y tranquilidad digital en este rincón de calma. No hay eventos ruidosos en este momento. Disfruta de la música tranquila.
        </span>
      </div>
    );
  }

  // Safe helper to render Lucide Icons dynamically
  const renderIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    if (IconComponent) {
      return <IconComponent className="w-8 h-8 text-emerald-400 animate-[bounce_2s_infinite]" />;
    }
    return <Icons.Sprout className="w-8 h-8 text-emerald-400 animate-[bounce_2s_infinite]" />;
  };

  return (
    <div className="bg-gradient-to-br from-emerald-950/20 via-slate-905 to-slate-900 border-2 border-emerald-500/70 rounded-xl p-4 shadow-[0_0_20px_rgba(16,185,129,0.15)] flex flex-col select-none" id="crisis-center-active">
      {/* Alert Header */}
      <div className="flex items-center justify-between border-b border-emerald-900/60 pb-3 mb-3">
        <div className="flex items-center gap-2">
          {renderIcon(activeCrisis.icon)}
          <div>
            <h2 className="text-sm font-black font-sans uppercase tracking-wider text-emerald-400">
              🌸 MOMENTO ZEN REFRESCANTE
            </h2>
            <h3 className="text-xs text-slate-400 font-mono">
              Inspiraciones tranquilas para tu alma creativa
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-emerald-950/80 px-3 py-1.5 rounded-full border border-emerald-500 animate-pulse text-emerald-300 font-mono text-xs font-bold leading-none">
          <Icons.Clock className="w-4 h-4 text-emerald-400" />
          <span>{timeLeft}s</span>
        </div>
      </div>

      <div className="bg-slate-950/50 p-3 rounded-lg border border-emerald-950/40 mb-4">
        <h4 className="text-sm font-bold text-slate-200 uppercase tracking-tight mb-1 font-sans">
          {activeCrisis.title}
        </h4>
        <p className="text-xs text-slate-400 leading-relaxed font-sans">
          {activeCrisis.description}
        </p>
      </div>

      {/* Choices Grid */}
      <div className="space-y-2.5">
        {activeCrisis.options.map((option, idx) => {
          // Pre-formatted effects text
          const hasRep = option.statEffect.reputation !== undefined;
          const repText = hasRep 
            ? (option.statEffect.reputation! > 0 ? `+${option.statEffect.reputation}` : option.statEffect.reputation) 
            : null;

          const boost = option.statEffect.durationBoost;

          return (
            <button
              key={idx}
              onClick={() => onSolveCrisis(option)}
              className="w-full text-left p-3 bg-slate-900 hover:bg-slate-850 rounded-lg border border-emerald-900/30 hover:border-emerald-400 hover:shadow-[0_0_10px_rgba(16,185,129,0.12)] text-slate-200 text-xs transition-all flex flex-col justify-between gap-1 group active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-semibold text-slate-100 group-hover:text-emerald-400 transition-colors pl-1">
                  💡 Opción {idx + 1}: {option.text}
                </span>

                {/* Badges of effects */}
                <div className="flex items-center gap-1 text-[9px] font-mono select-none">
                  {hasRep && (
                    <span className={`px-1 rounded ${
                      option.statEffect.reputation! > 0 ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-900/30' : 'bg-red-950/50 text-red-300 border border-red-900/30'
                    }`}>
                      Bienestar: {repText}
                    </span>
                  )}
                  {boost && (
                    <span className="px-1 bg-yellow-950/50 text-yellow-500 border border-yellow-905/30 rounded">
                      ⚡ x{boost.multiplier} (15s)
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
