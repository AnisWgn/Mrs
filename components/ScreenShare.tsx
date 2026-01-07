import React from 'react';
import { Wifi, Smartphone, Laptop, ArrowRight } from 'lucide-react';

const ScreenShare: React.FC = () => {
    return (
        <div className="flex-1 h-full flex flex-col items-center justify-center bg-paper p-12">
            <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                
                {/* Instructions */}
                <div className="space-y-12">
                    <div>
                        <h2 className="text-5xl font-serif text-ink mb-6">Partagez votre écran</h2>
                        <p className="text-xl text-ink/60 font-sans leading-relaxed">
                            Pour collaborer, connectez simplement votre appareil personnel à cet écran en suivant les étapes ci-dessous.
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-start gap-6 p-6 border-b border-sand">
                            <div className="mt-1 text-primary opacity-50 font-serif text-2xl font-italic">01</div>
                            <div>
                                <h3 className="text-xl font-serif font-medium text-ink mb-1">Connexion Wi-Fi</h3>
                                <p className="text-ink/60">Rejoignez le réseau <span className="font-bold text-primary">Office_Guest_5G</span></p>
                            </div>
                        </div>

                        <div className="flex items-start gap-6 p-6 border-b border-sand">
                            <div className="mt-1 text-primary opacity-50 font-serif text-2xl font-italic">02</div>
                            <div>
                                <h3 className="text-xl font-serif font-medium text-ink mb-1">Accès Web</h3>
                                <p className="text-ink/60">Ouvrez <span className="text-accent font-medium underline underline-offset-4 decoration-accent/30">kiosk.connect/share</span></p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Code Card */}
                <div className="bg-white p-12 rounded-[3rem] shadow-elevated border border-sand text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-accent to-gold" />
                    
                    <p className="text-ink/40 uppercase tracking-[0.2em] text-sm font-bold mb-8">Code de session</p>
                    <div className="text-8xl font-serif text-primary tracking-wider mb-10">
                        392 018
                    </div>
                    
                    <div className="w-56 h-56 bg-primary mx-auto rounded-2xl p-4 mb-8 flex items-center justify-center">
                         {/* Visual Placeholder for QR */}
                         <div className="w-full h-full border-2 border-white/20 rounded-lg flex items-center justify-center text-white/30 text-center text-sm font-sans p-4">
                            QR CODE<br/>SCANNER
                         </div>
                    </div>

                    <div className="flex justify-center gap-6 text-sm text-ink/50 font-medium">
                        <span className="flex items-center gap-2"><Laptop size={16}/> AirPlay</span>
                        <span className="w-px h-4 bg-sand"/>
                        <span className="flex items-center gap-2"><Smartphone size={16}/> Cast</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default ScreenShare;