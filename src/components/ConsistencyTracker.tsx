import React, { useState, useMemo } from "react";
import { motion } from "motion/react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar,
  ComposedChart,
  Line,
  CartesianGrid
} from "recharts";
import { 
  Calendar, 
  Sparkles, 
  Zap, 
  Flame, 
  Layers, 
  BookOpen, 
  Eye, 
  Undo2,
  CheckCircle2,
  TrendingUp
} from "lucide-react";

interface ConsistencyTrackerProps {
  language: "fr" | "en";
  accent: "amber" | "sage" | "slate";
  logs: Record<string, { silence: number; discipline: number; perseverance: number }>;
  onLogPractice: (pillarId: "silence" | "discipline" | "perseverance", amount: number) => void;
  onClearLogs: () => void;
}

export default function ConsistencyTracker({
  language,
  accent,
  logs,
  onLogPractice,
  onClearLogs
}: ConsistencyTrackerProps) {
  const [selectedLogPillar, setSelectedLogPillar] = useState<"silence" | "discipline" | "perseverance">("silence");
  const [logAmount, setLogAmount] = useState<number>(3);
  const [showSuccessToast, setShowSuccessToast] = useState<boolean>(false);

  // Theme presets
  const themePresets = {
    amber: {
      border: "border-amber-500/20",
      bgGlow: "bg-amber-500/5",
      accentText: "text-amber-300",
      accentBtn: "bg-amber-400 hover:bg-amber-300 text-[#08090a]",
      accentBadge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      chartColors: {
        silence: "#f59e0b",      // amber-500
        discipline: "#fbbf24",   // amber-400
        perseverance: "#d97706"  // amber-600
      }
    },
    sage: {
      border: "border-emerald-500/20",
      bgGlow: "bg-emerald-500/5",
      accentText: "text-emerald-300",
      accentBtn: "bg-emerald-400 hover:bg-emerald-300 text-[#08090a]",
      accentBadge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      chartColors: {
        silence: "#10b981",      // emerald-500
        discipline: "#34d399",   // emerald-400
        perseverance: "#059669"  // emerald-600
      }
    },
    slate: {
      border: "border-white/10",
      bgGlow: "bg-white/5",
      accentText: "text-slate-300",
      accentBtn: "bg-white hover:bg-slate-100 text-[#08090a]",
      accentBadge: "bg-white/10 text-slate-300 border-white/10",
      chartColors: {
        silence: "#94a3b8",      // slate-400
        discipline: "#cbd5e1",   // slate-300
        perseverance: "#64748b"  // slate-500
      }
    }
  };

  const currentTheme = themePresets[accent] || themePresets.slate;

  // Format Dates for display (Past 7 Days)
  const chartData = useMemo(() => {
    const dates = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      
      const log = logs[dateStr] || { silence: 0, discipline: 0, perseverance: 0 };
      
      // Formatting label based on language
      let label = "";
      if (language === "fr") {
        const options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric" };
        label = d.toLocaleDateString("fr-FR", options);
      } else {
        const options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric" };
        label = d.toLocaleDateString("en-US", options);
      }

      dates.push({
        date: dateStr,
        label,
        silence: log.silence,
        discipline: log.discipline,
        perseverance: log.perseverance,
        total: log.silence + log.discipline + log.perseverance
      });
    }
    return dates;
  }, [logs, language]);

  // Statistics
  const stats = useMemo(() => {
    let totalSilence = 0;
    let totalDiscipline = 0;
    let totalPerseverance = 0;
    let daysActive = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    
    const todayStr = new Date().toISOString().split("T")[0];

    // Calculate totals & active days
    Object.entries(logs).forEach(([_, vals]) => {
      totalSilence += vals.silence;
      totalDiscipline += vals.discipline;
      totalPerseverance += vals.perseverance;
      if (vals.silence + vals.discipline + vals.perseverance > 0) {
        daysActive++;
      }
    });

    const totalPractices = totalSilence + totalDiscipline + totalPerseverance;

    // Calculate Streak
    let tempStreak = 0;
    const checkDate = new Date();
    
    // Scan backwards from today to find current streak
    for (let i = 0; i < 30; i++) {
      const dateStr = checkDate.toISOString().split("T")[0];
      const vals = logs[dateStr];
      const hasActivity = vals && (vals.silence + vals.discipline + vals.perseverance > 0);
      
      if (hasActivity) {
        tempStreak++;
      } else {
        // If it's today and they haven't logged yet, don't break the streak immediately
        if (i === 0) {
          continue;
        }
        break;
      }
      checkDate.setDate(checkDate.getDate() - 1);
    }
    currentStreak = tempStreak;

    // Find best pillar
    let favoritePillar = "Silence";
    if (language === "fr") {
      if (totalDiscipline > totalSilence && totalDiscipline > totalPerseverance) {
        favoritePillar = "Discipline";
      } else if (totalPerseverance > totalSilence && totalPerseverance > totalDiscipline) {
        favoritePillar = "Persévérance";
      }
    } else {
      favoritePillar = "Silence";
      if (totalDiscipline > totalSilence && totalDiscipline > totalPerseverance) {
        favoritePillar = "Discipline";
      } else if (totalPerseverance > totalSilence && totalPerseverance > totalDiscipline) {
        favoritePillar = "Perseverance";
      }
    }

    return {
      totalPractices,
      totalSilence,
      totalDiscipline,
      totalPerseverance,
      currentStreak,
      favoritePillar
    };
  }, [logs, language]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogPractice(selectedLogPillar, logAmount);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  // Custom tool tip component for professional appearance
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-950/95 border border-white/10 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl text-xs space-y-1.5 min-w-[140px]">
          <p className="font-serif font-semibold text-slate-300 border-b border-white/5 pb-1 mb-1">{label}</p>
          {payload.map((entry: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-400 capitalize">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                {entry.name === "silence" ? (language === "fr" ? "Silence" : "Silence") : 
                 entry.name === "discipline" ? (language === "fr" ? "Discipline" : "Discipline") : 
                 (language === "fr" ? "Persévérance" : "Perseverance")}
              </span>
              <span className="font-mono font-medium text-slate-100">{entry.value}</span>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/5 mt-1 font-mono text-[10px]">
            <span className="text-slate-500 uppercase tracking-widest">{language === "fr" ? "Total" : "Total"}</span>
            <span className={`font-semibold ${currentTheme.accentText}`}>
              {payload.reduce((sum: number, entry: any) => sum + entry.value, 0)}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="w-full bg-[#0d0e10]/80 backdrop-blur-2xl border border-white/10 rounded-[32px] p-6 md:p-8 shadow-2xl relative overflow-hidden"
      id="consistency-tracker-section"
    >
      {/* Decorative ambient subtle background glows */}
      <div className={`absolute -left-10 -bottom-10 w-44 h-44 rounded-full blur-[70px] pointer-events-none transition-all duration-1000 ${currentTheme.bgGlow}`} />

      {/* Title & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${currentTheme.border} ${currentTheme.accentText}`}>
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className={`font-mono text-[10px] uppercase tracking-widest ${currentTheme.accentText}`}>
              {language === "fr" ? "Régularité & Évolution" : "Regularity & Evolution"}
            </span>
            <h3 className="font-serif text-xl md:text-2xl font-semibold text-slate-100 tracking-tight">
              {language === "fr" ? "Suivi de Consistance" : "Consistency Tracker"}
            </h3>
          </div>
        </div>

        {/* Clear Data Trigger */}
        <button
          onClick={onClearLogs}
          className="self-start md:self-auto px-3 py-1 text-[10px] text-slate-500 hover:text-slate-300 border border-transparent hover:border-white/5 rounded-lg transition-colors cursor-pointer font-mono"
          title={language === "fr" ? "Réinitialiser les statistiques" : "Reset stats"}
        >
          {language === "fr" ? "Réinitialiser" : "Reset Data"}
        </button>
      </div>

      {/* Stats Summary Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        
        {/* Streak Counter */}
        <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center gap-4 group hover:border-white/10 transition-colors">
          <div className="p-3 bg-orange-500/15 text-orange-400 border border-orange-500/10 rounded-xl">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest">
              {language === "fr" ? "Série Actuelle" : "Current Streak"}
            </span>
            <span className="text-xl font-serif font-semibold text-slate-100 flex items-baseline gap-1">
              {stats.currentStreak}
              <span className="text-xs font-sans text-slate-400 font-light">
                {language === "fr" ? "jours" : "days"}
              </span>
            </span>
          </div>
        </div>

        {/* Total practice logs */}
        <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center gap-4 group hover:border-white/10 transition-colors">
          <div className={`p-3 ${currentTheme.accentBadge} border rounded-xl`}>
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest">
              {language === "fr" ? "Total Pratiques" : "Total Practices"}
            </span>
            <span className="text-xl font-serif font-semibold text-slate-100 flex items-baseline gap-1">
              {stats.totalPractices}
              <span className="text-xs font-sans text-slate-400 font-light">
                {language === "fr" ? "sessions" : "sessions"}
              </span>
            </span>
          </div>
        </div>

        {/* Dominant Pillar */}
        <div className="bg-white/5 border border-white/5 p-4 rounded-2xl flex items-center gap-4 group hover:border-white/10 transition-colors">
          <div className="p-3 bg-indigo-500/15 text-indigo-400 border border-indigo-500/10 rounded-xl">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-widest">
              {language === "fr" ? "Pilier Dominant" : "Dominant Pillar"}
            </span>
            <span className="text-sm md:text-base font-serif font-semibold text-slate-100 tracking-tight block">
              {stats.totalPractices > 0 ? stats.favoritePillar : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid Content: Chart + Interactive manual logger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Recharts Column */}
        <div className="lg:col-span-8 bg-slate-950/40 border border-white/5 rounded-2xl p-4 flex flex-col justify-between min-h-[300px]">
          <div className="flex items-center justify-between mb-4">
            <span className="font-mono text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-slate-500" />
              {language === "fr" ? "Activité hebdomadaire" : "Weekly Activity"}
            </span>

            {/* Custom Interactive Color Indicators */}
            <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentTheme.chartColors.silence }} />
                {language === "fr" ? "Silence" : "Silence"}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentTheme.chartColors.discipline }} />
                {language === "fr" ? "Discipline" : "Discipline"}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentTheme.chartColors.perseverance }} />
                {language === "fr" ? "Persévérance" : "Perseverance"}
              </span>
            </div>
          </div>

          {/* Chart Wrapper */}
          <div className="w-full h-64 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="label" 
                  stroke="#64748b" 
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  dx={-5}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.02)" }} />
                
                {/* Visualizing layers */}
                <Area 
                  type="monotone" 
                  dataKey="silence" 
                  name="silence" 
                  stackId="1" 
                  stroke={currentTheme.chartColors.silence} 
                  fill={`url(#colorSilence-${accent})`} 
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="discipline" 
                  name="discipline" 
                  stackId="1" 
                  stroke={currentTheme.chartColors.discipline} 
                  fill={`url(#colorDiscipline-${accent})`} 
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="perseverance" 
                  name="perseverance" 
                  stackId="1" 
                  stroke={currentTheme.chartColors.perseverance} 
                  fill={`url(#colorPerseverance-${accent})`} 
                  strokeWidth={2}
                />

                {/* Line trend for sum totals */}
                <Line
                  type="monotone"
                  dataKey="total"
                  name="total_line"
                  stroke="#ffffff40"
                  strokeWidth={1.5}
                  dot={{ r: 2, fill: "#ffffff" }}
                  activeDot={{ r: 4 }}
                />

                {/* Definitions for area gradients */}
                <defs>
                  <linearGradient id={`colorSilence-${accent}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={currentTheme.chartColors.silence} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={currentTheme.chartColors.silence} stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id={`colorDiscipline-${accent}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={currentTheme.chartColors.discipline} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={currentTheme.chartColors.discipline} stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id={`colorPerseverance-${accent}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={currentTheme.chartColors.perseverance} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={currentTheme.chartColors.perseverance} stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interactive Logger Column */}
        <div className="lg:col-span-4 bg-slate-950/30 border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
          <form onSubmit={handleManualSubmit} className="space-y-5">
            <div>
              <span className="block font-mono text-[10px] text-slate-500 uppercase tracking-widest mb-1">
                {language === "fr" ? "Entraînement quotidien" : "Daily Practice"}
              </span>
              <h4 className="font-serif text-base font-semibold text-slate-200">
                {language === "fr" ? "Enregistrer une Pratique" : "Record a Practice"}
              </h4>
            </div>

            {/* Select Pillar */}
            <div className="space-y-1.5">
              <label className="block text-[10px] uppercase font-mono text-slate-400">
                {language === "fr" ? "Pilier d'alignement" : "Alignment Pillar"}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["silence", "discipline", "perseverance"] as const).map((p) => {
                  const isActive = selectedLogPillar === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSelectedLogPillar(p)}
                      className={`py-2 text-[11px] font-mono rounded-xl border transition-all cursor-pointer capitalize text-center ${
                        isActive
                          ? `${currentTheme.accentBadge} font-semibold scale-[1.03]`
                          : "bg-white/5 border-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {p === "silence" ? (language === "fr" ? "Silence" : "Silence") :
                       p === "discipline" ? (language === "fr" ? "Discipline" : "Discipline") :
                       (language === "fr" ? "Persév" : "Persev")}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Session Value Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-slate-400">{language === "fr" ? "Intensité de session" : "Session Intensity"}</span>
                <span className={`font-semibold ${currentTheme.accentText}`}>{logAmount} pts</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={logAmount}
                onChange={(e) => setLogAmount(parseInt(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
              />
              <div className="flex justify-between text-[9px] font-mono text-slate-500">
                <span>{language === "fr" ? "Méditation Brève" : "Short practice"}</span>
                <span>{language === "fr" ? "Intense" : "Deep reflection"}</span>
              </div>
            </div>

            {/* Log Button */}
            <button
              type="submit"
              className={`w-full py-3 font-serif rounded-xl text-xs font-semibold shadow-md transition-all active:scale-[0.98] cursor-pointer ${currentTheme.accentBtn}`}
            >
              {language === "fr" ? "Valider l'exercice" : "Confirm Session"}
            </button>
          </form>

          {/* Inline notification or instructions */}
          <div className="pt-4 border-t border-white/5 text-[10px] text-slate-400 font-sans leading-relaxed space-y-1 mt-4 lg:mt-0">
            {showSuccessToast ? (
              <div className="text-green-400 flex items-center gap-1.5 font-medium animate-pulse">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {language === "fr" 
                    ? "Pratique enregistrée avec succès !" 
                    : "Practice logged successfully!"}
                </span>
              </div>
            ) : (
              <span className="block text-slate-500 font-mono">
                {language === "fr"
                  ? "✓ Enregistrer une session incrémente instantanément votre série de consistance !"
                  : "✓ Logging a session instantly counts towards your consistency streak!"}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
