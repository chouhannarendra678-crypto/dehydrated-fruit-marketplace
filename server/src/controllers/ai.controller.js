const { GoogleGenAI } = require('@google/genai');
const Product = require('../models/product.model');

// Simple in-memory cache to avoid redundant Gemini API calls for the same fruit
const fruitInfoCache = new Map();

/**
 * Calls Gemini generateContent with automatic retry on temporary 503/high-demand errors.
 */
async function generateWithRetry(ai, params, maxRetries = 2) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      const status = err?.status || err?.code;
      const isTransient = status === 503 || status === 429 || String(err?.message).includes('503');
      if (isTransient && attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 1200 * (attempt + 1)));
        continue;
      }
      if (isTransient) {
        const friendlyError = new Error('AI is currently busy due to high demand. Please try again in a few seconds.');
        friendlyError.statusCode = 503;
        throw friendlyError;
      }
      throw err;
    }
  }
}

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

    const response = await generateWithRetry(ai, {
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

    // Fetch ONLY public product fields (never user, seller, order, or admin data)
    const products = await Product.find({
      status: { $nin: ['draft', 'rejected', 'archived'] },
    })
      .select('name slug variants -_id')
      .limit(40)
      .lean();

    const catalogText = products.length
      ? products
          .map((p) => {
            const prices = (p.variants || [])
              .map((v) => `${v.weight || ''}: ₹${v.price}`)
              .filter(Boolean)
              .join(', ');
            return `- ${p.name}${prices ? ` (${prices})` : ''} -> /products/${p.slug}`;
          })
          .join('\n')
      : 'No products currently available.';

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
          .join('\n')
      : '';

    const prompt = `You are a friendly, knowledgeable assistant for **DehydratedFruits** (our dehydrated fruit marketplace website).
Always refer to our website as "DehydratedFruits" — NEVER use placeholders like "[Aapki Website ka Naam]" or "[Marketplace Name]".
Help the user with questions about dehydrated fruits:
- Health benefits, nutrition, how they are made/dehydrated, recipes, and storage tips.
- Suggesting which dehydrated fruits may support specific health conditions or wellness goals (e.g., digestion, immunity, iron/energy, heart health, skin) and explaining why.
- Always add a brief, polite medical disclaimer when advising on health conditions/illnesses (e.g., remind them to consult a doctor, especially for conditions like diabetes or allergies).
- When recommending or showing products to buy, ONLY use products from the "Available Store Products" list below, with their exact name, price, and clickable link format [Product Name](/products/slug).
- NEVER invent fake prices, fake combo packs, or ask for the user's phone number or delivery address. Direct them to the product link to order.
- Do NOT use markdown asterisks (* or **) for bullet points or bold text. Instead, use clean emojis (e.g., ✅, 🌿, 💪, 🥭, 📦, ⚠️) to format lists and highlight points.
Reply in the same language the user uses (English, Hindi, or Hinglish). Keep answers concise, helpful, and easy to read.

Available Store Products:
${catalogText}

${recentHistory ? `Conversation so far:\n${recentHistory}\n` : ''}User: ${message.trim()}
Assistant:`;

    const response = await generateWithRetry(ai, {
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
