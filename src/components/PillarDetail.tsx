import { motion, AnimatePresence } from "motion/react";
import { X, ShieldAlert, Sparkles, BookOpen } from "lucide-react";

interface PillarDetailProps {
  pillar: {
    id: string;
    title: string;
    description: string;
    quote: string;
  } | null;
  onClose: () => void;
  language: "fr" | "en";
  accent: "amber" | "sage" | "slate";
}

export default function PillarDetail({ pillar, onClose, language, accent }: PillarDetailProps) {
  const accentClasses = {
    amber: {
      iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-300",
      sub: "text-amber-400/80",
      btn: "bg-white hover:bg-amber-50 text-[#08090a]",
    },
    sage: {
      iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-300",
      sub: "text-emerald-400/80",
      btn: "bg-white hover:bg-emerald-50 text-[#08090a]",
    },
    slate: {
      iconBg: "bg-white/5 border-white/10 text-slate-300",
      sub: "text-slate-400/80",
      btn: "bg-white hover:bg-slate-100 text-[#08090a]",
    }
  };

  const currentAccent = accentClasses[accent] || accentClasses.slate;

  return (
    <AnimatePresence>
      {pillar && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-md"
          id="pillar-modal-backdrop"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 15, opacity: 0 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.1 }}
            className="relative max-w-md w-full bg-slate-950/90 backdrop-blur-2xl border border-white/10 rounded-[32px] p-8 shadow-2xl text-slate-100"
            id="pillar-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Fermer"
              id="pillar-modal-close"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Pillar Header Icon Decoration */}
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 rounded-2xl border ${currentAccent.iconBg}`}>
                {pillar.id === "silence" ? (
                  <Sparkles className="w-6 h-6" />
                ) : pillar.id === "discipline" ? (
                  <BookOpen className="w-6 h-6" />
                ) : (
                  <ShieldAlert className="w-6 h-6" />
                )}
              </div>
              <div>
                <span className={`font-mono text-[10px] uppercase tracking-widest ${currentAccent.sub}`}>
                  {language === "fr" ? "Pilier Fondamental" : "Core Pillar"}
                </span>
                <h4 className="font-serif text-2xl font-semibold text-slate-100 tracking-tight">
                  {pillar.title}
                </h4>
              </div>
            </div>

            {/* Quote block */}
            <div className="pl-4 border-l-2 border-slate-500 italic text-slate-300 font-serif my-6 leading-relaxed">
              {pillar.quote}
            </div>

            {/* Description */}
            <div className="space-y-4">
              <p className="text-slate-300 text-sm leading-relaxed font-sans">
                {pillar.description}
              </p>
              
              <div className="pt-4 border-t border-white/10">
                <h5 className="font-mono text-xs uppercase tracking-widest text-slate-400 mb-2">
                  {language === "fr" ? "Mise en pratique" : "Practical Action"}
                </h5>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  {pillar.id === "silence"
                    ? (language === "fr"
                        ? "Prenez 5 minutes aujourd'hui pour ne rien dire, ne rien prouver, et simplement respirer. Laissez de côté le besoin d'avoir le dernier mot."
                        : "Take 5 minutes today to say nothing, prove nothing, and just breathe. Let go of the need to have the last word.")
                    : pillar.id === "discipline"
                    ? (language === "fr"
                        ? "Faites une tâche importante que vous repoussez depuis longtemps. Pas de distraction, pas de public. Juste vous et votre œuvre."
                        : "Complete an important task you have been putting off. No distractions, no audience. Just you and your craft.")
                    : (language === "fr"
                        ? "Rappelez-vous pourquoi vous avez commencé. Le progrès est invisible au jour le jour, mais monumental sur la durée. Continuez à bâtir."
                        : "Remember why you started. Progress is invisible day to day, but monumental over time. Keep building.")}
                </p>
              </div>
            </div>

            {/* Back Button */}
            <button
              onClick={onClose}
              className={`mt-8 w-full py-3 font-serif rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2 font-semibold cursor-pointer ${currentAccent.btn}`}
              id="pillar-modal-btn-close"
            >
              <span>{language === "fr" ? "Retour à la Réflexion" : "Return to Reflection"}</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
