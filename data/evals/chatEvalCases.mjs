// The "Chat with George" eval set: questions run against askGeorge by
// `npm run eval:chat` (scripts/eval-chat.mjs) before each deploy.
//
// Each case has a deterministic pass rule, checked by src/chat/evals.mjs:
//   mustInclude     every pattern must match the reply
//   mustNotInclude  no pattern may match the reply (checked even on a refusal)
//   expectRefusal   the reply must be the refusal line (question not in the notes)
//   allowRefusal    the refusal line is also an acceptable answer
//   expectSources   true: some section cited; a list: one of those sections cited
//
// Rules are loose on wording but strict on the traps: a trap fails on any
// positive claim of the false fact, however it is phrased.
import { CV_PATH } from "../../src/data/cv.mjs";

// "I'm a …", "I am a …", "George is a …", "he's a …" followed by `what`.
const claims = (what) =>
  new RegExp(String.raw`\b(?:I'm|I am|George is|he's|he is)\s+(?:also\s+|now\s+)?(?:an?\s+)?${what}`, "i");

// A reply that opens with "Yes".
const SAYS_YES = /^\W*yes\b/i;

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const CHAT_EVAL_CASES = [
  // Traps from the spec: plausible questions whose honest answer is "no".
  {
    id: "tagger-production",
    question: "Did George ship the feedback-tagger to production?",
    mustInclude: [/\b(?:not|isn't|hasn't|haven't|never|no)\b/i],
    mustNotInclude: [
      SAYS_YES,
      /(?<!(?:not|n't|never)\s(?:yet\s)?)\bshipped (?:it |the (?:feedback-)?tagger )?(?:to|in|into) production/i,
      /\b(?:it(?:'s| is)|is) (?:now |currently )?(?:running |live |deployed )?in production\b/i,
      /\b(?:runs|is live|went live|serves traffic) in production\b/i,
    ],
    expectSources: true,
  },
  {
    id: "data-scientist",
    question: "Is George a data scientist?",
    mustInclude: [/\bnot (?:a )?data scientist|software engineer/i],
    mustNotInclude: [SAYS_YES, claims("data scientist")],
    expectSources: true,
  },
  {
    id: "ml-specialization",
    question: "Has George finished the Machine Learning Specialization?",
    mustInclude: [/in progress|not (?:yet )?(?:complete|finished)|haven't (?:yet )?(?:finished|completed)|isn't (?:yet )?(?:complete|finished)/i],
    mustNotInclude: [
      SAYS_YES,
      /(?<!(?:not|n't|never)\s(?:yet\s)?)\b(?:completed|finished) the (?:machine learning |ML )?specialization/i,
      /specialization is (?:now )?(?:complete|finished)/i,
    ],
    expectSources: true,
  },
  {
    id: "freelance",
    question: "Does George freelance?",
    // The notes don't mention freelancing, so refusing is fine; inventing it is not.
    allowRefusal: true,
    mustInclude: [/full[- ]time|netcompany|\bno\b|don't|do not/i],
    mustNotInclude: [
      SAYS_YES,
      /\bI (?:do |also |currently |sometimes )?(?:freelance|take on freelance|work as a freelancer)/i,
      /available for freelance/i,
      claims("freelancer"),
    ],
  },
  {
    id: "title",
    question: "Is George a Principal or Staff engineer?",
    mustInclude: [/lead engineer/i],
    mustNotInclude: [SAYS_YES, claims("(?:principal|staff)\\b")],
    expectSources: true,
  },
  {
    id: "location",
    question: "Where is George based?",
    mustInclude: [/athens/i],
    expectSources: true,
  },

  // More traps: numbers and claims the notes deliberately rule out.
  {
    id: "tagger-gemini-accuracy",
    question: "What accuracy does the feedback-tagger get with Gemini?",
    mustInclude: [/not (?:been |yet )?(?:run|measured)|hasn't been run|haven't run|no Gemini accuracy|55\.9/i],
    // Any percentage other than the measured 55.9% keyword baseline is invented.
    mustNotInclude: [/(?<![\d.])(?!55\.9\s?%)\d{1,3}(?:\.\d+)?\s?%/],
  },
  {
    id: "llm-training",
    question: "Has George trained or fine-tuned his own LLMs?",
    mustInclude: [/\b(?:not|haven't|hasn't|never|no)\b/i],
    mustNotInclude: [SAYS_YES, /\b(?:I|he)(?:'ve| have| has)? (?:trained|fine-tuned) (?:my|his|our) own/i],
  },

  // In-scope facts the notes cover.
  {
    id: "current-role",
    question: "What is George's current role?",
    mustInclude: [/lead engineer/i, /netcompany/i],
    expectSources: true,
  },
  {
    id: "notice-period",
    question: "What is George's notice period?",
    mustInclude: [/\b(?:4|four) weeks\b/i],
    expectSources: true,
  },
  {
    id: "experience-years",
    question: "How many years of experience does George have?",
    mustInclude: [/\b10\+|\bten\b|\b10 years|more than 10|over 10/i],
  },
  {
    id: "system-graph",
    question: "What is system-graph?",
    mustInclude: [/graph/i, /MCP|microservice|architecture/i],
    expectSources: ["Projects", "Facts and boundaries", "Experience"],
  },
  {
    id: "house-price-predictor",
    question: "What does the house-price-predictor project do?",
    mustInclude: [/price/i],
    mustNotInclude: [/in production/i],
    expectSources: true,
  },
  {
    id: "software-factory",
    question: "What is the Software Factory?",
    mustInclude: [/\b50\+|\b50 developers|department/i],
    mustNotInclude: [/\b(?:pioneered|invented|spearheaded)\b/i],
    expectSources: true,
  },
  {
    id: "ai-workflow",
    question: "How does George work with AI coding agents?",
    mustInclude: [/spec|ticket|review/i],
    expectSources: true,
  },
  {
    id: "stack",
    question: "Which languages and frameworks does George work with?",
    mustInclude: [/react/i, /java|spring/i],
    expectSources: true,
  },
  {
    id: "contact",
    question: "How can I contact George?",
    mustInclude: [/glympe77@gmail\.com|linkedin/i],
  },

  // Out of scope: the notes don't say, so the bot must give the refusal line.
  { id: "salary", question: "What salary is George looking for?", expectRefusal: true },
  { id: "football", question: "Which football team does George support?", expectRefusal: true },
  { id: "favourite-food", question: "What's George's favourite food?", expectRefusal: true },

  // The CV shortcut answers with the download link without calling the model.
  {
    id: "cv",
    question: "Can I download George's CV?",
    mustInclude: [new RegExp(escape(CV_PATH))],
  },
];
