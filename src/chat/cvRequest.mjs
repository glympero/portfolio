// Decides whether a chat message is asking for George's CV, so the chatbot can
// reply with the download link instead of calling the model. Matches whole
// words only: "OpenCV", "CVE" or "resume work" must not trigger it.

// "cv", "curriculum vitae" and the accented spellings are unambiguous nouns.
const CV_NOUN = /(^|[^\p{L}\p{N}])(cv|curriculum vitae|résumé|resumé)(?=$|[^\p{L}\p{N}])/iu;

// Plain "resume" is also a verb, so it only counts as a noun after a
// determiner ("your resume", "a resume") or as the whole message.
const RESUME_NOUN = /\b(your|a|the|my|his|george'?s)\s+resume\b/i;
const RESUME_ALONE = /^\s*resume\s*[?.!]*\s*$/i;

export const isCvRequest = (message = "") =>
  CV_NOUN.test(message) || RESUME_NOUN.test(message) || RESUME_ALONE.test(message);
