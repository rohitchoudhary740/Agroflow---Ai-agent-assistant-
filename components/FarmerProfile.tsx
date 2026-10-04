
import React, { useState, useRef } from 'react';
import { FarmData, Language, IndexedPDF } from '../types';
import { CROPS, SEASONS, IRRIGATION_METHODS } from '../constants';
import { 
  User, Home, MapPin, Sprout, Ruler, Database, Settings2, Droplets, 
  Waves, FileText, Upload, X, CheckCircle2, FileUp, Loader2, Link2, 
  Wifi, ShieldCheck, Sparkles, Navigation, Calendar as CalendarIcon, Cpu 
} from 'lucide-react';

interface Props {
  onSave: (data: FarmData) => void;
  initialData: FarmData | null;
  isSaving: boolean;
  language: Language;
}

const FarmerProfile: React.FC<Props> = ({ onSave, initialData, isSaving, language }) => {
  const [indexingFiles, setIndexingFiles] = useState<string[]>([]);
  
  const [formData, setFormData] = useState<FarmData>(initialData || {
    farmerName: '',
    farmName: '',
    location: '',
    season: SEASONS[0],
    crop: CROPS[0],
    area: 5,
    irrigationMethod: IRRIGATION_METHODS[0],
    groundwaterLevel: 25,
    rainfallIndex: 0,
    soilMoisture: 45,
    plantingDate: new Date().toISOString().split('T')[0],
    knowledgeBase: [
      { id: '1', name: 'Wheat_Irrigation_Manual_v1.pdf', size: '1.2 MB', date: '2024-05-12', status: 'indexed' },
      { id: '2', name: 'Soil_Health_Guidelines.pdf', size: '2.5 MB', date: '2024-06-01', status: 'indexed' }
    ],
    firebase: {
      enabled: false,
      databaseURL: '',
      deviceId: '',
      apiKey: '',
      minMoisture: 400, 
      maxMoisture: 1024
    }
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (name.startsWith('firebase.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        firebase: {
          ...prev.firebase!,
          [field]: type === 'checkbox' 
            ? (e.target as HTMLInputElement).checked 
            : (['minMoisture', 'maxMoisture'].includes(field)) ? parseFloat(value) : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: (['area', 'groundwaterLevel', 'rainfallIndex', 'soilMoisture'].includes(name))
          ? parseFloat(value) 
          : value
      }));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileList = Array.from(files) as File[];
    const newFileIds = fileList.map(() => Math.random().toString(36).substring(7));
    
    setIndexingFiles(prev => [...prev, ...newFileIds]);

    setTimeout(() => {
      const newFiles: IndexedPDF[] = fileList.map((file, idx) => ({
        id: newFileIds[idx],
        name: file.name,
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        date: new Date().toISOString().split('T')[0],
        status: 'indexed'
      }));

      setFormData(prev => ({
        ...prev,
        knowledgeBase: [...(prev.knowledgeBase || []), ...newFiles]
      }));
      setIndexingFiles(prev => prev.filter(id => !newFileIds.includes(id)));
    }, 2500);
  };

  const removeFile = (id: string) => {
    setFormData(prev => ({
      ...prev,
      knowledgeBase: (prev.knowledgeBase || []).filter(f => f.id !== id)
    }));
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setFormData(prev => ({ ...prev, location: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}` }));
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in slide-in-from-bottom-4 duration-500 pb-16">
      <div className="glass-card-elevated p-6 md:p-10 rounded-[2.5rem] border border-slate-200/80 dark:border-slate-800 shadow-2xl relative overflow-hidden">
        {/* Subtle accent glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header */}
        <div className="mb-8 relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/80 pb-6">
          <div>
            <div className="inline-flex items-center space-x-2 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200/60 dark:border-emerald-800/60 mb-3">
              <Sparkles className="w-3 h-3 mr-1" /> Precision Agronomy Setup
            </div>
            <h2 className="text-2xl md:text-3xl font-heading font-bold text-slate-900 dark:text-white tracking-tight">
              Farmer Profile & Gateway
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Configure your farm topology, planting metadata, and IoT telemetry parameters.
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-semibold text-slate-400 dark:text-slate-500">Status:</span>
            <span className="px-2.5 py-1 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200/70 dark:border-amber-800/60 rounded-xl text-xs font-semibold">
              Ready to initialize
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
          {/* Section 1: Identity & Farm */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/60">
                <User className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">
                Identity & Farm Metadata
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-tight">
                  Farmer Full Name
                </label>
                <input 
                  type="text" 
                  name="farmerName" 
                  value={formData.farmerName} 
                  onChange={handleChange} 
                  placeholder="e.g. Ramesh Patel" 
                  className="w-full px-4 py-3 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 outline-none transition-all text-sm font-medium" 
                  required 
                />
              </div>
              <div>
                <label className="block text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-tight">
                  Farm / Estate Name
                </label>
                <input 
                  type="text" 
                  name="farmName" 
                  value={formData.farmName} 
                  onChange={handleChange} 
                  placeholder="e.g. Green Valley Farm" 
                  className="w-full px-4 py-3 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 outline-none transition-all text-sm font-medium" 
                  required 
                />
              </div>
            </div>
          </div>

          {/* Section 2: Parameters & Agronomy */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800/60">
                <Home className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400 uppercase tracking-widest">
                Agronomic Parameters
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-tight">
                    Location (Coordinates or City)
                  </label>
                  <div className="flex space-x-2 rtl:space-x-reverse">
                    <input 
                      type="text" 
                      name="location" 
                      value={formData.location} 
                      onChange={handleChange} 
                      placeholder="e.g. Punjab, India or 30.7333, 76.7794" 
                      className="flex-1 px-4 py-3 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 outline-none transition-all text-sm font-medium" 
                      required 
                    />
                    <button 
                      type="button" 
                      onClick={handleGetCurrentLocation} 
                      className="px-3.5 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl transition-all shadow-sm flex items-center justify-center group"
                      title="Fetch current GPS location"
                    >
                      <Navigation className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-tight">
                      Crop Variety
                    </label>
                    <select 
                      name="crop" 
                      value={formData.crop} 
                      onChange={handleChange} 
                      className="w-full px-3.5 py-3 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 outline-none transition-all text-sm font-medium"
                    >
                      {CROPS.map(c => <option key={c} value={c} className="bg-white dark:bg-slate-900">{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-tight">
                      Area (Hectares)
                    </label>
                    <input 
                      type="number" 
                      name="area" 
                      value={formData.area} 
                      onChange={handleChange} 
                      step="0.1" 
                      className="w-full px-3.5 py-3 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 outline-none transition-all text-sm font-medium" 
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-tight">
                    Irrigation Method
                  </label>
                  <select 
                    name="irrigationMethod" 
                    value={formData.irrigationMethod} 
                    onChange={handleChange} 
                    className="w-full px-4 py-3 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 outline-none transition-all text-sm font-medium"
                  >
                    {IRRIGATION_METHODS.map(m => <option key={m} value={m} className="bg-white dark:bg-slate-900">{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-tight">
                    Planting / Sowing Date
                  </label>
                  <input 
                    type="date" 
                    name="plantingDate" 
                    value={formData.plantingDate} 
                    onChange={handleChange} 
                    className="w-full px-4 py-3 bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 rounded-2xl text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 outline-none transition-all text-sm font-medium dark:[color-scheme:dark]" 
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200/80 dark:border-slate-800" />

          {/* Section 3: Knowledge Base RAG */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-800/60">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400 uppercase tracking-widest">
                    Pathway Knowledge Base (RAG)
                  </h3>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">Indexed agricultural manuals and local guidance documents</p>
                </div>
              </div>

              <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()} 
                className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/70 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2 rounded-xl flex items-center transition-all shadow-sm"
              >
                <FileUp className="w-3.5 h-3.5 mr-1.5" /> Add Research PDF
              </button>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" multiple accept=".pdf" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(formData.knowledgeBase || []).map(file => (
                <div key={file.id} className="p-3.5 bg-slate-50/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 rounded-2xl flex items-center justify-between group hover:border-emerald-500/40 transition-all">
                  <div className="flex items-center space-x-3 truncate rtl:space-x-reverse min-w-0">
                    <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="truncate min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{file.name}</p>
                      <div className="flex items-center space-x-2 text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                        <span>{file.size}</span>
                        <span>•</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">RAG Ready</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => removeFile(file.id)} 
                    className="p-1.5 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              
              {indexingFiles.map(id => (
                <div key={id} className="p-3.5 bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 rounded-2xl flex items-center space-x-3 animate-pulse">
                  <Loader2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 animate-spin" />
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-200">Vectorizing & Indexing via Pathway...</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200/80 dark:border-slate-800" />

          {/* Section 4: Live IoT Integration (Firebase) */}
          <div className="p-6 rounded-3xl bg-slate-50/80 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-5 transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-2xl border border-emerald-200/60 dark:border-emerald-800/60 shadow-sm">
                  <Wifi className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Live IoT Telemetry Bridge</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">Real-time ESP32 Soil Sensor Synchronization</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  name="firebase.enabled" 
                  checked={formData.firebase?.enabled} 
                  onChange={handleChange} 
                  className="sr-only peer" 
                />
                <div className="w-12 h-6.5 bg-slate-200 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>

            {formData.firebase?.enabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in zoom-in-95 duration-300 pt-2">
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                      Firebase Database URL
                    </label>
                    <input 
                      type="text" 
                      name="firebase.databaseURL" 
                      value={formData.firebase?.databaseURL} 
                      onChange={handleChange} 
                      placeholder="https://your-app.firebaseio.com" 
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/40 outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                      API Key
                    </label>
                    <input 
                      type="password" 
                      name="firebase.apiKey" 
                      value={formData.firebase?.apiKey} 
                      onChange={handleChange} 
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/40 outline-none" 
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                      Device / Sensor ID
                    </label>
                    <input 
                      type="text" 
                      name="firebase.deviceId" 
                      value={formData.firebase?.deviceId} 
                      onChange={handleChange} 
                      placeholder="field_node_01" 
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/40 outline-none" 
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                        Min Raw (Dry)
                      </label>
                      <input 
                        type="number" 
                        name="firebase.minMoisture" 
                        value={formData.firebase?.minMoisture} 
                        onChange={handleChange} 
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100" 
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                        Max Raw (Wet)
                      </label>
                      <input 
                        type="number" 
                        name="firebase.maxMoisture" 
                        value={formData.firebase?.maxMoisture} 
                        onChange={handleChange} 
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Submit Action */}
          <button 
            type="submit" 
            disabled={isSaving} 
            className={`w-full py-4 rounded-2xl text-white font-bold text-base md:text-lg shadow-xl shadow-emerald-700/25 flex items-center justify-center transition-all duration-300 ${
              isSaving 
                ? 'bg-emerald-400 dark:bg-emerald-700 cursor-not-allowed' 
                : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 hover:scale-[1.01] active:scale-[0.99]'
            }`}
          >
            {isSaving ? (
              <span className="flex items-center">
                <Loader2 className="w-5 h-5 animate-spin mr-3 rtl:ml-3" />
                Synthesizing Farm Context & Calculating Water Budget...
              </span>
            ) : (
              <span className="flex items-center">
                <Sparkles className="w-5 h-5 mr-2 rtl:ml-2" />
                Save Profile & Launch Monitoring Intelligence
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default FarmerProfile;
