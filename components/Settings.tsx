import React, { useState } from 'react';
import { ShieldCheck, Save, KeyRound, MonitorCog, X, Check, Delete } from 'lucide-react';
import { AuthUser, AppConfig } from '../types';
import { t } from '../utils/translations';

interface SettingsProps {
  user: AuthUser | null;
  onLogout: () => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  isPMR?: boolean;
  appConfig: AppConfig;
  onUpdateConfig: (config: AppConfig) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onLogout, language, onLanguageChange, isPMR = false, appConfig, onUpdateConfig }) => {
  
  // Local state for admin inputs
  const [localKioskPin, setLocalKioskPin] = useState(appConfig.kioskPin);
  const [localAdminPin, setLocalAdminPin] = useState(appConfig.adminPin);
  const [saved, setSaved] = useState(false);

  // État pour la modale de saisie tactile
  const [editingField, setEditingField] = useState<'kiosk' | 'admin' | null>(null);
  const [tempPin, setTempPin] = useState("");

  const handleSaveConfig = () => {
      onUpdateConfig({
          kioskPin: localKioskPin,
          adminPin: localAdminPin
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
  };

  // --- GESTION DU PAVÉ NUMÉRIQUE ---
  const openPinModal = (field: 'kiosk' | 'admin') => {
      setEditingField(field);
      setTempPin(""); // On repart à vide pour la modification
  };

  const closePinModal = () => {
      setEditingField(null);
      setTempPin("");
  };

  const handlePinInput = (num: string) => {
      if (tempPin.length < 4) {
          setTempPin(prev => prev + num);
      }
  };

  const handlePinDelete = () => {
      setTempPin(prev => prev.slice(0, -1));
  };

  const validatePin = () => {
      if (tempPin.length === 4) {
          if (editingField === 'kiosk') setLocalKioskPin(tempPin);
          if (editingField === 'admin') setLocalAdminPin(tempPin);
          closePinModal();
      }
  };

  // Sécurité supplémentaire : Si pas admin, ne rien afficher
  if (user?.role !== 'admin') return null;

  return (
    <div className={`flex-1 h-full p-12 lg:p-16 overflow-y-auto fade-in-up relative flex flex-col items-center ${isPMR ? 'justify-end pb-12' : 'justify-center'}`}>
      
      {/* MODALE PAVÉ NUMÉRIQUE TACTILE */}
      {editingField && (
        <div className={`fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex ${isPMR ? 'items-end justify-center pb-40' : 'items-center justify-center'} animate-in fade-in duration-200`}>
            <div className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-md border border-sand relative overflow-hidden">
                {/* Header Modale */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h3 className="text-2xl font-serif text-ink">
                            {editingField === 'kiosk' ? "Modifier PIN Kiosque" : "Modifier PIN Admin"}
                        </h3>
                        <p className="text-ink/40 text-sm mt-1">Saisissez le nouveau code à 4 chiffres</p>
                    </div>
                    <button onClick={closePinModal} className="p-3 bg-sand/30 rounded-full hover:bg-red-100 text-ink/50 hover:text-red-500 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Affichage PIN */}
                <div className="w-full h-20 bg-sand/20 rounded-3xl mb-8 flex items-center justify-center text-4xl font-mono tracking-[0.5em] text-primary border-4 border-transparent">
                    {tempPin.padEnd(4, '•').replace(/./g, (char, i) => i < tempPin.length ? char : '○')}
                </div>

                {/* Grille Pavé Numérique */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                        <button 
                            key={num} 
                            onClick={() => handlePinInput(num.toString())} 
                            className="h-20 rounded-2xl bg-sand/30 hover:bg-primary hover:text-white text-2xl font-bold transition-colors active:scale-95 text-ink shadow-sm"
                        >
                            {num}
                        </button>
                    ))}
                    <button onClick={() => setTempPin("")} className="h-20 rounded-2xl bg-sand/10 text-ink/40 font-medium text-lg hover:bg-red-100 hover:text-red-500 uppercase tracking-widest">
                        C
                    </button>
                    <button onClick={() => handlePinInput("0")} className="h-20 rounded-2xl bg-sand/30 hover:bg-primary hover:text-white text-2xl font-bold text-ink shadow-sm">
                        0
                    </button>
                    <button onClick={handlePinDelete} className="h-20 rounded-2xl bg-sand/10 text-ink/40 hover:bg-sand/30 flex items-center justify-center">
                        <Delete size={28} />
                    </button>
                </div>

                {/* Bouton Valider */}
                <button 
                    onClick={validatePin} 
                    disabled={tempPin.length !== 4}
                    className={`w-full py-5 rounded-[2rem] font-bold text-xl flex items-center justify-center gap-3 transition-all ${tempPin.length === 4 ? 'bg-primary text-white hover:bg-primaryLight shadow-lg active:scale-95' : 'bg-sand text-ink/20 cursor-not-allowed'}`}
                >
                    <Check size={24} />
                    Appliquer
                </button>
            </div>
        </div>
      )}

      {/* Header Admin Centré */}
      <div className="mb-12 flex flex-col items-center gap-4 shrink-0 text-center animate-in fade-in slide-in-from-top-4">
        <div className="w-24 h-24 rounded-3xl bg-primary text-white flex items-center justify-center shadow-lg mb-2">
            <ShieldCheck size={48} />
        </div>
        <div>
            <h1 className="text-5xl font-serif text-ink mb-2">{t(language, 'adminTitle')}</h1>
            <p className="text-ink/50 text-xl flex items-center justify-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"/>
                {t(language, 'adminSession')}
            </p>
        </div>
      </div>

      {/* Main Content Centered */}
      <div className="w-full max-w-3xl shrink-0 animate-in fade-in slide-in-from-bottom-8 delay-100">
        <div className="bg-ink text-white p-12 rounded-[3.5rem] shadow-elevated border border-white/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-grain opacity-10 pointer-events-none mix-blend-overlay" />
            
            <div className="relative z-10 flex flex-col gap-10">
                <div className="flex items-center gap-6 pb-8 border-b border-white/10">
                    <div className="p-4 bg-white/10 rounded-2xl"><KeyRound size={32} /></div>
                    <div>
                        <h3 className="text-3xl font-serif text-white">{t(language, 'security')}</h3>
                        <p className="text-white/50 text-lg">{t(language, 'adminSubtitle')}</p>
                    </div>
                </div>

                <div className="space-y-6">
                    
                    {/* KIOSK PIN BUTTON */}
                    <button 
                        onClick={() => openPinModal('kiosk')}
                        className="w-full bg-white/5 p-8 rounded-[2rem] border border-white/10 flex items-center justify-between group hover:bg-white/10 hover:border-accent/50 transition-all active:scale-[0.98]"
                    >
                        <div className="flex items-center gap-6">
                            <MonitorCog className="text-white/40 group-hover:text-accent transition-colors" size={32} />
                            <div className="flex flex-col items-start">
                                <span className="text-2xl font-medium">{t(language, 'kioskPin')}</span>
                                <span className="text-sm text-white/40 uppercase tracking-wider">Code de déverrouillage</span>
                            </div>
                        </div>
                        <div className="bg-black/30 border border-white/10 rounded-2xl px-8 py-4 min-w-[120px] text-center text-3xl font-mono tracking-[0.2em] text-accent group-hover:bg-black/50 transition-colors">
                            {localKioskPin}
                        </div>
                    </button>

                    {/* ADMIN PIN BUTTON */}
                    <button 
                         onClick={() => openPinModal('admin')}
                         className="w-full bg-white/5 p-8 rounded-[2rem] border border-white/10 flex items-center justify-between group hover:bg-white/10 hover:border-accent/50 transition-all active:scale-[0.98]"
                    >
                        <div className="flex items-center gap-6">
                            <ShieldCheck className="text-white/40 group-hover:text-accent transition-colors" size={32} />
                             <div className="flex flex-col items-start">
                                <span className="text-2xl font-medium">{t(language, 'adminPin')}</span>
                                <span className="text-sm text-white/40 uppercase tracking-wider">Code d'accès Admin</span>
                            </div>
                        </div>
                        <div className="bg-black/30 border border-white/10 rounded-2xl px-8 py-4 min-w-[120px] text-center text-3xl font-mono tracking-[0.2em] text-accent group-hover:bg-black/50 transition-colors">
                            {localAdminPin}
                        </div>
                    </button>

                    <div className="pt-8">
                        <button 
                            onClick={handleSaveConfig}
                            className={`w-full py-6 rounded-[2rem] font-bold text-2xl flex items-center justify-center gap-4 transition-all transform active:scale-95 ${saved ? 'bg-green-500 text-white shadow-[0_0_30px_rgba(34,197,94,0.4)]' : 'bg-white text-primary hover:bg-sand shadow-lg'}`}
                        >
                            {saved ? <ShieldCheck size={32} /> : <Save size={32} />}
                            {saved ? t(language, 'saved') : t(language, 'saveConfig')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
      </div>

    </div>
  );
};

export default Settings;