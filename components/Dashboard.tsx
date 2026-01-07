import React, { useState, useEffect } from 'react';
import { PenTool, ArrowRight, Sun, Video, Settings, Accessibility, X, Shield, Calendar, Clock } from 'lucide-react';
import { AppView, AuthUser, AppConfig } from '../types';
import { t } from '../utils/translations';

interface DashboardProps {
    onChangeView: (view: AppView) => void;
    user?: AuthUser | null;
    onUpdateUser?: (updates: Partial<AuthUser>) => void;
    isPMR?: boolean;
    togglePMR?: () => void;
    appConfig: AppConfig;
    language: string;
}

// Carte Action ajustée pour l'affichage en grille (padding et tailles réduits légèrement)
const ActionCard = ({ icon: Icon, title, desc, view, delayClass, onClick, accentColor = "group-hover:bg-accent", disabled = false }: any) => (
    <button 
        onClick={() => !disabled && onClick(view)}
        disabled={disabled}
        className={`group relative h-full w-full bg-white p-8 rounded-[3rem] shadow-soft border border-sand text-left transition-all duration-500 ease-out flex flex-col justify-between overflow-hidden fade-in-up ${delayClass} ${disabled ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:shadow-elevated hover:border-accent hover:-translate-y-2'}`}
    >
        {/* Decorative Background Blob */}
        <div className={`absolute -right-20 -top-20 w-56 h-56 rounded-full bg-sand/30 transition-transform duration-700 group-hover:scale-150 ${disabled ? '' : 'group-hover:bg-accent/10'}`} />

        {/* Icon & Arrow Row */}
        <div className="flex justify-between items-start w-full relative z-10">
            <div className={`w-24 h-24 rounded-[2rem] bg-paper text-primary flex items-center justify-center ${disabled ? '' : accentColor + ' group-hover:text-white'} transition-colors duration-500 shadow-inner`}>
                <Icon size={48} strokeWidth={1.5} />
            </div>
            
            {!disabled && (
                <div className="w-16 h-16 rounded-full border-2 border-sand flex items-center justify-center text-accent opacity-0 transform translate-x-10 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500 bg-white">
                    <ArrowRight size={32} />
                </div>
            )}
        </div>
        
        {/* Text Content */}
        <div className="relative z-10 mt-6">
            <h3 className="text-3xl xl:text-4xl font-serif font-medium text-ink mb-3 group-hover:text-accent transition-colors duration-300">
                {title}
            </h3>
            <p className="text-ink/60 font-sans text-lg leading-relaxed max-w-xs">
                {desc}
            </p>
        </div>
    </button>
);

const Dashboard: React.FC<DashboardProps> = ({ onChangeView, user, onUpdateUser, isPMR = false, togglePMR, appConfig, language }) => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);
        
    const isAdmin = user?.role === 'admin';

    return (
        <div className={`w-full h-full p-10 lg:p-16 flex gap-12 transition-all duration-500 overflow-hidden ${isPMR ? 'items-end' : 'items-stretch'}`}>
            
            {/* COLONNE GAUCHE : INFO & STATUS */}
            {/* En mode PMR, prend 100% de la largeur */}
            <div className={`flex flex-col gap-8 transition-all duration-500 ${isPMR ? 'w-full h-[60%]' : 'w-[35%] h-full'}`}>
                
                {/* Clock Card */}
                <div className="bg-primary text-white p-12 rounded-[3rem] shadow-elevated flex flex-col justify-between flex-1 relative overflow-hidden fade-in-up delay-100">
                     <div className="absolute inset-0 bg-grain opacity-20 pointer-events-none mix-blend-overlay" />
                     
                     <div className="flex items-center gap-4 opacity-80">
                        <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md">
                            <Clock size={32} />
                        </div>
                        <span className="text-xl font-medium tracking-widest uppercase">{t(language, 'home')}</span>
                     </div>

                     <div className="relative z-10">
                        <div className="text-8xl xl:text-9xl font-sans font-light tracking-tighter leading-none mb-4">
                            {time.toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-3xl font-serif italic opacity-60 flex items-center gap-3">
                            <Calendar size={32} />
                            {time.toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </div>
                     </div>
                </div>

                {/* Greeting / Info Card */}
                <div className="bg-white p-12 rounded-[3rem] shadow-soft border border-sand flex-1 flex flex-col justify-center fade-in-up delay-200">
                    <div className="flex items-center gap-3 text-accent font-medium mb-6">
                        <span className="flex items-center gap-2 px-6 py-3 bg-accent/10 rounded-full text-lg uppercase tracking-widest">
                            <Sun size={24} /> {t(language, 'collabSpace')}
                        </span>
                    </div>
                    <h1 className="text-6xl font-serif text-ink tracking-tight leading-tight mb-6">
                        {t(language, 'hello')}.
                    </h1>
                    <p className="text-2xl text-ink/50 leading-relaxed">
                        {t(language, 'dashboardWelcome')}
                    </p>
                </div>
            </div>

            {/* COLONNE DROITE : NOUVEAU LAYOUT */}
            {!isPMR && (
                <div className="flex-1 flex flex-col gap-6 h-full transition-all duration-500 relative">
                    
                    {/* MOITIÉ HAUTE : ACTIONS EN LIGNE (Whiteboard + Visio) */}
                    <div className="flex-[2] flex gap-6 w-full min-h-0">
                        {/* Tableau Blanc (Gauche) */}
                        <div className="flex-1 h-full">
                            <ActionCard 
                                view={AppView.WHITEBOARD} 
                                icon={PenTool} 
                                title={t(language, 'workshop')} 
                                desc={t(language, 'workshopDesc')}
                                delayClass="delay-300"
                                onClick={onChangeView}
                            />
                        </div>
                        
                        {/* Visio (Droite) */}
                        <div className="flex-1 h-full">
                            <ActionCard 
                                view={AppView.VIDEO} 
                                icon={Video} 
                                title={t(language, 'meeting')} 
                                desc={t(language, 'meetingDesc')}
                                delayClass="delay-500"
                                onClick={onChangeView}
                            />
                        </div>
                    </div>
                    
                    {/* MOITIÉ BASSE : ADMINISTRATION (Si Admin) OU LOGO (Si User) */}
                    <div className="flex-1 flex w-full h-full min-h-0">
                         {isAdmin ? (
                             /* Bouton Administration pour l'Admin */
                            <ActionCard 
                                view={AppView.SETTINGS} 
                                icon={Shield} 
                                title={t(language, 'adminPanel')} 
                                desc={t(language, 'adminDesc')}
                                delayClass="delay-700"
                                onClick={onChangeView}
                                accentColor="group-hover:bg-primary"
                            />
                         ) : (
                             /* Logo Grand Est pour l'User Standard */
                            <div className="w-full bg-white rounded-[3rem] shadow-soft border border-sand flex items-center justify-center p-8 relative overflow-hidden fade-in-up delay-700">
                                <div className="absolute inset-0 bg-grain opacity-20 pointer-events-none mix-blend-overlay" />
                                <img 
                                    src="https://www.grandest.fr/wp-content/uploads/2022/06/rge-rvb-300x100.png" 
                                    alt="Région Grand Est"
                                    className="h-full w-full object-contain p-4 opacity-90 hover:scale-105 transition-transform duration-500"
                                />
                            </div>
                         )}
                    </div>
                </div>
            )}

            {/* BOUTON ACCESSIBILITÉ FLOTTANT */}
            <button
                onClick={togglePMR}
                className={`fixed bottom-10 right-10 z-[60] flex items-center gap-4 px-8 py-6 rounded-full shadow-elevated transition-all duration-500 ease-out border-2 active:scale-95 ${
                    isPMR 
                    ? 'bg-primary text-white border-primary translate-y-[-160px] shadow-2xl scale-110' 
                    : 'bg-white text-ink border-sand hover:border-accent hover:scale-105'
                }`}
            >
                {isPMR ? <X size={40} /> : <Accessibility size={40} />}
                <span className="font-serif font-medium text-2xl uppercase tracking-wide">
                    {isPMR ? t(language, 'disablePMR') : t(language, 'pmrMode')}
                </span>
            </button>

        </div>
    );
};

export default Dashboard;