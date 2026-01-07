import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Video, VideoOff, ArrowRight, ExternalLink, MonitorPlay, PhoneOff, QrCode, Info } from 'lucide-react';
import QRCode from 'react-qr-code';
import { t } from '../utils/translations';

interface VideoRoomProps {
    onCallStateChange?: (isInCall: boolean) => void;
    isPMR?: boolean;
    language: string;
}

const VideoRoom: React.FC<VideoRoomProps> = ({ onCallStateChange, isPMR = false, language }) => {
  const isInCallState = useState(false);
  const isInCall = isInCallState[0];
  const setIsInCall = isInCallState[1];
  
  const [callMode, setCallMode] = useState<'EMBEDDED' | 'EXTERNAL'>('EMBEDDED');
  const [jitsiUrl, setJitsiUrl] = useState('');
  
  // CONFIGURATION SALLE PERMANENTE
  const FIXED_ROOM_NAME = "visioconference-mrs";
  const JITSI_DOMAIN = "https://meet.guifi.net";
  const PERMANENT_LINK = `${JITSI_DOMAIN}/${FIXED_ROOM_NAME}`;

  // Local Media State (Lobby)
  const videoRef = useRef<HTMLVideoElement>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  // Synchronisation avec le parent (App.tsx) pour gérer le screensaver
  useEffect(() => {
    if (onCallStateChange) {
        onCallStateChange(isInCall);
    }
    return () => {
        if (onCallStateChange) onCallStateChange(false);
    };
  }, [isInCall, onCallStateChange]);

  // 1. GESTION CAMÉRA LOCALE (LOBBY)
  useEffect(() => {
    // En mode EXTERNAL (Teams), on coupe la caméra locale pour la libérer pour l'app externe
    if (isInCall && callMode === 'EXTERNAL') {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            setLocalStream(null);
        }
        return;
    }
    
    // Si on est déjà en call embedded, on ne relance pas le getUserMedia du lobby
    if (isInCall && callMode === 'EMBEDDED') return;

    let stream: MediaStream | null = null;
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setLocalStream(stream);
        // On attache le stream si l'élément vidéo existe déjà
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsVideoOff(false);
      } catch (err) {
        console.warn("Camera access denied or missing", err);
        setIsVideoOff(true);
      }
    };
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isInCall, callMode]);

  // FIX : Réattacher le flux vidéo quand l'élément <video> est remonté dans le DOM (quand on réactive la caméra)
  useEffect(() => {
      if (!isVideoOff && videoRef.current && localStream) {
          videoRef.current.srcObject = localStream;
      }
  }, [isVideoOff, localStream]);

  // Gestion Mute / Video Off sur les tracks
  useEffect(() => {
     if(localStream) {
         localStream.getAudioTracks().forEach(track => track.enabled = !isMuted);
         localStream.getVideoTracks().forEach(track => track.enabled = !isVideoOff);
     }
  }, [isMuted, isVideoOff, localStream]);


  // 2. LANCEMENT SESSION
  const startSession = () => {
    // Toujours utiliser la salle fixe
    const finalInput = FIXED_ROOM_NAME;
    
    // DÉTECTION : Est-ce un lien (Teams/Zoom) ou un nom de salle ?
    // (Garde la logique au cas où FIXED_ROOM_NAME deviendrait une URL dans le futur)
    const isUrl = finalInput.startsWith('http') || finalInput.includes('.com') || finalInput.includes('.net');

    if (isUrl) {
        // MODE EXTERNE (Teams, Zoom, Google Meet)
        setCallMode('EXTERNAL');
        window.open(finalInput.startsWith('http') ? finalInput : `https://${finalInput}`, '_blank');
        setIsInCall(true);
    } else {
        // MODE INTÉGRÉ (Jitsi)
        const toolbarButtons = JSON.stringify([
            'microphone', 
            'camera', 
            'desktop', 
            'fullscreen', 
            'chat', 
            'raisehand', 
            'tileview', 
            'participants-pane'
        ]);

        const config = [
            `config.startWithAudioMuted=${isMuted}`,
            `config.startWithVideoMuted=${isVideoOff}`,
            `config.prejoinPageEnabled=false`,
            `config.disableTileView=false`,
            `config.toolbarButtons=${toolbarButtons}`, 
            `config.buttonsWithAudioAndVideo=${toolbarButtons}`, 
            `interfaceConfig.TOOLBAR_BUTTONS=${toolbarButtons}`, 
            `interfaceConfig.SHOW_JITSI_WATERMARK=false`,
            `interfaceConfig.SHOW_BRAND_WATERMARK=false`,
            `interfaceConfig.SHOW_WATERMARK_FOR_GUESTS=false`,
            `interfaceConfig.DEFAULT_BACKGROUND='#000000'`,
            `interfaceConfig.DISABLE_VIDEO_BACKGROUND=true`,
            `config.disableDeepLinking=true`,
            `userInfo.displayName="Kiosk User"`
        ].join('&');

        setJitsiUrl(`${JITSI_DOMAIN}/${finalInput}#${config}`);
        setCallMode('EMBEDDED');
        setIsInCall(true);
    }
  };

  const quitCall = () => {
      setIsInCall(false);
      setJitsiUrl('');
  };

  const reopenLink = () => {
      // Pour le mode fixe URL, on rouvre le lien fixe
      const finalInput = FIXED_ROOM_NAME;
      if (finalInput.startsWith('http')) {
          window.open(finalInput, '_blank');
      }
  };

  // --- RENDU : MODE EXTERNE (TEAMS/ZOOM) ---
  if (isInCall && callMode === 'EXTERNAL') {
      return (
        <div className="fixed inset-0 z-[9999] bg-primary flex items-center justify-center animate-in fade-in duration-500">
            <div className="absolute inset-0 bg-grain opacity-10 pointer-events-none mix-blend-overlay" />
            
            <div className="relative z-10 flex flex-col items-center text-center max-w-2xl px-6">
                <div className="w-32 h-32 bg-white/10 backdrop-blur-md rounded-[2.5rem] flex items-center justify-center mb-10 shadow-elevated border border-white/20 animate-pulse">
                    <ExternalLink className="text-white" size={48} />
                </div>

                <h2 className="text-5xl font-serif text-white mb-6">{t(language, 'externalMeeting')}</h2>
                <p className="text-white/60 text-xl font-sans mb-12">
                    {t(language, 'callOpenedExternal')}
                </p>

                <div className="flex flex-col gap-4 w-full max-w-md">
                    <button 
                        onClick={reopenLink}
                        className="w-full bg-white/10 hover:bg-white/20 text-white p-6 rounded-2xl flex items-center justify-center gap-4 transition-all border border-white/10"
                    >
                        <span className="font-medium text-lg">{t(language, 'reopenWindow')}</span>
                    </button>

                    <button 
                        onClick={quitCall}
                        className="w-full bg-white text-primary hover:bg-sand p-6 rounded-2xl flex items-center justify-center gap-4 transition-all shadow-elevated font-bold text-lg"
                    >
                        <ArrowRight size={24} />
                        <span>{t(language, 'endSession')}</span>
                    </button>
                </div>
            </div>
        </div>
      );
  }

  // --- RENDU : MODE INTÉGRÉ (JITSI IFRAME) ---
  if (isInCall && callMode === 'EMBEDDED') {
    const bottomOffset = isPMR ? 'bottom-64' : 'bottom-40';

    return (
      <div 
        className="fixed inset-0 z-[9999] bg-black flex items-center justify-center animate-in fade-in duration-500"
      >
          <div className="relative w-full h-full bg-zinc-900 overflow-hidden">
              {/* Header Overlay - Toujours visible */}
              <div className="absolute top-0 left-0 w-full z-20 p-6 flex justify-between items-start pointer-events-none">
                  <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 pointer-events-auto border border-white/10">
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"/>
                      <span className="font-mono text-xs text-white tracking-widest uppercase">{t(language, 'online')}</span>
                  </div>
              </div>

              {/* Iframe Jitsi */}
              <iframe 
                  src={jitsiUrl}
                  allow="camera *; microphone *; display-capture *; fullscreen *"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-full min-w-full aspect-video border-none"
                  style={{ minWidth: '177.77vh' }}
              />

              {/* Controls - Bouton Raccrocher Unique et Central */}
              <div className={`absolute ${bottomOffset} left-0 w-full z-30 flex justify-center pointer-events-none transition-all duration-300`}>
                  <button 
                    onClick={quitCall}
                    className="pointer-events-auto flex items-center gap-3 bg-red-600 hover:bg-red-700 text-white px-10 py-5 rounded-full shadow-[0_0_40px_rgba(220,38,38,0.5)] transition-transform hover:scale-105 active:scale-95 font-medium text-xl border-4 border-red-500/30 backdrop-blur-sm"
                  >
                    <PhoneOff size={28} />
                    <span>{t(language, 'hangup')}</span>
                  </button>
              </div>
          </div>
      </div>
    );
}

  // --- RENDU : LOBBY (AVANT APPEL) ---
  return (
    <div className={`h-full flex flex-col p-8 lg:p-12 overflow-y-auto fade-in-up ${isPMR ? 'pb-32 justify-end' : ''} max-w-7xl mx-auto`}>
      
      {/* Header */}
      <div className="mb-8 shrink-0">
        <h2 className="text-5xl font-serif text-ink mb-2">{t(language, 'videoLounge')}</h2>
        <p className="text-xl text-ink/60 max-w-2xl">{t(language, 'videoDesc')}</p>
      </div>

      {/* 
         LAYOUT PMR : items-end pour aligner tout en bas
      */}
      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 ${isPMR ? 'items-end' : 'items-start mb-12'}`}>
        
        {/* COLONNE GAUCHE : PRÉVISUALISATION */}
        <div className="flex flex-col gap-6">
            <div className="relative aspect-video bg-ink rounded-[2.5rem] overflow-hidden shadow-elevated border-4 border-white ring-1 ring-sand group">
                {isVideoOff ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-primary text-white/20">
                        <VideoOff size={64} />
                        <p className="mt-4 font-serif text-xl opacity-50">{t(language, 'camOff')}</p>
                    </div>
                ) : (
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        muted 
                        playsInline 
                        className="w-full h-full object-cover transform -scale-x-100" 
                    />
                )}
                
                {/* Overlay Controls */}
                <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4 bg-ink/40 backdrop-blur-md p-2 rounded-2xl border border-white/10 transition-transform duration-300 ${isPMR ? 'scale-125 origin-bottom' : 'group-hover:-translate-y-2'}`}>
                    <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${isMuted ? 'bg-red-500 text-white' : 'bg-white text-ink hover:bg-gray-100'}`}
                    >
                        {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                    </button>
                    <button 
                        onClick={() => setIsVideoOff(!isVideoOff)}
                        className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${isVideoOff ? 'bg-red-500 text-white' : 'bg-white text-ink hover:bg-gray-100'}`}
                    >
                        {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
                    </button>
                </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-sand shadow-soft flex items-center gap-4 text-ink/60">
                <div className={`w-3 h-3 rounded-full ${localStream ? 'bg-green-500' : 'bg-red-500'}`} />
                {localStream ? t(language, 'devicesReady') : t(language, 'searchingCam')}
            </div>
        </div>

        {/* COLONNE DROITE : ACTIONS */}
        <div className="flex flex-col justify-start gap-6 h-full">
            
            {/* 1. QR CODE */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-soft border border-sand flex flex-col gap-6 animate-in slide-in-from-bottom-4 delay-100">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-accent/10 rounded-xl text-accent">
                        <QrCode size={24} />
                    </div>
                    <h3 className="text-xl font-serif text-ink">{t(language, 'shareAccess')}</h3>
                </div>
                
                <div className="flex flex-col items-center justify-center gap-4 py-4">
                    <div className="bg-white p-4 rounded-2xl border border-sand shadow-inner">
                        <QRCode 
                            value={PERMANENT_LINK.replace(/^https?:\/\//, '')} 
                            size={150} 
                            fgColor="#020381" 
                        />
                    </div>

                    <p className="text-sm text-ink/60 text-center max-w-xs leading-tight">
                        {t(language, 'scanOrCopy')}
                    </p>
                </div>
            </div>

            {/* 2. Action Card (Démarrer) */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-elevated border border-sand">
                <div className="flex items-center gap-4 mb-8 text-ink">
                    <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg">
                        <MonitorPlay size={28} />
                    </div>
                    <div>
                        <h3 className="text-2xl font-serif">{t(language, 'permanentRoom')}</h3>
                        <p className="text-ink/40">{FIXED_ROOM_NAME}</p>
                    </div>
                </div>
                
                <div className="flex flex-col gap-4">
                    <button 
                        onClick={() => startSession()}
                        className="w-full bg-primary hover:bg-primaryLight text-white py-5 rounded-xl font-medium text-xl transition-all shadow-lg flex items-center justify-center gap-3 active:scale-[0.98]"
                    >
                        <span>{t(language, 'start')}</span>
                        <ArrowRight size={20} />
                    </button>
                </div>
            </div>

        </div>
      </div>

      {/* SECTION INFO BAS DE PAGE : Masquée en PMR pour alléger l'écran et rapprocher les boutons du bas */}
      {!isPMR && (
        <div className="bg-white/50 border border-sand rounded-[2rem] p-8 mt-auto backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 delay-200">
            <div className="flex items-center gap-3 mb-6">
                <Info size={24} className="text-primary" />
                <h3 className="text-2xl font-serif text-ink">{t(language, 'guideTitle')}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold font-serif text-lg">1</div>
                    <div>
                        <h4 className="font-medium text-ink mb-1">{t(language, 'step1Title')}</h4>
                        <p className="text-sm text-ink/60 leading-relaxed">{t(language, 'step1Desc')}</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold font-serif text-lg">2</div>
                    <div>
                        <h4 className="font-medium text-ink mb-1">{t(language, 'step2Title')}</h4>
                        <p className="text-sm text-ink/60 leading-relaxed">{t(language, 'step2Desc')}</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold font-serif text-lg">3</div>
                    <div>
                        <h4 className="font-medium text-ink mb-1">{t(language, 'step3Title')}</h4>
                        <p className="text-sm text-ink/60 leading-relaxed">{t(language, 'step3Desc')}</p>
                    </div>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default VideoRoom;