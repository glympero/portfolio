// Netlify function for "Chat with George". All behaviour lives in
// src/chat/askGeorge.mjs (grounded answers, sources, refusal, CV shortcut).
import OpenAI from "openai";
import { createHandler } from "../../src/chat/chatHandler.mjs";

export const handler = createHandler({
  client: new OpenAI({ apiKey: process.env.OPENAI_API_KEY }),
  vectorStoreId: process.env.VECTOR_STORE_ID,
});
