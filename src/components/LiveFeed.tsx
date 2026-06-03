import React, { useState } from 'react';
import { PublishedMeme } from '../types';
import * as Icons from 'lucide-react';

interface LiveFeedProps {
  memes: PublishedMeme[];
  totalViews: number;
  leaderboard: any[];
  currentUserUid?: string;
  loadingLeaderboard: boolean;
  onRefreshLeaderboard: () => void;
}

export default function LiveFeed({
  memes,
  totalViews,
  leaderboard,
  currentUserUid,
  loadingLeaderboard,
  onRefreshLeaderboard
}: LiveFeedProps) {
  const [activeTab, setActiveTab] = useState<'feed' | 'leaderboard'>('feed');

  // Safe helper to format numbers gracefully (e.g. 1.2M, 540K)
  const formatViews = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const handleToggleTab = (tab: 'feed' | 'leaderboard') => {
    setActiveTab(tab);
    if (tab === 'leaderboard') {
      onRefreshLeaderboard();
    }
  };

  return (
    <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4 shadow-xl flex flex-col h-full overflow-hidden select-none" id="newsfeed-live-timeline">
      
      {/* Tab select Header layout */}
      <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0 gap-1">
          <button
            onClick={() => handleToggleTab('feed')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold font-mono transition-all flex items-center gap-1 cursor-pointer ${
              activeTab === 'feed'
                ? 'bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Icons.RadioTower className="w-3.5 h-3.5" />
            FEED VIRAL
          </button>
          
          <button
            onClick={() => handleToggleTab('leaderboard')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold font-mono transition-all flex items-center gap-1 cursor-pointer ${
              activeTab === 'leaderboard'
                ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Icons.Trophy className="w-3.5 h-3.5" />
            RANKING MUNDIAL
          </button>
        </div>

        {activeTab === 'leaderboard' && (
          <button
            onClick={onRefreshLeaderboard}
            disabled={loadingLeaderboard}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-55 rounded text-yellow-400 border border-slate-700 transition-colors cursor-pointer"
            title="Sincronizar Ranks"
          >
            <Icons.RotateCw className={`w-3.5 h-3.5 ${loadingLeaderboard ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>

      {activeTab === 'feed' ? (
        <>
          <p className="text-xs text-slate-400 mb-4 font-sans leading-relaxed">
            Monitorea el colapso intelectual colectivo. Tus publicaciones basura acumulan visualizaciones e interacciones en tiempo real.
          </p>

          {/* Feed Area */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-700" style={{ maxHeight: 'calc(100vh - 280px)' }}>
            {memes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center bg-slate-950/40 border border-slate-850 rounded-xl p-6">
                <Icons.Inbox className="w-12 h-12 text-slate-700 mb-3 animate-bounce" />
                <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider block">
                  Sin publicaciones
                </span>
                <span className="text-xs text-slate-500 max-w-xs mt-1">
                  Fusiona tu primer meme en el Laboratorio para empezar a cosechar clicks e indignación digital.
                </span>
              </div>
            ) : (
              memes.map((meme) => (
                <div
                  key={meme.id}
                  className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 hover:border-slate-755 transition-all flex flex-col justify-between"
                  style={{ contentVisibility: 'auto' }}
                  id={`meme-${meme.id}`}
                >
                  {/* Card Header & Time */}
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 mb-2">
                    <span className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-ping"></span>
                      EN LÍNEA
                    </span>
                    <span>{meme.timestamp}</span>
                  </div>

                  {/* Title / Trash Content */}
                  <p className="text-xs font-mono font-medium text-slate-200 line-clamp-3 bg-slate-900/50 p-2 rounded border border-slate-850 leading-relaxed mb-3">
                    {meme.title}
                  </p>

                  {/* Metrics row */}
                  <div className="grid grid-cols-3 gap-2 border-b border-slate-900 pb-2.5 mb-2 text-center select-none">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 block">VISTAS</span>
                      <span className="text-xs font-mono font-extrabold text-cyan-400">
                        👁️ {formatViews(meme.views)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 block">REACCIONES</span>
                      <span className="text-xs font-mono font-extrabold text-pink-400">
                        ❤️ {formatViews(meme.likes)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 block">REVENUE (CPS)</span>
                      <span className="text-xs font-mono font-extrabold text-emerald-400">
                        ⚡ +{meme.cps}/s
                      </span>
                    </div>
                  </div>

                  {/* Live Comments */}
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-slate-500 tracking-wider block uppercase">
                      Reacciones del Público 💬
                    </span>
                    <div className="space-y-1 max-h-24 overflow-y-auto scrollbar-thin">
                      {meme.comments.map((comment, index) => (
                        <div
                          key={index}
                          className="text-[10px] bg-slate-900/40 px-2 py-1.5 rounded text-slate-400 leading-normal border-l border-indigo-500/20"
                        >
                          <span className="font-bold text-indigo-400 font-mono mr-1">
                            @{['Anónimo', 'Hater_99', 'ElTioMeme', 'GamerPro', 'NormieBot', 'CriticoAfilado'][index % 6]}:
                          </span>
                          {comment}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <>
          <p className="text-xs text-slate-400 mb-4 font-sans leading-relaxed">
            Mira qué tan alto cotiza la basura de otros creadores. Sube de liga publicando memes de calidad y guardando tu progreso en la nube.
          </p>

          {/* Leaderboard Listing Area */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-slate-700" style={{ maxHeight: 'calc(100vh - 280px)' }}>
            {loadingLeaderboard && leaderboard.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <Icons.Loader2 className="w-8 h-8 text-yellow-500 animate-spin mb-3" />
                <span className="text-xs font-mono text-slate-450 uppercase tracking-widest animate-pulse">Sincronizando podio mundial...</span>
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-950/40 border border-slate-850 rounded-xl p-5">
                <Icons.Sparkles className="w-10 h-10 text-yellow-500 mb-2 animate-pulse" />
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">¡Lanzamiento del Ranking!</span>
                <p className="text-[11px] text-slate-500 mt-1 max-w-xs leading-normal">
                  No hay puntuaciones registradas aún. ¡Sé el primero presionando "Guardar" en la cabecera para inaugurar la cima!
                </p>
              </div>
            ) : (
              leaderboard.map((player, idx) => {
                const isSelf = player.uid === currentUserUid;
                const position = idx + 1;
                
                // Rank styling cues
                let rankBg = 'bg-slate-950/40 border-slate-850';
                let medal = '⭐';
                let medalColor = 'text-wrap';
                if (position === 1) {
                  rankBg = 'bg-yellow-950/30 border-yellow-500/50 shadow-[0_0_12px_rgba(234,179,8,0.06)]';
                  medal = '🥇';
                  medalColor = 'text-yellow-400 scale-110';
                } else if (position === 2) {
                  rankBg = 'bg-slate-400/10 border-slate-400/30';
                  medal = '🥈';
                  medalColor = 'text-slate-300';
                } else if (position === 3) {
                  rankBg = 'bg-amber-900/15 border-amber-800/40';
                  medal = '🥉';
                  medalColor = 'text-amber-600';
                }

                if (isSelf) {
                  rankBg += ' border-2 border-dashed border-cyan-400 bg-cyan-950/15';
                }

                return (
                  <div
                    key={player.uid || idx}
                    className={`p-3 rounded-lg border flex items-center justify-between transition-all ${rankBg}`}
                    style={{ contentVisibility: 'auto' }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Place/Leaderboard medal rating */}
                      <div className={`w-7 h-7 rounded-md font-mono text-center font-bold text-xs flex items-center justify-center shrink-0 ${medalColor}`}>
                        {position > 3 ? `#${position}` : medal}
                      </div>

                      <div className="min-w-0">
                        <span className={`block text-xs font-bold font-sans truncate ${isSelf ? 'text-cyan-400 font-extrabold' : 'text-slate-200'}`}>
                          {player.displayName || 'Creador Anónimo'} {isSelf && <span className="text-[9px] bg-cyan-950/80 border border-cyan-500/40 px-1 py-0.5 rounded text-cyan-300 ml-1.5 font-mono uppercase">TU</span>}
                        </span>
                        <span className="block text-[10px] font-mono text-slate-500 truncate mt-0.5">
                          💼 {player.followers ? player.followers.toLocaleString('es-ES') : 0} fans totales
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono font-black text-emerald-400 block">
                        🪙 {player.clicks ? player.clicks.toLocaleString('es-ES') : 0}
                      </span>
                      <span className="text-[8px] font-mono text-slate-500 uppercase block">
                        CLICKS BASURA
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

    </div>
  );
}
