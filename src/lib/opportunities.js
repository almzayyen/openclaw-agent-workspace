function toSlugPart(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function buildOpportunityId(entry, category) {
  const sender = toSlugPart(entry.sender || "unknown");
  const source = toSlugPart(entry.source || "source");
  const receivedAt = (entry.receivedAt || "").slice(0, 10);

  return `${source}-${sender}-${category}-${receivedAt}`;
}

export function determineOpportunityStatus(actionItem) {
  if (actionItem.priority === "A" || actionItem.priority === "B") {
    return "shortlisted";
  }

  return "new";
}

export function buildOpportunityRecord(entry, actionItem) {
  return {
    id: buildOpportunityId(entry, actionItem.category),
    source: actionItem.source,
    sender: actionItem.sender,
    summary: actionItem.summary,
    category: actionItem.category,
    type: actionItem.type,
    urgency: actionItem.urgency,
    score: actionItem.score,
    priority: actionItem.priority,
    status: determineOpportunityStatus(actionItem),
    nextAction: actionItem.nextAction,
    approvalRequired: actionItem.approvalRequired,
    notes: actionItem.notes,
    receivedAt: entry.receivedAt,
    url: entry.url,
    metadata: entry.metadata
  };
}

export function upsertOpportunityRecords(existingRecords, nextRecords) {
  const existingById = new Map(existingRecords.map((record) => [record.id, record]));

  for (const record of nextRecords) {
    const current = existingById.get(record.id);

    if (!current) {
      existingById.set(record.id, record);
      continue;
    }

    existingById.set(record.id, {
      ...current,
      ...record,
      status: current.status === "applied" || current.status === "archived" ? current.status : record.status
    });
  }

  return Array.from(existingById.values()).sort((left, right) => right.score - left.score);
}
