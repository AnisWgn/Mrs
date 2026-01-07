import React from 'react';
import { Home, PenTool, Shield, Video, Lock, Unlock } from 'lucide-react';
import { AppView, AppConfig, AuthUser } from '../types';
import { t } from '../utils/translations';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  isPMR: boolean;
  isKioskLocked: boolean;
  onKioskClick: () => void;
  appConfig: AppConfig;
  language: string;
  user: AuthUser | null;
  onSleep: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, isPMR, isKioskLocked, onKioskClick, appConfig, language, user, onSleep }) => {
  
  // EN MODE NORMAL : PAS DE TOOLBAR (Retourne null)
  if (!isPMR) {
      return null;
  }

  const isAdmin = user?.role === 'admin';

  const NavButton = ({ view, icon: Icon, label }: { view: AppView, icon: any, label: string }) => {
    const isActive = currentView === view;
    
    // Styles pour la barre PMR (Large boutons tactiles)
    let containerClasses = `flex-1 h-full flex flex-col items-center justify-center gap-2 rounded-2xl transition-all duration-300 active:scale-95 `;

    if (isActive) {
        containerClasses += 'bg-accent text-white shadow-soft ';
    } else {
        containerClasses += 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white ';
    }

    return (
      <button
        onClick={() => onChangeView(view)}
        className={containerClasses}
        aria-label={label}
      >
        <Icon size={40} strokeWidth={isActive ? 2 : 1.5} />
        <span className="text-sm font-medium tracking-wide uppercase">{label}</span>
      </button>
    );
  };

  // --- MODE PMR : BARRE EN BAS LARGE ---
  return (
    <div className="h-32 w-full bg-primary text-white z-50 relative shrink-0 shadow-[0_-10px_40px_rgba(0,0,0,0.2)] animate-in slide-in-from-bottom duration-500">
        {/* Grain overlay */}
        <div className="absolute inset-0 bg-grain opacity-20 pointer-events-none mix-blend-overlay" />
        
        <div className="relative z-10 w-full h-full flex items-center justify-between px-6 py-4 gap-4">
            <NavButton view={AppView.DASHBOARD} icon={Home} label={t(language, 'home')} />
            
            <NavButton view={AppView.WHITEBOARD} icon={PenTool} label={t(language, 'workshop')} />
            
            <NavButton view={AppView.VIDEO} icon={Video} label={t(language, 'meeting')} />
            
            {/* Le bouton Admin (anciennement Settings) n'apparait que si Admin */}
            {isAdmin && (
                <NavButton view={AppView.SETTINGS} icon={Shield} label={t(language, 'adminPanel')} />
            )}
            
            <div className="w-px h-12 bg-white/10 mx-2" />

             {/* Bouton Veille PMR supprimé */}
            
            {/* Bouton Kiosque Mode PMR (Intégré dans la barre) */}
            <button 
                onClick={onKioskClick}
                className={`h-full aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 transition-all active:scale-95 ${isKioskLocked ? 'bg-green-600 text-white' : 'bg-red-500/20 text-red-300'}`}
            >
                {isKioskLocked ? <Lock size={32} /> : <Unlock size={32} />}
                <span className="text-[10px] font-bold uppercase">{isKioskLocked ? t(language, 'locked') : t(language, 'unlocked')}</span>
            </button>
        </div>
    </div>
  );
};

export default Sidebar;