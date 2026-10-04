
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { 
  Film, Sparkles, Wand2, Loader2, Play, AlertCircle, Info, 
  Monitor, Smartphone, Download, Share2, History, ChevronRight, CheckCircle2 
} from 'lucide-react';
import { Language, FarmData, VideoVisual } from '../types';
import { translations } from '../translations';
import { getGeminiApiKey } from '../utils/geminiHelper';

interface Props {
  language: Language;
  farmData: FarmData | null;
}

const REASSURING_MESSAGES = [
  "Consulting agricultural physics models...",
  "Simulating plant growth patterns...",
  "Rendering environmental light for your location...",
  "Stitching frames for fluid motion...",
  "Optimizing fluid dynamics for irrigation visualization...",
  "Finalizing your educational visual...",
  "Almost there, gathering biological metadata..."
];

const VideoGenerator: React.FC<Props> = ({ language, farmData }) => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [isGenerating, setIsGenerating] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [hasApiKey, setHasApiKey] = useState(true);
  const [gallery, setGallery] = useState<VideoVisual[]>([]);
  const [error, setError] = useState<string | null>(null);

  const t = (key: string) => translations[language][key] || key;

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    try {
      if ((window as any).aistudio?.hasSelectedApiKey) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      }
    } catch (e) {
      console.error("API Key check error", e);
    }
  };

  const handleOpenSelectKey = async () => {
    try {
      if ((window as any).aistudio?.openSelectKey) {
        await (window as any).aistudio.openSelectKey();
        setHasApiKey(true);
      }
    } catch (e) {
      console.error("Failed to open key selector", e);
    }
  };

  const generateVideo = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    let messageIdx = 0;
    setStatusMessage(REASSURING_MESSAGES[0]);
    
    const interval = setInterval(() => {
      messageIdx = (messageIdx + 1) % REASSURING_MESSAGES.length;
      setStatusMessage(REASSURING_MESSAGES[messageIdx]);
    }, 15000);

    try {
      const apiKey = getGeminiApiKey();
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY_MISSING");
      }
      const ai = new GoogleGenAI({ apiKey });
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: `${prompt}. Style: photorealistic agricultural education, high quality, detailed foliage, natural lighting.`,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio
        }
      });

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const videoUrl = `${downloadLink}&key=${apiKey}`;
        
        const newVisual: VideoVisual = {
          id: Math.random().toString(36).substr(2, 9),
          prompt: prompt,
          url: videoUrl,
          timestamp: new Date().toLocaleTimeString(),
        };
        
        setGallery(prev => [newVisual, ...prev]);
        setPrompt('');
      } else {
        throw new Error("Video generation failed to return a link.");
      }

    } catch (err: any) {
      console.error("Video Gen Error:", err);
      if (err?.message?.includes("Requested entity was not found.")) {
        setHasApiKey(false);
        setError("API Key session expired. Please select your key again.");
      } else {
        setError("Visual laboratory is currently busy or awaiting video quota. Try a shorter prompt or verify billing status.");
      }
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200/70 dark:border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400">
              <Film className="w-4 h-4" />
            </span>
            <h2 className="text-xl md:text-2xl font-heading font-bold text-slate-900 dark:text-white tracking-tight">
              {t('videoLab')} • Veo AI Simulator
            </h2>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-xs md:text-sm mt-1">
            Grounded visual agronomic simulations powered by Google Veo
          </p>
        </div>

        {!hasApiKey && (
          <button 
            onClick={handleOpenSelectKey}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 hover:bg-amber-100 border border-amber-200/80 dark:border-amber-800/60 transition-all font-bold text-xs"
          >
            <AlertCircle className="w-4 h-4" />
            <span>{t('selectKey')}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card-elevated p-6 md:p-8 rounded-[2.5rem] border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest">
                  {t('videoPrompt')}
                </label>
                <span className="text-[10px] font-mono text-slate-400">720p HD Render</span>
              </div>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. A photorealistic 3D visualization showing drip irrigation emitters delivering slow water droplets directly to wheat root zone under dry clay soil..."
                className="w-full h-32 p-4 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 outline-none resize-none transition-all text-sm font-medium leading-relaxed"
                disabled={isGenerating}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button 
                type="button"
                onClick={() => setAspectRatio('16:9')}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                  aspectRatio === '16:9' 
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-900/20' 
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <Monitor className="w-4 h-4" />
                <span>Landscape (16:9)</span>
              </button>
              <button 
                type="button"
                onClick={() => setAspectRatio('9:16')}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                  aspectRatio === '9:16' 
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-900/20' 
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Portrait (9:16)</span>
              </button>
            </div>

            <button 
              onClick={generateVideo}
              disabled={isGenerating || !prompt.trim()}
              className={`w-full py-4 rounded-2xl font-bold text-white shadow-xl shadow-emerald-900/25 flex items-center justify-center space-x-2.5 transition-all duration-300 text-sm md:text-base ${
                isGenerating 
                  ? 'bg-emerald-400 dark:bg-emerald-700 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 hover:scale-[1.01] active:scale-[0.99]'
              }`}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="font-mono text-xs md:text-sm">{statusMessage}</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  <span>{t('generateVideo')}</span>
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-2xl flex items-start space-x-3 rtl:space-x-reverse animate-in fade-in">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-xs text-rose-800 dark:text-rose-200 font-medium leading-relaxed">{error}</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-base font-heading font-bold text-slate-900 dark:text-white flex items-center">
                <History className="w-4 h-4 mr-2 text-emerald-600 dark:text-emerald-400" /> {t('visualGallery')}
              </h3>
              <span className="text-[10px] font-mono text-slate-400 font-bold">
                {gallery.length} Renders
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {gallery.length > 0 ? gallery.map(visual => (
                <div key={visual.id} className="bg-white/90 dark:bg-slate-900/90 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md overflow-hidden group hover:shadow-xl transition-all">
                  <div className="aspect-video bg-black relative">
                    <video 
                      src={visual.url} 
                      controls 
                      className="w-full h-full object-cover"
                      poster={visual.thumbnail}
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-slate-800 dark:text-slate-200 font-medium line-clamp-2 italic mb-3">"{visual.prompt}"</p>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 dark:text-slate-500 font-mono font-bold uppercase tracking-widest">
                      <span>{visual.timestamp}</span>
                      <div className="flex items-center space-x-3 rtl:space-x-reverse">
                        <button className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"><Download size={14} /></button>
                        <button className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"><Share2 size={14} /></button>
                      </div>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="md:col-span-2 py-16 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] flex flex-col items-center justify-center text-center p-6">
                  <Film className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
                  <p className="text-xs md:text-sm text-slate-400 dark:text-slate-500 font-medium">
                    No videos generated yet in this session.<br/>Describe a farming scene above to begin visual simulation.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-[#071d15] p-7 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group border border-slate-800/80">
            <Sparkles className="absolute -top-6 -right-6 w-32 h-32 text-emerald-500/10 group-hover:scale-125 transition-transform duration-700 pointer-events-none" />
            <div className="relative z-10 space-y-4">
              <h3 className="text-lg font-heading font-bold flex items-center text-emerald-300">
                <Play className="w-4 h-4 mr-2 text-emerald-400" />
                The Veo Engine Architecture
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed opacity-90">
                AgroFlow leverages Gemini's high-fidelity video generation to visualize crop outcomes and water absorption patterns before investing field resources.
              </p>
              <ul className="space-y-2.5 pt-1">
                <FeatureItem text="Hyper-realistic canopy growth dynamics" />
                <FeatureItem text="Root zone water absorption modeling" />
                <FeatureItem text="Heatwave & drought stress visual simulations" />
              </ul>
            </div>
          </div>

          <div className="glass-card p-6 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center">
              <Info className="w-3.5 h-3.5 mr-1 text-emerald-600 dark:text-emerald-400" /> Engine Technical Specs
            </h4>
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/60 pb-2">
                <span className="text-slate-400">Diffusion Model</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">Veo-3.1-Fast</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/60 pb-2">
                <span className="text-slate-400">Render Latency</span>
                <span className="text-slate-800 dark:text-slate-200 font-bold">~45-90 seconds</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Output Resolution</span>
                <span className="text-slate-800 dark:text-slate-200 font-bold">720p @ 24fps</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const FeatureItem = ({ text }: { text: string }) => (
  <li className="flex items-center text-xs font-medium text-emerald-200">
    <CheckCircle2 className="w-3.5 h-3.5 mr-2 text-emerald-400 shrink-0" />
    <span>{text}</span>
  </li>
);

export default VideoGenerator;
