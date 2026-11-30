// HTTP wrapper around askGeorge for the Netlify function. Takes its OpenAI
// client and vector store id as arguments so it can be tested without network.
import { askGeorge } from "./askGeorge.mjs";

const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const createHandler =
  ({ client, vectorStoreId }) =>
  async (event) => {
    if (event.httpMethod !== "POST") {
      return { statusCode: 405, body: "Method Not Allowed" };
    }

    try {
      const { message, history = [] } = JSON.parse(event.body || "{}");
      if (typeof message !== "string" || !message.trim() || !vectorStoreId) {
        return { statusCode: 400, body: "Missing message or vector store id" };
      }
      return json(200, await askGeorge({ message, history, vectorStoreId, client }));
    } catch (err) {
      console.error("chat-george error:", err);
      return { statusCode: 500, body: "Chat failed" };
    }
  };
