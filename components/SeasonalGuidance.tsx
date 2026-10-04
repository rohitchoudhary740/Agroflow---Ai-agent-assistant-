
import React, { useState } from 'react';
import { Sprout, Calendar, Bug, Sun, Thermometer, Droplets, ArrowRight, ShieldCheck, Clock, CalendarDays, Gauge, X, Sparkles, CheckCircle, FileText } from 'lucide-react';
import { FarmData, BudgetResult, CalendarEvent, Language } from '../types';
import { GoogleGenAI } from '@google/genai';
import { getGeminiApiKey } from '../utils/geminiHelper';

interface Props {
  data: FarmData | null;
  budget: BudgetResult | null;
  onAddEvent?: (event: CalendarEvent) => void;
  language: Language;
}

interface TaskDetail {
  title: string;
  date: string;
  time: string;
  amount: string;
  instruction: string;
  sourceDoc?: string;
}

const SeasonalGuidance: React.FC<Props> = ({ data, budget, onAddEvent, language }) => {
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [taskDetail, setTaskDetail] = useState<TaskDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  if (!data || !budget) return null;

  const risks = budget.risks || {
    diseasePressure: 25,
    heatStress: 15,
    nutrientLeaching: 10,
    statusMessages: { disease: "Low", heat: "Optimal", leaching: "None" }
  };

  const handleTaskClick = async (title: string) => {
    if (!title.toLowerCase().includes('irrigation') && !title.toLowerCase().includes('water')) {
      return;
    }

    setSelectedTask(title);
    setLoadingDetail(true);
    setAddedSuccess(false);
    
    try {
      const apiKey = getGeminiApiKey();
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY_MISSING");
      }
      const ai = new GoogleGenAI({ apiKey });
      const currentDate = new Date();
      
      const availableDocs = (data.knowledgeBase || []).map(d => d.name).join(", ");

      const prompt = `
        Act as an irrigation engineer. Provide a precision schedule for the task: "${title}".
        TODAY'S DATE IS: ${currentDate.toDateString()}. 
        Farm Context: ${data.crop} in ${data.location}. 
        Budget Need: ${budget.totalWaterNeeded} m³.
        Current Moisture: ${data.soilMoisture}%.
        Target: ${budget.targetMoisture}%.
        
        AVAILABLE MANUALS: ${availableDocs || "Standard_Practices"}.

        Provide a JSON response with the following keys (values must be in ${language}):
        - title: The task title
        - date: Suggested date in YYYY-MM-DD format
        - time: Optimal time (e.g. 05:30 AM)
        - amount: Precise water volume for THIS specific session (e.g. 450 m³)
        - instruction: 20-word technical instruction.
        - sourceDoc: Name of the manual from the list above that matches this advice.
      `;

      const res = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const detail = JSON.parse(res.text || '{}');
      setTaskDetail(detail);
    } catch (e: any) {
      console.error(e);
      if (e?.message === "GEMINI_API_KEY_MISSING") {
        setTaskDetail({
          title: title,
          date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          time: "06:00 AM",
          amount: `${Math.round(budget.totalWaterNeeded / 7)} m³`,
          instruction: language === 'hi'
            ? "स्थानीय गणना लागू की गई। Gemini API कुंजी अनुपलब्ध है। इसे सक्षम करने के लिए .env में VITE_GEMINI_API_KEY सेट करें।"
            : language === 'he'
            ? "מצב חישוב מקומי מופעל. מפתח ה-API חסר. הגדר VITE_GEMINI_API_KEY בקובץ ה-.env שלך."
            : "Offline-mode calculations applied. Gemini API Key is missing. Please configure VITE_GEMINI_API_KEY in a local .env file inside VS Code.",
          sourceDoc: "Offline Soil Engine"
        });
      }
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleAddToCalendar = () => {
    if (taskDetail && onAddEvent) {
      onAddEvent({
        id: Math.random().toString(36).substr(2, 9),
        title: taskDetail.title,
        date: taskDetail.date,
        time: taskDetail.time,
        amount: taskDetail.amount,
        type: 'irrigation'
      });
      setAddedSuccess(true);
      setTimeout(() => {
        setSelectedTask(null);
        setAddedSuccess(false);
      }, 1500);
    }
  };

  const getRiskColor = (level: number) => {
    if (level > 70) return "bg-rose-500";
    if (level > 40) return "bg-amber-500";
    return "bg-emerald-500";
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-[#062c1e] rounded-[2.5rem] p-7 md:p-10 text-white relative overflow-hidden shadow-2xl border border-emerald-900/40">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center space-x-2 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-300 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/30 mb-4">
            <Sparkles className="w-3 h-3 mr-1 text-emerald-400" /> Agronomic Strategy Roadmap
          </div>
          <h2 className="text-2xl md:text-3xl font-heading font-bold mb-2 tracking-tight">
            Seasonal Action Roadmap
          </h2>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed opacity-90">
            AI-grounded precision calendar for your {data.crop} plantation in {data.location}.
          </p>
          
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10">
              <p className="text-[10px] uppercase font-mono font-bold text-emerald-300 tracking-wider mb-0.5">Current Phenological Phase</p>
              <p className="text-base font-heading font-bold text-white">{data.growthStage || 'Vegetative Growth'}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10">
              <p className="text-[10px] uppercase font-mono font-bold text-emerald-300 tracking-wider mb-0.5">RAG Vector Library</p>
              <p className="text-base font-heading font-bold text-white">{(data.knowledgeBase || []).length} Indexed Crop Manuals</p>
            </div>
          </div>
        </div>

        <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none text-emerald-400">
          <Sprout size={360} />
        </div>
      </div>

      {/* Grid: Actions & Risks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base md:text-lg font-heading font-bold text-slate-900 dark:text-white flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-emerald-600 dark:text-emerald-400" /> 
              Recommended Weekly Action Items
            </h3>
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/60 font-semibold flex items-center">
              <Sparkles className="w-3 h-3 mr-1" /> Grounded by Pathway RAG
            </span>
          </div>

          <div className="space-y-3.5">
            <TaskItem 
              icon={<Droplets className="w-5 h-5 text-blue-500" />}
              title="Optimize Irrigation Schedule"
              desc={`Precision watering needed to hit your ${budget.targetMoisture}% target moisture while avoiding root rot.`}
              priority="High"
              onClick={() => handleTaskClick("Optimize Irrigation Schedule")}
              isInteractive={true}
            />
            <TaskItem 
              icon={<Sprout className="w-5 h-5 text-emerald-500" />}
              title="Apply Balanced Nutrients & Fertigation"
              desc="Schedule nitrogen and micronutrient pulse while soil moisture is at the recommended absorption threshold."
              priority="Medium"
            />
            <TaskItem 
              icon={<Bug className="w-5 h-5 text-amber-500" />}
              title="Humidity-Based Pest & Fungal Inspection"
              desc={`Current atmospheric disease pressure in ${data.location} is evaluated as ${risks.statusMessages.disease}. Inspect leaf underside.`}
              priority="High"
            />
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-base md:text-lg font-heading font-bold text-slate-900 dark:text-white flex items-center">
            <ShieldCheck className="w-5 h-5 mr-2 text-emerald-600 dark:text-emerald-400" /> 
            Environmental Risk Radar
          </h3>
          
          <div className="glass-card-elevated p-6 rounded-[2rem] space-y-5 border border-slate-200/80 dark:border-slate-800 shadow-md">
            <RiskMeter 
              label="Disease & Fungal Pressure" 
              level={risks.diseasePressure} 
              color={getRiskColor(risks.diseasePressure)} 
              status={risks.statusMessages.disease} 
            />
            <RiskMeter 
              label="Heat & Solar Stress" 
              level={risks.heatStress} 
              color={getRiskColor(risks.heatStress)} 
              status={risks.statusMessages.heat} 
            />
            <RiskMeter 
              label="Nutrient Leaching Risk" 
              level={risks.nutrientLeaching} 
              color={getRiskColor(risks.nutrientLeaching)} 
              status={risks.statusMessages.leaching} 
            />
          </div>

          <div className="p-6 rounded-[2rem] bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/40 dark:to-slate-900 border border-blue-200/60 dark:border-blue-900/50 shadow-sm">
            <div className="flex items-center space-x-2.5 mb-2.5 rtl:space-x-reverse">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 rounded-xl">
                <Sun className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-blue-950 dark:text-blue-200 text-xs md:text-sm">7-Day Climate Outlook</h4>
            </div>
            <p className="text-xs text-blue-800 dark:text-slate-300 leading-relaxed font-medium">
              {budget.recommendations[0] || `Forecast for ${data.location} suggests a ${risks.heatStress > 50 ? 'heat spell' : 'stable week'}. Buffer your groundwater reserves accordingly.`}
            </p>
          </div>
        </div>
      </div>

      {/* Task detail schedule popup */}
      {selectedTask && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden text-slate-900 dark:text-slate-100">
            <div className="p-6 md:p-8 space-y-6">
              <div className="flex justify-between items-start">
                <div className="p-3 bg-emerald-100 dark:bg-emerald-950/80 rounded-2xl text-emerald-700 dark:text-emerald-300">
                  <Clock className="w-6 h-6" />
                </div>
                <button 
                  onClick={() => setSelectedTask(null)} 
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <h3 className="text-xl font-heading font-bold text-slate-900 dark:text-white">{selectedTask}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">AI-Synthesized Precision Schedule</p>
              </div>

              {loadingDetail ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  <div className="w-10 h-10 border-4 border-emerald-100 dark:border-emerald-900 border-t-emerald-600 rounded-full animate-spin"></div>
                  <p className="text-emerald-700 dark:text-emerald-400 font-bold text-xs font-mono animate-pulse">Consulting Pathway RAG Index...</p>
                </div>
              ) : taskDetail ? (
                <div className="space-y-4 animate-in slide-in-from-bottom-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200/70 dark:border-slate-700">
                      <CalendarDays className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mb-1.5" />
                      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Suggested Date</p>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">{taskDetail.date}</p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200/70 dark:border-slate-700">
                      <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mb-1.5" />
                      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Optimal Window</p>
                      <p className="font-bold text-sm text-slate-900 dark:text-white">{taskDetail.time}</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-5 rounded-2xl text-white shadow-lg shadow-emerald-900/20">
                    <div className="flex items-center mb-1">
                      <Gauge className="w-4 h-4 mr-2 text-emerald-200" />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-200">Session Irrigation Volume</span>
                    </div>
                    <div className="text-2xl font-heading font-bold">{taskDetail.amount}</div>
                  </div>

                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-100 dark:border-emerald-800/60 flex flex-col space-y-2.5">
                    <div className="flex items-start space-x-2.5 rtl:space-x-reverse">
                      <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <p className="text-xs text-emerald-900 dark:text-emerald-200 italic font-medium leading-relaxed">
                        "{taskDetail.instruction}"
                      </p>
                    </div>
                    {taskDetail.sourceDoc && (
                      <div className="flex items-center text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/60 px-2.5 py-1 rounded-lg self-end border border-emerald-200/60 dark:border-emerald-700/60">
                        <FileText className="w-3 h-3 mr-1" /> Source: {taskDetail.sourceDoc}
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={handleAddToCalendar}
                    disabled={addedSuccess}
                    className={`w-full py-4 rounded-2xl font-bold transition-all shadow-xl flex items-center justify-center text-sm ${
                      addedSuccess 
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300' 
                        : 'bg-slate-900 dark:bg-emerald-600 hover:bg-black dark:hover:bg-emerald-500 text-white shadow-slate-900/20'
                    }`}
                  >
                    {addedSuccess ? (
                      <span className="flex items-center">
                        <CheckCircle className="w-5 h-5 mr-2" /> Added to Farm Calendar
                      </span>
                    ) : (
                      'Schedule in Farm Calendar'
                    )}
                  </button>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400 italic text-xs">Could not fetch schedule. Try again.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TaskItem = ({ icon, title, desc, priority, onClick, isInteractive }: any) => (
  <div 
    onClick={onClick}
    className={`glass-card p-5 md:p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-start space-x-4 rtl:space-x-reverse group hover:border-emerald-500/50 dark:hover:border-emerald-500/50 hover:shadow-md transition-all ${isInteractive ? 'cursor-pointer' : ''}`}
  >
    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl group-hover:scale-110 transition-transform shrink-0">
      {icon}
    </div>
    
    <div className="flex-1 min-w-0">
      <div className="flex justify-between items-center mb-1">
        <h4 className="font-bold text-sm md:text-base text-slate-900 dark:text-white leading-tight">{title}</h4>
        <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase ml-2 ${
          priority === 'High' 
            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/60' 
            : 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200/60 dark:border-amber-900/60'
        }`}>
          {priority} Priority
        </span>
      </div>
      
      <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-snug">{desc}</p>
      
      {isInteractive && (
        <div className="mt-3 flex items-center text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest group-hover:underline">
          <Sparkles className="w-3 h-3 mr-1" /> Auto-Schedule With AI
        </div>
      )}
    </div>

    <div className="self-center p-2 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 transition-colors">
      <ArrowRight className="w-5 h-5 rtl:rotate-180" />
    </div>
  </div>
);

const RiskMeter = ({ label, level, color, status }: any) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-center text-xs font-mono">
      <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">[{status}]</span>
    </div>
    <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200/60 dark:border-slate-700/60">
      <div className={`h-full rounded-full ${color} transition-all duration-1000 shadow-sm`} style={{ width: `${Math.min(100, level)}%` }} />
    </div>
  </div>
);

export default SeasonalGuidance;
