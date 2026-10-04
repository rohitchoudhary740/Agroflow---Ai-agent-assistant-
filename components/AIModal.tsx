import React, { useState, useEffect } from 'react';
import { X, Sparkles, Droplets, Thermometer, Info, ChevronRight, CheckCircle2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
// Added Language to imports
import { FarmAlert, FarmData, Language } from '../types';
import { getGeminiApiKey, generateContentWithFallback } from '../utils/geminiHelper';

interface Props {
  alert: FarmAlert | null;
  farmData: FarmData | null;
  onClose: () => void;
  // Added language prop
  language: Language;
}

// Added language to destructuring
const AIModal: React.FC<Props> = ({ alert, farmData, onClose, language }) => {
  const [response, setResponse] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (alert && farmData) {
      handleGetAIAdvice();
    }
  }, [alert]);

  const handleGetAIAdvice = async () => {
    setLoading(true);
    setResponse("");
    try {
      const apiKey = getGeminiApiKey();
      if (!apiKey) {
        setResponse(language === 'hi'
          ? "मुझे खेद है! मुझे आपका Gemini API Key नहीं मिला। अपनी स्थानीय .env फ़ाइल में VITE_GEMINI_API_KEY=your_actual_key सेट करें।"
          : language === 'he'
          ? "מצטער! מפתח ה-API של Gemini חסר. הגדר VITE_GEMINI_API_KEY בקובץ ה-.env שלך."
          : "Your Gemini API Key is missing. Please create a local .env file with VITE_GEMINI_API_KEY=your_actual_key inside VS Code to get live AI advice here."
        );
        setLoading(false);
        return;
      }
      const ai = new GoogleGenAI({ apiKey });
      // Updated prompt to respect language
      const prompt = `
        The farmer received a CRITICAL ALERT: "${alert?.message}".
        Farm Context: ${farmData?.crop} in ${farmData?.location}. 
        Soil Moisture: ${farmData?.soilMoisture}%.
        Provide a 3-step actionable mitigation plan for this specific alert. 
        Be concise, professional, and helpful. Use simple formatting.
        IMPORTANT: Provide the response in ${language}.
      `;
      
      const res = await generateContentWithFallback(ai, {
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setResponse(res.text || "I'm having trouble analyzing this right now. Please check your irrigation manually.");
    } catch (e) {
      setResponse("AI is currently unavailable. Please follow standard protocols.");
    } finally {
      setLoading(false);
    }
  };

  if (!alert) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="glass-card-elevated bg-white/95 dark:bg-slate-900/95 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 flex flex-col max-h-[90vh] transition-all">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-800 dark:from-emerald-800 dark:via-slate-800 dark:to-slate-900 p-6 text-white shrink-0 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="p-2.5 bg-white/15 dark:bg-emerald-500/20 backdrop-blur-sm rounded-2xl border border-white/20 dark:border-emerald-400/20 shadow-inner">
              <Sparkles className="w-5 h-5 text-emerald-200" />
            </div>
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-white/15 rounded-full transition-colors text-white/90 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <h2 className="text-xl md:text-2xl font-heading font-bold text-white relative z-10">AI Resolution Strategy</h2>
          <p className="text-emerald-100/90 dark:text-emerald-200/80 text-xs md:text-sm mt-1 font-medium relative z-10">
            Target Alert: &ldquo;{alert.message}&rdquo;
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 border-4 border-emerald-100 dark:border-slate-700 border-t-emerald-600 dark:border-t-emerald-400 rounded-full animate-spin"></div>
              <p className="text-emerald-800 dark:text-emerald-300 font-semibold text-sm animate-pulse">AgroFlow AI is calculating mitigation steps...</p>
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              <div className="bg-emerald-50/80 dark:bg-slate-800/80 p-5 rounded-2xl border border-emerald-100/80 dark:border-slate-700/80 shadow-sm">
                <h3 className="text-emerald-900 dark:text-emerald-200 font-bold text-sm flex items-center mb-3">
                  <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600 dark:text-emerald-400" /> Recommended Actions
                </h3>
                <div className="prose prose-emerald text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line font-medium">
                  {response}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button className="flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-600/20 active:scale-95 transition-all text-xs">
                  <span>Execute Sync</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button 
                  onClick={onClose} 
                  className="flex items-center justify-center py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold active:scale-95 transition-all text-xs"
                >
                  Dismiss Alert
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 text-center font-medium">
          Advice grounded in local {farmData?.location} weather telemetry and crop sensors.
        </div>
      </div>
    </div>
  );
};

export default AIModal;
