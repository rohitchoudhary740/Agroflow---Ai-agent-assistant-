
import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Droplets, ChevronLeft, ChevronRight, Info, Plus, Sparkles, CheckCircle2 } from 'lucide-react';
import { CalendarEvent, Language } from '../types';

interface Props {
  events: CalendarEvent[];
  language: Language;
}

const CalendarTab: React.FC<Props> = ({ events, language }) => {
  const [viewDate, setViewDate] = useState(new Date());

  const currentMonth = viewDate.getMonth();
  const currentYear = viewDate.getFullYear();
  const monthName = viewDate.toLocaleString('default', { month: 'long' });

  const handlePrevMonth = () => {
    setViewDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const padding = Array.from({ length: firstDay }, (_, i) => null);

  const getEventsForDay = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && 
           currentMonth === today.getMonth() && 
           currentYear === today.getFullYear();
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/70 dark:border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400">
              <CalendarIcon className="w-4 h-4" />
            </span>
            <h2 className="text-xl md:text-2xl font-heading font-bold text-slate-900 dark:text-white tracking-tight">
              Farm Irrigation Calendar
            </h2>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm mt-1">
            Automated schedule tracking & historical water application log
          </p>
        </div>

        <div className="flex items-center bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl px-3 py-1.5 shadow-sm">
          <button 
            onClick={handlePrevMonth}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
          </button>
          <span className="mx-3 font-heading font-bold text-sm text-slate-800 dark:text-slate-100 min-w-[130px] text-center">
            {monthName} {currentYear}
          </span>
          <button 
            onClick={handleNextMonth}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Calendar Grid */}
        <div className="lg:col-span-2 glass-card-elevated p-5 md:p-7 rounded-[2.5rem] shadow-xl border border-slate-200/80 dark:border-slate-800">
          <div className="grid grid-cols-7 mb-3 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <span key={d} className="text-[10px] font-mono font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest py-1">
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2 md:gap-2.5">
            {[...padding, ...calendarDays].map((day, i) => {
              const dayEvents = day ? getEventsForDay(day) : [];
              const activeToday = day ? isToday(day) : false;
              const hasEvents = dayEvents.length > 0;
              
              return (
                <div 
                  key={i} 
                  className={`min-h-[75px] md:min-h-[105px] p-2.5 rounded-2xl border transition-all duration-200 relative group flex flex-col justify-between ${
                    !day ? 'bg-transparent border-transparent' : 
                    activeToday 
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/80 ring-2 ring-emerald-500/20 shadow-sm' 
                      : hasEvents 
                      ? 'bg-white dark:bg-slate-900 border-blue-200/80 dark:border-blue-900/60 shadow-sm' 
                      : 'bg-white/80 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-800/80 hover:border-emerald-400/50 hover:shadow-sm'
                  }`}
                >
                  {day && (
                    <>
                      <div className="flex justify-between items-start">
                        <span className={`text-xs font-mono font-bold ${
                          activeToday 
                            ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/80 px-1.5 py-0.5 rounded-md' 
                            : 'text-slate-500 dark:text-slate-400'
                        }`}>
                          {day}
                        </span>
                        {activeToday && (
                          <span className="text-[9px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tight">Today</span>
                        )}
                      </div>

                      <div className="mt-1 space-y-1 overflow-hidden">
                        {dayEvents.map(e => (
                          <div 
                            key={e.id} 
                            className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-[9px] p-1 px-1.5 rounded-lg truncate font-bold flex items-center shadow-sm"
                            title={`${e.title} - ${e.time}`}
                          >
                            <Droplets className="w-2.5 h-2.5 mr-1 shrink-0" />
                            <span className="truncate">{e.amount}</span>
                          </div>
                        ))}
                      </div>
                      
                      {!hasEvents && day && (
                        <div className="h-4 opacity-0 group-hover:opacity-100 transition-opacity flex justify-end">
                          <span className="text-[9px] font-mono text-slate-300 dark:text-slate-600">Rest</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Operation Timeline */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-base font-heading font-bold text-slate-900 dark:text-white flex items-center">
              <Clock className="w-4 h-4 mr-2 text-emerald-600 dark:text-emerald-400" /> Planned Operations
            </h3>
            <span className="text-[10px] font-mono text-slate-400 font-bold">
              {events.length} Scheduled
            </span>
          </div>
          
          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1 custom-scrollbar">
            {events.length > 0 ? (
              events.sort((a,b) => a.date.localeCompare(b.date)).map(event => (
                <div key={event.id} className="bg-white/90 dark:bg-slate-900/90 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-start space-x-3.5 rtl:space-x-reverse border-l-4 border-l-emerald-600 transition-all hover:shadow-md">
                  <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 rounded-xl shrink-0">
                    <Droplets className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-slate-900 dark:text-white text-xs md:text-sm leading-tight truncate">{event.title}</h4>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 flex items-center mt-1 font-mono">
                      <CalendarIcon className="w-3 h-3 mr-1" /> {event.date} • {event.time}
                    </p>
                    <div className="mt-2 text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 w-fit px-2.5 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-800/60">
                      Target Volume: {event.amount}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="glass-card p-8 rounded-3xl text-center border-dashed border-2 border-slate-200 dark:border-slate-800">
                <Info className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium leading-relaxed">
                  No scheduled irrigation pulses.<br/>Consult the Analytics roadmap to generate a precision plan.
                </p>
              </div>
            )}
          </div>

          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-[#071d15] p-6 rounded-3xl text-white shadow-xl relative overflow-hidden group border border-slate-800/80">
            <div className="relative z-10 space-y-2">
              <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Autonomous Mesh Sync</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300 opacity-90">
                Scheduled calendar operations sync with your ESP32 gateway to trigger precision solenoid pulses in harmony with the weather forecast.
              </p>
            </div>
            <CalendarIcon className="absolute -bottom-4 -right-4 w-24 h-24 text-white/5 group-hover:scale-110 transition-transform duration-500 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarTab;
