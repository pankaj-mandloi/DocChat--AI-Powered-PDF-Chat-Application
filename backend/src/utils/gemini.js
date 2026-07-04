const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const BASE = "https://generativelanguage.googleapis.com/v1beta";
const EMBED_MODEL = "gemini-embedding-001";
const LLM_MODEL = "gemini-2.5-flash";

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

class GeminiQuotaError extends Error {
  constructor(message) {
    super(message);
    this.name = "GeminiQuotaError";
    this.isQuotaError = true;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Wraps any Gemini fetch call with retry + exponential backoff.
// Retries on 429 (quota/rate limit) and 503 (overloaded).
// Throws GeminiQuotaError on final failure so callers can show a clean message.
const withRetry = async (fn) => {
  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const isRetryable = error.status === 429 || error.status === 503;

      if (!isRetryable || attempt === MAX_RETRIES) {
        if (isRetryable) {
          throw new GeminiQuotaError(
            "AI service is busy right now. Please try again in a moment."
          );
        }
        throw error;
      }

      const delay = BASE_DELAY_MS * Math.pow(2, attempt);
      console.warn(`Gemini call failed (attempt ${attempt + 1}/${MAX_RETRIES + 1}), retrying in ${delay}ms...`);
      await sleep(delay);
    }
  }

  throw lastError;
};

const geminiFetch = async (url, body) => {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (data.error) {
    const err = new Error(data.error.message);
    err.status = data.error.code || res.status;
    throw err;
  }

  return data;
};

const embedDocument = async (text) => {
  return withRetry(async () => {
    const data = await geminiFetch(
      `${BASE}/models/${EMBED_MODEL}:embedContent?key=${GEMINI_API_KEY}`,
      {
        model: `models/${EMBED_MODEL}`,
        content: { parts: [{ text }], role: "user" },
        taskType: "RETRIEVAL_DOCUMENT",
      }
    );
    return data.embedding.values;
  });
};

const embedQuery = async (text) => {
  return withRetry(async () => {
    const data = await geminiFetch(
      `${BASE}/models/${EMBED_MODEL}:embedContent?key=${GEMINI_API_KEY}`,
      {
        model: `models/${EMBED_MODEL}`,
        content: { parts: [{ text }], role: "user" },
        taskType: "RETRIEVAL_QUERY",
      }
    );
    return data.embedding.values;
  });
};

const generateAnswerStream = async function* (question, contextChunks, chatHistory = []) {
  const contextText = contextChunks
    .map((c, i) => `[Source ${i + 1} — Page ${c.pageNumber}]\n${c.text}`)
    .join("\n\n---\n\n");

  // Smart context — max 4000 chars of history instead of fixed 6 messages
  // Isse short conversations mein zyada history milegi
  // aur long conversations mein relevant history milegi
  const buildHistory = (messages, maxChars = 4000) => {
    const recent = [...messages].reverse(); // newest first
    let total = 0;
    const selected = [];

    for (const msg of recent) {
      const line = `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`;
      if (total + line.length > maxChars) break;
      selected.unshift(line); // add to front (maintain order)
      total += line.length;
    }

    return selected.join("\n");
  };

  const historyText = buildHistory(chatHistory);

  const prompt = `You are a helpful assistant that answers questions strictly based on the provided document context.

RULES:
1. Answer ONLY using information from the context below.
2. If the answer is not in the context, say: "I don't have enough information in this document to answer that question."
3. Always cite which source(s) you used.
4. Be concise but complete.
5. Never make up information not in the context.
6. Use the conversation history to understand follow-up questions.

DOCUMENT CONTEXT:
${contextText}

${historyText ? `CONVERSATION HISTORY:\n${historyText}\n` : ""}
USER QUESTION: ${question}

ANSWER:`;

  const data = await withRetry(() =>
    geminiFetch(
      `${BASE}/models/${LLM_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: prompt }], role: "user" }],
        generationConfig: {
          temperature: 0.2,
          topP: 0.8,
          maxOutputTokens: 1024,
        },
      }
    )
  );

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (text) yield text;
};

module.exports = { embedDocument, embedQuery, generateAnswerStream, GeminiQuotaError };