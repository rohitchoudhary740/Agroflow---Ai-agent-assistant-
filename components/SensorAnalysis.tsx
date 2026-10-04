
import React, { useState, useEffect, useRef } from 'react';
import { SensorTrendChart } from './Charts';
import { 
  Activity, Droplets, Waves, CloudRain, ShieldCheck, AlertTriangle, Cpu, Terminal, 
  RefreshCw, CheckCircle2, Copy, Wifi, Database, Heart, Thermometer, FlaskConical, 
  Zap, X, Camera, Scan, Sparkles, Loader2, Check 
} from 'lucide-react';
import { FarmData, CropHealth, Language, GrowthStage } from '../types';
import { analyzeGrowthStage } from '../services/gemini';

interface Props {
  data: FarmData | null;
  health?: CropHealth;
  language: Language;
  isLive?: boolean;
  onUpdateStage?: (stage: GrowthStage) => void;
}

const SensorAnalysis: React.FC<Props> = ({ data, health, language, isLive, onUpdateStage }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [packets, setPackets] = useState<{ id: string; time: string; payload: string; status: string }[]>([]);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setShowCamera(false);
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || !data) return;
    
    setIsAnalyzing(true);
    const context = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context?.drawImage(videoRef.current, 0, 0);
    
    const imageB64 = canvasRef.current.toDataURL('image/jpeg').split(',')[1];
    
    try {
      const result = await analyzeGrowthStage(imageB64, data.crop);
      if (onUpdateStage) onUpdateStage(result.stage);
      
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
      setShowCamera(false);
    } catch (err) {
      console.error("Analysis failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      let payload = '';
      if (isLive && data?.firebase) {
        const min = data.firebase.minMoisture || 40;
        const max = data.firebase.maxMoisture || 70;
        const rawEstimate = (data.soilMoisture / 100) * (max - min) + min;
        payload = `{"raw": ${rawEstimate.toFixed(1)}, "pct": "${data.soilMoisture.toFixed(1)}%"}`;
      } else {
        payload = `{"moisture": "${(Math.random() * 10 + 40).toFixed(1)}%"}`;
      }

      const newPacket = {
        id: isLive ? 'ESP32_NODE_01' : `0x${Math.floor(Math.random() * 16777215).toString(16).toUpperCase()}`,
        time: new Date().toLocaleTimeString(),
        payload,
        status: 'SUCCESS'
      };
      setPackets(prev => [newPacket, ...prev].slice(0, 5));
    }, isLive ? 3000 : 5000);
    return () => clearInterval(interval);
  }, [isLive, data?.soilMoisture, data?.firebase]);

  const stages: GrowthStage[] = ['Germination', 'Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Maturity', 'Harvest'];
  const currentStageIndex = stages.indexOf(health?.growthStage || 'Vegetative');

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200/70 dark:border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400">
              <Activity className="w-4 h-4" />
            </span>
            <h2 className="text-xl md:text-2xl font-heading font-bold text-slate-900 dark:text-white tracking-tight">
              Crop Telemetry & Sensor Mesh
            </h2>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm mt-1">
            Real-time IoT nodes & AI multimodal crop phase tracking
          </p>
        </div>

        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <button 
            onClick={startCamera}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white shadow-lg shadow-blue-500/20 font-bold text-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Camera className="w-4 h-4" />
            <span>Growth Lens Scanner</span>
          </button>
          <button 
            onClick={() => {
              setIsSyncing(true);
              setTimeout(() => setIsSyncing(false), 800);
            }}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs transition-all shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Sync Mesh</span>
          </button>
        </div>
      </div>

      {/* Biological Phase Tracker */}
      <div className="glass-card-elevated p-6 md:p-8 rounded-[2.5rem] border border-slate-200/80 dark:border-slate-800 shadow-xl overflow-hidden relative">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest flex items-center">
            <Scan className="w-4 h-4 mr-2" /> Biological Phase Progression
          </h3>
          <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Phase {currentStageIndex + 1} of {stages.length}: {health?.growthStage || 'Vegetative'}
          </span>
        </div>

        <div className="relative pt-2 pb-6 px-2">
          {/* Background track */}
          <div className="absolute top-1/2 left-4 right-4 h-1.5 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 rounded-full" />
          {/* Active progress */}
          <div 
            className="absolute top-1/2 left-4 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-400 -translate-y-1/2 rounded-full transition-all duration-1000 shadow-sm" 
            style={{ width: `calc(${(currentStageIndex / (stages.length - 1)) * 100}% - 2rem)` }} 
          />
          
          <div className="relative flex justify-between">
            {stages.map((s, i) => {
              const isPast = i < currentStageIndex;
              const isCurrent = i === currentStageIndex;

              return (
                <div key={s} className="flex flex-col items-center group cursor-default">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center z-10 transition-all ${
                    isCurrent 
                      ? 'bg-emerald-500 text-white ring-4 ring-emerald-100 dark:ring-emerald-950/80 shadow-lg shadow-emerald-500/30 scale-125' 
                      : isPast
                      ? 'bg-emerald-600 text-white scale-100'
                      : 'bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 text-slate-400'
                  }`}>
                    {isPast ? (
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    ) : (
                      <span className="text-[9px] font-bold">{i + 1}</span>
                    )}
                  </div>
                  
                  <span className={`mt-3 text-[10px] font-mono tracking-tight font-bold transition-all text-center ${
                    isCurrent 
                      ? 'text-emerald-600 dark:text-emerald-400 scale-105' 
                      : isPast
                      ? 'text-slate-600 dark:text-slate-300'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}>
                    {s}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Vitality & Telemetry KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Vitality Gauge Card */}
        <div className="md:col-span-1 glass-card p-6 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-lg relative overflow-hidden flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest mb-4 flex items-center">
              <Heart className="w-4 h-4 mr-2 text-rose-500" /> Overall Plant Vitality
            </h3>
            
            <div className="flex flex-col items-center justify-center py-3">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle 
                    cx="72" cy="72" r="62" 
                    stroke="currentColor" 
                    strokeWidth="12" 
                    fill="transparent" 
                    className="text-slate-100 dark:text-slate-800" 
                  />
                  <circle 
                    cx="72" cy="72" r="62" 
                    stroke="currentColor" 
                    strokeWidth="12" 
                    fill="transparent" 
                    strokeDasharray={389.5} 
                    strokeDashoffset={389.5 - (389.5 * (health?.score || 85)) / 100} 
                    strokeLinecap="round" 
                    className="text-emerald-500 transition-all duration-1000" 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-heading font-bold text-slate-900 dark:text-white">
                    {health?.score || 85}%
                  </span>
                  <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    {health?.status || 'Optimal'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center font-medium mt-2">
            Multispectral index indicates strong chloroplast activity.
          </p>
        </div>

        {/* 4 Health Telemetry Cards */}
        <div className="md:col-span-2 glass-card p-6 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-lg grid grid-cols-2 gap-4">
          <HealthMetric 
            icon={<Zap className="w-4 h-4 text-amber-500"/>} 
            label="NDVI Index" 
            value={health?.metrics?.ndvi?.toFixed(2) || '0.74'} 
            trend="Photosynthetic Normal" 
            trendColor="text-emerald-600 dark:text-emerald-400"
          />
          <HealthMetric 
            icon={<Thermometer className="w-4 h-4 text-blue-500"/>} 
            label="Biomass Accumulation" 
            value={`${health?.biomassIndex || 62}%`} 
            trend="Active Canopy Density" 
            trendColor="text-blue-600 dark:text-blue-400"
          />
          <HealthMetric 
            icon={<FlaskConical className="w-4 h-4 text-purple-500"/>} 
            label="Soil Acidity (pH)" 
            value={health?.metrics?.soilPh?.toFixed(1) || '6.8'} 
            trend="Neutral Buffer Zone" 
            trendColor="text-purple-600 dark:text-purple-400"
          />
          <HealthMetric 
            icon={<Droplets className="w-4 h-4 text-emerald-500"/>} 
            label="Moisture Saturation" 
            value={`${data?.soilMoisture?.toFixed(1) || 45}%`} 
            trend={isLive ? 'LIVE RTDB STREAM' : 'Balanced'} 
            trendColor={isLive ? 'text-emerald-600 dark:text-emerald-400 animate-pulse' : 'text-emerald-600'}
          />
        </div>
      </div>

      {/* Camera HUD Modal */}
      {showCamera && (
        <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="relative w-full max-w-lg aspect-[3/4] overflow-hidden bg-slate-950 rounded-[2.5rem] shadow-2xl border border-slate-700/80">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            
            {/* Cyberpunk HUD Frame */}
            <div className="absolute inset-0 pointer-events-none border-2 border-emerald-500/40 m-6 rounded-3xl">
              <div className="absolute top-1/2 left-0 w-full h-px bg-emerald-400/20" />
              <div className="absolute top-0 left-1/2 w-px h-full bg-emerald-400/20" />
              <div className="absolute top-3 left-3 text-[10px] font-mono text-emerald-400 uppercase tracking-widest bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-emerald-500/30">
                Gemini Vision Agronomy HUD
              </div>
            </div>

            {/* Bottom Shutter & Controls */}
            <div className="absolute bottom-6 left-0 w-full flex justify-between items-center px-8 z-20">
              <button 
                onClick={() => {
                  const stream = videoRef.current?.srcObject as MediaStream;
                  stream?.getTracks().forEach(t => t.stop());
                  setShowCamera(false);
                }} 
                className="p-3.5 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <button 
                onClick={captureAndAnalyze}
                disabled={isAnalyzing}
                className="w-18 h-18 bg-emerald-500 hover:bg-emerald-400 rounded-full border-4 border-white shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all p-4"
              >
                {isAnalyzing ? (
                  <Loader2 className="w-7 h-7 text-white animate-spin" />
                ) : (
                  <div className="w-8 h-8 rounded-full border-2 border-white/80" />
                )}
              </button>

              <div className="w-12" />
            </div>

            {isAnalyzing && (
              <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex flex-col items-center justify-center text-white p-8 text-center z-30">
                <Sparkles className="w-12 h-12 text-emerald-400 mb-4 animate-bounce" />
                <h3 className="text-lg font-heading font-bold">Scanning Crop Morphology</h3>
                <p className="text-xs text-slate-300 mt-2 max-w-xs">
                  Gemini vision model is identifying growth stage, leaf curvature, and turgor pressure...
                </p>
              </div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      {/* Charts & Console */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2">
          <div className="glass-card-elevated p-6 rounded-[2rem] shadow-lg border border-slate-200/80 dark:border-slate-800">
            <h3 className="font-heading font-bold text-slate-900 dark:text-white flex items-center mb-6">
              <Activity className="w-5 h-5 mr-2 text-emerald-600 dark:text-emerald-400" />
              Sensor Telemetry Stream
            </h3>
            <SensorTrendChart />
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6 rounded-[2rem] shadow-lg border border-slate-200/80 dark:border-slate-800 h-fit">
            <h3 className="font-heading font-bold text-slate-900 dark:text-white mb-5 flex items-center">
              <Terminal className="w-5 h-5 mr-2 text-emerald-600 dark:text-emerald-400" />
              Mesh Telemetry Log
            </h3>
            
            <div className="space-y-3 font-mono text-[11px]">
              <LogItem 
                time="VISION" 
                msg={health?.growthStage ? `Stage Identified: ${health.growthStage}` : "Awaiting Camera Scan..."} 
                color="emerald" 
              />
              <LogItem 
                time="NODE" 
                msg={isLive ? "Firebase ESP32 Stream Active" : "Local Mock Simulation Active"} 
                color={isLive ? "emerald" : "amber"} 
              />
              <LogItem 
                time="PATHWAY" 
                msg="Vector RAG Indexing: Complete" 
              />
              {packets.slice(0, 3).map((p, idx) => (
                <LogItem 
                  key={idx} 
                  time={p.id} 
                  msg={p.payload} 
                  color="slate" 
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const HealthMetric = ({ icon, label, value, trend, trendColor }: any) => (
  <div className="bg-slate-50/70 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800 flex flex-col justify-between">
    <div className="flex items-center space-x-2 mb-2 rtl:space-x-reverse">
      <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200/60 dark:border-slate-700/60 shrink-0">
        {icon}
      </div>
      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-tight truncate">{label}</span>
    </div>
    <div className="text-xl font-heading font-bold text-slate-900 dark:text-white">{value}</div>
    <div className={`text-[10px] font-mono font-bold mt-1 uppercase tracking-tight ${trendColor || 'text-emerald-600'}`}>{trend}</div>
  </div>
);

const LogItem = ({ time, msg, color = 'slate' }: any) => {
  const colors: Record<string, string> = { 
    slate: 'text-slate-500 dark:text-slate-400', 
    emerald: 'text-emerald-600 dark:text-emerald-400', 
    amber: 'text-amber-600 dark:text-amber-400' 
  };
  return (
    <div className="flex items-center space-x-2 text-[10px] font-mono border-b border-slate-100 dark:border-slate-800/80 pb-2.5 last:border-0 last:pb-0">
      <span className="text-slate-400 dark:text-slate-500 shrink-0 uppercase font-semibold">[{time}]</span>
      <span className={`${colors[color]} font-semibold truncate`}>{msg}</span>
    </div>
  );
};

export default SensorAnalysis;
