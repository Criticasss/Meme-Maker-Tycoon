import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import { signInWithGoogle } from '../utils/firebase';

interface LoginScreenProps {
  onLoginSuccess: (user: any) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await signInWithGoogle();
      if (user) {
        onLoginSuccess(user);
      }
    } catch (err: any) {
      console.error(err);
      const errStr = String(err.code || err.message || '');
      const isPopupClosed = errStr.includes('popup-closed-by-user') || errStr.includes('cancelled-popup-request');
      const isPopupBlocked = errStr.includes('popup-blocked') || errStr.includes('popup_blocked_by_browser');
      const isIframeIssue = errStr.includes('auth/internal-error') || errStr.includes('storage-access') || errStr.includes('network-error');

      if (isPopupClosed) {
        setError('El inicio de sesión fue cancelado o la ventana emergente se cerró antes de completar el proceso. Por favor, mantén abierta la ventana flotante de Google para identificarte.');
      } else if (isPopupBlocked) {
        setError('¡Ventana emergente bloqueada por el navegador! Por favor, permite el acceso a popups o abre el juego en una pestaña nueva usando el botón de abajo.');
      } else if (isIframeIssue) {
        setError('Error de cookies de terceros o restricciones de navegador dentro del iframe de previsualización. Te sugerimos abrir la aplicación en una pestaña independiente.');
      } else {
        setError(`Error al iniciar sesión (${err.code || 'CODE_UNKNOWN'}): ${err.message || 'Inténtalo de nuevo.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenInNewTab = () => {
    window.open(window.location.href, '_blank');
  };

  const isInIframe = () => {
    try {
      return window.self !== window.top;
    } catch (e) {
      return true;
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen flex items-center justify-center p-4 selection:bg-cyan-500 selection:text-slate-950 font-sans" id="login-mainframe">
      {/* Background radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.1)_0%,transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900 border-2 border-slate-700 p-8 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.8)] relative z-10 transition-all duration-300">
        
        {/* Animated App Icon Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-4 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-2xl shadow-[0_0_20px_rgba(34,211,238,0.3)] border border-cyan-400 mb-4 animate-bounce">
            <Icons.MonitorPlay className="w-12 h-12 text-white" />
          </div>
          
          <h1 className="text-3xl font-black uppercase tracking-tight text-white mb-2 leading-none">
            La Fábrica de Memes
            <span className="text-cyan-400 block mt-1">TYCOON Cloud</span>
          </h1>
          
          <div className="h-1 w-20 bg-gradient-to-r from-cyan-400 to-indigo-505 mx-auto rounded-full mb-3" />
          
          <p className="text-xs text-slate-400 italic">
            El algoritmo te vigila, tu progreso en la nube te salva.
          </p>
        </div>

        {/* Feature Highlights Grid */}
        <div className="space-y-3.5 mb-8 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div className="flex items-start gap-3 text-xs leading-relaxed">
            <div className="bg-cyan-950 p-1.5 rounded-lg border border-cyan-900 shrink-0 text-cyan-400">
              <Icons.ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-slate-200 block font-sans">Cuentas Seguras en la Nube</strong>
              <p className="text-slate-450 font-mono text-[10px]">Tu imperio de memes e interacciones queda respaldado de forma segura.</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-xs leading-relaxed">
            <div className="bg-emerald-950 p-1.5 rounded-lg border border-emerald-900 shrink-0 text-emerald-400">
              <Icons.CloudLightning className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-slate-200 block font-sans">Guardado Automático</strong>
              <p className="text-slate-450 font-mono text-[10px]">Produce sin parar; nuestro bot autoguarda tu progreso cada 15 segundos.</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-xs leading-relaxed">
            <div className="bg-fuchsia-950 p-1.5 rounded-lg border border-fuchsia-900 shrink-0 text-fuchsia-400">
              <Icons.Sparkles className="w-4 h-4" />
            </div>
            <div>
              <strong className="text-slate-200 block font-sans">Multiplataforma</strong>
              <p className="text-slate-450 font-mono text-[10px]">Inicia sesión desde cualquier máquina para continuar dominando las tendencias.</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        {error && (
          <div className="bg-red-950/50 border border-red-500/50 text-red-350 text-xs p-3 rounded-lg flex flex-col gap-2 mb-4 animate-shake" id="login-error-alert">
            <div className="flex items-start gap-2">
              <Icons.AlertCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              <span className="font-sans leading-snug">{error}</span>
            </div>
            {isInIframe() && (
              <button
                onClick={handleOpenInNewTab}
                className="mt-1 text-[11px] self-start bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 px-2.5 py-1.5 rounded font-mono font-bold hover:scale-102 active:scale-98 transition-all flex items-center gap-1.5 cursor-pointer"
                id="btn-error-open-tab"
              >
                <Icons.ExternalLink className="w-3.5 h-3.5" />
                Abrir en pestaña nueva ↗
              </button>
            )}
          </div>
        )}

        <button
          disabled={loading}
          onClick={handleSignIn}
          className={`w-full py-3.5 px-4 font-sans font-black text-sm uppercase tracking-wider rounded-xl border transition-all text-center flex items-center justify-center gap-2 cursor-pointer ${
            loading
              ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-wait'
              : 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 border-cyan-400 text-white shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:shadow-[0_0_25px_rgba(34,211,238,0.35)] hover:scale-[1.01] active:scale-[0.99]'
          }`}
          id="btn-google-login"
        >
          {loading ? (
            <>
              <Icons.Loader2 className="w-5 h-5 animate-spin" />
              Conectando con la Central...
            </>
          ) : (
            <>
              <Icons.Chrome className="w-5 h-5 shrink-0" />
              Iniciar Sesión con Google
            </>
          )}
        </button>

        {isInIframe() && (
          <div className="mt-4 pt-4 border-t border-slate-800/60 text-center">
            <button
              onClick={handleOpenInNewTab}
              className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-mono transition-colors font-bold cursor-pointer hover:underline"
              id="hint-open-new-tab"
            >
              <Icons.ExternalLink className="w-3.5 h-3.5" />
              ¿Problemas para entrar? Abre en una pestaña nueva
            </button>
          </div>
        )}

        {/* Humorous Footer disclaimer info */}
        <div className="text-center mt-6 text-[10px] text-slate-500 font-mono">
          <p>Al entrar, aceptas vender tu alma humorística a la red de algoritmos.</p>
        </div>
      </div>
    </div>
  );
}
