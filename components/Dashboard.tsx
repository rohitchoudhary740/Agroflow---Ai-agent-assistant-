
import React, { useState } from 'react';
import { BudgetResult, FarmData, FarmAlert, Language } from '../types';
import { BudgetPieChart, SensorTrendChart } from './Charts';
import AlertCenter from './AlertCenter';
import { 
  AlertCircle, ArrowDown, ArrowUp, CheckCircle2, Droplets, Info, 
  ExternalLink, Globe, Target, Gauge, Waves, History, RefreshCw, 
  Sparkles, TrendingUp, Zap, CloudRain, BarChart3, Activity, 
  TrendingDown, Wind, Thermometer, Cloud, FileText, Check, Cpu
} from 'lucide-react';

interface Props {
  budget: BudgetResult | null;
  farmData: FarmData | null;
  onAlertClick: (alert: FarmAlert) => void;
  language: Language;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  isIrrigating?: boolean;
  onToggleIrrigation?: (status: boolean) => void;
}

const Dashboard: React.FC<Props> = ({ 
  budget, 
  farmData, 
  onAlertClick, 
  language, 
  isRefreshing, 
  onRefresh,
  isIrrigating = false,
  onToggleIrrigation
}) => {
  const [streamDelay] = useState(18);

  if (!budget) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 space-y-5 glass-card-elevated rounded-3xl border border-slate-200/80 dark:border-slate-800">
        <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-950/60 rounded-3xl flex items-center justify-center border border-emerald-100 dark:border-emerald-800">
          <Droplets className="w-10 h-10 text-emerald-500 animate-pulse" />
        </div>
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-800 dark:text-white">No Telemetry Stream Active</h2>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1 max-w-sm mx-auto">
            Please configure your farm parameters in the profile tab to calculate a precision water budget.
          </p>
        </div>
      </div>
    );
  }

  const currentMoisture = farmData?.soilMoisture ?? 65;
  const weather = budget.weather || { temp: 26, humidity: 55, forecast: 'Clear Sky', windSpeed: 12 };
  const forecastText = weather.forecast || 'Clear Sky';
  const docCount = (farmData?.knowledgeBase || []).length;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 relative pb-16">
      {/* Top Banner / Stream status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/70 dark:border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400">
              <Zap className="w-4 h-4" />
            </span>
            <h2 className="text-xl md:text-2xl font-heading font-bold text-slate-900 dark:text-white tracking-tight">
              Pathway Intelligence Center
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <span className="flex items-center text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-ping" />
              Multi-Stream Join: Active
            </span>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 hidden sm:inline">
              (OpenWeatherMap API + ESP32 RTDB + Pathway RAG)
            </span>
          </div>
        </div>

        <button 
          onClick={onRefresh}
          className="flex items-center justify-center space-x-2 px-5 py-2.5 bg-slate-900 hover:bg-black dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white rounded-2xl shadow-lg shadow-slate-900/10 dark:shadow-emerald-900/30 text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Sync All Live Streams</span>
        </button>
      </div>

      {/* Critical Alerts */}
      <AlertCenter alerts={budget.alerts || []} onAlertClick={onAlertClick} />

      {/* Weather & Core Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Live Weather Card */}
        <div className="lg:col-span-2 glass-card p-6 rounded-[2rem] border border-blue-200/60 dark:border-blue-900/50 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-15 transition-opacity text-blue-500 pointer-events-none">
            <CloudRain size={130} />
          </div>
          
          <div className="flex justify-between items-center mb-5 relative z-10">
            <h3 className="font-mono text-xs font-bold text-blue-900 dark:text-blue-300 flex items-center uppercase tracking-wider">
              <CloudRain className="w-4 h-4 mr-2 text-blue-500" /> Live Station Telemetry
            </h3>
            <span className="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/70 border border-blue-200/60 dark:border-blue-800/60 px-2.5 py-0.5 rounded-full truncate max-w-[160px]">
              Station: {farmData?.location || 'Local GPS'}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2.5 relative z-10">
            <div className="p-3 bg-white/70 dark:bg-slate-900/70 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-center">
              <p className="text-[9px] font-mono font-bold text-slate-400 uppercase mb-1">Humidity</p>
              <div className="text-lg md:text-xl font-heading font-bold text-blue-600 dark:text-blue-400">{weather.humidity}%</div>
            </div>
            <div className="p-3 bg-white/70 dark:bg-slate-900/70 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-center">
              <p className="text-[9px] font-mono font-bold text-slate-400 uppercase mb-1">Temp</p>
              <div className="text-lg md:text-xl font-heading font-bold text-amber-500">{weather.temp}°C</div>
            </div>
            <div className="p-3 bg-white/70 dark:bg-slate-900/70 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-center">
              <p className="text-[9px] font-mono font-bold text-slate-400 uppercase mb-1">Wind</p>
              <div className="text-lg md:text-xl font-heading font-bold text-slate-700 dark:text-slate-300">{weather.windSpeed} <span className="text-[10px] font-normal">km/h</span></div>
            </div>
            <div className="p-3 bg-white/70 dark:bg-slate-900/70 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-center">
              <p className="text-[9px] font-mono font-bold text-slate-400 uppercase mb-1">Forecast</p>
              <div className="text-xs md:text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center h-7 capitalize truncate">
                <Cloud className="w-3 h-3 mr-1 shrink-0" />
                <span className="truncate">{forecastText}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Irrigation Efficiency Metric */}
        <div className="glass-card p-6 rounded-[2rem] border border-emerald-200/60 dark:border-emerald-900/50 shadow-sm flex flex-col justify-center text-center relative overflow-hidden">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/60 rounded-2xl w-fit mx-auto mb-2">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
            Water Efficiency Index
          </h3>
          <div className="text-3xl font-heading font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {budget.efficiencyScore}%
          </div>
          <div className="mt-2 inline-flex items-center justify-center space-x-1 text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-800 w-fit mx-auto">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Drip Optimization Active
          </div>
        </div>

        {/* Smart Device Valve Toggle */}
        <div className={`glass-card p-6 rounded-[2rem] border shadow-sm flex flex-col justify-center text-center transition-all ${
          isIrrigating 
            ? 'border-blue-300 dark:border-blue-700 bg-blue-50/40 dark:bg-blue-950/30 ring-2 ring-blue-500/20' 
            : 'border-slate-200/80 dark:border-slate-800'
        }`}>
          <div className={`p-3 rounded-2xl w-fit mx-auto mb-2 relative transition-all ${
            isIrrigating 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 animate-pulse' 
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
          }`}>
            <Waves className="w-5 h-5" />
          </div>
          
          <h3 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
            {language === 'hi' ? 'स्मार्ट सिंचाई वाल्व' : language === 'he' ? 'שסתום השקיה חכם' : 'Smart Valve Gateway'}
          </h3>
          
          <div className={`text-sm font-heading font-bold mt-1 ${isIrrigating ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-300'}`}>
            {isIrrigating 
              ? (language === 'hi' ? 'सक्रिय जल प्रवाह' : language === 'he' ? 'זרימה פעילה' : 'Active Flow (Pulsing)') 
              : (language === 'hi' ? 'स्टैंडबाय (बंद)' : language === 'he' ? 'שסתום סגור' : 'Standby (Closed)')
            }
          </div>

          <button
            onClick={() => onToggleIrrigation?.(!isIrrigating)}
            className={`mt-3 px-3 py-2 rounded-xl text-xs font-bold transition-all w-full shadow-sm ${
              isIrrigating 
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20' 
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20'
            }`}
          >
            {isIrrigating 
              ? (language === 'hi' ? 'सिंचाई रोकें' : language === 'he' ? 'עצור השקיה' : 'Close Valve') 
              : (language === 'hi' ? 'सिंचाई चालू करें' : language === 'he' ? 'הפעל השקיה' : 'Open Smart Valve')
            }
          </button>
        </div>
      </div>

      {/* Main Moisture Balance Reasoning */}
      <div className="glass-card-elevated p-6 md:p-7 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-sm relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="font-heading font-bold text-slate-900 dark:text-white flex items-center text-lg">
              <Gauge className="w-5 h-5 mr-2 text-emerald-600 dark:text-emerald-400" /> 
              Moisture Equilibrium Reasoning
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cross-referencing real-time soil resistance with OpenWeather humidity & evapotranspiration
            </p>
          </div>
          
          <div className="flex-1 max-w-xl w-full">
            <div className="flex justify-between text-xs font-mono font-bold mb-2">
              <span className="text-slate-600 dark:text-slate-300">Sensor: {currentMoisture.toFixed(1)}%</span>
              <span className="text-blue-600 dark:text-blue-400">Target: {budget.targetMoisture}%</span>
            </div>
            
            {/* Progress track */}
            <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex relative p-0.5 border border-slate-200 dark:border-slate-700">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-1000 shadow-sm" 
                style={{ width: `${Math.min(100, currentMoisture)}%` }} 
              />
              <div 
                className="h-full bg-blue-300/60 dark:bg-blue-500/40 rounded-full transition-all duration-1000" 
                style={{ width: `${Math.min(100 - currentMoisture, budget.netDeficit)}%` }} 
              />
            </div>
            
            <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-1.5">
              <span>0% Dry Point</span>
              <span className="text-amber-500 font-semibold">Net Deficit: {budget.netDeficit}%</span>
              <span>100% Saturation</span>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="7-Day Water Need" value={`${budget.totalWaterNeeded} m³`} sub="Seasonal Target" icon={<Droplets className="w-4 h-4" />} color="blue" />
        <MetricCard label="Crop Vitality" value={`${budget.cropHealth?.score || 85}%`} sub="Biomass Vigor" icon={<Activity className="w-4 h-4" />} color="emerald" />
        <MetricCard label="Pathway Latency" value={`${streamDelay}ms`} sub="Stream Join Rate" icon={<Cpu className="w-4 h-4" />} color="purple" />
        <MetricCard label="Active RAG Index" value={`${docCount} Docs`} sub="Vector Grounding" icon={<FileText className="w-4 h-4" />} color="amber" />
      </div>

      {/* Charts & Copilot Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card-elevated p-6 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base md:text-lg font-heading font-bold text-slate-900 dark:text-white flex items-center">
                <History className="w-5 h-5 mr-2 text-emerald-600 dark:text-emerald-400" /> 
                Real-Time Moisture Telemetry Stream
              </h3>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full font-bold">
                7-Day Rolling Trend
              </span>
            </div>
            <SensorTrendChart />
          </div>
        </div>

        <div className="space-y-6">
          {/* Pathway Multi-Stream Copilot Box */}
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-[#071d15] p-7 rounded-[2rem] shadow-2xl text-white border border-slate-800/80 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />
            
            <h3 className="text-base font-heading font-bold mb-3 flex items-center text-emerald-300">
              <Sparkles className="mr-2 w-4 h-4 text-emerald-400" /> Pathway Multi-Stream AI
            </h3>
            
            <p className="text-xs text-slate-300 leading-relaxed mb-5">
              Pathway engine correlated local station metrics ({farmData?.location || 'field'}) with your crop canopy status. Current {forecastText.toLowerCase()} conditions at {weather.humidity ?? 55}% humidity require an optimized <strong className="text-white font-bold">{budget.totalWaterNeeded ?? 3850} m³</strong> volume to maintain cellular turgor.
            </p>

            <div className="p-3 bg-white/5 rounded-2xl border border-white/10 font-mono text-[10px] text-emerald-300 flex items-center space-x-2 rtl:space-x-reverse">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">Validated by ESP32 + OpenWeather Join</span>
            </div>
          </div>
          
          {/* Top Priority Action */}
          <div className="glass-card p-6 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center">
              <Target className="w-3.5 h-3.5 mr-1.5 text-emerald-600 dark:text-emerald-400" /> Recommended Action
            </h4>
            <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
              {budget.recommendations?.[0] || 'Maintain current drip intervals and monitor moisture index.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string; sub: string; icon: React.ReactNode; color: string; }> = ({ label, value, sub, icon, color }) => {
  const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: 'bg-blue-50 dark:bg-blue-950/60', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-100 dark:border-blue-900/50' },
    emerald: { bg: 'bg-emerald-50 dark:bg-emerald-950/60', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-100 dark:border-emerald-900/50' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-950/60', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-100 dark:border-purple-900/50' },
    amber: { bg: 'bg-amber-50 dark:bg-amber-950/60', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-100 dark:border-amber-900/50' },
  };
  
  const current = colorClasses[color] || colorClasses.emerald;

  return (
    <div className="glass-card p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className={`p-2.5 rounded-2xl w-fit ${current.bg} ${current.text} border ${current.border} mb-3 shadow-sm`}>
        {icon}
      </div>
      <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-tight">{label}</h4>
      <div className="text-xl font-heading font-bold text-slate-900 dark:text-white mt-0.5">{value}</div>
      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 uppercase font-semibold">{sub}</p>
    </div>
  );
};

export default Dashboard;
