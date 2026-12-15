const { Groq } = require('groq-sdk');

/**
 * Groq key pool.
 *
 * Add one or more keys in backend/.env:
 *   GROQ_API_KEY=gsk_first
 *   GROQ_API_KEY_2=gsk_second
 *   # or GROQ_API_KEYS=gsk_first,gsk_second
 *
 * Every request tries each key in order and each model in order. If a key is
 * out of tokens, rate-limited, or rejected, the next key is used automatically.
 */
const getApiKeys = () => {
  const raw = [
    process.env.GROQ_API_KEY,
    process.env.GROQ_API_KEY_2,
    process.env.GROQ_API_KEY_3,
    process.env.GROQ_API_KEYS,
  ]
    .filter(Boolean)
    .flatMap((value) => String(value).split(','))
    .map((value) => value.trim())
    .filter(Boolean);
  return [...new Set(raw)];
};

const dedupe = (list) => [...new Set(list.filter(Boolean))];

const getVisionModels = () =>
  dedupe([process.env.GROQ_VISION_MODEL, 'qwen/qwen3.8-27b']);

const getTextModels = () =>
  dedupe([
    process.env.GROQ_MODEL,
    'openai/gpt-oss-120b',
    'qwen/qwen3.8-27b',
    'openai/gpt-oss-20b',
  ]);

/**
 * Try each key x model until one call succeeds.
 * Returns { response, model, keyIndex } or throws the last error.
 */
const createChatCompletion = async ({
  messages,
  models = getTextModels(),
  temperature = 0.5,
  max_tokens,
  response_format,
}) => {
  const keys = getApiKeys();
  if (keys.length === 0) {
    throw new Error('No GROQ_API_KEY is set');
  }

  let lastError = null;

  for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
    const groq = new Groq({ apiKey: keys[keyIndex] });
    for (const model of models) {
      try {
        const payload = { model, messages, temperature };
        if (max_tokens) payload.max_tokens = max_tokens;
        if (response_format) payload.response_format = response_format;
        const response = await groq.chat.completions.create(payload);
        return { response, model, keyIndex };
      } catch (err) {
        lastError = err;
        const status = err.status || err.statusCode || 'error';
        console.warn(
          `[Groq] key #${keyIndex + 1} model ${model} failed (${status}): ${err.message}`
        );
      }
    }
  }

  throw lastError || new Error('All Groq keys and models failed');
};

const parseJsonResponse = (raw = '') => {
  const cleaned = String(raw)
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : cleaned);
};

module.exports = {
  getApiKeys,
  getVisionModels,
  getTextModels,
  createChatCompletion,
  parseJsonResponse,
};
