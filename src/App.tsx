import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Copy, Check, Languages, Eye, EyeOff, Sparkles, Clock } from "lucide-react";
import { dataFr, dataEn, QuoteData } from "./data";
import BreathingGuide from "./components/BreathingGuide";
import PillarDetail from "./components/PillarDetail";
import LogoDetail from "./components/LogoDetail";
import ConsistencyTracker from "./components/ConsistencyTracker";
import NotificationSettings from "./components/NotificationSettings";

type Accent = "amber" | "sage" | "slate";

const ACCENT_PRESETS = {
  amber: {
    glowTop: "bg-blue-900/10",
    glowBottom: "bg-amber-950/15",
    activeToggle: "bg-amber-400 text-[#08090a] border-amber-400 font-semibold",
    textHighlight: "underline decoration-amber-400/40 hover:decoration-amber-300 text-amber-200 hover:bg-amber-400/10 px-1.5 py-0.5 rounded",
    progressBar: "bg-amber-400/50 group-hover:bg-amber-400",
    pulseDot: "bg-amber-400/80",
    textMuted: "text-amber-400",
    textAccentLogo: "from-amber-400 to-amber-200",
  },
  sage: {
    glowTop: "bg-teal-900/10",
    glowBottom: "bg-emerald-950/15",
    activeToggle: "bg-emerald-400 text-[#08090a] border-emerald-400 font-semibold",
    textHighlight: "underline decoration-emerald-400/40 hover:decoration-emerald-300 text-emerald-200 hover:bg-emerald-400/10 px-1.5 py-0.5 rounded",
    progressBar: "bg-emerald-400/50 group-hover:bg-emerald-400",
    pulseDot: "bg-emerald-400/80",
    textMuted: "text-emerald-400",
    textAccentLogo: "from-emerald-400 to-emerald-200",
  },
  slate: {
    glowTop: "bg-slate-900/10",
    glowBottom: "bg-zinc-950/15",
    activeToggle: "bg-slate-300 text-[#08090a] border-slate-300 font-semibold",
    textHighlight: "underline decoration-slate-400/40 hover:decoration-slate-200 text-slate-100 hover:bg-white/10 px-1.5 py-0.5 rounded",
    progressBar: "bg-slate-400/50 group-hover:bg-slate-200",
    pulseDot: "bg-slate-400/80",
    textMuted: "text-slate-400",
    textAccentLogo: "from-slate-400 to-slate-200",
  }
};

const generateSeedData = () => {
  const logs: Record<string, { silence: number; discipline: number; perseverance: number }> = {};
  const today = new Date();
  
  // Seed past 14 days with realistic progress
  for (let i = 14; i >= 1; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    
    logs[dateStr] = {
      silence: Math.floor(Math.random() * 5) + 1,
      discipline: Math.floor(Math.random() * 6) + 2,
      perseverance: Math.floor(Math.random() * 4) + 1,
    };
  }

  // Today starts fresh
  const todayStr = today.toISOString().split('T')[0];
  logs[todayStr] = {
    silence: 0,
    discipline: 0,
    perseverance: 0,
  };
  return logs;
};

export default function App() {
  const [language, setLanguage] = useState<"fr" | "en">("fr");
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [showBreathing, setShowBreathing] = useState<boolean>(false);
  const [selectedPillarId, setSelectedPillarId] = useState<string | null>(null);

  const [interactionLogs, setInteractionLogs] = useState<Record<string, { silence: number; discipline: number; perseverance: number }>>(() => {
    const saved = localStorage.getItem("essence-self-logs");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse logs, seeding...", e);
      }
    }
    const seeded = generateSeedData();
    localStorage.setItem("essence-self-logs", JSON.stringify(seeded));
    return seeded;
  });

  const logInteraction = (pillarId: "silence" | "discipline" | "perseverance", amount = 1) => {
    const todayStr = new Date().toISOString().split('T')[0];
    setInteractionLogs(prev => {
      const currentToday = prev[todayStr] || { silence: 0, discipline: 0, perseverance: 0 };
      const updated = {
        ...prev,
        [todayStr]: {
          ...currentToday,
          [pillarId]: currentToday[pillarId] + amount,
        }
      };
      localStorage.setItem("essence-self-logs", JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearLogs = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const cleared = {
      [todayStr]: { silence: 0, discipline: 0, perseverance: 0 }
    };
    setInteractionLogs(cleared);
    localStorage.setItem("essence-self-logs", JSON.stringify(cleared));
  };

  const handleSelectPillar = (id: string | null) => {
    setSelectedPillarId(id);
    if (id === "silence" || id === "discipline" || id === "perseverance") {
      logInteraction(id, 1);
    }
  };
  const [currentTime, setCurrentTime] = useState<string>("");
  const [showLogoModal, setShowLogoModal] = useState<boolean>(false);
  const [accent, setAccent] = useState<Accent>(() => {
    const saved = localStorage.getItem("essence-self-accent");
    return (saved as Accent) || "slate";
  });

  useEffect(() => {
    localStorage.setItem("essence-self-accent", accent);
  }, [accent]);

  const preset = ACCENT_PRESETS[accent] || ACCENT_PRESETS.slate;

  const [dailyQuote, setDailyQuote] = useState<any>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState<boolean>(true);

  const fetchDailyQuote = async (force: boolean = false) => {
    try {
      setIsLoadingQuote(true);
      const res = await fetch(`/api/daily-quote${force ? "?force=true" : ""}`);
      if (!res.ok) throw new Error("Failed to fetch daily quote");
      const data = await res.json();
      setDailyQuote(data);
    } catch (err) {
      console.error("Error fetching daily quote:", err);
    } finally {
      setIsLoadingQuote(false);
    }
  };

  useEffect(() => {
    fetchDailyQuote();
  }, []);

  const handleRegenerateQuote = () => {
    fetchDailyQuote(true);
    logInteraction("discipline", 1);
  };

  const activeData: QuoteData = useMemo(() => {
    if (dailyQuote && dailyQuote[language]) {
      return dailyQuote[language];
    }
    return language === "fr" ? dataFr : dataEn;
  }, [dailyQuote, language]);

  // Format local date/time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      };
      setCurrentTime(now.toLocaleDateString(language === "fr" ? "fr-FR" : "en-US", options));
    };

    updateTime();
    const interval = setInterval(updateTime, 60000); // update every minute
    return () => clearInterval(interval);
  }, [language]);

  // Daily browser notification background checker
  useEffect(() => {
    const checkNotification = () => {
      const enabled = localStorage.getItem("essence-notifications-enabled") === "true";
      if (!enabled) return;

      const savedTime = localStorage.getItem("essence-reminder-time") || "08:00";
      const now = new Date();
      
      // format to HH:MM matching time picker input format
      const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

      if (currentHHMM === savedTime) {
        const todayStr = now.toISOString().split("T")[0];
        const lastNotified = localStorage.getItem("essence-last-notified-date");

        if (lastNotified !== todayStr) {
          if ("Notification" in window && Notification.permission === "granted") {
            const title = language === "fr" 
              ? "L'essence du Soi — Citation quotidienne" 
              : "The Essence of Self — Daily Quote";
            const body = activeData?.text || (language === "fr" 
              ? "Trouvez la paix dans le silence." 
              : "Find peace in the silence.");
            
            try {
              new Notification(title, {
                body,
                icon: "/src/assets/images/app_logo_1783805576016.jpg",
                tag: "daily-reflection",
                requireInteraction: true
              });
              localStorage.setItem("essence-last-notified-date", todayStr);
            } catch (err) {
              console.error("Failed to display background notification:", err);
            }
          }
        }
      }
    };

    // Run check immediately on mount, and then every 20 seconds to guarantee triggering during that minute
    checkNotification();
    const notifyInterval = setInterval(checkNotification, 20000);
    return () => clearInterval(notifyInterval);
  }, [activeData, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeData.text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const selectedPillar = activeData.pillars.find((p) => p.id === selectedPillarId) || null;

  // Split quote into segments for staggered animation
  const segments = useMemo(() => {
    if (activeData && activeData.segments && activeData.segments.length === 5) {
      return activeData.segments;
    }
    return language === "fr" ? [
      "Ne gaspille pas ton énergie à convaincre le monde de ta valeur.",
      "Les personnes qui te sous-estiment trouveront toujours une raison de le faire,",
      "tandis que celles qui te respectent reconnaîtront tes efforts sans que tu aies besoin de te justifier.",
      "La vraie valeur ne se proclame pas,",
      "elle se construit dans le silence, la discipline et la persévérance."
    ] : [
      "Do not waste your energy trying to convince the world of your value.",
      "People who underestimate you will always find a reason to do so,",
      "while those who respect you will recognize your efforts without you needing to justify yourself.",
      "True value is not proclaimed;",
      "it is built in silence, discipline, and perseverance."
    ];
  }, [activeData, language]);

  return (
    <div className="relative min-h-screen bg-[#08090a] text-slate-100 bg-grain flex flex-col justify-between overflow-x-hidden transition-all duration-700 ease-in-out font-sans" id="app-root">
      
      {/* Background Mesh Gradients */}
      <div className={`absolute top-[-100px] left-[-100px] w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none transition-all duration-1000 ${preset.glowTop}`} />
      <div className={`absolute bottom-[-50px] right-[-50px] w-[500px] h-[500px] rounded-full blur-[100px] pointer-events-none transition-all duration-1000 ${preset.glowBottom}`} />
      
      {/* Top Header */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-6 py-6 md:py-8 flex justify-between items-center" id="app-header">
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          onClick={() => setShowLogoModal(true)}
          className="flex items-center gap-3 cursor-pointer group hover:opacity-95 active:scale-95 transition-all"
          title={language === "fr" ? "Voir l'identité visuelle" : "View visual identity"}
          id="branding-logo-trigger"
        >
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-white/10 flex items-center justify-center shadow-inner transition-transform duration-500 group-hover:rotate-12">
            <img 
              src="/src/assets/images/app_logo_1783805576016.jpg" 
              alt="Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="font-sans text-sm font-medium tracking-widest uppercase text-slate-300 group-hover:text-white transition-colors">
            {language === "fr" ? "L'essence du Soi" : "The Essence of Self"}
          </span>
        </motion.div>

        {/* Global Control Toggles */}
        <motion.div 
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex items-center gap-2 md:gap-3"
          id="header-controls"
        >
          {/* Accent Picker */}
          {!focusMode && (
            <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-white/10 bg-white/5 shadow-sm" id="accent-selector">
              {(["amber", "sage", "slate"] as Accent[]).map((a) => {
                const colors = {
                  amber: "bg-amber-400 border-amber-300/40",
                  sage: "bg-emerald-400 border-emerald-300/40",
                  slate: "bg-slate-400 border-slate-300/40",
                };
                return (
                  <button
                    key={a}
                    onClick={() => setAccent(a)}
                    className={`w-3 h-3 rounded-full ${colors[a]} cursor-pointer transition-all duration-300 relative flex items-center justify-center ${
                      accent === a ? "scale-125 ring-2 ring-offset-2 ring-offset-[#08090a] ring-white" : "opacity-40 hover:opacity-100"
                    }`}
                    title={a === "amber" ? (language === "fr" ? "Ambre" : "Amber") : a === "sage" ? (language === "fr" ? "Sauge" : "Sage") : (language === "fr" ? "Ardoise" : "Slate")}
                    aria-label={`Accent ${a}`}
                  />
                );
              })}
            </div>
          )}

          {/* Focus Mode Toggle */}
          <button
            onClick={() => setFocusMode(!focusMode)}
            className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center cursor-pointer ${
              focusMode
                ? `${preset.activeToggle} shadow-lg`
                : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300 hover:text-white shadow-sm"
            }`}
            title={focusMode ? "Quitter le mode Zen" : "Mode Zen"}
            id="toggle-focus"
          >
            {focusMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          {/* Daily Reminder Notification settings */}
          {!focusMode && (
            <NotificationSettings
              language={language}
              accent={accent}
              activeQuoteText={activeData.text}
            />
          )}

          {/* Language Toggle */}
          {!focusMode && (
            <button
              onClick={() => setLanguage(language === "fr" ? "en" : "fr")}
              className="p-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white shadow-sm transition-all flex items-center justify-center gap-1.5 font-mono text-xs cursor-pointer"
              id="toggle-language"
            >
              <Languages className="w-4 h-4" />
              <span className="uppercase font-medium">{language === "fr" ? "EN" : "FR"}</span>
            </button>
          )}

          {/* Breathing Toggle */}
          {!focusMode && (
            <button
              onClick={() => setShowBreathing(!showBreathing)}
              className={`px-4 py-2 rounded-xl border font-serif text-xs font-medium transition-all shadow-sm cursor-pointer ${
                showBreathing
                  ? `${preset.activeToggle}`
                  : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300 hover:text-white"
              }`}
              id="toggle-breathing"
            >
              {language === "fr" ? "Respirer" : "Breathe"}
            </button>
          )}
        </motion.div>
      </header>

      {/* Main Body */}
      <main className="relative z-10 flex-1 flex flex-col justify-center items-center max-w-4xl mx-auto px-6 py-8 w-full" id="app-main">
        <div className="w-full flex flex-col lg:flex-row gap-10 items-center justify-center">
          
          {/* Interactive Poster Card */}
          <motion.div 
            layout
            className={`w-full max-w-2xl bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[40px] shadow-2xl p-8 md:p-14 transition-all duration-700 relative overflow-hidden flex flex-col justify-between ${
              focusMode ? "border-white/20 md:scale-105" : "hover:border-white/15"
            }`}
            id="quote-poster"
          >
            {/* Elegant Background Watermark Accent */}
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 select-none opacity-5 pointer-events-none font-serif font-semibold text-[180px] text-slate-100">
              {language === "fr" ? "Silence" : "Silence"}
            </div>

            {/* Poster Header Decoration */}
            <div className="flex justify-between items-center mb-8 pb-6 border-b border-white/10">
              <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-slate-400 font-medium">
                {language === "fr" ? "Méditation du Matin" : "Morning Meditation"}
              </span>
              <div className={`w-1.5 h-1.5 rounded-full animate-pulse transition-colors duration-700 ${preset.pulseDot}`} />
            </div>

            {/* Double Quotes Icon Decoration */}
            <div className="mb-6 self-start text-left">
              <svg className="w-10 h-10 text-slate-500/30" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H14.017V6H19.017C20.6739 6 22.017 7.34315 22.017 9V15C22.017 16.6569 20.6739 18 19.017 18H16.017V21H14.017ZM2.01697 21L2.01697 18C2.01697 16.8954 2.91241 16 4.01697 16H7.01697C7.56925 16 8.01697 15.5523 8.01697 15V9C8.01697 8.44772 7.56925 8 7.01697 8H2.01697V6H7.01697C8.67382 6 10.017 7.34315 10.017 9V15C10.017 16.6569 8.67382 18 7.01697 18H4.01697V21H2.01697Z" />
              </svg>
            </div>

            {/* Core Quote Body with Staggered Sentence Loading */}
            <blockquote className="space-y-4 md:space-y-6">
              {segments.map((segment, index) => {
                // Highlight words dynamically
                const isLast = index === segments.length - 1;
                
                return (
                  <motion.p
                    key={`${language}-${index}-${segment.slice(0, 10)}`}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: index * 0.18, ease: "easeOut" }}
                    className={`font-serif leading-relaxed tracking-wide text-slate-200 ${
                      isLast 
                        ? "text-xl md:text-2xl font-medium text-slate-100 leading-normal" 
                        : "text-lg md:text-xl font-light opacity-85"
                    }`}
                  >
                    {isLast ? (
                      <span>
                        {language === "fr" ? (
                          <>
                            elle se construit dans le{" "}
                            <span 
                              onClick={() => handleSelectPillar("silence")}
                              className={`decoration-2 underline-offset-4 cursor-pointer font-semibold transition-all ${preset.textHighlight}`}
                              title="Découvrir le Silence"
                            >
                              silence
                            </span>
                            , la{" "}
                            <span 
                              onClick={() => handleSelectPillar("discipline")}
                              className={`decoration-2 underline-offset-4 cursor-pointer font-semibold transition-all ${preset.textHighlight}`}
                              title="Découvrir la Discipline"
                            >
                              discipline
                            </span>{" "}
                            et la{" "}
                            <span 
                              onClick={() => handleSelectPillar("perseverance")}
                              className={`decoration-2 underline-offset-4 cursor-pointer font-semibold transition-all ${preset.textHighlight}`}
                              title="Découvrir la Persévérance"
                            >
                              persévérance
                            </span>
                            .
                          </>
                        ) : (
                          <>
                            it is built in{" "}
                            <span 
                              onClick={() => handleSelectPillar("silence")}
                              className={`decoration-2 underline-offset-4 cursor-pointer font-semibold transition-all ${preset.textHighlight}`}
                              title="Explore Silence"
                            >
                              silence
                            </span>
                            ,{" "}
                            <span 
                              onClick={() => handleSelectPillar("discipline")}
                              className={`decoration-2 underline-offset-4 cursor-pointer font-semibold transition-all ${preset.textHighlight}`}
                              title="Explore Discipline"
                            >
                              discipline
                            </span>
                            , and{" "}
                            <span 
                              onClick={() => handleSelectPillar("perseverance")}
                              className={`decoration-2 underline-offset-4 cursor-pointer font-semibold transition-all ${preset.textHighlight}`}
                              title="Explore Perseverance"
                            >
                              perseverance
                            </span>
                            .
                          </>
                        )}
                      </span>
                    ) : (
                      segment
                    )}
                  </motion.p>
                );
              })}
            </blockquote>

            <div className="flex space-x-4 my-8 justify-center">
              <div className="h-[1px] w-8 bg-slate-500/30 self-center"></div>
              <span className="text-[10px] font-semibold tracking-[0.3em] uppercase text-slate-400">
                {language === "fr" ? "Piliers d'Évolution" : "Pillars of Evolution"}
              </span>
              <div className="h-[1px] w-8 bg-slate-500/30 self-center"></div>
            </div>

            {/* Metric Pillars */}
            <div className="grid grid-cols-3 gap-4 md:gap-8 w-full mt-2">
              <button 
                onClick={() => handleSelectPillar("silence")}
                className="flex flex-col items-center cursor-pointer group hover:bg-white/5 p-3 rounded-2xl transition-all"
              >
                <span className="text-lg md:text-xl font-light text-slate-200 mb-2 transition-colors group-hover:text-white">
                  {language === "fr" ? "Silence" : "Silence"}
                </span>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className={`w-3/4 h-full transition-colors duration-500 ${preset.progressBar}`}></div>
                </div>
                <span className="text-[9px] uppercase tracking-widest text-slate-500 mt-2.5">
                  {language === "fr" ? "Acquisition" : "Acquisition"}
                </span>
              </button>

              <button 
                onClick={() => handleSelectPillar("discipline")}
                className="flex flex-col items-center cursor-pointer group hover:bg-white/5 p-3 rounded-2xl transition-all"
              >
                <span className="text-lg md:text-xl font-light text-slate-200 mb-2 transition-colors group-hover:text-white">
                  {language === "fr" ? "Discipline" : "Discipline"}
                </span>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className={`w-full h-full transition-colors duration-500 ${preset.progressBar}`}></div>
                </div>
                <span className="text-[9px] uppercase tracking-widest text-slate-500 mt-2.5">
                  {language === "fr" ? "Consistance" : "Consistency"}
                </span>
              </button>

              <button 
                onClick={() => handleSelectPillar("perseverance")}
                className="flex flex-col items-center cursor-pointer group hover:bg-white/5 p-3 rounded-2xl transition-all"
              >
                <span className="text-lg md:text-xl font-light text-slate-200 mb-2 transition-colors group-hover:text-white">
                  {language === "fr" ? "Persévérance" : "Perseverance"}
                </span>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className={`w-1/2 h-full transition-colors duration-500 ${preset.progressBar}`}></div>
                </div>
                <span className="text-[9px] uppercase tracking-widest text-slate-500 mt-2.5">
                  {language === "fr" ? "Évolution" : "Evolution"}
                </span>
              </button>
            </div>

            {/* Poster Footer / Utilities */}
            <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {activeData.author}
                </span>
              </div>

              {/* Utility actions */}
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  onClick={handleRegenerateQuote}
                  disabled={isLoadingQuote}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 text-slate-400 hover:text-slate-100 text-xs transition-all font-serif cursor-pointer disabled:opacity-40"
                  id="btn-regenerate-quote"
                  title={language === "fr" ? "Inspirer une nouvelle pensée" : "Inspire a new thought"}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isLoadingQuote ? "animate-spin text-amber-300" : ""}`} />
                  <span>{language === "fr" ? "Inspirer" : "Inspire"}</span>
                </button>

                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 text-slate-400 hover:text-slate-100 text-xs transition-all font-serif cursor-pointer"
                  id="btn-copy-quote"
                  title="Copier le texte"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-green-400">{language === "fr" ? "Copié !" : "Copied!"}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{language === "fr" ? "Copier" : "Copy"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Collapsible Breathing Side Guide */}
          <AnimatePresence>
            {showBreathing && !focusMode && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9, x: 20 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="w-full max-w-sm lg:w-96"
              >
                <BreathingGuide language={language} accent={accent} onPractice={logInteraction} />
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Consistency Tracker Section */}
        {!focusMode && (
          <div className="w-full mt-12">
            <ConsistencyTracker
              language={language}
              accent={accent}
              logs={interactionLogs}
              onLogPractice={logInteraction}
              onClearLogs={handleClearLogs}
            />
          </div>
        )}
      </main>

      {/* Footer Details */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-white/10" id="app-footer">
        <div className="flex items-center gap-2 text-slate-500 text-[11px] font-mono">
          <Clock className="w-3.5 h-3.5 opacity-80" />
          <span>{currentTime || "Chargement..."}</span>
        </div>
        
        <div className="text-slate-500 text-[11px] font-mono tracking-wide text-center sm:text-right">
          {language === "fr" 
            ? "« Se construit dans le silence. »" 
            : "« Built in silence. »"}
        </div>
      </footer>

      {/* Pillar Detail Dialog (Modal) */}
      <PillarDetail
        pillar={selectedPillar}
        onClose={() => setSelectedPillarId(null)}
        language={language}
        accent={accent}
      />

      {/* Logo presentation modal */}
      <LogoDetail
        isOpen={showLogoModal}
        onClose={() => setShowLogoModal(false)}
        language={language}
        accent={accent}
      />
    </div>
  );
}
