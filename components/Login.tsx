import React, { useState } from 'react';
import { AuthUser } from '../types';
import { Shield, User, ArrowLeft, KeyRound, X, Accessibility } from 'lucide-react';
import { t } from '../utils/translations';

interface LoginProps {
  onLogin: (user: AuthUser) => void;
  expectedPin: string;
  language: string;
  isPMR?: boolean;
  togglePMR?: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, expectedPin, language, isPMR = false, togglePMR }) => {
  const [mode, setMode] = useState<'SELECT' | 'ADMIN_PIN'>('SELECT');
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  // --- Gestion Connexion CLIENT (Simple clic) ---
  const handleClientLogin = () => {
    onLogin({
      id: 'client-guest',
      name: '', // Changé de 'Client Invité'
      email: 'guest@kiosk.local',
      avatar: '',
      role: 'user'
    });
  };

  // --- Gestion Connexion ADMIN (Code PIN) ---
  const handlePinInput = (num: string) => {
    if (pin.length < 4) {
        const newPin = pin + num;
        setPin(newPin);
        setError(false);
    }
  };

  const handlePinSubmit = () => {
      if (pin === expectedPin) {
          onLogin({
              id: 'admin-001',
              name: 'Administrateur',
              email: 'admin@kiosk.connect',
              avatar: '',
              role: 'admin'
          });
      } else {
          setError(true);
          setPin("");
          setTimeout(() => setError(false), 1000);
      }
  };

  // --- Rendu Clavier Numérique (Réutilisable) ---
  const renderNumpad = () => (
    <div className="w-full max-w-md animate-in slide-in-from-bottom-4 duration-300">
        <div className={`w-full h-24 bg-sand/20 rounded-3xl mb-8 flex items-center justify-center text-5xl font-mono tracking-[0.5em] text-primary border-4 transition-colors ${error ? 'border-red-400 bg-red-50 text-red-500' : 'border-transparent'}`}>
            {pin.padEnd(4, '•').replace(/./g, (char, i) => i < pin.length ? '●' : '○')}
        </div>
        <div className="grid grid-cols-3 gap-6 mb-8">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button 
                    key={num} 
                    onClick={() => handlePinInput(num.toString())} 
                    className="h-24 rounded-3xl bg-sand/30 hover:bg-primary hover:text-white text-3xl font-bold transition-colors active:scale-95 text-ink shadow-sm"
                >
                    {num}
                </button>
            ))}
            <button onClick={() => setPin("")} className="h-24 rounded-3xl bg-sand/10 text-ink/40 font-medium text-lg hover:bg-red-100 hover:text-red-500 uppercase tracking-widest">Effacer</button>
            <button onClick={() => handlePinInput("0")} className="h-24 rounded-3xl bg-sand/30 hover:bg-primary hover:text-white text-3xl font-bold text-ink shadow-sm">0</button>
            <button onClick={() => setPin(prev => prev.slice(0, -1))} className="h-24 rounded-3xl bg-sand/10 text-ink/40 hover:bg-sand/30"><X size={32} className="mx-auto"/></button>
        </div>
        <button 
            onClick={handlePinSubmit} 
            className="w-full py-6 bg-primary text-white rounded-[2rem] font-bold text-2xl hover:bg-primaryLight active:scale-95 transition-all flex items-center justify-center gap-4 shadow-xl shadow-primary/20 mt-4"
        >
            <KeyRound size={32} /> {t(language, 'validate')}
        </button>
    </div>
  );

  return (
    <div className={`flex-1 h-full flex flex-col items-center p-8 relative animate-in fade-in duration-700 overflow-hidden ${isPMR ? 'justify-end pb-32' : 'justify-center'}`}>
      
      {/* Decorative Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] bg-gradient-to-tr from-accent/20 to-transparent rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full bg-grain opacity-40 mix-blend-overlay pointer-events-none" />
      
      {/* Bouton PMR visible sur le login */}
      {togglePMR && (
        <button
            onClick={togglePMR}
            className={`absolute z-[60] flex items-center gap-4 px-8 py-6 rounded-full shadow-elevated transition-all duration-500 ease-out border-2 active:scale-95 ${
                isPMR 
                ? 'bottom-10 right-10 bg-primary text-white border-primary translate-y-[-20px] shadow-2xl scale-110' 
                : 'bottom-10 right-10 bg-white text-ink border-sand hover:border-accent hover:scale-105'
            }`}
        >
            {isPMR ? <X size={40} /> : <Accessibility size={40} />}
            <span className="font-serif font-medium text-2xl uppercase tracking-wide">
                {isPMR ? t(language, 'disablePMR') : t(language, 'pmrMode')}
            </span>
        </button>
      )}

      <div className={`z-10 w-full max-w-[900px] bg-white p-16 rounded-[4rem] shadow-elevated border border-sand flex flex-col items-center text-center relative transition-all duration-500 ${isPMR ? 'scale-90 origin-bottom' : ''}`}>
        
        {/* En-tête avec retour si mode PIN */}
        {mode === 'ADMIN_PIN' && (
            <button 
                onClick={() => { setMode('SELECT'); setPin(""); setError(false); }}
                className="absolute top-12 left-12 p-4 rounded-full bg-sand/20 hover:bg-sand/40 text-ink transition-colors"
            >
                <ArrowLeft size={32} />
            </button>
        )}

        {/* Header Title (Masqué ou réduit en mode PMR si nécessaire, mais ici on garde pour la lisibilité) */}
        {!isPMR && (
            <div className="mb-12">
                <h1 className="text-6xl md:text-7xl font-serif text-primary text-center leading-tight">
                    Maison Régionale<br/>
                    <span className="italic opacity-70 font-light">des Sports</span>
                </h1>
            </div>
        )}
        
        {isPMR && (
             <div className="mb-8">
                <h1 className="text-4xl font-serif text-primary text-center leading-tight">Maison Régionale des Sports</h1>
            </div>
        )}

        <p className="text-ink/60 text-3xl mb-16 font-sans max-w-2xl mx-auto leading-relaxed">
          {t(language, 'welcome')}
        </p>

        {/* --- MODE SELECTION --- */}
        {mode === 'SELECT' && (
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <button 
                    onClick={handleClientLogin}
                    className="group bg-primary hover:bg-primaryLight text-white p-12 rounded-[3rem] flex flex-col items-center justify-center gap-8 transition-all shadow-xl hover:-translate-y-2 active:scale-95 border-4 border-transparent h-80 lg:h-96"
                >
                    <div className="w-32 h-32 rounded-full bg-white/10 flex items-center justify-center text-accent shadow-inner">
                        <User size={64} />
                    </div>
                    <div className="text-center">
                        <span className="block text-4xl font-serif font-medium mb-2">{t(language, 'clientSpace')}</span>
                    </div>
                </button>

                <button 
                    onClick={() => setMode('ADMIN_PIN')}
                    className="group bg-white hover:bg-sand/30 text-ink p-12 rounded-[3rem] flex flex-col items-center justify-center gap-8 transition-all border-4 border-sand hover:border-accent active:scale-95 h-80 lg:h-96"
                >
                    <div className="w-32 h-32 rounded-full bg-sand/30 flex items-center justify-center text-primary group-hover:bg-accent group-hover:text-white transition-colors">
                        <Shield size={64} />
                    </div>
                    <div className="text-center">
                        <span className="block text-4xl font-serif font-medium mb-2">{t(language, 'adminSpace')}</span>
                    </div>
                </button>
            </div>
        )}

        {/* --- MODE PIN ADMIN --- */}
        {mode === 'ADMIN_PIN' && (
            <div className="flex flex-col items-center w-full">
                <p className="text-ink/40 uppercase tracking-widest text-lg font-bold mb-10">{t(language, 'enterAdminCode')}</p>
                {renderNumpad()}
            </div>
        )}

      </div>
      
    </div>
  );
};

export default Login;