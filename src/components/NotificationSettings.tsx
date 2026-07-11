import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, BellOff, Clock, Sparkles, AlertCircle, CheckCircle, Smartphone } from "lucide-react";

interface NotificationSettingsProps {
  language: "fr" | "en";
  accent: "amber" | "sage" | "slate";
  activeQuoteText: string;
}

export default function NotificationSettings({
  language,
  accent,
  activeQuoteText
}: NotificationSettingsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>("default");
  const [enabled, setEnabled] = useState<boolean>(() => {
    return localStorage.getItem("essence-notifications-enabled") === "true";
  });
  const [reminderTime, setReminderTime] = useState<string>(() => {
    return localStorage.getItem("essence-reminder-time") || "08:00";
  });
  const [notificationStatusMsg, setNotificationStatusMsg] = useState<{
    type: "success" | "error" | "info" | null;
    text: string;
  }>({ type: null, text: "" });

  // Sync state to localstorage
  useEffect(() => {
    localStorage.setItem("essence-notifications-enabled", String(enabled));
  }, [enabled]);

  useEffect(() => {
    localStorage.setItem("essence-reminder-time", reminderTime);
  }, [reminderTime]);

  // Check initial browser permission status
  useEffect(() => {
    if ("Notification" in window) {
      setPermissionStatus(Notification.permission);
    }
  }, []);

  // Theme styling helpers
  const themePresets = {
    amber: {
      border: "border-amber-500/20",
      bgGlow: "bg-amber-500/5",
      accentText: "text-amber-300",
      accentBtn: "bg-amber-400 hover:bg-amber-300 text-[#08090a]",
      activeToggle: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    },
    sage: {
      border: "border-emerald-500/20",
      bgGlow: "bg-emerald-500/5",
      accentText: "text-emerald-300",
      accentBtn: "bg-emerald-400 hover:bg-emerald-300 text-[#08090a]",
      activeToggle: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    },
    slate: {
      border: "border-white/10",
      bgGlow: "bg-white/5",
      accentText: "text-slate-300",
      accentBtn: "bg-white hover:bg-slate-100 text-[#08090a]",
      activeToggle: "bg-white/10 text-slate-300 border-white/10",
    }
  };

  const currentTheme = themePresets[accent] || themePresets.slate;

  // Request browser notification permission
  const requestPermission = async () => {
    if (!("Notification" in window)) {
      setNotificationStatusMsg({
        type: "error",
        text: language === "fr" 
          ? "Votre navigateur ne supporte pas les notifications." 
          : "Your browser does not support web notifications."
      });
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);
      
      if (permission === "granted") {
        setEnabled(true);
        setNotificationStatusMsg({
          type: "success",
          text: language === "fr" 
            ? "Notifications autorisées !" 
            : "Notifications successfully authorized!"
        });
        return true;
      } else {
        setEnabled(false);
        setNotificationStatusMsg({
          type: "error",
          text: language === "fr" 
            ? "Permission refusée. Veuillez l'activer dans les réglages de votre navigateur." 
            : "Permission denied. Please enable them in your browser settings."
        });
        return false;
      }
    } catch (err) {
      console.error("Permission request failed", err);
      return false;
    }
  };

  const handleToggleEnable = async () => {
    if (!enabled) {
      // Trying to enable: check permission
      if (Notification.permission !== "granted") {
        const granted = await requestPermission();
        if (!granted) return;
      } else {
        setEnabled(true);
        setNotificationStatusMsg({
          type: "success",
          text: language === "fr" 
            ? "Rappels quotidiens activés !" 
            : "Daily reminders activated!"
        });
      }
    } else {
      setEnabled(false);
      setNotificationStatusMsg({
        type: "info",
        text: language === "fr" 
          ? "Rappels quotidiens désactivés." 
          : "Daily reminders deactivated."
      });
    }
  };

  const handleTestNotification = () => {
    if (!("Notification" in window)) {
      setNotificationStatusMsg({
        type: "error",
        text: language === "fr" 
          ? "Non supporté par ce navigateur." 
          : "Not supported by this browser."
      });
      return;
    }

    if (Notification.permission !== "granted") {
      setNotificationStatusMsg({
        type: "error",
        text: language === "fr" 
          ? "Autorisez d'abord les notifications." 
          : "Please authorize notifications first."
      });
      return;
    }

    // Trigger instant notification
    const title = language === "fr" ? "L'essence du Soi — Citation quotidienne" : "The Essence of Self — Daily Quote";
    const body = activeQuoteText || (language === "fr" ? "Trouvez la paix dans le silence." : "Find peace in the silence.");
    
    try {
      new Notification(title, {
        body,
        icon: "/src/assets/images/app_logo_1783805576016.jpg",
        tag: "daily-reflection-test",
        requireInteraction: true
      });

      setNotificationStatusMsg({
        type: "success",
        text: language === "fr" 
          ? "Notification de test envoyée !" 
          : "Test notification dispatched!"
      });
    } catch (err) {
      // Fallback for some browsers in nested frames
      console.error(err);
      setNotificationStatusMsg({
        type: "error",
        text: language === "fr" 
          ? "Impossible d'envoyer (possible blocage d'iframe, ouvrez dans un nouvel onglet)." 
          : "Failed to dispatch (iframe sandbox constraint, please open in new tab)."
      });
    }
  };

  // Clear status msg after 4 seconds
  useEffect(() => {
    if (notificationStatusMsg.type) {
      const timer = setTimeout(() => {
        setNotificationStatusMsg({ type: null, text: "" });
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notificationStatusMsg]);

  return (
    <div className="relative" id="notification-settings-wrapper">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center cursor-pointer relative ${
          enabled
            ? `${currentTheme.activeToggle} shadow-md`
            : "bg-white/5 border-white/10 hover:bg-white/10 text-slate-300 hover:text-white shadow-sm"
        }`}
        title={language === "fr" ? "Rappel quotidien" : "Daily Reminder"}
        id="btn-notification-trigger"
      >
        {enabled ? <Bell className="w-4 h-4 animate-swing" /> : <BellOff className="w-4 h-4" />}
        {enabled && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400" />
        )}
      </button>

      {/* Modal / Expanding Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay to close */}
            <div 
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="absolute right-0 mt-3 z-50 w-80 md:w-96 bg-[#0c0d0f]/95 border border-white/10 rounded-2xl shadow-2xl p-6 backdrop-blur-xl"
              id="notification-panel"
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <Bell className={`w-4 h-4 ${currentTheme.accentText}`} />
                    <h4 className="font-serif text-sm font-semibold text-slate-200">
                      {language === "fr" ? "Rappel Quotidien" : "Daily Reminder"}
                    </h4>
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500">
                    {language === "fr" ? "API Navigateur" : "Browser API"}
                  </span>
                </div>

                {/* Info Text */}
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  {language === "fr"
                    ? "Recevez une douce notification quotidienne à l'heure choisie pour prendre un instant de réflexion et de méditation."
                    : "Receive a quiet daily notification at your preferred hour to pause for a mindful moment of silence and reflection."}
                </p>

                {/* Enable/Disable Switcher */}
                <div className="flex items-center justify-between bg-white/5 border border-white/5 p-3 rounded-xl">
                  <span className="text-xs font-mono text-slate-300">
                    {language === "fr" ? "Activer les rappels" : "Enable reminders"}
                  </span>
                  <button
                    onClick={handleToggleEnable}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                      enabled ? "bg-emerald-500" : "bg-slate-700"
                    }`}
                    type="button"
                    id="btn-toggle-switch"
                  >
                    <span 
                      className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                        enabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Time Picker Controls (Visible when enabled) */}
                <AnimatePresence>
                  {enabled && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden space-y-3 pt-1"
                    >
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          {language === "fr" ? "Heure de notification" : "Notification time"}
                        </label>
                        
                        <input
                          type="time"
                          value={reminderTime}
                          onChange={(e) => setReminderTime(e.target.value)}
                          className="bg-slate-900 border border-white/10 text-slate-100 rounded-lg px-2.5 py-1 text-xs font-mono outline-none focus:border-white/20"
                          id="reminder-time-picker"
                        />
                      </div>

                      {/* Display scheduled info */}
                      <div className="text-[10px] text-slate-400 bg-white/5 border border-white/5 p-2 rounded-lg leading-relaxed flex gap-2">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-slate-500 mt-0.5" />
                        <span>
                          {language === "fr"
                            ? `Planifié chaque jour à ${reminderTime}. L'application doit rester active en arrière-plan ou ouverte.`
                            : `Scheduled daily at ${reminderTime}. Note that the web app must remain open or active in background.`}
                        </span>
                      </div>

                      {/* Test Notification Action */}
                      <button
                        onClick={handleTestNotification}
                        type="button"
                        className="w-full py-2 border border-white/10 hover:bg-white/5 text-slate-300 hover:text-white rounded-xl text-xs font-serif transition-colors cursor-pointer flex items-center justify-center gap-2"
                        id="btn-test-notification"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>{language === "fr" ? "Tester la Notification" : "Test Notification"}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Feedback Toast / Status Inline messages */}
                <AnimatePresence>
                  {notificationStatusMsg.type && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className={`text-[10px] p-2.5 rounded-lg flex gap-2 items-start ${
                        notificationStatusMsg.type === "success" 
                          ? "bg-green-500/10 border border-green-500/20 text-green-400"
                          : notificationStatusMsg.type === "error"
                          ? "bg-red-500/10 border border-red-500/20 text-red-400"
                          : "bg-slate-500/10 border border-slate-500/20 text-slate-300"
                      }`}
                    >
                      {notificationStatusMsg.type === "success" ? (
                        <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      )}
                      <span className="leading-tight">{notificationStatusMsg.text}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Browser Sandbox Warning (for users viewing inside nested Dev environments) */}
                <div className="text-[9px] text-slate-500 font-mono flex items-center gap-1 border-t border-white/5 pt-2">
                  <Smartphone className="w-3 h-3 text-slate-600" />
                  <span>
                    {language === "fr" 
                      ? "Ouvrir l'app dans un nouvel onglet si bloqué." 
                      : "Open app in a new tab if nested iframe blocks."}
                  </span>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
