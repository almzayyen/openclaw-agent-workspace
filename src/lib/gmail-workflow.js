import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getGmailMessage, listGmailMessages, normalizeGmailMessage, resolveGmailAccessToken, modifyGmailMessage } from "./gmail.js";
import { buildEmailAction, classifyEmail, extractSenderAddress, extractSenderDomain, isProtectedMessage } from "./email-triage.js";
import { loadRepoEnv } from "./load-env.js";
import { loadJsonFrom, loadSourceEntries } from "./sources.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, "../..");

loadRepoEnv();

export function projectPath(relativePath) {
  return path.join(PROJECT_ROOT, relativePath);
}

export function loadGmailConfig() {
  return loadJsonFrom(PROJECT_ROOT, "src/gmail.config.example.json");
}

export function loadDashboardSettings() {
  return loadJsonFrom(PROJECT_ROOT, "data/gmail.dashboard.json");
}

export function saveDashboardSettings(settings) {
  fs.writeFileSync(projectPath("data/gmail.dashboard.json"), JSON.stringify(settings, null, 2));
}

export function loadGmailRules() {
  return loadJsonFrom(PROJECT_ROOT, "data/gmail.rules.json");
}

export function saveGmailRules(rules) {
  fs.writeFileSync(projectPath("data/gmail.rules.json"), JSON.stringify(rules, null, 2));
}

export function loadGmailInbox(sourceFile = "data/inbox.gmail.json") {
  return loadSourceEntries(PROJECT_ROOT, sourceFile);
}

export function loadGmailSummary() {
  return loadJsonFrom(PROJECT_ROOT, "data/gmail.summary.json");
}

export function loadSenderReviewQueue() {
  return loadJsonFrom(PROJECT_ROOT, "data/gmail.sender-review.json");
}

export function saveSenderReviewQueue(queue) {
  fs.writeFileSync(projectPath("data/gmail.sender-review.json"), JSON.stringify(queue, null, 2));
}

function senderReviewId(sender, domain) {
  const safe = `${sender}|${domain}`
    .toLowerCase()
    .replace(/[^a-z0-9|]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return safe;
}

function buildSenderReviewRecord(entry) {
  const sender = extractSenderAddress(entry);
  const domain = extractSenderDomain(entry);
  return {
    id: senderReviewId(sender, domain),
    sender,
    domain,
    subject: entry.metadata?.subject ?? "",
    lastSeenAt: entry.receivedAt,
    messageId: entry.metadata?.gmailMessageId ?? null,
    status: "pending",
    note: ""
  };
}

export function syncSenderReviewQueue(sourceFile = "data/inbox.gmail.json") {
  const entries = loadGmailInbox(sourceFile);
  const rules = loadGmailRules();
  const existing = loadSenderReviewQueue();
  const existingMap = new Map(existing.map((item) => [item.id, item]));

  for (const entry of entries) {
    const category = classifyEmail(entry, rules);

    if (category !== "review_sender") {
      continue;
    }

    if (isProtectedMessage(entry, rules)) {
      continue;
    }

    const record = buildSenderReviewRecord(entry);
    const current = existingMap.get(record.id);

    existingMap.set(record.id, {
      ...current,
      ...record,
      status: current?.status ?? "pending",
      note: current?.note ?? ""
    });
  }

  const queue = Array.from(existingMap.values()).sort((left, right) =>
    String(right.lastSeenAt).localeCompare(String(left.lastSeenAt))
  );
  saveSenderReviewQueue(queue);
  return queue;
}

export async function fetchGmailInbox(options = {}) {
  const config = loadGmailConfig();
  const accessToken = await resolveGmailAccessToken();
  const query = options.query ?? process.env.GMAIL_QUERY ?? config.query;
  const maxResults = Number(options.maxResults ?? process.env.GMAIL_MAX_RESULTS ?? config.maxResults);
  const metadataHeaders = config.metadataHeaders ?? ["From", "Subject", "Date"];

  const listed = await listGmailMessages(accessToken, { query, maxResults });
  const messages = listed.messages ?? [];
  const normalized = [];

  for (const message of messages) {
    const fullMessage = await getGmailMessage(accessToken, message.id, metadataHeaders);
    normalized.push(normalizeGmailMessage(fullMessage));
  }

  const outputPath = projectPath("data/inbox.gmail.json");
  fs.writeFileSync(outputPath, JSON.stringify(normalized, null, 2));

  return {
    query,
    maxResults,
    messagesFetched: normalized.length,
    outputPath,
    entries: normalized
  };
}

export function summarizeGmail(sourceFile = "data/inbox.gmail.json") {
  const entries = loadGmailInbox(sourceFile);
  const rules = loadGmailRules();

  const classified = entries.map((entry) => {
    const category = classifyEmail(entry, rules);

    return {
      sender: entry.sender,
      category,
      action: buildEmailAction(entry, category),
      summary: entry.message,
      receivedAt: entry.receivedAt,
      url: entry.url
    };
  });

  const counts = classified.reduce((accumulator, item) => {
    accumulator[item.category] = (accumulator[item.category] ?? 0) + 1;
    return accumulator;
  }, {});

  const summary = {
    generatedAt: new Date().toISOString(),
    counts,
    replyToday: classified.filter((item) => ["reply_today", "follow_up", "client", "recruiter"].includes(item.category)),
    watchList: classified.filter((item) => ["newsletter", "admin"].includes(item.category)),
    reviewSenders: classified.filter((item) => item.category === "review_sender"),
    spamCandidates: classified.filter((item) => item.category === "spam_candidate")
  };

  const outputPath = projectPath("data/gmail.summary.json");
  fs.writeFileSync(outputPath, JSON.stringify(summary, null, 2));

  return {
    outputPath,
    messagesProcessed: entries.length,
    summary
  };
}

export function reviewGmailRules(sourceFile = "data/inbox.gmail.json") {
  const entries = loadGmailInbox(sourceFile);
  const rules = loadGmailRules();
  const requireApproval = rules.requireApprovalForSpamActions !== false;
  const queue = syncSenderReviewQueue(sourceFile);

  const blockedCandidates = entries.filter((entry) => {
    const category = classifyEmail(entry, rules);
    return category === "spam_candidate" && !isProtectedMessage(entry, rules) && entry.metadata?.gmailMessageId;
  });

  const reviewCandidates = entries.filter((entry) => {
    const category = classifyEmail(entry, rules);
    return category === "review_sender" && !isProtectedMessage(entry, rules);
  });

  return {
    requireApproval,
    reviewCandidates: queue.filter((item) => item.status === "pending"),
    dismissedCandidates: queue.filter((item) => item.status === "dismissed"),
    blockedCandidates: blockedCandidates.map((entry) => ({
      sender: extractSenderAddress(entry),
      domain: extractSenderDomain(entry),
      subject: entry.metadata?.subject ?? "",
      messageId: entry.metadata?.gmailMessageId ?? null
    }))
  };
}

export function updateSenderReviewItem(id, action) {
  const rules = loadGmailRules();
  const queue = loadSenderReviewQueue();
  const nextQueue = queue.map((item) => {
    if (item.id !== id) {
      return item;
    }

    if (action === "dismiss") {
      return { ...item, status: "dismissed" };
    }

    if (action === "allow") {
      if (!rules.allowSenders.includes(item.sender)) {
        rules.allowSenders.push(item.sender);
      }
      return { ...item, status: "allowed" };
    }

    if (action === "block") {
      if (!rules.spamSenders.includes(item.sender)) {
        rules.spamSenders.push(item.sender);
      }
      return { ...item, status: "blocked" };
    }

    if (action === "review") {
      return { ...item, status: "pending" };
    }

    return item;
  });

  saveGmailRules(rules);
  saveSenderReviewQueue(nextQueue);

  return {
    queue: nextQueue,
    rules
  };
}

export async function applyBlockedGmailRules(sourceFile = "data/inbox.gmail.json", { force = false } = {}) {
  const entries = loadGmailInbox(sourceFile);
  const rules = loadGmailRules();
  const requireApproval = rules.requireApprovalForSpamActions !== false;

  const blockedCandidates = entries.filter((entry) => {
    const category = classifyEmail(entry, rules);
    return category === "spam_candidate" && !isProtectedMessage(entry, rules) && entry.metadata?.gmailMessageId;
  });

  if (requireApproval && !force) {
    return {
      applied: false,
      reason: "approval_required",
      blockedCandidates: blockedCandidates.length
    };
  }

  const accessToken = await resolveGmailAccessToken();

  for (const entry of blockedCandidates) {
    await modifyGmailMessage(accessToken, entry.metadata.gmailMessageId, {
      addLabelIds: ["SPAM"],
      removeLabelIds: ["INBOX", "UNREAD"]
    });
  }

  return {
    applied: true,
    count: blockedCandidates.length
  };
}
