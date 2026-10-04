
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import FarmerProfile from './components/FarmerProfile';
import SensorAnalysis from './components/SensorAnalysis';
import VoiceAssistant from './components/VoiceAssistant';
import SeasonalGuidance from './components/SeasonalGuidance';
import CalendarTab from './components/CalendarTab';
import AIModal from './components/AIModal';
import VideoGenerator from './components/VideoGenerator';
import { NavigationTab, FarmData, BudgetResult, FarmAlert, CalendarEvent, Language, GrowthStage } from './types';
import { calculateWaterBudget } from './services/gemini';
import { subscribeToMoisture } from './services/firebase';
import { Bell, Wifi, Sun, Moon, Waves, Sparkles, AlertTriangle, ShieldCheck } from 'lucide-react';
import { translations } from './translations';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<NavigationTab>(NavigationTab.PROFILE);
  const [isSetup, setIsSetup] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [budgetResult, setBudgetResult] = useState<BudgetResult | null>(null);
  const [farmData, setFarmData] = useState<FarmData | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<FarmAlert | null>(null);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [isLive, setIsLive] = useState(false);
  const [isIrrigating, setIsIrrigating] = useState(false);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);
  
  // Theme state: default to system or stored, persisted in localStorage
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('agroflow_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('agroflow_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };
  
  const firebaseUnsubscribeRef = useRef<(() => void) | null>(null);

  const t = (key: string) => translations[language][key] || key;
  const isRTL = language === 'he';

  // Live irrigation moisture simulation loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isIrrigating && farmData) {
      timer = setInterval(() => {
        setFarmData(prev => {
          if (!prev) return null;
          const target = budgetResult?.targetMoisture || 80;
          if (prev.soilMoisture >= target) {
            setIsIrrigating(false);
            return prev;
          }
          return {
            ...prev,
            soilMoisture: Math.min(target, Number((prev.soilMoisture + 1.2).toFixed(1)))
          };
        });
      }, 2000);
    }
    return () => clearInterval(timer);
  }, [isIrrigating, farmData, budgetResult?.targetMoisture]);

  // Handle updates to profile fields triggered via Agent
  const handleUpdateFarmProfile = async (updatedFields: Partial<FarmData>) => {
    if (!farmData) return;
    const mergeData = { ...farmData, ...updatedFields };
    setFarmData(mergeData);
    setIsProcessing(true);
    try {
      const result = await calculateWaterBudget(mergeData, language);
      setBudgetResult(result);
    } catch (err) {
      console.error("Agent profile update failed:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    if (isSetup) setActiveTab(NavigationTab.DASHBOARD);
    else setActiveTab(NavigationTab.PROFILE);
  }, [isSetup]);

  useEffect(() => {
    if (farmData?.firebase?.enabled) {
      firebaseUnsubscribeRef.current?.();
      firebaseUnsubscribeRef.current = subscribeToMoisture(farmData.firebase, (newMoisture) => {
        setFarmData(prev => prev ? { ...prev, soilMoisture: newMoisture } : null);
        setIsLive(true);
      });
    } else {
      firebaseUnsubscribeRef.current?.();
      setIsLive(false);
    }
    return () => firebaseUnsubscribeRef.current?.();
  }, [farmData?.firebase?.enabled, farmData?.firebase?.databaseURL]);

  const handleUpdateStage = async (stage: GrowthStage) => {
    if (!farmData) return;
    const newData = { ...farmData, growthStage: stage };
    setFarmData(newData);
    setIsProcessing(true);
    try {
      const result = await calculateWaterBudget(newData, language);
      setBudgetResult(result);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveProfile = async (data: FarmData) => {
    setIsProcessing(true);
    setBudgetResult(null); 
    setFarmData(data);
    try {
      const result = await calculateWaterBudget(data, language);
      setBudgetResult(result);
      setIsSetup(true);
    } catch (err) {
      console.error("Profile update failed:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRefreshBudget = async () => {
    if (!farmData) return;
    setIsProcessing(true);
    try {
      const result = await calculateWaterBudget(farmData, language);
      setBudgetResult(result);
    } finally {
      setIsProcessing(false);
    }
  };

  const activeAlertsCount = budgetResult?.alerts?.length || 0;

  return (
    <div className={`flex flex-col md:flex-row h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${isRTL ? 'font-hebrew' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} isSetup={isSetup} farmerName={farmData?.farmerName} language={language} />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-24 md:pb-8 relative">
        {/* Subtle background glow effect */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/5 dark:bg-emerald-500/10 blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-blue-500/5 dark:bg-blue-500/5 blur-[100px] pointer-events-none" />

        {/* Modern Top Header */}
        <header className="h-16 md:h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800/80 px-4 md:px-8 flex items-center justify-between sticky top-0 z-40 transition-colors">
          <div className="flex items-center space-x-4 rtl:space-x-reverse min-w-0">
            <div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <h1 className="text-lg md:text-xl font-heading font-bold text-slate-900 dark:text-white capitalize tracking-tight leading-none truncate">
                  {t(activeTab)}
                </h1>
                {isSetup && (
                  <span className="hidden sm:inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80">
                    {farmData?.crop || 'Farm'}
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse mt-1">
                <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                  {isSetup ? `${farmData?.farmName || 'Farm'} • ${farmData?.location || 'Active'}` : 'Complete your parameters to begin'}
                </p>
                {isLive ? (
                  <span className="inline-flex items-center text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 animate-pulse">
                    <Wifi className="w-2.5 h-2.5 mr-1" /> LIVE IoT
                  </span>
                ) : isSetup ? (
                  <span className="hidden lg:inline-flex items-center text-[10px] font-mono text-slate-400 dark:text-slate-500">
                    • <ShieldCheck className="w-2.5 h-2.5 mx-1 text-emerald-500" /> Protected
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 md:space-x-3 rtl:space-x-reverse">
            {/* Quick Valve Status Pill in Header */}
            {isSetup && (
              <button
                onClick={() => setIsIrrigating(prev => !prev)}
                className={`hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  isIrrigating
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 ring-2 ring-blue-500/20'
                    : 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                }`}
                title="Toggle Irrigation Valve"
              >
                <Waves className={`w-3.5 h-3.5 ${isIrrigating ? 'text-blue-600 dark:text-blue-400 animate-pulse' : 'text-slate-400'}`} />
                <span className="text-[11px]">
                  {isIrrigating ? 'Valve: Flowing' : 'Valve: Standby'}
                </span>
                <span className={`w-1.5 h-1.5 rounded-full ${isIrrigating ? 'bg-blue-500 animate-ping' : 'bg-slate-300 dark:bg-slate-600'}`} />
              </button>
            )}

            {/* Global Language Switcher */}
            <div className="flex items-center bg-slate-100/90 dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-inner">
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  language === 'en' 
                    ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  language === 'hi' 
                    ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => setLanguage('he')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  language === 'he' 
                    ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                עברית
              </button>
            </div>

            {/* Modern Theme Switcher (Light / Dark mode toggle) */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-400 border border-slate-200/80 dark:border-slate-700/80 transition-all shadow-sm hover:scale-105 active:scale-95 flex items-center justify-center group"
              title={theme === 'dark' ? t('themeLight') : t('themeDark')}
              aria-label="Toggle theme mode"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 group-hover:rotate-45 transition-transform duration-300" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700 group-hover:-rotate-12 transition-transform duration-300" />
              )}
            </button>

            {/* Quick AI Assistant trigger in Header */}
            <button
              onClick={() => setIsVoiceAssistantOpen(prev => !prev)}
              className={`p-2.5 rounded-xl border transition-all hover:scale-105 active:scale-95 flex items-center justify-center shadow-sm ${
                isVoiceAssistantOpen
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-500/20'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 text-emerald-600 dark:text-emerald-400 border-slate-200/80 dark:border-slate-700/80'
              }`}
              title="Open AI Farm Advisor"
              aria-label="Open AI Farm Advisor"
            >
              <Sparkles className="w-4 h-4" />
            </button>

            {/* Notification button */}
            <button 
              onClick={() => {
                if (budgetResult?.alerts && budgetResult.alerts.length > 0) {
                  setSelectedAlert(budgetResult.alerts[0]);
                }
              }}
              className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 transition-all hover:scale-105 active:scale-95"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {activeAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900">
                  {activeAlertsCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <div className="p-4 md:p-8 max-w-7xl mx-auto w-full relative z-10">
          {activeTab === NavigationTab.PROFILE && (
            <FarmerProfile onSave={handleSaveProfile} initialData={farmData} isSaving={isProcessing} language={language} />
          )}
          {activeTab === NavigationTab.DASHBOARD && isSetup && (
            <Dashboard 
              budget={budgetResult} 
              farmData={farmData} 
              onAlertClick={setSelectedAlert} 
              language={language} 
              isRefreshing={isProcessing} 
              onRefresh={handleRefreshBudget} 
              isIrrigating={isIrrigating}
              onToggleIrrigation={setIsIrrigating}
            />
          )}
          {activeTab === NavigationTab.SENSORS && isSetup && (
            <SensorAnalysis data={farmData} health={budgetResult?.cropHealth} language={language} isLive={isLive} onUpdateStage={handleUpdateStage} />
          )}
          {activeTab === NavigationTab.INSIGHTS && isSetup && (
            <SeasonalGuidance data={farmData} budget={budgetResult} onAddEvent={(e) => setCalendarEvents(p => [...p, e])} language={language} />
          )}
          {activeTab === NavigationTab.VIDEO && isSetup && (
            <VideoGenerator farmData={farmData} language={language} />
          )}
          {activeTab === NavigationTab.CALENDAR && isSetup && (
            <CalendarTab events={calendarEvents} language={language} />
          )}
        </div>
      </main>

      {/* Floating Agentic AI Voice & Chat Assistant (Always accessible on all tabs) */}
      <VoiceAssistant 
        isOpen={isVoiceAssistantOpen}
        onToggleOpen={() => setIsVoiceAssistantOpen(prev => !prev)}
        farmData={farmData} 
        budgetResult={budgetResult} 
        language={language} 
        onToggleIrrigation={setIsIrrigating}
        isIrrigating={isIrrigating}
        onAddCalendarEvent={(evt) => setCalendarEvents(prev => [...prev, evt])}
        onUpdateFarmProfile={handleUpdateFarmProfile}
        onChangeLanguage={setLanguage}
      />

      {selectedAlert && <AIModal alert={selectedAlert} farmData={farmData} onClose={() => setSelectedAlert(null)} language={language} />}
    </div>
  );
};

export default App;
