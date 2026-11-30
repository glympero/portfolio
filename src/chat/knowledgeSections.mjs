// Maps each file in data/knowledge/ (as uploaded to the vector store) to the
// section name shown under a chatbot answer. Kept in step with each file's
// "Section: <name>." line by test/chat/knowledgeSections.test.mjs.
export const KNOWLEDGE_SECTIONS = {
  "01-profile.md": "Profile",
  "02-projects.md": "Projects",
  "03-professional-case-studies.md": "Professional case studies",
  "04-experience.md": "Experience",
  "05-how-i-work-with-ai.md": "How I work with AI",
  "06-earlier-work.md": "Earlier work",
  "07-education-and-learning.md": "Education and learning",
  "08-skills.md": "Skills",
  "09-facts-and-boundaries.md": "Facts and boundaries",
};

export const sectionForFilename = (filename) => {
  if (typeof filename !== "string") return null;
  const base = filename.split(/[\\/]/).pop();
  return KNOWLEDGE_SECTIONS[base] ?? null;
};
