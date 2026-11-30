// Turns the latest chatbot eval result (src/data/chatEvalResult.json, written
// by `npm run eval:chat`) into the line shown in the "How this works" panel.
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// "2026-11-03" -> "3 November 2026". Parsed by hand so the server render and
// the browser agree regardless of time zone or locale.
const readableDate = (iso) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return `${day} ${MONTHS[month - 1]} ${year}`;
};

export const describeEvalResult = (result) => {
  if (!result) return null;
  const { passed, total, rate, date } = result;
  if (![passed, total, rate].every(Number.isFinite)) return null;
  const when = readableDate(date);
  if (!when) return null;
  return `${passed}/${total} eval questions passed (${rate}%) on ${when}`;
};
