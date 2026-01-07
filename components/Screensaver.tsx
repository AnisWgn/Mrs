import React, { useState, useEffect } from 'react';

interface ScreensaverProps {
  onWake: () => void;
}

const Screensaver: React.FC<ScreensaverProps> = ({ onWake }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div 
      onClick={onWake}
      onTouchStart={onWake}
      className="fixed inset-0 z-[100] bg-paper text-ink flex flex-col items-center justify-center cursor-pointer overflow-hidden animate-in fade-in duration-1000"
    >
      {/* Decorative Background Elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-gradient-to-tr from-accent/10 to-transparent rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[40vw] h-[40vw] bg-gradient-to-bl from-primary/5 to-transparent rounded-full blur-[80px] pointer-events-none" />
      
      {/* Grain Overlay */}
      <div className="absolute inset-0 bg-grain opacity-40 mix-blend-multiply pointer-events-none" />

      <div className="z-10 text-center flex flex-col items-center justify-center h-full pb-20 select-none relative w-full px-8">
        
        {/* Company Name */}
        <div className="mb-6 md:mb-10 animate-in slide-in-from-top-8 duration-1000 delay-200">
             <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif text-primary text-center leading-tight">
                Espace Direction<br/>
                <span className="italic opacity-70 font-light">Stratégique</span>
            </h2>
        </div>

        {/* Time */}
        <h1 className="text-[10rem] lg:text-[14rem] leading-none font-serif font-medium tracking-tighter tabular-nums text-primary drop-shadow-sm mb-6">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </h1>
        
        {/* Date */}
        <div className="flex flex-col items-center gap-6">
            <div className="h-1 w-24 bg-accent rounded-full opacity-60" />
            <h2 className="text-2xl lg:text-3xl font-serif italic text-ink/60">
            {time.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </h2>
        </div>
      </div>

      {/* Footer CTA (Improved) */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4">
        <div className="group relative px-10 py-5 bg-white/80 backdrop-blur-xl border border-sand shadow-elevated rounded-full flex items-center gap-4 text-primary transition-transform hover:scale-105 active:scale-95 animate-pulse cursor-pointer">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
            </span>
            <span className="font-sans font-bold uppercase tracking-[0.2em] text-sm text-primary/80 group-hover:text-primary transition-colors">Toucher l'écran</span>
        </div>
      </div>
    </div>
  );
};

export default Screensaver;