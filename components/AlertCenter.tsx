
import React from 'react';
import { AlertTriangle, Info, ShieldAlert, ArrowRight, BellRing, Sparkles } from 'lucide-react';
import { FarmAlert } from '../types';

interface Props {
  alerts: FarmAlert[];
  onAlertClick: (alert: FarmAlert) => void;
}

const AlertCenter: React.FC<Props> = ({ alerts = [], onAlertClick }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="space-y-3 mb-6">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center">
          <BellRing className="w-3.5 h-3.5 mr-2 text-rose-500" /> Critical Farm Alerts
        </h3>
        <span className="text-[10px] font-mono font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 px-2.5 py-0.5 rounded-full">
          {alerts.length} Active
        </span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {alerts.map((alert) => {
          const isDanger = alert.type === 'danger';
          const isWarning = alert.type === 'warning';
          
          return (
            <button 
              key={alert.id}
              onClick={() => onAlertClick(alert)}
              className={`text-left relative overflow-hidden p-4 rounded-2xl border flex items-start space-x-3.5 rtl:space-x-reverse shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 group animate-in slide-in-from-top-2 ${
                isDanger
                  ? 'bg-rose-50/90 dark:bg-rose-950/30 border-rose-200/90 dark:border-rose-900/60 hover:border-rose-300 dark:hover:border-rose-700' 
                  : isWarning 
                  ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200/90 dark:border-amber-900/60 hover:border-amber-300 dark:hover:border-amber-700' 
                  : 'bg-blue-50/90 dark:bg-blue-950/30 border-blue-200/90 dark:border-blue-900/60 hover:border-blue-300 dark:hover:border-blue-700'
              }`}
            >
              <div className={`p-2.5 rounded-xl shrink-0 shadow-sm ${
                isDanger 
                  ? 'bg-rose-600 text-white' 
                  : isWarning 
                  ? 'bg-amber-600 text-white' 
                  : 'bg-blue-600 text-white'
              }`}>
                {isDanger ? <ShieldAlert className="w-4 h-4" /> : isWarning ? <AlertTriangle className="w-4 h-4" /> : <Info className="w-4 h-4" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <p className={`text-xs md:text-sm font-bold pr-5 rtl:pr-0 rtl:pl-5 leading-snug ${
                    isDanger 
                      ? 'text-rose-950 dark:text-rose-200' 
                      : isWarning 
                      ? 'text-amber-950 dark:text-amber-200' 
                      : 'text-blue-950 dark:text-blue-200'
                  }`}>
                    {alert.message}
                  </p>
                  <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 whitespace-nowrap ml-2 rtl:ml-0 rtl:mr-2">
                    {alert.timestamp}
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between">
                  <div className="flex items-center text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950/70 border border-emerald-200/60 dark:border-emerald-800/60 px-2 py-0.5 rounded-md group-hover:scale-105 transition-transform">
                    <Sparkles className="w-3 h-3 mr-1 text-emerald-600 dark:text-emerald-400" /> Ask AI to Solve
                  </div>
                  <span className="text-[10px] text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 flex items-center">
                    Action Plan <ArrowRight className="w-3 h-3 ml-1 rtl:rotate-180" />
                  </span>
                </div>
              </div>

              {/* Pulsing indicator for danger */}
              {isDanger && (
                <div className="absolute top-2 right-2 rtl:right-auto rtl:left-2">
                  <span className="flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AlertCenter;
