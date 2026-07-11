import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wind, Play, Pause, RefreshCw } from "lucide-react";

interface BreathingGuideProps {
  language: "fr" | "en";
  accent: "amber" | "sage" | "slate";
  onPractice?: (pillarId: "silence" | "discipline" | "perseverance", amount: number) => void;
}

type BreathPhase = "idle" | "inhale" | "holdIn" | "exhale" | "holdOut";

export default function BreathingGuide({ language, accent, onPractice }: BreathingGuideProps) {
  const [isActive, setIsActive] = useState<boolean>(false);
  const [phase, setPhase] = useState<BreathPhase>("idle");
  const [timeLeft, setTimeLeft] = useState<number>(4);
  const [mode, setMode] = useState<"relax" | "box">("relax"); // relax: 5-5, box: 4-4-4-4

  const accentClasses = {
    amber: {
      glow: "bg-amber-500/10",
      activeCircleHold: "bg-amber-500/20 text-amber-200 border-2 border-amber-400/30",
      activeCircleBreath: "bg-amber-400 text-[#08090a]",
      pauseBtn: "border-amber-400 bg-amber-400 hover:bg-amber-300 text-[#08090a]",
    },
    sage: {
      glow: "bg-emerald-500/10",
      activeCircleHold: "bg-emerald-500/20 text-emerald-200 border-2 border-emerald-400/30",
      activeCircleBreath: "bg-emerald-400 text-[#08090a]",
      pauseBtn: "border-emerald-400 bg-emerald-400 hover:bg-emerald-300 text-[#08090a]",
    },
    slate: {
      glow: "bg-white/5",
      activeCircleHold: "bg-slate-500/20 text-slate-200 border-2 border-slate-400/30",
      activeCircleBreath: "bg-white text-[#08090a]",
      pauseBtn: "border-white bg-white hover:bg-slate-100 text-[#08090a]",
    }
  };

  const currentAccent = accentClasses[accent] || accentClasses.slate;

  useEffect(() => {
    if (!isActive) {
      setPhase("idle");
      return;
    }

    // Set initial phase
    if (phase === "idle") {
      setPhase("inhale");
      setTimeLeft(mode === "relax" ? 5 : 4);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Transition to next phase
          if (mode === "relax") {
            if (phase === "inhale") {
              setPhase("exhale");
              return 5;
            } else {
              setPhase("inhale");
              if (onPractice) {
                onPractice("silence", 2);
              }
              return 5;
            }
          } else {
            // Box breathing: inhale -> holdIn -> exhale -> holdOut
            if (phase === "inhale") {
              setPhase("holdIn");
              return 4;
            } else if (phase === "holdIn") {
              setPhase("exhale");
              return 4;
            } else if (phase === "exhale") {
              setPhase("holdOut");
              return 4;
            } else {
              setPhase("inhale");
              if (onPractice) {
                onPractice("silence", 2);
              }
              return 4;
            }
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, phase, mode, onPractice]);

  const handleToggle = () => {
    setIsActive(!isActive);
    if (!isActive) {
      setPhase("inhale");
      setTimeLeft(mode === "relax" ? 5 : 4);
      if (onPractice) {
        onPractice("silence", 1);
      }
    }
  };

  const handleModeChange = () => {
    setMode(mode === "relax" ? "box" : "relax");
    if (isActive) {
      // restart with new mode
      setPhase("inhale");
      setTimeLeft(mode === "relax" ? 4 : 5); // opposites because it's about to change
    }
  };

  const getPhaseText = () => {
    if (!isActive) return language === "fr" ? "Commencer" : "Start";
    switch (phase) {
      case "inhale":
        return language === "fr" ? "Inspirez" : "Inhale";
      case "holdIn":
      case "holdOut":
        return language === "fr" ? "Retenez" : "Hold";
      case "exhale":
        return language === "fr" ? "Expirez" : "Exhale";
      default:
        return "";
    }
  };

  const getScale = () => {
    if (!isActive) return 1;
    switch (phase) {
      case "inhale":
        // growing scale from 1 to 1.6
        return 1.5;
      case "holdIn":
        return 1.5;
      case "exhale":
        return 1;
      case "holdOut":
        return 1;
      default:
        return 1;
    }
  };

  const getDuration = () => {
    if (!isActive) return 2;
    return mode === "relax" ? 5 : 4;
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white/5 border border-white/10 backdrop-blur-3xl rounded-[32px] text-slate-100 shadow-2xl max-w-sm w-full mx-auto" id="breathing-guide">
      <div className="text-center mb-6">
        <h3 className="font-serif text-lg text-slate-100 font-medium">
          {language === "fr" ? "Respirer en Silence" : "Breathe in Silence"}
        </h3>
        <p className="text-xs text-slate-400 mt-1 max-w-[250px] mx-auto">
          {language === "fr"
            ? "Un guide de respiration simple pour s'ancrer dans le moment présent."
            : "A simple breathing guide to anchor yourself in the present moment."}
        </p>
      </div>

      {/* Circle Stage */}
      <div className="relative w-52 h-52 flex items-center justify-center mb-6">
        {/* Breathing Circle Ring Outer */}
        <div className="absolute inset-0 rounded-full border border-white/10 scale-[1.55]" />
        
        {/* Pulsing Guide Glow */}
        <AnimatePresence>
          {isActive && (
            <motion.div
              className={`absolute inset-0 rounded-full filter blur-xl ${currentAccent.glow}`}
              animate={{
                scale: getScale(),
              }}
              transition={{
                duration: getDuration(),
                ease: "easeInOut",
              }}
            />
          )}
        </AnimatePresence>

        {/* Pulsing Core Circle */}
        <motion.div
          className={`w-32 h-32 rounded-full flex flex-col items-center justify-center cursor-pointer transition-colors duration-500 shadow-md ${
            isActive 
              ? phase === "holdIn" || phase === "holdOut"
                ? currentAccent.activeCircleHold
                : currentAccent.activeCircleBreath
              : "bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10"
          }`}
          onClick={handleToggle}
          animate={{
            scale: getScale(),
          }}
          transition={{
            duration: getDuration(),
            ease: "easeInOut",
          }}
          whileTap={{ scale: 0.95 }}
        >
          <div className="text-center p-2 flex flex-col items-center">
            {isActive ? (
              <>
                <motion.span 
                  key={phase}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="font-serif text-sm font-medium block"
                >
                  {getPhaseText()}
                </motion.span>
                <span className="font-mono text-xs mt-1 opacity-70">{timeLeft}s</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mb-1 opacity-80" />
                <span className="font-serif text-xs font-medium">
                  {language === "fr" ? "Démarrer" : "Start"}
                </span>
              </>
            )}
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex gap-4 items-center">
        <button
          onClick={handleModeChange}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-mono text-slate-300 hover:text-white transition-all shadow-sm cursor-pointer"
          id="btn-change-mode"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>
            {mode === "relax" 
              ? (language === "fr" ? "Cohérence (5-5)" : "Resonance (5-5)")
              : (language === "fr" ? "Carré (4-4-4-4)" : "Box (4-4-4-4)")}
          </span>
        </button>

        {isActive && (
          <button
            onClick={handleToggle}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-serif font-medium transition-all shadow-sm cursor-pointer ${currentAccent.pauseBtn}`}
            id="btn-pause"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>{language === "fr" ? "Pause" : "Pause"}</span>
          </button>
        )}
      </div>
    </div>
  );
}
