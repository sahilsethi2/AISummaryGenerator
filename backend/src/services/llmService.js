const axios = require('axios');
const config = require('../config/env');
const logger = require('../config/logger');

const SYSTEM_PROMPT = `You are a senior sales analyst.

Using the following structured sales insights, generate a concise executive summary suitable for company leadership.

Focus on:
- overall performance
- key trends
- risks
- opportunities

Return a professional narrative summary.`;

/**
 * Generate an executive summary from structured sales insights.
 * @param {object} insights – JSON output from dataParser
 * @returns {Promise<string>} AI-generated narrative summary
 */
async function generateSummary(insights) {
  const dataBlock = JSON.stringify(insights, null, 2);
  const userPrompt = `Data:\n${dataBlock}`;

  if (config.llmProvider === 'groq') {
    return callGroq(userPrompt);
  }
  // Default to Gemini
  return callGemini(userPrompt);
}

// ── Google Gemini ───────────────────────────────────────────
async function callGemini(userPrompt) {
  const apiKey = config.geminiApiKey;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  const body = {
    contents: [
      {
        parts: [
          { text: SYSTEM_PROMPT },
          { text: userPrompt },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 1024,
    },
  };

  try {
    const { data } = await axios.post(url, body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    });
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini');
    logger.info('Gemini summary generated successfully');
    return text.trim();
  } catch (err) {
    const status = err?.response?.status;
    const errorMsg = err?.response?.data?.error?.message || err.message;
    
    if (status === 429) {
      logger.error(`Gemini API rate limit exceeded: ${errorMsg}`);
      throw new Error('Gemini API rate limit exceeded. Please wait a few minutes or switch to LLM_PROVIDER=groq in .env');
    }
    
    logger.error(`Gemini API error (${status}): ${errorMsg}`);
    throw new Error(`Failed to generate summary from Gemini API: ${errorMsg}`);
  }
}

// ── Groq (Llama 3) ─────────────────────────────────────────
async function callGroq(userPrompt) {
  const apiKey = config.groqApiKey;
  if (!apiKey) throw new Error('GROQ_API_KEY is not configured');

  const url = 'https://api.groq.com/openai/v1/chat/completions';

  const body = {
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.4,
    max_tokens: 1024,
  };

  try {
    const { data } = await axios.post(url, body, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error('Empty response from Groq');
    logger.info('Groq summary generated successfully');
    return text.trim();
  } catch (err) {
    const status = err?.response?.status;
    const errorMsg = err?.response?.data?.error?.message || err.message;
    
    if (status === 429) {
      logger.error(`Groq API rate limit exceeded: ${errorMsg}`);
      throw new Error('Groq API rate limit exceeded. Please wait a few minutes.');
    }
    
    logger.error(`Groq API error (${status}): ${errorMsg}`);
    throw new Error(`Failed to generate summary from Groq API: ${errorMsg}`);
  }
}

module.exports = { generateSummary };
