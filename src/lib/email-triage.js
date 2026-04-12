function extractEmailAddress(sender) {
  const match = sender.match(/<([^>]+)>/);
  return match ? match[1].toLowerCase() : sender.toLowerCase().trim();
}

function extractDomain(sender) {
  const email = extractEmailAddress(sender);
  const parts = email.split("@");
  return parts[1] ?? "";
}

function includesAny(text, phrases) {
  return phrases.some((phrase) => text.includes(phrase));
}

export function isProtectedMessage(entry, rules) {
  const senderEmail = extractEmailAddress(entry.sender);
  const senderDomain = extractDomain(entry.sender);
  const lower = entry.message.toLowerCase();

  return (
    rules.allowSenders.includes(senderEmail) ||
    rules.allowDomains.includes(senderDomain) ||
    includesAny(lower, rules.neverSpamKeywords)
  );
}

export function classifyEmail(entry, rules) {
  const senderEmail = extractEmailAddress(entry.sender);
  const senderDomain = extractDomain(entry.sender);
  const lower = entry.message.toLowerCase();

  if (isProtectedMessage(entry, rules)) {
    if (includesAny(lower, ["follow up", "checking", "review", "scope"])) {
      return "follow_up";
    }

    if (includesAny(lower, ["proposal", "client", "timeline", "contract"])) {
      return "client";
    }

    if (includesAny(lower, ["role", "recruiter", "interview", "hiring"])) {
      return "recruiter";
    }
  }

  if (rules.spamSenders.includes(senderEmail) || rules.spamDomains.includes(senderDomain)) {
    return "spam_candidate";
  }

  if (rules.reviewSenders.includes(senderEmail) || rules.reviewDomains.includes(senderDomain)) {
    return "review_sender";
  }

  if (includesAny(lower, ["unsubscribe", "digest", "weekly", "newsletter"])) {
    return "newsletter";
  }

  if (includesAny(lower, ["invoice", "receipt", "payment"])) {
    return "admin";
  }

  if (includesAny(lower, ["follow up", "reply", "review", "action needed"])) {
    return "reply_today";
  }

  if (includesAny(lower, ["lead generation", "boost your pipeline", "growth hack"])) {
    return "review_sender";
  }

  return "ignore";
}

export function buildEmailAction(entry, category) {
  switch (category) {
    case "reply_today":
      return "Reply today";
    case "follow_up":
      return "Review and reply to keep momentum";
    case "client":
      return "Review for client-related action";
    case "recruiter":
      return "Review role fit and respond if relevant";
    case "admin":
      return "Process admin item";
    case "newsletter":
      return "Skim or archive later";
    case "spam_candidate":
      return "Sender is explicitly blocked; ask for confirmation before applying spam";
    case "review_sender":
      return "Review sender and decide whether to keep, review-list, or block later";
    default:
      return "No immediate action";
  }
}

export function extractSenderAddress(entry) {
  return extractEmailAddress(entry.sender);
}

export function extractSenderDomain(entry) {
  return extractDomain(entry.sender);
}
