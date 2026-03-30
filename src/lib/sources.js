import fs from "node:fs";
import path from "node:path";

export function loadJsonFrom(baseDir, relativePath) {
  const fullPath = path.join(baseDir, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

export function normalizeInboxEntries(entries) {
  return entries.map((entry) => ({
    source: entry.source ?? "unknown",
    sender: entry.sender ?? "Unknown Sender",
    message: entry.message ?? "",
    receivedAt: entry.receivedAt ?? new Date().toISOString(),
    url: entry.url ?? null,
    metadata: entry.metadata ?? {}
  }));
}

export function loadSourceEntries(baseDir, relativePath) {
  const entries = loadJsonFrom(baseDir, relativePath);
  return normalizeInboxEntries(entries);
}
