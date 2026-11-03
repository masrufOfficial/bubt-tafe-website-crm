// Google Gemini Integration Helper for BUBT TAFE Platform
// Supports Gemini 1.5 Flash / Gemini 2.0 Flash with automatic fallback

export interface GeminiMessage {
  role: "user" | "model";
  parts: [{ text: string }];
}

export interface CallGeminiOptions {
  apiKey?: string;
  systemInstruction?: string;
  temperature?: number;
  maxOutputTokens?: number;
  model?: string;
}

export interface GeminiResponse {
  text: string;
  source: "gemini" | "local_fallback";
  model?: string;
  error?: string;
}

// Candidate models to try in sequence - prioritized for Google AI API
const CANDIDATE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.7-flash",
  "gemini-3.1-flash-lite",
  "gemini-3-flash-preview",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
];

const DEFAULT_SERVER_KEY = "AQ.Ab8RN6KoWi8njWsmtbeH2kPHThqVavk4rRR_jBm5Fpj37Nildg";

export async function callGemini(
  prompt: string,
  history: GeminiMessage[] = [],
  options: CallGeminiOptions = {}
): Promise<GeminiResponse> {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    options.apiKey ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    DEFAULT_SERVER_KEY
  ).trim();

  if (!apiKey) {
    return {
      text: "",
      source: "local_fallback",
      error: "No Gemini API Key provided. Operating in heuristic fallback mode.",
    };
  }

  const contents = [
    ...history,
    {
      role: "user",
      parts: [{ text: prompt }],
    },
  ];

  const requestBody: any = {
    contents,
    generationConfig: {
      temperature: options.temperature ?? 0.85,
      maxOutputTokens: options.maxOutputTokens ?? 2000,
    },
  };

  if (options.systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: options.systemInstruction }],
    };
  }

  const modelsToTry = options.model ? [options.model, ...CANDIDATE_MODELS.filter(m => m !== options.model)] : CANDIDATE_MODELS;
  let lastError = "";

  for (const model of modelsToTry) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const candidate = data.candidates?.[0];
        const generatedText = candidate?.content?.parts?.[0]?.text || "";
        if (generatedText) {
          return {
            text: generatedText,
            source: "gemini",
            model,
          };
        }
      } else {
        const errText = await res.text();
        lastError = `Gemini (${model}) status ${res.status}: ${errText}`;
        console.warn(lastError);
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      lastError = err?.message || String(err);
      console.warn(`Gemini (${model}) connection exception:`, err);
    }
  }

  // Graceful fallback if API call failed across all candidate models
  return {
    text: "",
    source: "local_fallback",
    error: lastError,
  };
}

export async function testGeminiKey(apiKey: string): Promise<{ valid: boolean; model?: string; error?: string }> {
  const trimmed = apiKey.trim();
  if (!trimmed) return { valid: false, error: "API Key cannot be empty" };

  for (const model of CANDIDATE_MODELS) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${trimmed}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: "Hello, reply with the word OK." }] }],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const candidate = data.candidates?.[0];
        const text = candidate?.content?.parts?.[0]?.text || "";
        if (text) {
          return { valid: true, model };
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        const msg = errData?.error?.message || `HTTP ${res.status}`;
        if (res.status === 400 || res.status === 403) {
          return { valid: false, error: msg };
        }
      }
    } catch (e: any) {
      // continue to next model
    }
  }
  return { valid: false, error: "Could not connect to Gemini API with this key." };
}

