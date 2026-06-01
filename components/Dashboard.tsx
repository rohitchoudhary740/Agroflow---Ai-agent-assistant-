
import React, { useState, useEffect } from 'react';
import { BudgetResult, FarmData, FarmAlert, Language } from '../types';
import { BudgetPieChart, SensorTrendChart } from './Charts';
import AlertCenter from './AlertCenter';
import { 
  AlertCircle, ArrowDown, ArrowUp, CheckCircle2, Droplets, Info, 
  ExternalLink, Globe, Target, Gauge, Waves, History, RefreshCw, 
  Sparkles, TrendingUp, Zap, CloudRain, BarChart3, Activity, 
  TrendingDown, Wind, Thermometer, Cloud, FileText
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
  const [streamDelay, setStreamDelay] = useState(22);

  if (!budget) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6 space-y-6">
        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center">
          <Droplets className="w-10 h-10 text-emerald-300" />
        </div>
        <h2 className="text-2xl font-heading font-bold text-gray-800">No Stream Active</h2>
      </div>
    );
  }

  const currentMoisture = farmData?.soilMoisture || 0;
  const weather = budget.weather || { temp: 0, humidity: 0, forecast: 'Unknown', windSpeed: 0 };
  const docCount = (farmData?.knowledgeBase || []).length;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 relative pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-heading font-bold text-gray-900">Pathway Intelligence Center</h2>
          <div className="flex items-center text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-1">
            <Zap className="w-3 h-3 mr-1" /> Multi-Stream Join: Active (OpenWeatherMap + IoT)
          </div>
        </div>
        <button 
          onClick={onRefresh}
          className="flex items-center space-x-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl shadow-lg text-sm font-bold hover:bg-black transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Sync All Streams</span>
        </button>
      </div>

      <AlertCenter alerts={budget.alerts || []} onAlertClick={onAlertClick} />

      {/* Weather Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-blue-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <CloudRain size={120} />
          </div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-heading font-bold text-blue-900 flex items-center text-sm">
              <CloudRain className="w-4 h-4 mr-2" /> Live Weather (OpenWeatherMap via Pathway)
            </h3>
            <span className="text-[10px] font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full uppercase truncate max-w-[150px]">Station: {farmData?.location || 'Local'}</span>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Humidity</p>
              <div className="text-xl font-bold text-blue-600">{weather.humidity}%</div>
            </div>
            <div className="text-center border-x border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Temp</p>
              <div className="text-xl font-bold text-orange-500">{weather.temp}°C</div>
            </div>
            <div className="text-center border-r border-gray-100">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Wind</p>
              <div className="text-xl font-bold text-gray-700">{weather.windSpeed}km/h</div>
            </div>
            <div className="text-center">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Forecast</p>
              <div className="text-sm font-bold text-emerald-600 flex items-center justify-center h-7">
                <Cloud className="w-3 h-3 mr-1" /> {weather.forecast}
              </div>
            </div>
          </div>
        </div>

        {/* Efficiency Metric */}
        <div className="glass-card p-6 rounded-3xl border border-emerald-100 shadow-sm flex flex-col justify-center text-center">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full w-fit mx-auto mb-2">
             <BarChart3 className="w-6 h-6" />
          </div>
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Irrigation Efficiency</h3>
          <div className="text-3xl font-heading font-bold text-emerald-600">{budget.efficiencyScore}%</div>
          <p className="text-[10px] text-gray-500 mt-2">Drip Method Optimization</p>
        </div>

        {/* Smart Device Valve Toggle */}
        <div className={`glass-card p-6 rounded-3xl border shadow-sm flex flex-col justify-center text-center transition-all ${
          isIrrigating 
            ? 'border-blue-200 bg-blue-50/50 ring-2 ring-blue-500/10' 
            : 'border-slate-100'
        }`}>
          <div className={`p-2.5 rounded-full w-fit mx-auto mb-1 relative ${
            isIrrigating ? 'bg-blue-600 text-white animate-pulse' : 'bg-slate-100 text-slate-500'
          }`}>
            <Waves className="w-5 h-5" />
          </div>
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            {language === 'hi' ? 'स्मार्ट सिंचाई वाल्व' : language === 'he' ? 'שסתום השקיה חכם' : 'Smart Valve Status'}
          </h3>
          <div className={`text-base font-heading font-bold mt-1 ${isIrrigating ? 'text-blue-600' : 'text-slate-600'}`}>
            {isIrrigating 
              ? (language === 'hi' ? 'पानी बह रहा है' : language === 'he' ? 'זרימה פעילה' : 'Flowing Active') 
              : (language === 'hi' ? 'स्टैंडबाय (बंद)' : language === 'he' ? 'שסתום סגור' : 'Standby (Closed)')
            }
          </div>
          <button
            onClick={() => onToggleIrrigation?.(!isIrrigating)}
            className={`mt-3 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all w-full ${
              isIrrigating 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {isIrrigating 
              ? (language === 'hi' ? 'सिंचाई रोकें' : language === 'he' ? 'עצור השקיה' : 'Stop Irrigation') 
              : (language === 'hi' ? 'सिंचाई चालू करें' : language === 'he' ? 'הפעל השקיה' : 'Start Irrigation')
            }
          </button>
        </div>
      </div>

      {/* Main Budget Progress Section */}
      <div className="glass-card p-6 rounded-3xl border border-gray-100 shadow-sm relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="font-heading font-bold text-gray-900 flex items-center text-lg">
              <Gauge className="w-5 h-5 mr-2 text-gray-700" /> Moisture Balance Reasoning
            </h3>
            <p className="text-xs text-gray-500">Cross-referencing sensor data with weather humidity streams</p>
          </div>
          
          <div className="flex-1 max-w-xl w-full">
            <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-widest">
              <span>Sensor: {currentMoisture.toFixed(1)}%</span>
              <span className="text-blue-600">Optimum: {budget.targetMoisture}%</span>
            </div>
            <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden flex relative">
              <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${currentMoisture}%` }} />
              <div className="h-full bg-blue-200 transition-all duration-1000" style={{ width: `${budget.netDeficit}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Unified Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard label="Water Need" value={`${budget.totalWaterNeeded} m³`} sub="Seasonal Target" icon={<Droplets />} color="blue" />
        <MetricCard label="Plant Score" value={`${budget.cropHealth?.score || 85}%`} sub="Current Vigor" icon={<Activity />} color="emerald" />
        <MetricCard label="Pathway Delay" value={`${streamDelay}ms`} sub="Join Latency" icon={<Activity />} color="purple" />
        <MetricCard label="Live Docs" value={`${docCount} Files`} sub="RAG Index" icon={<FileText />} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 rounded-3xl shadow-lg border border-gray-100">
            <h3 className="text-lg font-heading font-bold text-gray-900 flex items-center mb-6">
              <History className="w-5 h-5 mr-2 text-emerald-600" /> Real-Time Moisture Stream
            </h3>
            <SensorTrendChart />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-8 rounded-3xl shadow-xl text-white">
            <h3 className="text-lg font-heading font-bold mb-4 flex items-center"><Sparkles className="mr-2 w-5 h-5 text-emerald-400" /> Multi-Stream Insight</h3>
            <p className="text-sm opacity-90 leading-relaxed mb-6">
              Pathway detected a dynamic shift based on {farmData?.location || 'local'} station data. Current {weather.forecast.toLowerCase()} conditions and {weather.humidity}% humidity require a precisely calculated {budget.totalWaterNeeded} m³ volume to maintain plant turgor.
            </p>
            <div className="flex items-center space-x-3 p-3 bg-white/10 rounded-xl border border-white/5 font-mono text-[10px]">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Joins: ESP32 + OpenWeatherMap API</span>
            </div>
          </div>
          
          <div className="glass-card p-6 rounded-3xl border border-gray-100 shadow-sm">
             <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Top Action</h4>
             <p className="text-sm text-gray-700 font-medium">{budget.recommendations[0]}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string; sub: string; icon: React.ReactNode; color: string; }> = ({ label, value, sub, icon, color }) => {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    purple: 'bg-purple-50 text-purple-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <div className="glass-card p-5 rounded-2xl border border-gray-100 shadow-sm transition-transform hover:-translate-y-1">
      <div className={`p-2 rounded-lg w-fit ${colorClasses[color]} mb-2`}>{icon}</div>
      <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">{label}</h4>
      <div className="text-lg font-heading font-bold text-gray-900">{value}</div>
      <p className="text-[9px] text-gray-400 mt-1 uppercase font-bold">{sub}</p>
    </div>
  );
};

export default Dashboard;
