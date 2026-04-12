const byId = (id) => document.getElementById(id);

function listToTextarea(value) {
  return (value ?? []).join("\n");
}

function textareaToList(value) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function renderItems(container, items, formatter) {
  container.innerHTML = "";

  if (!items || items.length === 0) {
    container.innerHTML = '<div class="item muted">Nothing to review here right now.</div>';
    return;
  }

  for (const item of items) {
    const element = document.createElement("div");
    element.className = "item";
    element.innerHTML = formatter(item);
    container.appendChild(element);
  }
}

async function takeReviewAction(id, action) {
  await request("/api/review-action", {
    method: "POST",
    body: JSON.stringify({ id, action })
  });
  await refreshState();
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(payload.error || "Request failed");
  }

  return response.json();
}

function fillRules(rules) {
  byId("allowSenders").value = listToTextarea(rules.allowSenders);
  byId("allowDomains").value = listToTextarea(rules.allowDomains);
  byId("spamSenders").value = listToTextarea(rules.spamSenders);
  byId("neverSpamKeywords").value = listToTextarea(rules.neverSpamKeywords);
  byId("requireApprovalForSpamActions").checked = rules.requireApprovalForSpamActions !== false;
}

function fillSettings(settings) {
  byId("intervalMinutes").value = settings.intervalMinutes ?? 30;
  byId("autoRunEnabled").checked = Boolean(settings.autoRunEnabled);
}

async function refreshState() {
  const state = await request("/api/state");
  fillRules(state.rules);
  fillSettings(state.settings);

  byId("metaSummary").innerHTML = `
    <div>Last fetch: <span class="muted">${state.settings.lastFetchAt ?? "Never"}</span></div>
    <div>Last summary: <span class="muted">${state.settings.lastSummaryAt ?? "Never"}</span></div>
    <div>Run status: <span class="muted">${state.settings.lastRunStatus ?? "idle"}</span></div>
  `;

  renderItems(byId("replyTodayList"), state.summary.replyToday, (item) => `
    <span class="pill">${item.category}</span>
    <strong>${item.sender}</strong>
    <div>${item.action}</div>
    <div class="muted">${item.summary}</div>
  `);

  renderItems(byId("reviewSendersList"), state.review.reviewCandidates, (item) => `
    <strong>${item.sender}</strong>
    <div class="muted">${item.domain}</div>
    <div class="muted">${item.subject || "No subject captured"}</div>
    <div class="item-actions">
      <button data-review-action="allow" data-review-id="${item.id}">Allow Sender</button>
      <button class="warn" data-review-action="block" data-review-id="${item.id}">Block Sender</button>
      <button class="ghost" data-review-action="dismiss" data-review-id="${item.id}">Dismiss</button>
    </div>
  `);

  renderItems(byId("dismissedSendersList"), state.review.dismissedCandidates, (item) => `
    <strong>${item.sender}</strong>
    <div class="muted">${item.domain}</div>
    <div class="item-actions">
      <button class="ghost" data-review-action="review" data-review-id="${item.id}">Restore to Review</button>
    </div>
  `);

  renderItems(byId("blockedSendersList"), state.review.blockedCandidates, (item) => `
    <strong>${item.sender}</strong>
    <div class="warning">${item.subject || "Blocked by explicit rule"}</div>
  `);

  renderItems(byId("inboxList"), state.inbox, (item) => `
    <span class="pill">${item.metadata?.subject ? "email" : item.source}</span>
    <strong>${item.sender}</strong>
    <div class="muted">${item.receivedAt}</div>
    <div>${item.message}</div>
  `);

  for (const button of document.querySelectorAll("[data-review-action]")) {
    button.onclick = () =>
      takeReviewAction(button.dataset.reviewId, button.dataset.reviewAction).catch((error) => alert(error.message));
  }
}

async function runAction(action) {
  await request("/api/run", {
    method: "POST",
    body: JSON.stringify({ action })
  });
  await refreshState();
}

async function saveRules() {
  await request("/api/rules", {
    method: "POST",
    body: JSON.stringify({
      allowSenders: textareaToList(byId("allowSenders").value),
      allowDomains: textareaToList(byId("allowDomains").value),
      reviewSenders: [],
      reviewDomains: [],
      spamSenders: textareaToList(byId("spamSenders").value),
      spamDomains: [],
      neverSpamKeywords: textareaToList(byId("neverSpamKeywords").value),
      requireApprovalForSpamActions: byId("requireApprovalForSpamActions").checked
    })
  });

  byId("rulesStatus").textContent = "Rules saved.";
  await refreshState();
}

async function saveSettings() {
  await request("/api/settings", {
    method: "POST",
    body: JSON.stringify({
      intervalMinutes: Number(byId("intervalMinutes").value),
      autoRunEnabled: byId("autoRunEnabled").checked
    })
  });

  byId("settingsStatus").textContent = "Settings saved.";
  await refreshState();
}

byId("runAllButton").addEventListener("click", () => runAction("all").catch((error) => alert(error.message)));
byId("fetchButton").addEventListener("click", () => runAction("fetch").catch((error) => alert(error.message)));
byId("summaryButton").addEventListener("click", () => runAction("summary").catch((error) => alert(error.message)));
byId("previewRulesButton").addEventListener("click", () => runAction("rules-preview").catch((error) => alert(error.message)));
byId("saveRulesButton").addEventListener("click", () => saveRules().catch((error) => alert(error.message)));
byId("saveSettingsButton").addEventListener("click", () => saveSettings().catch((error) => alert(error.message)));

refreshState().catch((error) => {
  byId("metaSummary").textContent = error.message;
});
