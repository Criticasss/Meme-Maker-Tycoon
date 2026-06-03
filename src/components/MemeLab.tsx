import React, { useState, useEffect } from 'react';
import { AUDIENCES, FORMATS, INGREDIENTS, generateMeme } from '../utils/memeGenerator';
import { PublishedMeme, TrendingTopic } from '../types';
import * as Icons from 'lucide-react';
import { playTack, playSuccess } from '../utils/audio';

interface MemeLabProps {
  clicks: number;
  baseCps: number;
  onPublishMeme: (meme: PublishedMeme) => void;
  deductClicks: (amount: number) => boolean;
  activeTrend: TrendingTopic;
}

export default function MemeLab({ clicks, baseCps, onPublishMeme, deductClicks, activeTrend }: MemeLabProps) {
  const [selectedAudience, setSelectedAudience] = useState(AUDIENCES[0].id);
  const [selectedFormat, setSelectedFormat] = useState(FORMATS[0].id);
  const [selectedIngredient, setSelectedIngredient] = useState(INGREDIENTS[0].id);

  const [cooldown, setCooldown] = useState(0);
  const [isCombining, setIsCombining] = useState(false);
  const [justPublished, setJustPublished] = useState<PublishedMeme | null>(null);

  // Cost to fabricate is simple: 100 clicks or 5% of clicks (whichever is larger, capped at 100,000)
  const calculateCost = () => {
    return Math.max(100, Math.min(100000, Math.floor(clicks * 0.04)));
  };

  const publishCost = calculateCost();
  const canAfford = clicks >= publishCost;

  // Active cooldown effect
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  // Audio response on change of targets
  const handleSelect = (callback: () => void) => {
    playTack();
    callback();
  };

  const handleFabricate = () => {
    if (cooldown > 0 || !canAfford || isCombining) return;

    // Deduct clicks
    const success = deductClicks(publishCost);
    if (!success) return;

    setIsCombining(true);
    playTack();

    // 1.5 seconds visual "rendering" delay
    setTimeout(() => {
      const newMeme = generateMeme(selectedAudience, selectedFormat, selectedIngredient, baseCps, activeTrend);
      onPublishMeme(newMeme);
      setJustPublished(newMeme);
      setCooldown(12); // 12 seconds cooldown
      setIsCombining(false);
      playSuccess();

      // Clear the "just published" popup after 4 seconds
      setTimeout(() => {
        setJustPublished(null);
      }, 5000);
    }, 1500);
  };

  // Pre-calculate estimated stats
  const currentAud = AUDIENCES.find(a => a.id === selectedAudience)!;
  const currentForm = FORMATS.find(f => f.id === selectedFormat)!;
  const currentIng = INGREDIENTS.find(i => i.id === selectedIngredient)!;
  
  const totalMult = (currentAud.multiplier * currentForm.clickMultiplier * currentIng.boost).toFixed(2);
  const estimatedCpsBonus = Math.ceil(baseCps * currentAud.multiplier * currentForm.clickMultiplier * currentIng.boost);

  const getMemeText = () => {
    // Sanitize some strings for comical effect
    const ingName = currentIng.name.replace(/Decir que |Foto delante de un /g, '');
    switch (selectedFormat) {
      case 'gato':
        return `Mi cara cuando descubro que ${ingName.toLowerCase()} es suficiente para enamorar a ${currentAud.name.toLowerCase()}`;
      case 'hilo':
        return `💥 HILO (1/12): ¿Por qué ${ingName.toLowerCase()} arruinó la salud de ${currentAud.name.toLowerCase()}? Abro debate serio. 👇`;
      case 'video_sh':
        return `POV: Tienes 3 segundos de atención y ${currentAud.name.toLowerCase()} intenta explicar ${ingName.toLowerCase()}`;
      case 'pastel':
        return `📊 Infografía beige inútil sobre cómo ${ingName.toLowerCase()} afecta tu productividad de tiburón`;
      case 'pov':
        return `POV: Eres un ${currentAud.name.toLowerCase().slice(0, -1)} viendo un video de ${ingName.toLowerCase()}`;
      case 'chad':
        return `Promedio disfrutador de ${ingName.toLowerCase()} vs intelectual promedio de ${currentAud.name.toLowerCase()}`;
      default:
        return `${currentForm.name} sobre ${currentIng.name}`;
    }
  };

  const renderMemeVisualMock = () => {
    switch (selectedFormat) {
      case 'gato':
        return (
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] font-mono text-cyan-400 font-bold mb-1">Meme de Gato Lloricón 🐱💧</span>
            <p className="text-[11px] font-semibold text-slate-100 max-w-xs mb-2.5 italic">
              "{getMemeText()}"
            </p>
            <div className="relative">
              <span className="text-4xl block animate-bounce">😿</span>
              <span className="absolute -top-1 -right-1 text-xs animate-ping">💧</span>
              <span className="absolute -top-1 -left-1 text-xs animate-pulse">💧</span>
            </div>
          </div>
        );
      case 'hilo':
        return (
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-left">
            <div className="flex items-center gap-1 mb-1 text-[10px] font-mono text-cyan-400">
              <Icons.Twitter className="w-3.5 h-3.5 fill-cyan-400" />
              <span>Hilo de Twitter/X insoportable</span>
            </div>
            <div className="bg-slate-950 p-2 rounded border border-slate-850">
              <div className="flex items-start gap-1.5">
                <span className="text-lg">🐦</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 text-[10px]">
                    <span className="font-bold text-slate-200 truncate">@MemeTycoon</span>
                    <span className="text-slate-500">· 1s</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 font-sans leading-tight">
                    {getMemeText()}
                  </p>
                  <div className="border-l-2 border-slate-850 ml-1.5 mt-1.5 pl-2 pb-0.5 space-y-0.5">
                    <p className="text-[9px] text-slate-450 italic">
                      [2/12] {currentAud.name} se niegan a admitir esta verdad...
                    </p>
                    <p className="text-[8px] text-slate-500">
                      💬 42k &nbsp; 🔁 99k &nbsp; ❤️ 1.2M
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'video_sh':
        return (
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 flex flex-col gap-1.5">
            <div className="text-[10px] font-mono text-pink-400 font-bold flex items-center gap-1">
              <Icons.Video className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
              <span>TikTok Split-Screen / Estimulación Doble 🎮</span>
            </div>
            {/* Top screen */}
            <div className="bg-slate-950 p-2 text-center rounded border border-slate-850 min-h-[36px] flex items-center justify-center">
              <p className="text-[11px] font-bold text-slate-100 font-sans leading-tight">
                "{getMemeText()}"
              </p>
            </div>
            {/* Bottom screen Subway surfers simulator */}
            <div className="bg-slate-950 rounded border border-slate-850 h-14 relative overflow-hidden flex flex-col justify-end">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent pointer-events-none" />
              <div className="absolute top-1 left-1/2 -translate-x-1/2 flex gap-1">
                <span className="text-[8px] font-mono bg-yellow-500/20 text-yellow-400 px-1 rounded animate-pulse">SCORE: 83,490</span>
              </div>
              <div className="absolute inset-0 opacity-10 flex justify-center">
                <div className="w-[1px] h-full bg-slate-400 rotate-12 origin-top" />
                <div className="w-[1px] h-full bg-slate-400 mx-5" />
                <div className="w-[1px] h-full bg-slate-400 -rotate-12 origin-top" />
              </div>
              <div className="absolute top-4 left-[40%] text-xs animate-[ping_2s_infinite]">🚧</div>
              <div className="absolute top-5 left-[60%] text-[8px] animate-pulse">🪙</div>
              <div className="text-center pb-0.5 z-10 animate-bounce">
                <span className="text-base">🏃🏂</span>
              </div>
            </div>
          </div>
        );
      case 'pastel':
        return (
          <div className="bg-[#f5ebd6] border border-[#dcc08b] rounded-lg p-2.5 text-slate-900 font-sans flex flex-col items-center">
            <span className="text-[8px] font-bold text-[#865d2b] uppercase tracking-widest mb-1 font-mono">📊 INFOGRAFÍA AESTHETIC CREMA</span>
            <p className="text-[11px] font-bold text-[#5c3e1a] text-center max-w-xs mb-2">
              {getMemeText()}
            </p>
            <div className="grid grid-cols-2 gap-2 w-full">
              <div className="flex flex-col items-center select-none">
                <div className="w-8 h-8 rounded-full border-2 border-dashed border-[#865d2b] flex items-center justify-center font-bold text-[10px] bg-[#e9d9ba] text-[#5c3e1a] animate-spin">
                  98%
                </div>
                <span className="text-[8px] font-bold text-[#5c3e1a] mt-0.5">HUMO CORRIDO</span>
              </div>
              <div className="flex flex-col items-center select-none">
                <div className="w-full bg-[#e9d9ba] h-1.5 rounded-full overflow-hidden mt-2.5 border border-[#d2bb8e]">
                  <div className="bg-[#865d2b] h-full w-[85%]" />
                </div>
                <span className="text-[8px] font-bold text-[#5c3e1a] mt-1">VALOR REAL: 2%</span>
              </div>
            </div>
          </div>
        );
      case 'pov':
        return (
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 relative overflow-hidden min-h-[90px] flex flex-col justify-between">
            <span className="text-[10px] font-mono text-fuchsia-400 font-bold flex items-center gap-1">
              <Icons.Camera className="w-3.5 h-3.5 text-fuchsia-400 animate-pulse" />
              <span>Vídeo POV Mal Usado 🎥</span>
            </span>
            <div className="text-center z-10 p-1 bg-slate-950/60 rounded my-1">
              <span className="text-[10px] uppercase font-black text-white leading-tight tracking-tight" style={{ textShadow: '1px 1px 0px #000, -1px -1px 0px #000, 1px -1px 0px #000, -1px 1px 0px #000' }}>
                {getMemeText()}
              </span>
            </div>
            <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-red-600 animate-ping" />
              <span className="text-[7px] font-mono font-bold text-white">REC 4K</span>
            </div>
            <div className="text-center text-xl opacity-80 z-0 animate-pulse">
              🛸👽🌾
            </div>
          </div>
        );
      case 'chad':
        return (
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 flex flex-col gap-1">
            <span className="text-[10px] font-mono text-emerald-400 font-bold">Wojak vs Gigachad 💪</span>
            <div className="grid grid-cols-2 gap-1.5 text-center">
              <div className="bg-red-950/20 border border-red-900/30 p-1.5 rounded flex flex-col justify-between items-center select-none">
                <span className="text-2xl animate-[bounce_1.5s_infinite]">😭</span>
                <span className="text-[9px] text-red-300 font-bold block leading-tight mt-1">
                  "¡No, no!"
                </span>
              </div>
              <div className="bg-emerald-950/20 border border-emerald-900/30 p-1.5 rounded flex flex-col justify-between items-center select-none">
                <span className="text-2xl animate-[bounce_1s_infinite]">🗿</span>
                <span className="text-[9px] text-emerald-300 font-black tracking-wide block leading-tight mt-1">
                  "Sí."
                </span>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4 shadow-xl flex flex-col justify-between h-full select-none" id="meme-lab-workspace">
      <div>
        <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
          <h2 className="text-xl font-bold font-sans text-emerald-400 tracking-tight flex items-center gap-2">
            <Icons.FlaskConical className="w-5 h-5 text-emerald-400 animate-pulse" />
            Laboratorio de Memes Trash
          </h2>
          <span className="text-[10px] font-mono uppercase bg-emerald-950/50 text-emerald-300 border border-emerald-900/60 px-2 py-0.5 rounded">
            Fusión Viral 9000
          </span>
        </div>

        <p className="text-xs text-slate-400 mb-4 font-sans leading-relaxed">
          Combina una audiencia vulnerable, un formato insoportable para el cerebro y el ingrediente de clickbait definitivo.
        </p>

        {/* 1. Target Audience */}
        <div className="mb-4">
          <label className="block text-xs font-mono text-cyan-400 uppercase mb-2 tracking-wider">
            1. Target / Audiencia Clave:
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {AUDIENCES.map((aud) => (
              <button
                key={aud.id}
                onClick={() => handleSelect(() => setSelectedAudience(aud.id))}
                disabled={isCombining}
                className={`py-2 px-2 rounded-lg border text-left transition-all flex flex-col justify-between ${
                  selectedAudience === aud.id
                    ? 'bg-cyan-950/40 border-cyan-400 text-cyan-100 shadow-[0_0_8px_rgba(34,211,238,0.2)]'
                    : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-500 hover:bg-slate-800'
                }`}
                style={{ contentVisibility: 'auto' }}
              >
                <span className="font-medium truncate">{aud.label}</span>
                <span className="text-[10px] font-mono text-cyan-500/80 mt-0.5">Mult: x{aud.multiplier}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Format Selection */}
        <div className="mb-4">
          <label className="block text-xs font-mono text-indigo-400 uppercase mb-2 tracking-wider">
            2. Formato del Contenido:
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {FORMATS.map((form) => (
              <button
                key={form.id}
                onClick={() => handleSelect(() => setSelectedFormat(form.id))}
                disabled={isCombining}
                className={`py-2 px-2 rounded-lg border text-left transition-all flex flex-col justify-between ${
                  selectedFormat === form.id
                    ? 'bg-indigo-950/40 border-indigo-400 text-indigo-100 shadow-[0_0_8px_rgba(129,140,248,0.2)]'
                    : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-500 hover:bg-slate-800'
                }`}
                style={{ contentVisibility: 'auto' }}
              >
                <span className="font-medium truncate">{form.label}</span>
                <span className="text-[10px] font-mono text-indigo-500/80 mt-0.5">Mult: x{form.clickMultiplier}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Secret Ingredient */}
        <div className="mb-5">
          <label className="block text-xs font-mono text-fuchsia-400 uppercase mb-2 tracking-wider">
            3. Aditivo / Clickbait Explosivo:
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {INGREDIENTS.map((ing) => (
              <button
                key={ing.id}
                onClick={() => handleSelect(() => setSelectedIngredient(ing.id))}
                disabled={isCombining}
                className={`py-2 px-2 rounded-lg border text-left transition-all flex flex-col justify-between ${
                  selectedIngredient === ing.id
                    ? 'bg-fuchsia-950/40 border-fuchsia-400 text-fuchsia-100 shadow-[0_0_8px_rgba(232,121,249,0.2)]'
                    : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-500 hover:bg-slate-800'
                }`}
                style={{ contentVisibility: 'auto' }}
              >
                <span className="font-medium truncate">{ing.label}</span>
                <div className="flex justify-between items-center w-full mt-0.5 text-[9px] font-mono">
                  <span className="text-pink-400">Boost: x{ing.boost}</span>
                  <span className={ing.reputation < 0 ? 'text-red-400' : 'text-emerald-400'}>
                    Rep: {ing.reputation > 0 ? `+${ing.reputation}` : ing.reputation}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reactive Visual Meme Preview Frame */}
      <div className="mb-4">
        <span className="block text-xs font-mono text-emerald-400 uppercase mb-2 tracking-wider">
          Vista Previa Interactiva del Meme:
        </span>
        {renderMemeVisualMock()}
      </div>

      {/* Control Summary and Action */}
      <div className="space-y-4">
        {/* Estimated Output Telemetry */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3">
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Multiplicador</div>
              <div className="font-bold text-yellow-400 text-sm font-mono">x{totalMult}</div>
            </div>
            <div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">Impacto Repu</div>
              <div className={`font-bold text-sm font-mono ${currentIng.reputation < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {currentIng.reputation > 0 ? `+${currentIng.reputation}` : currentIng.reputation}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono text-slate-500 uppercase">CPS Estimado</div>
              <div className="font-bold text-cyan-400 text-sm font-mono">+{estimatedCpsBonus}</div>
            </div>
          </div>
        </div>

        {/* Action Button & Cooldown */}
        <div>
          {justPublished ? (
            <div className="bg-emerald-950/50 border-2 border-emerald-500 text-emerald-200 text-xs px-3 py-2.5 rounded-lg text-center font-medium animate-pulse mb-2">
              <span className="block font-bold mb-1 font-sans">🎉 ¡CONTENIDO PUBLICADO!</span>
              <span className="line-clamp-2 text-[11px] italic font-mono">"{justPublished.title}"</span>
            </div>
          ) : null}

          <button
            onClick={handleFabricate}
            disabled={cooldown > 0 || !canAfford || isCombining}
            className={`w-full py-4 px-4 font-sans font-extrabold uppercase tracking-wide text-sm rounded-xl border-2 transition-all flex items-center justify-center gap-2 relative overflow-hidden shadow-lg ${
              isCombining
                ? 'bg-slate-800 border-slate-700 text-slate-400 cursor-wait'
                : cooldown > 0
                ? 'bg-red-950/10 border-red-900/30 text-red-400/80 cursor-not-allowed'
                : canAfford
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-450 hover:to-teal-450 border-emerald-400 text-slate-950 hover:scale-[1.01] hover:shadow-[0_0_20px_rgba(52,211,153,0.3)] active:scale-[0.99]'
                : 'bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            {/* Overlay for rendering animation */}
            {isCombining && (
              <div className="absolute inset-x-0 bottom-0 top-0 bg-emerald-500/10 animate-[width_1.5s_ease-out-in]" />
            )}

            {isCombining ? (
              <>
                <Icons.Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
                Inyectando bots en servidor...
              </>
            ) : cooldown > 0 ? (
              <>
                <Icons.Clock className="w-5 h-5 text-red-500" />
                Algoritmo saturado ({cooldown}s)
              </>
            ) : (
              <>
                <Icons.Sparkles className="w-5 h-5" />
                PUBLICAR CONTENIDO BASURA (🪙 {publishCost.toLocaleString('es-ES')})
              </>
            )}
          </button>
          
          {!isCombining && cooldown === 0 && !canAfford && (
            <p className="text-[10px] text-red-400 text-center mt-1.5 font-mono">
              ⚠️ Necesitas {publishCost.toLocaleString('es-ES')} clics para patrocinar la publicación.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
