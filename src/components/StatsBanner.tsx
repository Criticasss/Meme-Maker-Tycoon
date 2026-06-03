import React, { useState, useEffect } from 'react';
import { TICKER_MOCK_NEWS } from '../utils/memeGenerator';
import * as Icons from 'lucide-react';
import { getMuted, setMuted } from '../utils/audio';

interface StatsBannerProps {
  clicks: number;
  cps: number;
  reputation: number;
  clickMultiplier: number;
  onToggleMute: () => void;
  muted: boolean;
}

export default function StatsBanner({
  clicks,
  cps,
  reputation,
  clickMultiplier,
  onToggleMute,
  muted
}: StatsBannerProps) {
  const [tickerNews, setTickerNews] = useState(TICKER_MOCK_NEWS[0]);

  // Rotate news headline every 8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * TICKER_MOCK_NEWS.length);
      setTickerNews(TICKER_MOCK_NEWS[idx]);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Determine reputation tier text & color
  const getRepTier = (rep: number) => {
    if (rep >= 90) return { title: '🌟 El Nuevo Jesucristo de Internet', color: 'text-emerald-400' };
    if (rep >= 70) return { title: '🥰 Santo de Internet', color: 'text-green-400' };
    if (rep >= 50) return { title: '🎭 Creador Aceptable (Normie)', color: 'text-cyan-400' };
    if (rep >= 30) return { title: '⚠️ Rándom Cancelable', color: 'text-yellow-400' };
    if (rep >= 10) return { title: '🤬 Paria Tóxico de Twitter/X', color: 'text-orange-400' };
    return { title: '💩 Enemigo Público N°1', color: 'text-red-500 font-extrabold animate-pulse' };
  };

  const repTier = getRepTier(reputation);

  return (
    <div className="space-y-3 select-none" id="stats-banner-root">
      {/* 1. SCROLLING TICKER NEWS */}
      <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-lg py-1.5 px-3 flex items-center gap-3 overflow-hidden text-xs font-mono">
        <span className="font-extrabold text-emerald-400 shrink-0 uppercase tracking-widest flex items-center gap-1.5">
          <Icons.Wind className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
          NOTICIAS ZEN:
        </span>
        <div className="relative w-full overflow-hidden whitespace-nowrap">
          <span className="inline-block animate-[marquee_25s_linear_infinite] hover:[animation-play-state:paused] text-slate-300">
            {tickerNews.text} &nbsp;&nbsp;&bull;&nbsp;&nbsp; {TICKER_MOCK_NEWS[(TICKER_MOCK_NEWS.indexOf(tickerNews) + 1) % TICKER_MOCK_NEWS.length].text}
          </span>
        </div>
      </div>

      {/* 2. CORE SCOREBOARD CARD & CONTROLS */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
        
        {/* Core Click Counter */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4 md:col-span-6 shadow-xl flex items-center justify-between transition-all hover:border-slate-650 relative overflow-hidden group">
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:16px_16px] opacity-10" />

          <div className="relative z-10">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">
              Clicks de Basura Acumulados 🪙
            </span>
            <span className="text-3xl md:text-4xl font-extrabold font-mono tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-emerald-400 to-indigo-400">
              {Math.floor(clicks).toLocaleString('es-ES')}
            </span>
          </div>

          <div className="flex flex-col items-end relative z-10">
            <span className="text-[9px] font-mono text-slate-500 uppercase">Capacidad de Click</span>
            <span className="text-sm font-mono font-bold text-cyan-400">
              ⚡ +{clickMultiplier.toLocaleString('es-ES')}
            </span>
          </div>
        </div>

        {/* Clicks Per Second Meter */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4 md:col-span-3 shadow-xl flex flex-col justify-between hover:border-slate-650">
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">
              Likes Pasivos (CPS) 🚀
            </span>
            <span className="text-2xl font-extrabold font-mono text-emerald-400">
              +{cps.toLocaleString('es-ES')}/s
            </span>
          </div>
          <p className="text-[10px] text-slate-500 italic leading-none font-sans mt-1 bg-slate-950/40 px-1.5 py-1 rounded">
            Las granjas robotizadas cosechan por ti.
          </p>
        </div>

        {/* Reputation Slider Indicator */}
        <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4 md:col-span-3 shadow-xl flex flex-col justify-between hover:border-slate-650">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
              Reputación Social 🎭
            </span>

            {/* Audio Toggle in Header Area */}
            <button
              onClick={onToggleMute}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer bg-slate-800 p-1 rounded hover:bg-slate-755 border border-slate-700"
              title={muted ? "Activar Audio" : "Desactivar Audio"}
              id="sound-control-button"
            >
              {muted ? <Icons.VolumeX className="w-4 h-4 text-red-400" /> : <Icons.Volume2 className="w-4 h-4 text-green-400" />}
            </button>
          </div>

          <div className="space-y-1">
            <div className={`text-xs font-mono font-bold truncate ${repTier.color}`}>
              {repTier.title} ({reputation}%)
            </div>
            
            {/* Healthbar rating representation */}
            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className={`h-full transition-all duration-500 ${
                  reputation >= 70 ? 'bg-emerald-500' : reputation >= 30 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, reputation))}%` }}
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
