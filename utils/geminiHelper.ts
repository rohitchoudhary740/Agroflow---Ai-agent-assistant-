import { GoogleGenAI } from "@google/genai";

/**
 * Safely resolves the Gemini API key from various environments
 * (both Vite client-side locally and the cloud developer sandbox).
 */
export function getGeminiApiKey(): string {
  // 1. Try Vite's client-side environment variables (standard for Vite)
  if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
    const metaEnv = (import.meta as any).env;
    if (metaEnv.VITE_GEMINI_API_KEY) return metaEnv.VITE_GEMINI_API_KEY;
    if (metaEnv.VITE_API_KEY) return metaEnv.VITE_API_KEY;
    if (metaEnv.GEMINI_API_KEY) return metaEnv.GEMINI_API_KEY;
    if (metaEnv.API_KEY) return metaEnv.API_KEY;
  }

  // 2. Try window properties
  if (typeof window !== 'undefined') {
    if ((window as any).VITE_GEMINI_API_KEY) return (window as any).VITE_GEMINI_API_KEY;
    if ((window as any).GEMINI_API_KEY) return (window as any).GEMINI_API_KEY;
    if ((window as any).process?.env?.VITE_GEMINI_API_KEY) return (window as any).process.env.VITE_GEMINI_API_KEY;
    if ((window as any).process?.env?.API_KEY) return (window as any).process.env.API_KEY;
    if ((window as any).process?.env?.GEMINI_API_KEY) return (window as any).process.env.GEMINI_API_KEY;
  }

  // 3. Try standard node process env in a heavily guarded try-catch block
  try {
    if (typeof process !== 'undefined' && process.env) {
      return process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.API_KEY || "";
    }
  } catch (e) {
    // Suppress reference error
  }

  return "";
}

/**
 * Creates and returns an initialized GoogleGenAI client with the resolved API key.
 * Throws a clear error if no key is present.
 */
export function getGeminiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Robust wrapper around generateContent that tries a list of models in order.
 * If a model fails with a 503, 404, or any error, it automatically falls back
 * to the next stable/available model in the list.
 */
export async function generateContentWithFallback(
  ai: GoogleGenAI,
  params: {
    model?: string;
    contents: any;
    config?: any;
  },
  defaultFallbackModels: string[] = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash']
): Promise<any> {
  const modelsToTry: string[] = [];
  
  // Try the requested model first if provided
  if (params.model) {
    modelsToTry.push(params.model);
  }
  
  // Append fallback models to the list, avoiding duplicates
  for (const m of defaultFallbackModels) {
    if (!modelsToTry.includes(m)) {
      modelsToTry.push(m);
    }
  }

  let lastError: any = null;

  for (const modelName of modelsToTry) {
    try {
      console.log(`[Gemini RAG] Attempting content generation with model: ${modelName}`);
      const response = await ai.models.generateContent({
        model: modelName,
        contents: params.contents,
        config: params.config
      });
      console.log(`[Gemini RAG] Success using model: ${modelName}`);
      return response;
    } catch (error: any) {
      console.warn(`[Gemini RAG] Model ${modelName} failed. Error:`, error);
      lastError = error;
      
      // If the error message clearly says the key is missing or invalid, we stop retrying
      const errMsg = String(error?.message || "").toLowerCase();
      if (errMsg.includes("key_invalid") || errMsg.includes("api key not valid") || errMsg.includes("invalid api key")) {
        throw error;
      }
    }
  }

  throw lastError || new Error("All Gemini models failed to generate content.");
}

