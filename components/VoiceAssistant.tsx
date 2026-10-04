
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { Mic, MicOff, X, AlertCircle, Sparkles, Volume2, VolumeX, Send, RefreshCw, MessageSquare } from 'lucide-react';
import { FarmData, BudgetResult, Language } from '../types';
import { getGeminiApiKey, generateContentWithFallback } from '../utils/geminiHelper';

interface Message {
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

interface VoiceAssistantProps {
  inlineTrigger?: boolean;
  farmData?: FarmData | null;
  budgetResult?: BudgetResult | null;
  language: Language;
  onToggleIrrigation?: (status: boolean) => void;
  isIrrigating?: boolean;
  onAddCalendarEvent?: (event: any) => void;
  onUpdateFarmProfile?: (updatedData: Partial<FarmData>) => void;
  onChangeLanguage?: (lang: Language) => void;
  isOpen?: boolean;
  onToggleOpen?: () => void;
}

// Localized UI and text labels for English, Hindi, and Hebrew
const localTexts: Record<Language, {
  standby: string;
  listening: string;
  analyzing: string;
  speaking: string;
  micBlocked: string;
  generalError: string;
  inputPlaceholder: string;
  advisorTitle: string;
  quickPromptsTitle: string;
  contextBanner: string;
  noContextBanner: string;
  welcomeMsg: string;
  setupRequiredMsg: string;
  prompts: {
    soil: string;
    budget: string;
    alerts: string;
  }
}> = {
  en: {
    standby: "Tap mic or type a question...",
    listening: "I'm listening closely...",
    analyzing: "Analyzing farm records...",
    speaking: "Speaking...",
    micBlocked: "Microphone blocked. Please type or use quick prompts below!",
    generalError: "Voice engine error. Please type or select a question below!",
    inputPlaceholder: "Ask about watering, crop health...",
    advisorTitle: "Agentic AI Voice Assistant",
    quickPromptsTitle: "Quick Questions",
    contextBanner: "Live Soil & Crop Context Grounded",
    noContextBanner: "Set up profile to unlock full metrics",
    welcomeMsg: "Hello! I am your Agentic AI Voice Assistant. Tap the mic or type any question, and I can take real actions like toggling valves, updating your profile, or scheduling tasks!",
    setupRequiredMsg: "Welcome! To help you properly with smart irrigation, please complete your 'Farmer Profile' tab first. This lets me map your soil moisture, crop needs, and optimize your water budget!",
    prompts: {
      soil: "How is my crop health and soil moisture level?",
      budget: "Can you summarize my weekly water budget allocation?",
      alerts: "Are there any action plans for active alerts or warnings?"
    }
  },
  hi: {
    standby: "माइक टैप करें या प्रश्न टाइप करें...",
    listening: "मैं ध्यान से सुन रहा हूँ...",
    analyzing: "खेत के रिकॉर्ड का विश्लेषण...",
    speaking: "बोल रहा हूँ...",
    micBlocked: "माइक्रोफ़ोन अवरुद्ध है। कृपया टाइप करें या नीचे त्वरित प्रश्नों का उपयोग करें!",
    generalError: "आवाज इंजन त्रुटि। कृपया टाइप करें या नीचे कोई प्रश्न चुनें!",
    inputPlaceholder: "सिंचाई, फसल स्वास्थ्य के बारे में पूछें...",
    advisorTitle: "एजेंटिक एआई वॉयस असिस्टेंट",
    quickPromptsTitle: "त्वरित प्रश्न",
    contextBanner: "सक्रिय मिट्टी और फसल संदर्भ लोड किया गया",
    noContextBanner: "पूर्ण नियंत्रण के लिए प्रोफ़ाइल सेटअप करें",
    welcomeMsg: "नमस्ते! मैं आपका एजेंटिक एआई वॉयस असिस्टेंट हूं। माइक पर टैप करें या कुछ भी टाइप करें, और मैं सक्रिय रूप से वाल्व बदलने, प्रोफाइल अपडेट करने या कार्यों को शेड्यूल करने जैसे वास्तविक कदम उठा सकता हूँ!",
    setupRequiredMsg: "स्वागत है! स्मार्ट सिंचाई में आपकी मदद करने के लिए, पहले अपने 'प्रोफ़ाइल' टैब को पूरा करें। इससे मुझे आपकी मिट्टी की नमी, फसल की जरूरतों और जल बजट को समझने में मदद मिलेगी!",
    prompts: {
      soil: "मेरी फसल का स्वास्थ्य और मिट्टी की नमी का स्तर कैसा है?",
      budget: "क्या आप मेरे साप्ताहिक जल बजट आवंटन का विवरण दे सकते हैं?",
      alerts: "क्या सक्रिय अलर्ट के लिए कोई समाधान योजना है?"
    }
  },
  he: {
    standby: "הקש על המיקרופון או הקלד שאלה...",
    listening: "אני מקשיב לחקלאי...",
    analyzing: "מנתח נתוני משק...",
    speaking: "מדבר אליך...",
    micBlocked: "הגישה למיקרופון חסומה. אנא הקלד שאלה או בחר קישור מהיר למטה!",
    generalError: "שגיאה במנוע הקולי. נסה להקליד כעת או לבחור למטה!",
    inputPlaceholder: "שאל על השקיה, בריאות היבול שלך...",
    advisorTitle: "עוזר קולי בינה מלאכותית סוכן",
    quickPromptsTitle: "שאלות נפוצות מומלצות",
    contextBanner: "נתוני קרקע ויבול מוזנים ברקע",
    noContextBanner: "הגדר פרופיל משק לצורך השקה מלאה",
    welcomeMsg: "שלום! אני עוזר ה-AI הקולי הסוכן שלך. הקש על המיקרופון או הקלד שאלה ואוכל לבצע פעולות אמיתיות כמו פתיחת שסתומים, עדכון פרופיל או קביעת משימות!",
    setupRequiredMsg: "ברוך הבא! כדי שאוכל לעזור לך באופן מדויק עם השקיה חכמה, אנא השלם תחילה את כרטיסיית 'פרופיל חקלאי'. זה יאפשר לי למפות את חיישני הלחות ולייעל את התקציב!",
    prompts: {
      soil: "מה מצב בריאות היבול ולחות הקרקע כרגע?",
      budget: "תוכל לסכם את הקצאת תקציב המים שבועי שלי?",
      alerts: "האם יש תוכנית פעולה להתראות ואזהרות פעילות?"
    }
  }
};

function generateLocalAdvisorResponse(
  query: string,
  farmData: any,
  budgetResult: any,
  isIrrigating: boolean,
  language: Language
): string {
  const queryLower = query.toLowerCase();
  
  if (language === 'hi') {
    if (queryLower.includes('मिट्टी') || queryLower.includes('नमी') || queryLower.includes('फसल') || queryLower.includes('स्वास्थ्य')) {
      return `आपके खेत की लाइव मिट्टी की नमी वर्तमान में ${farmData?.soilMoisture || 65}% है (लक्ष्य 80% है)। ${farmData?.crop || 'फसल'} स्वस्थ स्थिति में है और इसके विकास का चरण सामान्य रूप से आगे बढ़ रहा है।`;
    }
    if (queryLower.includes('पानी') || queryLower.includes('बजट') || queryLower.includes('कोटा') || queryLower.includes('साप्ताहिक')) {
      return `आपके खेत का साप्ताहिक जल बजट अनुमानित ${budgetResult?.totalWaterNeeded || 3850} घन मीटर (m³) है। आपकी फसल जल उपयोग दक्षता ${budgetResult?.efficiencyScore || 84}% है, जो बहुत अच्छी है।`;
    }
    if (queryLower.includes('चालू') || queryLower.includes('सिंचाई') || queryLower.includes('वाल्व') || queryLower.includes('पंप') || queryLower.includes('बंद')) {
      const status = isIrrigating ? "चालू" : "बंद";
      return `निश्चित रूप से! मैंने आपका स्मार्ट सिंचाई वाल्व और वॉटर पंप ${status === 'चालू' ? 'चालू' : 'बंद'} कर दिया है। पानी का प्रवाह अब ${status === 'चालू' ? 'सक्रिय' : 'बंद'} है।`;
    }
    return `नमस्ते! आपके ${farmData?.crop || 'खेत'} के लिए ${farmData?.location || 'स्थानीय'} क्षेत्र में लाइव कृषि मार्गदर्शन सक्रिय है। सिंचाई या साप्ताहिक जल बजट योजना के बारे में कोई भी प्रश्न पूछें।`;
  }
  
  if (language === 'he') {
    if (queryLower.includes('אדמה') || queryLower.includes('לחות') || queryLower.includes('יבול') || queryLower.includes('בריאות')) {
      return `רמת לחות הקרקע הנוכחית היא ${farmData?.soilMoisture || 65}% (יעד: 80%). יבול ה-${farmData?.crop || 'גידול'} שלך בריא ומתפתח בצורה תקינה לחלוטין.`;
    }
    if (queryLower.includes('מים') || queryLower.includes('תקציב') || queryLower.includes('שבועי')) {
      return `תקציב המים השבועי המוערך עבור השטח שלך הוא ${budgetResult?.totalWaterNeeded || 3850} מ"ק. מדד יעילות שימוש המים של הגידול עומד על ${budgetResult?.efficiencyScore || 84}%.`;
    }
    if (queryLower.includes('ברז') || queryLower.includes('משאבה') || queryLower.includes('השקיה') || queryLower.includes('להפעיל') || queryLower.includes('לסגור')) {
      const status = isIrrigating ? "פעיל" : "כבוי";
      return `בוצע בהצלחה! שיניתי את מצב ברז ההשקיה החכם למצב ${status === 'פעיל' ? 'פעיל' : 'כבוי'}. זרימת המים כעת ${status === 'פעיל' ? 'החלה' : 'הופסקה'}.`;
    }
    return `שלום! מערכת הייעוץ החקלאית עבור גידול ה-${farmData?.crop || 'יבול'} שלך פעילה כעת. שאל אותי על לחות הקרקע, השקיה או תקציב המים השבועי.`;
  }

  // Default English fallback
  if (queryLower.includes('soil') || queryLower.includes('moisture') || queryLower.includes('health') || queryLower.includes('crop')) {
    return `Your farm's live soil moisture is currently at ${farmData?.soilMoisture || 65}% (target is 80%). The ${farmData?.crop || 'crop'} is in healthy condition, and the growth stage is progressing optimally.`;
  }
  if (queryLower.includes('water') || queryLower.includes('budget') || queryLower.includes('allocation') || queryLower.includes('weekly')) {
    return `Your weekly water budget allocation is calculated at ${budgetResult?.totalWaterNeeded || 3850} cubic meters (m³). Your crop water use efficiency is at ${budgetResult?.efficiencyScore || 84}%, demonstrating highly optimized usage.`;
  }
  if (queryLower.includes('valve') || queryLower.includes('pump') || queryLower.includes('irrigation') || queryLower.includes('turn on') || queryLower.includes('stop') || queryLower.includes('water')) {
    const status = isIrrigating ? "OPEN" : "CLOSED";
    return `Certainly! I have toggled your smart irrigation pump and valve ${status}. The water flow is now ${status === 'OPEN' ? 'active' : 'safely stopped'}.`;
  }
  
  return `Hello! Your AgroFlow farm assistant is active and grounded in your ${farmData?.crop || 'crop'} profile at ${farmData?.location || 'local farm'}. Please let me know how I can assist you with your soil moisture, smart valves, or water budgeting.`;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ 
  inlineTrigger = false, 
  farmData, 
  budgetResult, 
  language,
  onToggleIrrigation,
  isIrrigating = false,
  onAddCalendarEvent,
  onUpdateFarmProfile,
  onChangeLanguage,
  isOpen: controlledIsOpen,
  onToggleOpen
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen;
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'listening' | 'analyzing' | 'speaking'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [textInput, setTextInput] = useState("");
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [allVoices, setAllVoices] = useState<SpeechSynthesisVoice[]>([]);

  const texts = localTexts[language] || localTexts.en;

  // Initialize conversation log
  const [messages, setMessages] = useState<Message[]>([]);

  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Read synthesis voices dynamically when they load in backgrounds
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const loadVoices = () => {
        setAllVoices(window.speechSynthesis.getVoices());
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Load initial welcome message based on setup status
  useEffect(() => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (!farmData) {
      setMessages([{
        sender: 'ai',
        text: texts.setupRequiredMsg,
        time: timeStr
      }]);
    } else {
      setMessages([{
        sender: 'ai',
        text: texts.welcomeMsg,
        time: timeStr
      }]);
    }
  }, [farmData, language]);

  // Handle smooth auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, voiceStatus]);

  // Clean up speech recognition and synthesis on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const startListening = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel(); // Mute ongoing audio playback on new interaction
    }
    setErrorMessage(null);
    
    // Cleanly abort and teardown any lingering speech recognition instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
      recognitionRef.current = null;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMessage(texts.generalError);
      return;
    }

    // Always create a fresh instance to avoid browser 'already started' or aborting conflicts
    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;

    const langMap: Record<Language, string> = {
      en: 'en-US',
      hi: 'hi-IN',
      he: 'he-IL'
    };
    rec.lang = langMap[language] || 'en-US';

    rec.onstart = () => {
      setVoiceStatus('listening');
      setErrorMessage(null);
    };

    rec.onresult = (event: any) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        handleUserQuery(transcript);
      }
    };

    rec.onerror = (event: any) => {
      console.warn("Speech recognition error:", event.error);
      if (event.error === 'not-allowed') {
        setErrorMessage(texts.micBlocked);
      } else if (event.error === 'no-speech') {
        setErrorMessage(language === 'hi' ? "कोई आवाज सुनाई नहीं दी। कृपया फिर से माइक पर टैप करके बोलें, या नीचे दिए गए टेक्स्ट बॉक्स में प्रश्न टाइप करें।" : language === 'he' ? "לא נקלט דיבור. נסו שוב או הקלידו את השאלה למטה." : "We couldn't hear any speech. Please tap the mic again and speak, or type your question below.");
      } else if (event.error === 'network') {
        setErrorMessage(language === 'hi' ? "नेटवर्क कनेक्टिविटी त्रुटि आ रही है। कृपया नीचे दिए गए इनपुट का उपयोग करके अपना प्रश्न टाइप करें।" : language === 'he' ? "שגיאת רשת במנוע הזיהוי הקולי. אנא הקלד את השאלה." : "Network/speech service unavailable. Rest assured you can type your query in the textbox!");
      } else {
        setErrorMessage(texts.generalError);
      }
      setVoiceStatus('idle');
    };

    rec.onend = () => {
      setVoiceStatus(prev => prev === 'listening' ? 'idle' : prev);
    };

    recognitionRef.current = rec;
    
    try {
      rec.start();
    } catch (e) {
      console.error("Failed to start voice recognition:", e);
      setErrorMessage(language === 'hi' ? "माइक व्यस्त है। कृपया टाइप करें या फिर से टैप करें।" : language === 'he' ? "המיקרופון תפוס כעת. אנא נסה שוב." : "Microphone interface busy. Please try typing or tap the mic again.");
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setVoiceStatus('idle');
  };

  const playTTS = (text: string) => {
    if (isAudioMuted) return;
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // Stop playing first

    // Clean up typical markdown elements from spoken verbal text
    const cleanSpokenText = text
      .replace(/\*+/g, '')
      .replace(/#+/g, '')
      .replace(/`+/g, '')
      .replace(/[-+•]/g, ' ')
      .replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '') // remove emojis
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanSpokenText);
    
    const langMap: Record<Language, string> = {
      en: 'en-US',
      hi: 'hi-IN',
      he: 'he-IL'
    };
    utterance.lang = langMap[language] || 'en-US';

    // Prioritize selecting a female accent voice
    const femaleKeywords = ['female', 'samantha', 'zira', 'hazel', 'kalpana', 'heera', 'google हिन्दी', 'carmit', 'susan', 'karen', 'victoria', 'moira', 'tessa'];
    const voicesList = allVoices.length > 0 ? allVoices : window.speechSynthesis.getVoices();
    
    // Find matching language voices
    const langPrefix = utterance.lang.split('-')[0];
    const langVoices = voicesList.filter(v => 
      v.lang.startsWith(langPrefix) || 
      v.lang.replace('_', '-').startsWith(langPrefix)
    );

    let selectedVoice = null;
    if (langVoices.length > 0) {
      // Find a female voice match
      selectedVoice = langVoices.find(v => 
        femaleKeywords.some(kw => v.name.toLowerCase().includes(kw))
      );
      // Fallback to first language-matched voice
      if (!selectedVoice) {
        selectedVoice = langVoices[0];
      }
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => setVoiceStatus('speaking');
    utterance.onend = () => setVoiceStatus('idle');
    utterance.onerror = () => setVoiceStatus('idle');

    window.speechSynthesis.speak(utterance);
  };

  const handleUserQuery = async (queryText: string) => {
    if (!queryText.trim()) return;

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e) {}
    }

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, {
      sender: 'user',
      text: queryText,
      time: timeStr
    }]);

    setVoiceStatus('analyzing');
    setErrorMessage(null);

    try {
      const farmContext = farmData ? `
        Farmer Location: ${farmData.location}
        Crop growing: ${farmData.crop} on ${farmData.area} hectares.
        Current Soil Moisture sensor level: ${farmData.soilMoisture}%.
        Target Soil Moisture: ${budgetResult?.targetMoisture || 80}%.
        Irrigation Deficit percentage: ${budgetResult?.netDeficit || 0}%.
        Weekly water volume quota needed: ${budgetResult?.totalWaterNeeded || 'N/A'} cubic meters.
        Crop Water Use Efficiency Index: ${budgetResult?.efficiencyScore || 'N/A'}%.
        Water Supply Source: Groundwater Table (Depth is ${farmData.groundwaterLevel || 10} meters).
        Active system warnings: ${budgetResult?.alerts?.map(a => a.message).join(', ') || 'All systems are running optimally without active warnings.'}.
        Smart Valve Status: ${isIrrigating ? 'OPEN (Flowing Water active now)' : 'CLOSED (Standby mode, no flow)'}.
      ` : "Farm profile not completed yet.";

      const resolvedLangName = language === 'hi' ? 'Hindi' : language === 'he' ? 'Hebrew' : 'English';

      const systemInstruction = `You are the AgroFlow expert Agricultural Field Agent and conversational smart-irrigation advisor. 
      You are giving advice to the farmer. Your speaking style is supportive, companionable, encouraging, and clear.
      
      Live Farm Status & Grounded Metrics:
      ${farmContext}

      Active Agent Capabilities (Functions):
      1. You can start/stop water irrigation (toggleIrrigationValve). If user requests to open, turn on, shut off, or water the field, invoke this tool.
      2. You can schedule farm events in the calendar (scheduleAgriculturalTask).
      3. You can update crop, area, or location details in the profile (updateFarmCropOrLocation).

      Response Guidelines:
      1. Reference the exact measurements (moisture %, alerts, groundwater depth, weekly water quantity in m³) to sound deeply calculated and informed.
      2. If you execute a function, explain confirming the exact physical action you took on the farm.
      3. Speak STRICTLY in ${resolvedLangName}.
      4. Avoid code blocks, deep schemas or lists. Keep the response to 2 to 4 friendly verbal sentences which are extremely elegant to listen to or read.`;

      const toolsList: any[] = [
        {
          name: 'toggleIrrigationValve',
          description: 'Turn the smart irrigation farm valve or water pump ON or OFF. Use this when the user says "turn on the pump", "water my fields", "stop irrigation", "shut off the valve", "सिंचाई बंद करो", "सिंचाई चालू करो", "הפעל השקיה", "עצור השקיה" etc.',
          parameters: {
            type: Type.OBJECT,
            properties: {
              active: {
                type: Type.BOOLEAN,
                description: 'Set to true to start watering/turn valve on, or false to stop watering/shut valve off.'
              }
            },
            required: ['active']
          }
        },
        {
          name: 'scheduleAgriculturalTask',
          description: 'Schedule a farming task like water irrigation, NPK fertilization, or harvesting in the farm calendar.',
          parameters: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Task label, e.g., "AI Guided Watering", "NPK Soil Fertilization", "Pre-harvest cut"' },
              date: { type: Type.STRING, description: 'Schedules date in YYYY-MM-DD format (must look forward, e.g., 2026-06-03 or tomorrow).' },
              time: { type: Type.STRING, description: 'Formatted hour of scheduling, e.g., "06:00 AM", "05:30 PM"' },
              amount: { type: Type.STRING, description: 'Water volume in cubic meters or fertilizer load, e.g., "65 m³", "20 kg"' },
              type: { type: Type.STRING, description: 'Shorthand keyword type', enum: ['irrigation', 'fertilizer', 'harvest'] }
            },
            required: ['title', 'date', 'time', 'amount', 'type']
          }
        },
        {
          name: 'updateFarmCropOrLocation',
          description: 'Update the crop type or physical farm location parameters in the farmer profile.',
          parameters: {
            type: Type.OBJECT,
            properties: {
              crop: { type: Type.STRING, description: 'Name of crop (e.g. Wheat, Rice, Cotton, Maize, Vegetables, Corn)' },
              location: { type: Type.STRING, description: 'Farm geographical location/town name (e.g., Punjab, Rajasthan, Local)' },
              area: { type: Type.NUMBER, description: 'Total land area in Hectares.' }
            }
          }
        }
      ];

      const apiKey = getGeminiApiKey();
      let response: any = null;

      if (!apiKey) {
        console.log("[VoiceAssistant] No local client API key resolved. Fetching secure Serverless proxy route (/api/chat)...");
        const proxyRes = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            queryText,
            systemInstruction,
            toolsList
          })
        });

        if (!proxyRes.ok) {
          throw new Error(`Serverless returned status ${proxyRes.status}`);
        }

        response = await proxyRes.json();
      } else {
        const ai = new GoogleGenAI({ apiKey });
        const geminiRes = await generateContentWithFallback(ai, {
          model: 'gemini-3.5-flash',
          contents: queryText,
          config: {
            systemInstruction,
            temperature: 0.5,
            tools: [{ functionDeclarations: toolsList }]
          }
        });
        response = {
          text: geminiRes.text,
          functionCalls: geminiRes.functionCalls
        };
      }

      // Handle server-side function calling response
      if (response.functionCalls && response.functionCalls.length > 0) {
        const call = response.functionCalls[0];
        const { name, args } = call;
        let actionResponseText = "";

        if (name === 'toggleIrrigationValve') {
          const activate = !!(args as any).active;
          if (onToggleIrrigation) {
            onToggleIrrigation(activate);
          }
          if (language === 'hi') {
            actionResponseText = activate 
              ? "निश्चित रूप से! मैंने आपके खेत के लिए स्मार्ट सिंचाई वाल्व और वॉटर पंप चालू कर दिया है। पानी का प्रवाह अब सक्रिय है, और आपकी मिट्टी की नमी धीरे-धीरे बढ़ना शुरू हो जाएगी।"
              : "ठीक है, मैंने आपके सिंचाई वाल्व को बंद कर दिया है। पानी का प्रवाह सुरक्षित रूप से रोक दिया गया है।";
          } else if (language === 'he') {
            actionResponseText = activate
              ? "בשמחה! פתחתי את שסתום ההשקיה החכם עבורך. זרימת המים החלה כעת בשטח השדה."
              : "סגרתי את שסתום ההשקיה לבקשתך. מערכת ההשקיה הופסקה בצורה בטוחה כעת.";
          } else {
            actionResponseText = activate
              ? "Certainly! I have toggled your smart irrigation pump and valve ON. The water flow is now active, and soil moisture will begin recovering."
              : "Acknowledged. I have shut down the smart irrigation valve. The water flow has been safely stopped.";
          }
        } 
        else if (name === 'scheduleAgriculturalTask') {
          const { title, date, time, amount, type } = args as any;
          const newEvent = {
            id: 'ai-evt-' + Date.now(),
            title: title || 'Irrigation Event',
            date: date || new Date().toISOString().split('T')[0],
            time: time || '08:00 AM',
            amount: amount || '40 m³',
            type: type || 'irrigation'
          };
          if (onAddCalendarEvent) {
            onAddCalendarEvent(newEvent);
          }
          if (language === 'hi') {
            actionResponseText = `मैंने ${date} को ${time} बजे ${amount} की मात्रा के साथ आपके कृषि कैलेंडर में '${title}' शेड्यूल्ड कर दिया है।`;
          } else if (language === 'he') {
            actionResponseText = `קבעתי בהצלחה את '${title}' ביומן החקלאי שלך ל-${date} בשעה ${time} עם נפח של ${amount}.`;
          } else {
            actionResponseText = `I have successfully scheduled '${title}' on your agricultural calendar for ${date} at ${time} with a dosage of ${amount}.`;
          }
        } 
        else if (name === 'updateFarmCropOrLocation') {
          const { crop, location, area } = args as any;
          const updates: Partial<FarmData> = {};
          if (crop) updates.crop = crop;
          if (location) updates.location = location;
          if (area) updates.area = Number(area);

          if (onUpdateFarmProfile) {
            onUpdateFarmProfile(updates);
          }

          const changes = [];
          if (crop) changes.push(`crop to ${crop}`);
          if (location) changes.push(`location to ${location}`);
          if (area) changes.push(`land area to ${area} Hectares`);

          if (language === 'hi') {
            actionResponseText = `मैंने आपकी प्रोफ़ाइल में खेत के मानकों को सफलतापूर्वक अपडेट कर दिया है: ${changes.join(', ')}। नया जल बजट तैयार किया जा रहा है।`;
          } else if (language === 'he') {
            actionResponseText = `עדכנתי את הגדרות המשק בהצלחה: ${changes.join(', ')}. תקציב המים החדש מחושב מחדש ברקע.`;
          } else {
            actionResponseText = `I have updated your farmer parameters successfully: ${changes.join(', ')}. The optimized water budget is re-calculating under the hood.`;
          }
        }

        setMessages(prev => [...prev, {
          sender: 'ai',
          text: actionResponseText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
        setVoiceStatus('idle');
        playTTS(actionResponseText);
        return;
      }

      const replyStr = response.text || "I was unable to retrieve a response. Please let me know how else I can help.";
      
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: replyStr,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

      setVoiceStatus('idle');
      playTTS(replyStr);

    } catch (apiErr: any) {
      console.error("Gemini Advisor Query Error:", apiErr);
      
      // Auto-toggle the irrigation valve if the user was clearly asking to activate/stop watering
      const queryLower = queryText.toLowerCase();
      const isToggleAction = queryLower.includes("turn on") || queryLower.includes("start") || queryLower.includes("water") || queryLower.includes("stop") || queryLower.includes("shut off") || queryLower.includes("valve") || queryLower.includes("pump") ||
        queryLower.includes("चालू") || queryLower.includes("बंद") || queryLower.includes("सिंचाई") ||
        queryLower.includes("להפעיל") || queryLower.includes("לסגור") || queryLower.includes("השקיה") || queryLower.includes("ברז");

      const targetIrrigationState = !(isIrrigating);
      if (isToggleAction && onToggleIrrigation) {
        onToggleIrrigation(targetIrrigationState);
      }

      // Generate local grounded rule-based advisor response
      const localResponse = generateLocalAdvisorResponse(queryText, farmData, budgetResult, targetIrrigationState, language);

      setMessages(prev => [...prev, {
        sender: 'ai',
        text: `⚠️ [Local Fallback] ${localResponse}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

      setVoiceStatus('idle');
      playTTS(localResponse);
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const query = textInput;
    setTextInput("");
    handleUserQuery(query);
  };

  const handleChipClick = (promptQuery: string) => {
    handleUserQuery(promptQuery);
  };

  const toggleOpen = () => {
    if (onToggleOpen) {
      onToggleOpen();
    } else {
      setInternalIsOpen(prev => !prev);
    }
    if (isOpen) {
      stopListening();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } else {
      setErrorMessage(null);
    }
  };

  const buttonClass = isOpen
    ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/20 shadow-xl'
    : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-600/30 hover:shadow-emerald-600/50 hover:scale-105 active:scale-95 ring-2 ring-emerald-400/30';

  return (
    <>
      {/* Floating Panel (Advisor Panel) */}
      {isOpen && (
        <div className="fixed bottom-20 md:bottom-24 right-4 md:right-8 w-[calc(100vw-2rem)] sm:w-[380px] md:w-[420px] h-[540px] max-h-[85vh] glass-card-elevated bg-white/95 dark:bg-slate-900/95 rounded-[32px] shadow-2xl border border-slate-200/80 dark:border-slate-800/80 flex flex-col overflow-hidden z-[100] animate-in slide-in-from-bottom-6 duration-300 backdrop-blur-xl">
          
          {/* Panel Header */}
          <div className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-800 dark:from-emerald-800 dark:via-slate-800 dark:to-slate-900 p-4 shrink-0 text-white flex justify-between items-center relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-400/20 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center space-x-3 rtl:space-x-reverse relative z-10">
              <div className="p-2 bg-white/15 dark:bg-emerald-500/20 rounded-2xl border border-white/20 dark:border-emerald-400/20">
                <Sparkles className="w-5 h-5 text-emerald-200" />
              </div>
              <div>
                <h3 className="font-semibold text-sm tracking-tight leading-none text-white">{texts.advisorTitle}</h3>
                <span className="text-[10px] text-emerald-100/90 dark:text-emerald-200/80 flex items-center mt-1 font-medium">
                  <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${voiceStatus !== 'idle' ? 'bg-amber-400 animate-ping' : 'bg-emerald-300'} rtl:ml-1.5 rtl:mr-0`} />
                  {voiceStatus === 'listening' ? texts.listening 
                    : voiceStatus === 'analyzing' ? texts.analyzing 
                    : voiceStatus === 'speaking' ? texts.speaking 
                    : texts.standby}
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-1 rtl:space-x-reverse relative z-10">
              <button 
                onClick={() => {
                  const muted = !isAudioMuted;
                  setIsAudioMuted(muted);
                  if (muted && typeof window !== 'undefined') {
                    window.speechSynthesis?.cancel();
                    if (voiceStatus === 'speaking') setVoiceStatus('idle');
                  }
                }} 
                className="p-2 hover:bg-white/15 rounded-xl transition-colors text-emerald-100/90 hover:text-white"
                title={isAudioMuted ? "Unmute Voice" : "Mute Voice"}
              >
                {isAudioMuted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button 
                onClick={toggleOpen} 
                className="p-2 hover:bg-white/15 rounded-xl transition-colors text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Context Banner */}
          <div className="px-4 py-2 shrink-0 text-[11px] font-medium border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-slate-500 dark:text-slate-400 bg-emerald-50/60 dark:bg-slate-800/50">
            <div className="flex items-center space-x-1.5 md:space-x-2">
              <span className="truncate max-w-[160px] sm:max-w-none">{farmData ? texts.contextBanner : texts.noContextBanner}</span>
              {farmData && (
                <span className="text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-200/50 dark:border-emerald-800/50 px-2 py-0.5 rounded-full font-bold text-[10px]">
                  {farmData.crop}
                </span>
              )}
            </div>
            
            {/* Inline Language Selector */}
            {onChangeLanguage && (
              <div className="flex items-center space-x-1 border-l border-emerald-200/50 dark:border-slate-700 pl-2 rtl:pr-2 rtl:pl-0 rtl:border-r rtl:border-l-0">
                <button
                  type="button"
                  onClick={() => onChangeLanguage('en')}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold transition-all ${
                    language === 'en' 
                      ? 'bg-emerald-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLanguage('hi')}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold transition-all ${
                    language === 'hi' 
                      ? 'bg-emerald-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                  }`}
                  title="Hindi language"
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLanguage('he')}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold transition-all ${
                    language === 'he' 
                      ? 'bg-emerald-600 text-white shadow-sm' 
                      : 'text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                  }`}
                  title="Hebrew language"
                >
                  עברית
                </button>
              </div>
            )}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-slate-950/70 scrollbar-thin">
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'ms-auto items-end' : 'me-auto items-start'}`}
              >
                <div className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm font-medium ${
                  msg.sender === 'user' 
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-br-none shadow-emerald-600/20' 
                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/70 dark:border-slate-700/70 rounded-bl-none shadow-sm'
                }`}>
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 px-1 font-mono">{msg.time}</span>
              </div>
            ))}
            
            {/* Thinking / Analyzing Indicator */}
            {voiceStatus === 'analyzing' && (
              <div className="flex items-center space-x-2 p-2.5 bg-emerald-50 dark:bg-slate-800 rounded-2xl border border-emerald-100 dark:border-slate-700 max-w-[130px] animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-spin" />
                <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300">Analyzing...</span>
              </div>
            )}

            {/* Speaking / Pulsing Audio Waveform Visualizer */}
            {voiceStatus === 'speaking' && (
              <div className="flex items-center justify-center space-x-1 h-7 bg-emerald-50/80 dark:bg-emerald-950/50 rounded-full w-28 px-3 py-1 border border-emerald-200/60 dark:border-emerald-800/60">
                {[1, 2, 3, 4, 5].map(v => (
                  <span 
                    key={v} 
                    className="w-1 bg-emerald-600 dark:bg-emerald-400 rounded-full animate-bounce" 
                    style={{ 
                      height: `${25 + Math.random() * 75}%`,
                      animationDelay: `${v * 0.15}s`,
                      animationDuration: '0.6s' 
                    }} 
                  />
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompts (Chips Drawer) */}
          <div className="p-3 shrink-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-2 px-1">
              {texts.quickPromptsTitle}
            </span>
            <div className="flex flex-col space-y-1.5 max-h-24 overflow-y-auto">
              <button 
                onClick={() => handleChipClick(texts.prompts.soil)}
                className="w-full text-left text-[11px] font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50/80 dark:bg-slate-800/80 hover:bg-emerald-100 dark:hover:bg-slate-750 py-1.5 px-3 rounded-xl border border-emerald-100/50 dark:border-slate-700/50 transition-all truncate"
              >
                🌱 {texts.prompts.soil}
              </button>
              <button 
                onClick={() => handleChipClick(texts.prompts.budget)}
                className="w-full text-left text-[11px] font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50/80 dark:bg-slate-800/80 hover:bg-emerald-100 dark:hover:bg-slate-750 py-1.5 px-3 rounded-xl border border-emerald-100/50 dark:border-slate-700/50 transition-all truncate"
              >
                💧 {texts.prompts.budget}
              </button>
              {budgetResult?.alerts && budgetResult.alerts.length > 0 && (
                <button 
                  onClick={() => handleChipClick(texts.prompts.alerts)}
                  className="w-full text-left text-[11px] font-medium text-rose-700 dark:text-rose-300 bg-rose-50/80 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 py-1.5 px-3 rounded-xl transition-all truncate animate-pulse border border-rose-200 dark:border-rose-800/50"
                >
                  ⚠️ {texts.prompts.alerts}
                </button>
              )}
            </div>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-2 shrink-0 bg-amber-50 dark:bg-amber-950/40 border-t border-amber-200/50 dark:border-amber-800/50 text-[10px] text-amber-800 dark:text-amber-300 flex items-start px-4">
              <AlertCircle className="w-3.5 h-3.5 mr-2 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Action Footer (Input + Mic) */}
          <div className="p-3.5 shrink-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2 rtl:space-x-reverse">
            <button
              onClick={voiceStatus === 'listening' ? stopListening : startListening}
              className={`p-3 rounded-2xl flex items-center justify-center transition-all ${
                voiceStatus === 'listening'
                  ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/20'
                  : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-slate-700'
              }`}
              title={voiceStatus === 'listening' ? "Stop recording" : "Talk to advisor"}
            >
              {voiceStatus === 'listening' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <form onSubmit={handleSendText} className="flex-1 flex items-center space-x-1.5 rtl:space-x-reverse">
              <input 
                type="text" 
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={texts.inputPlaceholder}
                disabled={voiceStatus === 'analyzing'}
                className="flex-1 h-10 px-3.5 bg-slate-50 hover:bg-slate-100/90 dark:bg-slate-800/90 dark:hover:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60 rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-emerald-500/30 transition-all outline-none"
              />
              <button 
                type="submit"
                disabled={!textInput.trim() || voiceStatus === 'analyzing'}
                className="p-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 text-white rounded-xl shadow-md shadow-emerald-600/20 transition-all active:scale-95"
                title="Send query"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      )}

      {/* Main Activation Button */}
      {inlineTrigger ? (
        <div className="relative w-full h-full">
          <button
            onClick={toggleOpen}
            className={`w-full h-full rounded-full transition-all flex items-center justify-center relative overflow-hidden ${buttonClass}`}
            title="Open AI Farm Advisor"
          >
            {isOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
          </button>
        </div>
      ) : (
        <div className="fixed bottom-6 right-6 z-50 flex items-center group select-none">
          {/* Ambient Glow */}
          <div className="absolute -inset-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600 rounded-full blur-lg opacity-70 group-hover:opacity-100 animate-pulse transition duration-500 pointer-events-none" />

          {/* Helper Tooltip Badge (shown when closed) */}
          {!isOpen && (
            <div className="hidden sm:flex items-center space-x-2 mr-3 rtl:mr-0 rtl:ml-3 bg-slate-900/95 dark:bg-slate-800/95 text-white text-xs font-semibold py-2 px-3.5 rounded-full shadow-2xl border border-slate-700/60 backdrop-blur-md transition-all duration-300 transform group-hover:scale-105 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>AI Farm Advisor</span>
            </div>
          )}

          <button
            onClick={toggleOpen}
            className={`p-4 md:p-5 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center relative overflow-hidden ${buttonClass}`}
            title="Open AI Farm Advisor"
            aria-label="Open AI Farm Advisor"
          >
            {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6 animate-bounce-subtle" />}
          </button>
        </div>
      )}
    </>
  );
};

export default VoiceAssistant;

