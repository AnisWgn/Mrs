import React, { useRef, useState, useEffect, useCallback } from 'react';
import { 
  Pencil, Eraser, Square, Circle, Undo, Trash2
} from 'lucide-react';
import { WhiteboardTool, DrawingElement, Point } from '../types';
import { t } from '../utils/translations';

interface WhiteboardProps {
    isPMR?: boolean;
    language: string;
}

const Whiteboard: React.FC<WhiteboardProps> = ({ isPMR = false, language }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // On utilise une ref pour les points actuels pour éviter les re-renders pendant le tracé (Latence ZERO)
  const currentPathRef = useRef<Point[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<WhiteboardTool>(WhiteboardTool.PEN);
  const [elements, setElements] = useState<DrawingElement[]>([]);
  const [currentColor, setCurrentColor] = useState('#262A33');
  const [lineWidth, setLineWidth] = useState(6);
  
  // Colors palette
  const colors = [
    '#262A33', // Anthracite
    '#020381', // Primary Blue
    '#FB6962', // Accent Salmon
    '#C5A059', // Gold
    '#809B82'  // Sage
  ];

  // Helper pour obtenir les coordonnées précises
  const getCanvasCoordinates = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('changedTouches' in e && e.changedTouches.length > 0) {
       clientX = e.changedTouches[0].clientX;
       clientY = e.changedTouches[0].clientY;
    } else {
      // @ts-ignore
      clientX = e.clientX;
      // @ts-ignore
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  // Dessin d'un élément complet (pour le redessin de l'historique)
  const drawElement = (ctx: CanvasRenderingContext2D, element: DrawingElement) => {
    if (element.points.length === 0) return;
    
    // GESTION GOMME : Mode 'destination-out' pour effacer (transparence) au lieu de peindre
    ctx.globalCompositeOperation = element.type === WhiteboardTool.ERASER ? 'destination-out' : 'source-over';

    ctx.beginPath();
    ctx.lineWidth = element.width;
    ctx.strokeStyle = element.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (element.type === WhiteboardTool.PEN || element.type === WhiteboardTool.ERASER) {
      ctx.moveTo(element.points[0].x, element.points[0].y);
      
      // Lissage simple (Quadratic Curve) pour éviter l'effet "escalier"
      let i = 0;
      for (i = 1; i < element.points.length - 2; i++) {
        const xc = (element.points[i].x + element.points[i + 1].x) / 2;
        const yc = (element.points[i].y + element.points[i + 1].y) / 2;
        ctx.quadraticCurveTo(element.points[i].x, element.points[i].y, xc, yc);
      }
      // Dessiner les derniers points
      for (; i < element.points.length; i++) {
        ctx.lineTo(element.points[i].x, element.points[i].y);
      }
      ctx.stroke();
    } else if (element.type === WhiteboardTool.RECTANGLE) {
      const start = element.points[0];
      const end = element.points[element.points.length - 1];
      ctx.rect(start.x, start.y, end.x - start.x, end.y - start.y);
      ctx.stroke();
    } else if (element.type === WhiteboardTool.CIRCLE) {
      const start = element.points[0];
      const end = element.points[element.points.length - 1];
      const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
      ctx.arc(start.x, start.y, radius, 0, 2 * Math.PI);
      ctx.stroke();
    }
    
    // Réinitialisation du mode pour les prochains dessins
    ctx.globalCompositeOperation = 'source-over';
  };

  // Fonction principale de rendu (ré-exécutée seulement quand l'historique change)
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Effacer tout
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Redessiner l'historique
    elements.forEach(el => drawElement(ctx, el));
  }, [elements]);

  // Redimensionnement
  useEffect(() => {
    const handleResize = () => {
        if(canvasRef.current) {
            canvasRef.current.width = canvasRef.current.parentElement?.clientWidth || window.innerWidth;
            canvasRef.current.height = canvasRef.current.parentElement?.clientHeight || window.innerHeight;
            renderCanvas();
        }
    }
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, [renderCanvas]);

  // Redessiner quand les éléments changent (Undo/Clear)
  useEffect(() => {
    renderCanvas();
  }, [renderCanvas]);

  // --- GESTION ÉVÉNEMENTS ---

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const coords = getCanvasCoordinates(e);
    setIsDrawing(true);
    currentPathRef.current = [coords];

    // Initialiser le contexte pour le tracé immédiat
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
        ctx.beginPath();
        ctx.moveTo(coords.x, coords.y);
        ctx.lineWidth = tool === WhiteboardTool.ERASER ? 40 : lineWidth;
        ctx.strokeStyle = tool === WhiteboardTool.ERASER ? '#000000' : currentColor; // Couleur ignorée en mode gomme
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // Activer le mode effacement pour la gomme
        ctx.globalCompositeOperation = tool === WhiteboardTool.ERASER ? 'destination-out' : 'source-over';
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const coords = getCanvasCoordinates(e);
    
    // 1. Ajouter le point à la ref pour l'historique futur
    currentPathRef.current.push(coords);

    // 2. Dessiner TOUT DE SUITE sur le canvas (Bypass React Render Cycle)
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
        if (tool === WhiteboardTool.PEN || tool === WhiteboardTool.ERASER) {
            ctx.lineTo(coords.x, coords.y);
            ctx.stroke();
        } else {
            // Pour les formes, on doit redessiner l'historique + la forme en cours (effet élastique)
            // C'est le seul cas où on re-render tout pendant le drag, mais c'est moins fréquent que le stylo
            renderCanvas();
            const start = currentPathRef.current[0];
            const end = coords;
            
            ctx.beginPath();
            ctx.lineWidth = lineWidth;
            ctx.strokeStyle = currentColor;
            ctx.globalCompositeOperation = 'source-over'; // S'assurer qu'on dessine la forme visible
            
            if (tool === WhiteboardTool.RECTANGLE) {
                 ctx.rect(start.x, start.y, end.x - start.x, end.y - start.y);
            } else if (tool === WhiteboardTool.CIRCLE) {
                 const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
                 ctx.arc(start.x, start.y, radius, 0, 2 * Math.PI);
            }
            ctx.stroke();
        }
    }
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    // Sauvegarder le trait fini dans l'état React (pour Undo/Redo)
    if (currentPathRef.current.length > 0) {
      const newElement: DrawingElement = {
        id: Date.now().toString(),
        type: tool,
        points: [...currentPathRef.current], // Copie des points
        color: tool === WhiteboardTool.ERASER ? '#000000' : currentColor,
        width: tool === WhiteboardTool.ERASER ? 40 : lineWidth
      };
      setElements(prev => [...prev, newElement]);
    }
    currentPathRef.current = [];
  };

  const clearCanvas = () => setElements([]);
  const undo = () => setElements(prev => prev.slice(0, -1));

  // --- STYLES MODIFIÉS POUR 42" ---
  // Utilisation de w-full et justify-center pour centrer, pointer-events-none sur le conteneur pour laisser passer les clics autour
  const bottomBarContainer = "absolute bottom-6 left-0 w-full z-10 flex justify-center items-end gap-4 pointer-events-none px-4";
  
  // Réduction du padding (p-3) et gap (gap-2) pour compacter la barre
  const toolbarClasses = "bg-white p-3 rounded-[2rem] shadow-elevated border border-sand flex gap-2 items-center pointer-events-auto shrink-0";
  const settingsClasses = "bg-white p-3 rounded-[2rem] shadow-elevated border border-sand flex gap-4 items-center pointer-events-auto shrink-0 animate-in slide-in-from-bottom-4";

  // Réduction taille boutons : w-16 h-16 (64px) au lieu de w-24 h-24 (96px)
  const toolButtonClasses = "w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300";

  return (
    <div className="flex-1 h-full relative bg-paper cursor-crosshair overflow-hidden fade-in-up">
        {/* Texture */}
      <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:32px_32px]" />
      
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="absolute top-0 left-0 w-full h-full touch-none"
        style={{ touchAction: 'none' }} // Crucial pour éviter le scroll sur borne tactile
      />

      <div className="absolute top-10 left-10 pointer-events-none">
          <h2 className="text-4xl font-serif text-ink opacity-40">{t(language, 'creativeWorkshop')}</h2>
      </div>

      {/* CONTRÔLES REGROUPÉS EN BAS */}
      <div className={bottomBarContainer}>
        
        {/* Barre Outils */}
        <div className={toolbarClasses}>
            {[
            { t: WhiteboardTool.PEN, i: Pencil },
            { t: WhiteboardTool.ERASER, i: Eraser },
            { t: WhiteboardTool.RECTANGLE, i: Square },
            { t: WhiteboardTool.CIRCLE, i: Circle },
            ].map(({ t, i: Icon }) => (
            <button
                key={t}
                onClick={() => setTool(t)}
                className={`${toolButtonClasses} ${
                tool === t 
                    ? 'bg-accent text-white shadow-lg scale-105 ring-4 ring-accent/20' 
                    : 'text-primary/40 hover:bg-sand/30'
                }`}
            >
                <Icon size={32} strokeWidth={2} />
            </button>
            ))}
            
            <div className="w-px h-10 bg-sand mx-1" />

            <button onClick={undo} className={`${toolButtonClasses} text-primary/40 hover:bg-sand/30`}>
                <Undo size={32} />
            </button>
            <button onClick={clearCanvas} className={`${toolButtonClasses} text-accent hover:bg-accent/10`}>
                <Trash2 size={32} />
            </button>
        </div>

        {/* Barre Couleurs & Taille (Uniquement visible si outil de dessin) */}
        {(tool !== WhiteboardTool.ERASER) && (
            <div className={settingsClasses}>
                <div className="flex gap-2">
                {colors.map(c => (
                    <button
                    key={c}
                    onClick={() => { setCurrentColor(c); setTool(WhiteboardTool.PEN); }}
                    className={`w-12 h-12 rounded-full border-4 transition-transform ${currentColor === c ? 'border-white ring-4 ring-accent scale-110' : 'border-transparent hover:scale-105'}`}
                    style={{ backgroundColor: c }}
                    />
                ))}
                </div>
                <div className="w-px h-10 bg-sand" />
                <div className="flex items-center gap-4">
                    {[6, 12, 18, 24].map(w => (
                        <button 
                            key={w}
                            onClick={() => setLineWidth(w)}
                            className={`rounded-full bg-primary transition-all ${lineWidth === w ? 'opacity-100 scale-125 ring-2 ring-primary ring-offset-2' : 'opacity-20 hover:opacity-40'}`}
                            style={{ width: w + 12, height: w + 12 }}
                        />
                    ))}
                </div>
            </div>
        )}

      </div>

    </div>
  );
};

export default Whiteboard;