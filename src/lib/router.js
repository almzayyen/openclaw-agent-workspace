const KEYWORDS = [
  ["client_follow_up", ["follow up", "following up", "scope call", "availability", "next week"]],
  ["proposal", ["proposal", "scope", "timeline", "budget", "quote", "estimate"]],
  ["job_application", ["apply", "application", "role", "hiring", "portfolio", "resume"]],
  ["networking", ["intro", "connect", "coffee", "curious", "learn more"]],
  ["admin", ["invoice", "contract", "nda", "paperwork", "receipt"]]
];

function includesKeyword(message, keywords) {
  const lower = message.toLowerCase();
  return keywords.some((keyword) => lower.includes(keyword));
}

export function classifyMessage(entry) {
  const { message } = entry;

  for (const [category, keywords] of KEYWORDS) {
    if (includesKeyword(message, keywords)) {
      return category;
    }
  }

  return "ignore";
}

export function inferUrgency(entry, category) {
  const message = entry.message.toLowerCase();

  if (message.includes("today") || message.includes("asap") || message.includes("urgent")) {
    return "high";
  }

  if (category === "proposal" || category === "job_application") {
    return "medium";
  }

  return "low";
}
