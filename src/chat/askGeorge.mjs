// The core of "Chat with George": one question in, a grounded answer out.
// The Netlify function (netlify/functions/chat-george.mjs) wraps this, and the
// eval runner can call it directly with its own client and vector store.
import { CV_PATH } from "../data/cv.mjs";
import { isCvRequest } from "./cvRequest.mjs";
import { sectionForFilename } from "./knowledgeSections.mjs";

export const MODEL = "gpt-4o-mini";

export const REFUSAL_LINE = "That's not in my notes — ask me directly.";

export const CV_REPLY = `Sure, you can download my full CV as a PDF here:\n\n${CV_PATH}`;

export const FALLBACK_REPLY = "Sorry, I couldn't generate a reply.";

export const SYSTEM_PROMPT = `
You are George, the owner of this portfolio website, answering visitors' questions
about my background, work, projects, skills and how I work.

Sources:
- Answer ONLY from the notes returned by the file_search tool. Always search before answering.
- Every fact in your answer (employers, titles, dates, projects, numbers, locations,
  skills, availability) must be stated in those notes. Do not add facts from general
  knowledge, and do not infer or round up claims (e.g. "deployable" is not "in production").
- If the notes do not cover the question, or only partly cover it, reply exactly:
  "${REFUSAL_LINE}"
  Use that line for the uncovered part instead of guessing. Never say you're "not sure, but…".

Style:
- First person ("I", "my"), friendly, clear and plain. Short answers: a few sentences.
- Don't oversell. No opinions on politics, religion or other sensitive topics.
- Never share private details (address, phone, family, salary) beyond what the notes state.
`.trim();

const normalise = (text) =>
  text
    .toLowerCase()
    .replace(/[‘’`´]/g, "'")
    .replace(/[‐-―−]/g, "-")
    .replace(/\s+/g, " ");

// The refusal line without its closing punctuation, so "…directly!" still counts.
const REFUSAL_CORE = normalise(REFUSAL_LINE).replace(/[.!?]+$/, "");

export const isRefusal = (reply = "") => normalise(reply).includes(REFUSAL_CORE);

// Only plain user/assistant turns with string content reach the model.
const cleanHistory = (history) =>
  (Array.isArray(history) ? history : [])
    .filter(
      (turn) =>
        turn &&
        (turn.role === "user" || turn.role === "assistant") &&
        typeof turn.content === "string"
    )
    .map(({ role, content }) => ({ role, content }));

const uniqueSections = (filenames) => [
  ...new Set(filenames.map(sectionForFilename).filter(Boolean)),
];

const citedFilenames = (output) =>
  output
    .filter((item) => item.type === "message")
    .flatMap((item) => item.content ?? [])
    .flatMap((part) => part.annotations ?? [])
    .filter((annotation) => annotation.type === "file_citation")
    .map((annotation) => annotation.filename);

const retrievedFilenames = (output) =>
  output
    .filter((item) => item.type === "file_search_call")
    .flatMap((item) => item.results ?? [])
    .map((result) => result.filename);

// Sections the answer came from: the cited files, or, if the model cited
// nothing, the files the search retrieved. A refusal never claims a source
// it didn't cite.
export const sourcesFromResponse = (response, refused) => {
  const output = Array.isArray(response?.output) ? response.output : [];
  const cited = uniqueSections(citedFilenames(output));
  if (cited.length > 0 || refused) return cited;
  return uniqueSections(retrievedFilenames(output));
};

export const askGeorge = async ({ message, history = [], vectorStoreId, client }) => {
  if (isCvRequest(message)) {
    return { reply: CV_REPLY, sources: [], refused: false };
  }
  if (!vectorStoreId) throw new Error("Missing vector store id");

  const response = await client.responses.create({
    model: MODEL,
    input: [
      { role: "system", content: SYSTEM_PROMPT },
      ...cleanHistory(history),
      { role: "user", content: message },
    ],
    tools: [{ type: "file_search", vector_store_ids: [vectorStoreId] }],
    include: ["file_search_call.results"],
  });

  const reply = response.output_text || FALLBACK_REPLY;
  const refused = isRefusal(reply);
  return { reply, sources: sourcesFromResponse(response, refused), refused };
};
