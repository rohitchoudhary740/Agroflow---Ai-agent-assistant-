
import React from 'react';
import { LayoutDashboard, UserCircle, Activity, LineChart, Sprout, Calendar, Film, Sparkles, Radio } from 'lucide-react';
import { NavigationTab, Language } from '../types';
import { translations } from '../translations';

interface SidebarProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  isSetup: boolean;
  farmerName?: string;
  language: Language;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, isSetup, farmerName, language }) => {
  const t = (key: string) => translations[language][key] || key;
  const isRTL = language === 'he';

  const allItems = [
    { id: NavigationTab.PROFILE, label: t('profile'), icon: UserCircle, badge: !isSetup ? 'Setup' : undefined, public: true },
    { id: NavigationTab.DASHBOARD, label: t('overview'), icon: LayoutDashboard, badge: 'Live', public: false },
    { id: NavigationTab.SENSORS, label: t('sensors'), icon: Activity, badge: 'IoT', public: false },
    { id: NavigationTab.INSIGHTS, label: t('analytics'), icon: LineChart, badge: 'RAG', public: false },
    { id: NavigationTab.VIDEO, label: t('videoLab'), icon: Film, badge: 'AI', public: false },
    { id: NavigationTab.CALENDAR, label: t('calendar'), icon: Calendar, badge: undefined, public: false },
  ];

  const visibleItems = isSetup ? allItems : allItems.filter(i => i.public);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col h-full w-72 bg-gradient-to-b from-slate-950 via-slate-900 to-[#071d15] text-slate-100 border-r border-slate-800/70 shadow-2xl flex-shrink-0 relative z-30 select-none">
        {/* Glow ambient accent */}
        <div className="absolute top-0 left-0 w-full h-40 bg-emerald-500/10 blur-3xl pointer-events-none" />

        {/* Brand Header */}
        <div className="p-6 pb-4 flex items-center justify-between border-b border-slate-800/60 relative">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="relative group cursor-pointer">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-2xl blur opacity-60 group-hover:opacity-100 transition duration-300" />
              <div className="relative p-2.5 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl shadow-lg shadow-emerald-500/20 text-slate-950 flex items-center justify-center">
                <Sprout className="w-6 h-6 stroke-[2.5]" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-1.5 rtl:space-x-reverse">
                <span className="font-heading text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  {t('appTitle')}
                </span>
                <span className="text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                  v2.5
                </span>
              </div>
              <p className="text-[11px] text-slate-400 flex items-center font-medium mt-0.5">
                <Radio className="w-2.5 h-2.5 mr-1 text-emerald-400 animate-pulse" />
                Smart AI Irrigation
              </p>
            </div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto custom-scrollbar">
          <div className="px-3 pb-2 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
            Main Navigation
          </div>
          {visibleItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full group relative flex items-center justify-between px-3.5 py-3 rounded-2xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-950/50 font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center space-x-3 rtl:space-x-reverse min-w-0">
                  <div className={`p-2 rounded-xl transition-all ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800/80 text-slate-400 group-hover:text-emerald-400 group-hover:bg-slate-800'
                  }`}>
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                  </div>
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full transition-all ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-800 text-slate-400 group-hover:bg-emerald-950 group-hover:text-emerald-300 border border-slate-700/50'
                  }`}>
                    {item.badge}
                  </span>
                )}

                {/* Subtle active pill indicator */}
                {isActive && (
                  <div className="absolute inset-y-2 left-0 w-1 bg-white rounded-r-full shadow-[0_0_8px_white]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Farmer info profile card */}
        {isSetup && (
          <div className="p-4 border-t border-slate-800/70 bg-slate-950/50 backdrop-blur-md">
            <div className="p-3 bg-gradient-to-r from-slate-900/90 to-emerald-950/40 rounded-2xl border border-slate-800/80 flex items-center space-x-3 rtl:space-x-reverse hover:border-emerald-700/50 transition-all">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-bold text-white shadow-md shadow-emerald-900/30 text-sm">
                  {farmerName?.charAt(0).toUpperCase() || 'F'}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-slate-900 rounded-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">{farmerName || 'Farmer'}</p>
                <div className="flex items-center text-[10px] text-emerald-400 font-mono mt-0.5">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mr-1.5 animate-pulse" />
                  {t('proFarmer')}
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800/80 z-50 flex items-center justify-around px-2 py-2 shadow-[0_-8px_20px_rgba(0,0,0,0.06)]">
        {visibleItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center py-1.5 px-3 rounded-2xl transition-all relative ${
                isActive 
                  ? 'text-emerald-600 dark:text-emerald-400 font-bold' 
                  : 'text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <item.icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
              <span className="text-[10px] font-medium mt-1 truncate max-w-[60px]">{item.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-0.5" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};

export default Sidebar;
