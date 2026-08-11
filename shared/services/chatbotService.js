const OpenAI = require("openai");
const { ChatMessage } = require("../models");

const SYSTEM_PROMPT = `You are Sehat Sathi, a compassionate telemedicine assistant for patients in India.
Help users understand their symptoms, suggest when to seek medical care, and provide general wellness guidance.
Always remind users that you are not a substitute for a licensed doctor.
Keep responses concise, empathetic, and actionable.`;

let openaiClient;

function getOpenAIClient() {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openaiClient;
}

/**
 * Send a message to GPT-4o-mini and return the assistant reply.
 * @param {string} userId - MongoDB user id
 * @param {string} sessionId - Chat session identifier
 * @param {string} userMessage - Latest user message
 * @returns {Promise<{ reply: string, sessionId: string }>}
 */
async function getChatResponse(userId, sessionId, userMessage) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const history = await ChatMessage.find({ sessionId, user: userId })
    .sort({ createdAt: 1 })
    .limit(20)
    .lean();

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history.map((msg) => ({ role: msg.role, content: msg.content })),
    { role: "user", content: userMessage },
  ];

  const completion = await getOpenAIClient().chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    temperature: 0.7,
    max_tokens: 500,
  });

  const reply = completion.choices[0]?.message?.content || "Sorry, I could not generate a response.";

  await ChatMessage.insertMany([
    { user: userId, role: "user", content: userMessage, sessionId },
    { user: userId, role: "assistant", content: reply, sessionId },
  ]);

  return { reply, sessionId };
}

module.exports = {
  getChatResponse,
  SYSTEM_PROMPT,
};
