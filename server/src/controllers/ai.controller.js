const { GoogleGenAI } = require('@google/genai');

// Simple in-memory cache to avoid redundant Gemini API calls for the same fruit
const fruitInfoCache = new Map();

/**
 * POST /api/v1/ai/fruit-info
 * Generates health benefits, dehydration/making process, nutrition highlights,
 * and storage tips for a given dehydrated fruit using Google Gemini.
 */
exports.getFruitInfo = async (req, res, next) => {
  try {
    const { fruitName, language = 'English' } = req.body;

    if (!fruitName || typeof fruitName !== 'string' || !fruitName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'fruitName is required.',
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'GEMINI_API_KEY is not configured on the server.',
      });
    }

    const cleanName = fruitName.trim();
    const cacheKey = `${cleanName.toLowerCase()}::${language.toLowerCase()}`;

    if (fruitInfoCache.has(cacheKey)) {
      return res.status(200).json({
        success: true,
        cached: true,
        data: fruitInfoCache.get(cacheKey),
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const prompt = `You are a nutritionist and food processing expert for a dehydrated fruit marketplace.
Provide helpful, accurate information about "${cleanName}" (dehydrated/dried fruit) in ${language}.
Respond ONLY with valid JSON (no markdown code fences) using this exact structure:
{
  "summary": "2-sentence overview of this dehydrated fruit",
  "benefits": ["benefit 1", "benefit 2", "benefit 3", "benefit 4"],
  "makingProcess": ["step 1", "step 2", "step 3", "step 4"],
  "nutritionHighlights": ["highlight 1", "highlight 2", "highlight 3"],
  "storageTips": "1-2 sentences on how to store it to keep it fresh"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text);
    fruitInfoCache.set(cacheKey, parsed);

    return res.status(200).json({
      success: true,
      cached: false,
      data: parsed,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/ai/chat
 * Interactive AI chatbot for dehydrated fruit questions (benefits, making process, storage, etc.)
 */
exports.chatWithAi = async (req, res, next) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'message is required.',
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'GEMINI_API_KEY is not configured on the server.',
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
          .join('\n')
      : '';

    const prompt = `You are a friendly, knowledgeable assistant for a Dehydrated Fruit Marketplace.
Help the user with questions about dehydrated fruits:
- Health benefits, nutrition, how they are made/dehydrated, recipes, and storage tips.
- Suggesting which dehydrated fruits may support specific health conditions or wellness goals (e.g., digestion, immunity, iron/energy, heart health, skin) and explaining why.
- Always add a brief, polite medical disclaimer when advising on health conditions/illnesses (e.g., remind them to consult a doctor, especially for conditions like diabetes or allergies).
Reply in the same language the user uses (English, Hindi, or Hinglish). Keep answers concise, helpful, and easy to read.

${recentHistory ? `Conversation so far:\n${recentHistory}\n` : ''}User: ${message.trim()}
Assistant:`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
    });

    return res.status(200).json({
      success: true,
      data: {
        reply: response.text?.trim() || 'Sorry, I could not generate a response.',
      },
    });
  } catch (error) {
    return next(error);
  }
};
