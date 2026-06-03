import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { playBloop } from '../utils/audio';

interface BigClickerProps {
  onManualClick: (amount: number) => void;
  clickMultiplier: number;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
}

export default function BigClicker({ onManualClick, clickMultiplier }: BigClickerProps) {
  const [floaters, setFloaters] = useState<FloatingText[]>([]);
  const [clickCounter, setClickCounter] = useState(0);

  // Satirical buttons captions
  const satiricalCaptions = [
    '💡 Publicar Fake News',
    '🚨 Robar de Reddit y poner marca de agua',
    '💬 Comentar "X2" en todos lados',
    '💸 Inventarse cifras de ingresos pasivos',
    '📈 Robar una infografía aesthetic',
    '🐱 Ponerle ojos grandes a un mapache',
    '🦍 Explicar por qué Harambe sigue vivo',
    '💻 Programar el bot de spam'
  ];

  const handleInteract = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Collect coordinates relative to the button
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Trigger score increment
    onManualClick(clickMultiplier);
    playBloop();

    // Increment click tracker for captions rotation
    setClickCounter(prev => prev + 1);

    // Add animated floating text
    const newFloater: FloatingText = {
      id: Date.now() + Math.random(),
      x,
      y,
      text: `+${clickMultiplier.toLocaleString('es-ES')} clicks 🪙`
    };

    setFloaters(prev => [...prev, newFloater]);

    // Cleanup floater after 1 second
    setTimeout(() => {
      setFloaters(prev => prev.filter(f => f.id !== newFloater.id));
    }, 1000);
  };

  const currentCaption = satiricalCaptions[Math.floor(clickCounter / 5) % satiricalCaptions.length];

  return (
    <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-4 shadow-xl flex flex-col justify-between h-full select-none relative overflow-hidden" id="big-clicker-panel">
      {/* Visual CRT Scanline overlay effect */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,6px_100%] opacity-25 z-20" />

      <div>
        <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
          <h2 className="text-xl font-bold font-sans text-cyan-400 tracking-tight flex items-center gap-2">
            <Icons.Monitor className="w-5 h-5 text-cyan-400 animate-pulse" />
            Consola del Generador Trash
          </h2>
          <span className="text-[10px] font-mono text-cyan-400/80 uppercase">
            Control de Likes
          </span>
        </div>

        {/* Vintage Monitor screen box */}
        <div className="bg-slate-950 border-2 border-slate-800 rounded-lg p-3 text-center mb-4 relative overflow-hidden min-h-[90px] flex flex-col justify-center items-center shadow-inner">
          <div className="absolute top-2 left-2 flex gap-1">
            <div className="h-2 w-2 rounded-full bg-red-500 animate-ping"></div>
            <div className="h-2 w-2 rounded-full bg-slate-750"></div>
          </div>
          <span className="text-[11px] font-mono text-cyan-500 uppercase tracking-widest block mb-1">
            ESTADO DEL SERVIDOR: COMPROMETIDO
          </span>
          <span className="text-xs font-mono text-slate-300 px-4 leading-relaxed line-clamp-2">
            "Para de mirar estudios científicos de salud. Este pato bailando te dará más dopamina."
          </span>
        </div>
      </div>

      {/* Main Click Target Area */}
      <div className="flex-1 flex items-center justify-center py-6 relative">
        <button
          onClick={handleInteract}
          className="relative group w-44 h-44 md:w-48 md:h-48 rounded-full bg-gradient-to-tr from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 border-4 border-slate-800 shadow-[0_0_30px_rgba(34,211,238,0.25)] hover:shadow-[0_0_45px_rgba(129,140,248,0.4)] active:scale-95 transition-all outline-none overflow-hidden cursor-pointer flex flex-col items-center justify-center"
          id="main-meme-clicker-button"
        >
          {/* Inner shiny glow */}
          <div className="absolute top-2 left-4 right-4 h-12 bg-white/20 rounded-full blur-[2px] pointer-events-none" />

          <Icons.MousePointerClick className="w-10 h-10 text-white group-hover:scale-110 group-active:skew-x-3 transition-transform animate-bounce mb-1" />
          
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-white px-2 text-center group-hover:text-cyan-200">
            {currentCaption}
          </span>

          <span className="text-[10px] font-mono text-cyan-300 mt-1 uppercase tracking-tight">
            CLIC PARA VIRALIZAR
          </span>

          {/* Floating Text Particles Renders */}
          {floaters.map(floater => (
            <span
              key={floater.id}
              className="absolute pointer-events-none font-mono font-black text-xs text-yellow-400 select-none animate-[float_0.8s_ease-out_forwards]"
              style={{
                left: floater.x,
                top: floater.y,
              }}
            >
              {floater.text}
            </span>
          ))}
        </button>
      </div>

      <div className="border-t border-slate-800 pt-3 mt-4 text-center">
        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 font-mono">
          <Icons.TrendingUp className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>Frecuencia recomendada: 12 clics/s</span>
        </div>
      </div>
    </div>
  );
}
