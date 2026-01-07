import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Whiteboard from './components/Whiteboard';
import VideoRoom from './components/VideoRoom';
import Screensaver from './components/Screensaver';
import Login from './components/Login';
import Settings from './components/Settings';
import { AppView, AuthUser, AppConfig } from './types';
import { Lock, Unlock, Home, X } from 'lucide-react';

const IDLE_TIMEOUT = 60000*15; //15minutes

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [isIdle, setIsIdle] = useState(false);
  const [isInMeeting, setIsInMeeting] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [language, setLanguage] = useState<string>('fr');
  
  // --- CONFIGURATION GLOBALE (ADMIN) ---
  const [appConfig, setAppConfig] = useState<AppConfig>({
      kioskPin: "1234", // Code pour déverrouiller le mode Kiosque
      adminPin: "0000", // Code pour se connecter en Admin
  });
  
  // Accessibilité & Kiosque
  const [isPMR, setIsPMR] = useState(false);
  const [isKioskLocked, setIsKioskLocked] = useState(false);
  
  // Gestion Modale Déverrouillage (Global)
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);

  const idleTimerRef = useRef<number | null>(null);

  // --- GESTION DU TIMER INACTIVITÉ ---
  const startTimer = useCallback(() => {
    if (isInMeeting) {
        if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
        return;
    }

    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      setIsIdle(true);
    }, IDLE_TIMEOUT);
  }, [isInMeeting]);

  const wakeUp = () => {
    setIsIdle(false);
    startTimer();
  };

  const handleManualSleep = () => {
      setIsIdle(true);
  };

  useEffect(() => {
      if (isInMeeting) {
          if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
          setIsIdle(false);
      } else {
          startTimer();
      }
  }, [isInMeeting, startTimer]);

  useEffect(() => {
    if (isIdle) return;
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    const handleActivity = () => { if (!isInMeeting) startTimer(); };
    events.forEach(event => window.addEventListener(event, handleActivity));
    startTimer();
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      events.forEach(event => window.removeEventListener(event, handleActivity));
    };
  }, [isIdle, startTimer, isInMeeting]);

  // --- GESTION UTILISATEUR ---
  const handleLogout = () => {
    setUser(null);
    setCurrentView(AppView.DASHBOARD);
  };

  const updateUser = (updates: Partial<AuthUser>) => {
    setUser(prev => prev ? { ...prev, ...updates } : null);
  };

  // --- LOGIQUE KIOSQUE & DÉVERROUILLAGE ---
  const toggleKioskMode = () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch((e) => {
            console.error(`Error attempting to enable fullscreen mode: ${e.message} (${e.name})`);
        });
        setIsKioskLocked(true);
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
            setIsKioskLocked(false);
        }
    }
  };

  const handleKioskClick = () => {
      if (isKioskLocked) {
          setShowUnlockModal(true);
          setPin("");
          setPinError(false);
      } else {
          toggleKioskMode();
      }
  };

  const handlePinInput = (num: string) => {
      if (pin.length < 4) {
          setPin(prev => prev + num);
          setPinError(false);
      }
  };

  const handlePinSubmit = () => {
      // Utilisation du PIN KIOSQUE pour déverrouiller
      if (pin === appConfig.kioskPin) {
          toggleKioskMode();
          setShowUnlockModal(false);
          // NOUVEAU COMPORTEMENT : Si on déverrouille, on déconnecte et on retourne au login
          handleLogout();
      } else {
          setPinError(true);
          setPin("");
          setTimeout(() => setPinError(false), 1000);
      }
  };

  // --- MODALE PIN COMPONENT (Pour déverrouiller le kiosque) ---
  const UnlockModal = () => (
      <div className={`fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex ${isPMR ? 'items-end justify-center pb-40' : 'items-center justify-center'} animate-in fade-in duration-200`}>
          <div className="bg-white p-12 rounded-[3rem] shadow-2xl w-full max-w-md border border-sand">
              <div className="flex justify-between items-center mb-8">
                  <h3 className="text-3xl font-serif text-ink">Déverrouillage</h3>
                  <button onClick={() => setShowUnlockModal(false)} className="p-4 bg-sand/30 rounded-full hover:bg-red-100 text-ink/50 hover:text-red-500">
                      <X size={28} />
                  </button>
              </div>
              <p className="text-lg text-ink/50 mb-6 text-center">Entrez le code pour quitter le mode kiosque et revenir à la connexion.</p>
              <div className={`w-full h-20 bg-sand/20 rounded-3xl mb-8 flex items-center justify-center text-4xl font-mono tracking-[0.5em] text-primary border-4 transition-colors ${pinError ? 'border-red-400 bg-red-50 text-red-500' : 'border-transparent'}`}>
                  {pin.padEnd(4, '•').replace(/./g, (char, i) => i < pin.length ? '●' : '○')}
              </div>
              <div className="grid grid-cols-3 gap-6 mb-8">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                      <button key={num} onClick={() => handlePinInput(num.toString())} className="h-20 rounded-3xl bg-sand/30 hover:bg-primary hover:text-white text-2xl font-bold transition-colors active:scale-95 text-ink">{num}</button>
                  ))}
                  <button onClick={() => setPin("")} className="h-20 rounded-3xl bg-sand/10 text-ink/40 font-medium text-lg hover:bg-red-100 hover:text-red-500">C</button>
                  <button onClick={() => handlePinInput("0")} className="h-20 rounded-3xl bg-sand/30 hover:bg-primary hover:text-white text-2xl font-bold text-ink">0</button>
                  <button onClick={() => setPin(prev => prev.slice(0, -1))} className="h-20 rounded-3xl bg-sand/10 text-ink/40 hover:bg-sand/30"><X size={24} className="mx-auto"/></button>
              </div>
              <button onClick={handlePinSubmit} className="w-full py-5 bg-primary text-white rounded-[2rem] font-bold text-2xl hover:bg-primaryLight active:scale-95 transition-all flex items-center justify-center gap-3 shadow-lg">
                  <Unlock size={24} /> Valider
              </button>
          </div>
      </div>
  );

  // --- RENDU CONTENT ---
  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return (
            <Dashboard 
                onChangeView={setCurrentView} 
                user={user} 
                onUpdateUser={updateUser}
                isPMR={isPMR}
                togglePMR={() => setIsPMR(!isPMR)}
                appConfig={appConfig}
                language={language}
            />
        );
      case AppView.WHITEBOARD: return <Whiteboard isPMR={isPMR} language={language} />;
      case AppView.VIDEO: return <VideoRoom onCallStateChange={setIsInMeeting} isPMR={isPMR} language={language} />;
      case AppView.SETTINGS: 
        return (
            <Settings 
                user={user} 
                onLogout={handleLogout} 
                language={language} 
                onLanguageChange={setLanguage} 
                isPMR={isPMR}
                appConfig={appConfig}
                onUpdateConfig={setAppConfig}
            />
        );
      default: return null;
    }
  };

  return (
    <div className={`flex h-screen w-screen bg-paper overflow-hidden font-sans text-ink relative ${isPMR ? 'flex-col-reverse' : 'flex-row'}`}>
      
      {isIdle && <Screensaver onWake={wakeUp} />}
      {showUnlockModal && <UnlockModal />}

      {!user ? (
        // Login reçoit le PIN attendu pour l'admin (AdminPin) et la langue
        <Login 
            onLogin={setUser} 
            expectedPin={appConfig.adminPin} 
            language={language} 
            isPMR={isPMR}
            togglePMR={() => setIsPMR(!isPMR)}
        />
      ) : (
        <>
          {/* SIDEBAR : Uniquement visible en mode PMR */}
          <Sidebar 
            currentView={currentView} 
            onChangeView={setCurrentView} 
            isPMR={isPMR}
            isKioskLocked={isKioskLocked}
            onKioskClick={handleKioskClick}
            appConfig={appConfig}
            language={language}
            user={user}
            onSleep={handleManualSleep}
          />

          {/* BOUTONS FLOTTANTS XXL (MODE NORMAL UNIQUEMENT) */}
          {/* Ces boutons remplacent la toolbar en mode normal pour permettre la navigation et le verrouillage */}
          {!isPMR && (
              <div className="fixed top-10 right-10 z-50 flex flex-col gap-6 animate-in fade-in slide-in-from-top-4 duration-500">
                  
                  {/* Bouton Home : Visible si on n'est pas sur le Dashboard */}
                  {currentView !== AppView.DASHBOARD && (
                      <button 
                        onClick={() => setCurrentView(AppView.DASHBOARD)}
                        className="w-24 h-24 bg-white/80 backdrop-blur-md rounded-full shadow-soft border-2 border-sand flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-all duration-300 transform hover:scale-105"
                        title="Retour Accueil"
                      >
                          <Home size={40} />
                      </button>
                  )}

                  {/* Bouton Veille Manuelle supprimé */}

                  {/* Bouton Lock : Toujours visible en mode normal (flottant) */}
                  <button 
                    onClick={handleKioskClick}
                    className={`w-24 h-24 backdrop-blur-md rounded-full shadow-soft border-2 border-white/20 flex items-center justify-center transition-all duration-300 transform hover:scale-105 ${isKioskLocked ? 'bg-green-600/90 text-white' : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'}`}
                    title={isKioskLocked ? "Kiosque Verrouillé" : "Kiosque Déverrouillé"}
                  >
                       {isKioskLocked ? <Lock size={32} /> : <Unlock size={32} />}
                  </button>
              </div>
          )}

          <main className={`flex-1 h-full overflow-hidden relative transition-all duration-500 ${isPMR ? 'pb-4' : ''}`}>
            {renderContent()}
          </main>
        </>
      )}
    </div>
  );
};

export default App;