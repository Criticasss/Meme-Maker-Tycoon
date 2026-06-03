import React, { useState, useEffect } from 'react';
import { TrendingTopic, Platform, Milestone } from '../types';
import * as Icons from 'lucide-react';
import { playTack, playSuccess, playCoin, playFail } from '../utils/audio';

interface NetworkFadsProps {
  activeTrend: TrendingTopic;
  trendTimeRemaining: number;
  platforms: Platform[];
  milestones: Milestone[];
  onTriggerCampaign: (platformId: string, successMultiplier: number) => void;
  onClaimMilestone: (milestoneId: string) => void;
  clicks: number;
  totalFollowers: number;
  onPrestige: () => void;
  prestigeTimes: number;
}

export default function NetworkFads({
  activeTrend,
  trendTimeRemaining,
  platforms,
  milestones,
  onTriggerCampaign,
  onClaimMilestone,
  clicks,
  totalFollowers,
  onPrestige,
  prestigeTimes
}: NetworkFadsProps) {
  // Stats inside mini campaign reaction game
  const [activeMiniGame, setActiveMiniGame] = useState<string | null>(null); // platformId
  const [sliderPosition, setSliderPosition] = useState(0);
  const [direction, setDirection] = useState(1);

  // Run the slider animation loop for the timing game if active
  useEffect(() => {
    if (!activeMiniGame) return;
    
    const interval = setInterval(() => {
      setSliderPosition(prev => {
        let next = prev + direction * 4.5;
        if (next >= 100) {
          next = 100;
          setDirection(-1);
        } else if (next <= 0) {
          next = 0;
          setDirection(1);
        }
        return next;
      });
    }, 24);

    return () => clearInterval(interval);
  }, [activeMiniGame, direction]);

  const handleLaunchCampaignInitiate = (platformId: string, cost: number) => {
    if (clicks < cost) {
      playFail();
      return;
    }
    playTack();
    setActiveMiniGame(platformId);
    setSliderPosition(0);
    setDirection(1);
  };

  const handleStopSlider = () => {
    if (!activeMiniGame) return;
    
    // Evaluate score: Green zone is between 40% and 60%
    const isPerfect = sliderPosition >= 42 && sliderPosition <= 58;
    const isGood = sliderPosition >= 25 && sliderPosition <= 75;
    
    let multiplier = 0.5; // Fail penalty
    if (isPerfect) {
      multiplier = 2.5; // Perfect 250% followers boost
      playSuccess();
    } else if (isGood) {
      multiplier = 1.3; // Decent boost
      playCoin();
    } else {
      playFail();
    }

    onTriggerCampaign(activeMiniGame, multiplier);
    setActiveMiniGame(null);
  };

  // Safe helper to render icons dynamically
  const renderIcon = (iconName: string, color: string) => {
    const IconComponent = (Icons as any)[iconName];
    if (IconComponent) {
      return <IconComponent className={`w-5 h-5 ${color}`} />;
    }
    return <Icons.AlertCircle className={`w-5 h-5 ${color}`} />;
  };

  return (
    <div className="space-y-4 select-none" id="network-fads-section">
      
      {/* 1. DYNAMIC TRENDING TOPIC ALERT BOX */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border-2 border-indigo-500 rounded-xl p-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-indigo-900 pb-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl animate-bounce">{activeTrend.emoji}</span>
            <div>
              <h2 className="text-sm font-black font-sans uppercase tracking-wider text-indigo-300">
                TENDENCIA DÉL MULTIPLIER ACTIVO
              </h2>
              <span className="text-[10px] text-slate-400 font-mono">
                ¡Alinea tu producción o perderás relevancia!
              </span>
            </div>
          </div>
          {/* Animated remaining progress bar countdown */}
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-mono text-indigo-400 font-bold bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800">
              Rotación: {trendTimeRemaining}s
            </span>
          </div>
        </div>

        <div className="py-1">
          <span className="text-base font-extrabold font-sans text-white block mb-0.5">
            "{activeTrend.title}"
          </span>
          <p className="text-xs text-slate-400 leading-relaxed font-sans mb-3">
            {activeTrend.description}
          </p>

          <div className="bg-slate-950/60 p-2 rounded-lg border border-indigo-950 flex flex-wrap gap-2 text-[10px] font-mono justify-between items-center">
            <div>
              <span className="text-slate-500 mr-2">Fórmula Requerida:</span>
              <span className="bg-indigo-950 border border-indigo-900 text-indigo-300 px-2 py-0.5 rounded inline-block font-sans font-bold">
                {activeTrend.targetId === 'fb' ? '👵 Facebook' : activeTrend.targetId === 'tk' ? '📱 TikTok' : activeTrend.targetId === 'tw' ? '🚀 Twitter/X' : activeTrend.targetId === 'rd' ? '🤖 Reddit' : activeTrend.targetId === 'in' ? '💼 LinkedIn' : 'Cualquiera'}
              </span>
              <span className="mx-1 text-slate-600">+</span>
              <span className="bg-indigo-950 border border-indigo-900 text-indigo-300 px-2 py-0.5 rounded inline-block font-sans font-bold">
                {activeTrend.formatId === 'gato' ? '🐱 Gato Photoshop' : activeTrend.formatId === 'video_sh' ? '🎮 Split-Screen' : activeTrend.formatId === 'hilo' ? '✍️ Hilos' : activeTrend.formatId === 'pastel' ? '📊 Infografía' : activeTrend.formatId === 'pov' ? '🎥 POV' : 'Cualquiera'}
              </span>
            </div>
            <div className="text-yellow-400 font-black">
              ⚡ Multiplicador: x{activeTrend.multiplier}
            </div>
          </div>
        </div>
      </div>

      {/* 2. PLATFORMS & TIMING MICRO-GAME SECTION */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4 shadow-xl">
        <h3 className="text-sm font-bold font-sans text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Icons.Globe2 className="w-5 h-5 text-cyan-400" />
          Tus Redes / Seguidores Totales: <span className="text-indigo-300 ml-auto font-mono text-xs font-black">{totalFollowers.toLocaleString('es-ES')}</span>
        </h3>

        {/* Timed reactions game popover */}
        {activeMiniGame && (
          <div className="bg-slate-950/90 border border-emerald-500 rounded-lg p-3 my-3 text-center transition-all animate-fadeIn">
            <span className="text-xs font-mono text-emerald-400 font-bold block mb-1">
              🎮 MINIJUEGO: GOLPE SENSACIONALISTA
            </span>
            <p className="text-[10px] text-slate-400 mb-3 block">
              Detén la aguja exactamente en el <span className="text-emerald-400 font-bold">ÁREA VERDE</span> central para duplicar tu bot de seguidores.
            </p>

            {/* Visual Slider Bar */}
            <div className="h-6 w-full bg-slate-900 rounded-md border border-slate-700 relative overflow-hidden flex items-center mb-3">
              {/* Center green sweetspot zone */}
              <div className="absolute left-[40%] right-[40%] top-0 bottom-0 bg-emerald-500/30 border-x border-emerald-400 animate-pulse" />
              <div className="absolute left-[25%] right-[25%] top-0 bottom-0 bg-yellow-500/10" />

              {/* Slider marker */}
              <div
                className="absolute top-0 bottom-0 w-2 bg-gradient-to-b from-white to-cyan-400 border border-slate-900 shadow-lg rounded"
                style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
              />
            </div>

            <button
              onClick={handleStopSlider}
              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs font-mono uppercase rounded-lg border border-emerald-300 w-full cursor-pointer transition-all active:scale-[0.98]"
            >
              ¡PUBLICAR AHORA! 🎯
            </button>
          </div>
        )}

        {/* Platforms row representation */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {platforms.map(plat => {
            const isAffordable = clicks >= plat.campaignCost;
            return (
              <div
                key={plat.id}
                className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 flex flex-col justify-between"
              >
                <div className="flex items-center gap-1.5 border-b border-slate-900 pb-1.5 mb-1.5">
                  {renderIcon(plat.icon, plat.id === 'fb' ? 'text-blue-400' : plat.id === 'tk' ? 'text-pink-400' : plat.id === 'tw' ? 'text-cyan-400' : 'text-red-400')}
                  <span className="font-bold text-slate-200 truncate">{plat.name}</span>
                </div>

                <div className="mb-2">
                  <span className="text-[9px] font-mono text-slate-500 uppercase block leading-none">Seguidores</span>
                  <span className="text-sm font-mono text-slate-300 font-extrabold">{plat.followers.toLocaleString('es-ES')}</span>
                </div>

                <button
                  disabled={!!activeMiniGame || !isAffordable}
                  onClick={() => handleLaunchCampaignInitiate(plat.id, plat.campaignCost)}
                  className={`w-full py-1 text-[9px] font-mono font-black border text-center uppercase rounded transition-all cursor-pointer ${
                    isAffordable && !activeMiniGame
                      ? 'bg-slate-800 border-emerald-500/40 text-emerald-400 hover:bg-emerald-950/30'
                      : 'bg-slate-950 border-slate-850 text-slate-600 cursor-not-allowed'
                  }`}
                  style={{ contentVisibility: 'auto' }}
                >
                  Campaña (🪙 {plat.campaignCost.toLocaleString('es-ES')})
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. MILESTONES (HITOS DE FAMA) */}
      <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4 shadow-xl">
        <h3 className="text-sm font-bold font-sans text-fuchsia-400 uppercase tracking-wider mb-2 flex items-center gap-2">
          <Icons.CheckCircle2 className="w-5 h-5 text-fuchsia-400" />
          Hitos Generacionales de Fama
        </h3>

        <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
          {milestones.map(mile => {
            const readyToClaim = totalFollowers >= mile.requiredFollowers && !mile.unlocked;
            return (
              <div
                key={mile.id}
                className={`p-2.5 rounded-lg border-2 transition-all flex flex-col justify-between ${
                  mile.unlocked
                    ? 'bg-slate-950/40 border-slate-850 text-slate-500'
                    : readyToClaim
                    ? 'bg-gradient-to-r from-fuchsia-950/20 to-indigo-950/20 border-fuchsia-500 text-fuchsia-200 hover:shadow-[0_0_10px_rgba(217,70,239,0.2)]'
                    : 'bg-slate-950/20 border-slate-800 text-slate-450'
                }`}
                style={{ contentVisibility: 'auto' }}
                id={`milestone-${mile.id}`}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div>
                    <h4 className={`text-xs font-bold uppercase tracking-tight ${mile.unlocked ? 'line-through text-slate-550' : 'text-slate-100'}`}>
                      {mile.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                      {mile.description}
                    </p>
                  </div>

                  {!mile.unlocked && (
                    <span className="text-[8px] font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850 self-start shrink-0 text-fuchsia-400 font-bold">
                      {mile.requiredFollowers >= 1000 ? `${mile.requiredFollowers/1000}K` : mile.requiredFollowers} subs
                    </span>
                  )}
                </div>

                {readyToClaim && (
                  <button
                    onClick={() => onClaimMilestone(mile.id)}
                    className="w-full mt-2 py-1 text-[10px] font-mono font-black uppercase text-center bg-fuchsia-500 hover:bg-fuchsia-400 text-slate-950 rounded border border-fuchsia-300 transition-all cursor-pointer active:scale-[0.98]"
                  >
                    🏆 RECLAMAR: {mile.rewardText}
                  </button>
                )}

                {mile.unlocked && (
                  <span className="text-[10px] font-mono italic text-emerald-400 mt-1 flex items-center justify-center gap-1.5 select-none font-bold">
                    <Icons.Check className="w-3.5 h-3.5" /> Reclamado con éxito
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. PRESTIGE SYSTEM / VENDER EL PORTAL */}
      <div className="bg-gradient-to-br from-slate-900 to-emerald-950/20 border-2 border-emerald-500/50 rounded-xl p-4 shadow-xl select-none">
        <h3 className="text-sm font-bold font-sans text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
          <Icons.DollarSign className="w-5 h-5 text-emerald-400 animate-pulse" />
          Prestigio Corporativo
        </h3>
        <p className="text-[11px] text-slate-400 leading-normal font-sans mb-3">
          ¿Tu negocio satírico genera demasiado ruido? Vende tus acciones a un fondo buitre de inversión (Capped VC Group). Reseteas inventario pero ganas +100% de multiplicador de ganancia permanente por cada venta.
        </p>

        <div className="flex items-center justify-between gap-3 bg-slate-950/50 p-2.5 rounded-lg border border-emerald-950/50 mb-3">
          <div>
            <span className="text-[9px] font-mono text-slate-500 uppercase block leading-none">Ventas Ejecutadas</span>
            <span className="text-xs font-mono text-zinc-300 font-bold">{prestigeTimes} Veces (+{(prestigeTimes * 100)}% Multiplicador)</span>
          </div>
          <div>
            <span className="text-[9px] font-mono text-slate-500 uppercase block leading-none">Requerido</span>
            <span className="text-xs font-mono text-emerald-400 font-bold">75.000 Clicks</span>
          </div>
        </div>

        <button
          disabled={clicks < 75000}
          onClick={() => {
            if (clicks >= 75000) {
              onPrestige();
            }
          }}
          className={`w-full py-2 px-3 font-sans font-black text-xs uppercase tracking-wide rounded-lg border transition-all text-center flex items-center justify-center gap-1.5 ${
            clicks >= 75000
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-450 hover:to-teal-450 border-emerald-300 text-slate-950 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)] cursor-pointer hover:scale-[1.01] active:scale-[0.99]'
              : 'bg-slate-950 border-slate-850 text-slate-600 cursor-not-allowed'
          }`}
        >
          <Icons.ShieldAlert className="w-4 h-4" /> VENDER PORTAL AL FONDO BUITRE (Prestigio)
        </button>
      </div>

    </div>
  );
}
