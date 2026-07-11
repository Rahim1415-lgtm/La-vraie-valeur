import { motion, AnimatePresence } from "motion/react";
import { X, Sparkles, Paintbrush, Compass } from "lucide-react";

interface LogoDetailProps {
  isOpen: boolean;
  onClose: () => void;
  language: "fr" | "en";
  accent: "amber" | "sage" | "slate";
}

export default function LogoDetail({ isOpen, onClose, language, accent }: LogoDetailProps) {
  const accentClasses = {
    amber: {
      text: "text-amber-300",
      border: "border-amber-500/20",
      bgGlow: "bg-amber-500/10",
      accentText: "text-amber-200",
      badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    },
    sage: {
      text: "text-emerald-300",
      border: "border-emerald-500/20",
      bgGlow: "bg-emerald-500/10",
      accentText: "text-emerald-200",
      badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    },
    slate: {
      text: "text-slate-300",
      border: "border-white/10",
      bgGlow: "bg-white/5",
      accentText: "text-slate-200",
      badge: "bg-white/10 text-slate-300 border-white/10",
    }
  };

  const currentAccent = accentClasses[accent] || accentClasses.slate;

  return (
    <AnimatePresence>
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          id="logo-modal"
        >
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#08090a]/80 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 15, opacity: 0 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.1 }}
            className="relative max-w-lg w-full bg-slate-950/90 backdrop-blur-2xl border border-white/10 rounded-[32px] p-8 shadow-2xl text-slate-100 overflow-hidden"
            id="logo-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient Background Glow behind the modal content */}
            <div className={`absolute -right-20 -top-20 w-44 h-44 rounded-full blur-[60px] pointer-events-none transition-all duration-1000 ${currentAccent.bgGlow}`} />

            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer z-10"
              aria-label="Fermer"
              id="logo-modal-close"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header branding */}
            <div className="flex items-center gap-3 mb-6 relative">
              <div className={`p-3 rounded-2xl border ${currentAccent.border} ${currentAccent.text}`}>
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <span className={`font-mono text-[10px] uppercase tracking-widest ${currentAccent.text}`}>
                  {language === "fr" ? "Identité Visuelle" : "Visual Identity"}
                </span>
                <h4 className="font-serif text-2xl font-semibold text-slate-100 tracking-tight">
                  {language === "fr" ? "L'essence du Soi" : "The Essence of Self"}
                </h4>
              </div>
            </div>

            {/* Large Logo Render with dynamic border */}
            <div className="relative w-full aspect-square max-w-[240px] mx-auto my-6 rounded-[24px] overflow-hidden border border-white/10 shadow-2xl group">
              <img 
                src="/src/assets/images/app_logo_1783805576016.jpg" 
                alt="App Logo - L'essence du Soi" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center">
                <span className={`px-2.5 py-1 text-[9px] uppercase tracking-wider font-mono rounded-lg border backdrop-blur-md ${currentAccent.badge}`}>
                  v1.0 Emblem
                </span>
              </div>
            </div>

            {/* Symbolic Description */}
            <div className="space-y-4">
              <h5 className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-1.5">
                <Paintbrush className="w-3.5 h-3.5" />
                {language === "fr" ? "Philosophie du Logo" : "Logo Philosophy"}
              </h5>
              <p className="text-slate-300 text-sm leading-relaxed font-sans">
                {language === "fr"
                  ? "Le logotype de L'essence du Soi incarne la dualité de la recherche intérieure. Les cercles concentriques et entrelacés évoquent les vibrations d'énergie et de silence qui s'étendent à l'infini, tandis que le point focal central symbolise l'ancrage et la discipline constante de l'esprit."
                  : "The logo of The Essence of Self embodies the duality of inner seeking. The concentric, interlaced circles evoke vibrations of energy and silence expanding infinitely, while the central focal point symbolizes grounding and the mind's constant discipline."}
              </p>
              
              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2">
                <span className={`px-2 py-1 text-[10px] rounded-lg border font-mono ${currentAccent.badge}`}>
                  #Minimalism
                </span>
                <span className={`px-2 py-1 text-[10px] rounded-lg border font-mono ${currentAccent.badge}`}>
                  #Silence
                </span>
                <span className={`px-2 py-1 text-[10px] rounded-lg border font-mono ${currentAccent.badge}`}>
                  #Geometrics
                </span>
              </div>
            </div>

            {/* Back Button */}
            <button
              onClick={onClose}
              className="mt-8 w-full py-3 bg-white hover:bg-slate-100 text-[#08090a] font-serif rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2 font-semibold cursor-pointer"
              id="logo-modal-btn-close"
            >
              <Sparkles className="w-4 h-4" />
              <span>{language === "fr" ? "Fermer la Présentation" : "Close Presentation"}</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
