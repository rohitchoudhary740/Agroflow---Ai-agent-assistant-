import { GoogleGenAI } from '@google/genai';

export default async function handler(req: any, res: any) {
  // Set CORS headers for security
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { queryText, systemInstruction, toolsList } = req.body;
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ 
      error: 'GEMINI_API_KEY is not configured on the server. Please set it in your hosting dashboard.' 
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Ordered priority list of models to try
    const modelsToTry = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`[Vercel Serverless] Attempting Gemini query with: ${modelName}`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: queryText,
          config: {
            systemInstruction,
            temperature: 0.5,
            tools: toolsList ? [{ functionDeclarations: toolsList }] : undefined
          }
        });
        console.log(`[Vercel Serverless] Success using: ${modelName}`);
        return res.status(200).json({
          text: response.text,
          functionCalls: response.functionCalls
        });
      } catch (err: any) {
        console.warn(`[Vercel Serverless] Model ${modelName} failed. Error:`, err);
        lastError = err;
        
        const errMsg = String(err?.message || "").toLowerCase();
        if (errMsg.includes("key_invalid") || errMsg.includes("api key not valid") || errMsg.includes("invalid api key")) {
          break;
        }
      }
    }

    throw lastError || new Error("All Gemini models failed on the server.");
  } catch (error: any) {
    console.error("[Vercel Serverless Error]:", error);
    return res.status(500).json({ error: error.message || 'Internal AI Server Error' });
  }
}
