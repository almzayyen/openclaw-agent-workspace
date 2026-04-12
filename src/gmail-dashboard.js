import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyBlockedGmailRules,
  fetchGmailInbox,
  loadDashboardSettings,
  loadGmailInbox,
  loadGmailRules,
  loadGmailSummary,
  loadSenderReviewQueue,
  projectPath,
  reviewGmailRules,
  saveDashboardSettings,
  saveGmailRules,
  summarizeGmail,
  syncSenderReviewQueue,
  updateSenderReviewItem
} from "./lib/gmail-workflow.js";
import { json, readJsonBody } from "./lib/http.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, "../web/gmail-dashboard");
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8"
};

let isRunning = false;

function getSafeSummary() {
  try {
    return loadGmailSummary();
  } catch {
    return {
      generatedAt: null,
      counts: {},
      replyToday: [],
      watchList: [],
      reviewSenders: [],
      spamCandidates: []
    };
  }
}

function getSafeInbox() {
  try {
    return loadGmailInbox("data/inbox.gmail.json");
  } catch {
    return [];
  }
}

function getDashboardState() {
  const review = reviewGmailRules("data/inbox.gmail.json");
  const jobMatches = JSON.parse(fs.readFileSync(projectPath("data/job-matches.json"), "utf8"));
  return {
    settings: loadDashboardSettings(),
    rules: loadGmailRules(),
    summary: getSafeSummary(),
    inbox: getSafeInbox().slice(0, 50),
    review,
    senderQueue: loadSenderReviewQueue(),
    jobProfile: JSON.parse(fs.readFileSync(projectPath("data/job-agent.profile.json"), "utf8")),
    jobSettings: JSON.parse(fs.readFileSync(projectPath("data/job-agent.settings.json"), "utf8")),
    jobMatches,
    jobStats: {
      shortlisted: jobMatches.filter((item) => item.status === "shortlisted").length,
      review: jobMatches.filter((item) => item.status === "review").length,
      applyLater: jobMatches.filter((item) => item.status === "apply_later").length,
      draftNeeded: jobMatches.filter((item) => item.status === "draft_needed").length,
      dismissed: jobMatches.filter((item) => item.status === "dismissed").length
    }
  };
}

async function runWorkflow(action) {
  if (isRunning) {
    throw new Error("A Gmail workflow is already running.");
  }

  isRunning = true;
  const settings = loadDashboardSettings();
  settings.lastRunStatus = "running";
  settings.lastRunError = null;
  saveDashboardSettings(settings);

  try {
    if (action === "fetch") {
      const result = await fetchGmailInbox();
      settings.lastFetchAt = new Date().toISOString();
      settings.lastRunStatus = "ok";
      saveDashboardSettings(settings);
      return { action, result };
    }

    if (action === "summary") {
      const result = summarizeGmail("data/inbox.gmail.json");
      settings.lastSummaryAt = new Date().toISOString();
      settings.lastRunStatus = "ok";
      saveDashboardSettings(settings);
      return { action, result };
    }

    if (action === "rules-preview") {
      const result = reviewGmailRules("data/inbox.gmail.json");
      settings.lastRuleReviewAt = new Date().toISOString();
      settings.lastRunStatus = "ok";
      saveDashboardSettings(settings);
      return { action, result };
    }

    if (action === "all") {
      const fetched = await fetchGmailInbox();
      const summary = summarizeGmail("data/inbox.gmail.json");
      const review = reviewGmailRules("data/inbox.gmail.json");
      const now = new Date().toISOString();
      settings.lastFetchAt = now;
      settings.lastSummaryAt = now;
      settings.lastRuleReviewAt = now;
      settings.lastRunStatus = "ok";
      settings.lastRunError = null;
      saveDashboardSettings(settings);
      return {
        action,
        result: {
          fetched,
          summary,
          review
        }
      };
    }

    if (action === "apply-blocked") {
      const result = await applyBlockedGmailRules("data/inbox.gmail.json", { force: true });
      settings.lastRuleReviewAt = new Date().toISOString();
      settings.lastRunStatus = "ok";
      saveDashboardSettings(settings);
      return { action, result };
    }

    throw new Error(`Unsupported action: ${action}`);
  } catch (error) {
    settings.lastRunStatus = "error";
    settings.lastRunError = error.message;
    saveDashboardSettings(settings);
    throw error;
  } finally {
    isRunning = false;
  }
}

async function maybeAutoRun() {
  const settings = loadDashboardSettings();

  if (!settings.autoRunEnabled || isRunning) {
    return;
  }

  const intervalMs = Number(settings.intervalMinutes ?? 30) * 60 * 1000;
  const lastRunAt = settings.lastSummaryAt ?? settings.lastFetchAt;
  const lastRunTime = lastRunAt ? new Date(lastRunAt).getTime() : 0;

  if (!lastRunTime || Date.now() - lastRunTime >= intervalMs) {
    await runWorkflow("all");
  }
}

function serveStatic(request, response) {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const relativePath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.join(PUBLIC_DIR, relativePath);

  if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath)) {
    json(response, 404, { error: "Not found" });
    return;
  }

  const extension = path.extname(filePath);
  response.writeHead(200, {
    "Content-Type": MIME_TYPES[extension] ?? "application/octet-stream"
  });
  response.end(fs.readFileSync(filePath));
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://localhost");

    if (request.method === "GET" && url.pathname === "/api/state") {
      json(response, 200, getDashboardState());
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/run") {
      const body = await readJsonBody(request);
      const result = await runWorkflow(body.action ?? "all");
      json(response, 200, result);
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/rules") {
      const body = await readJsonBody(request);
      saveGmailRules(body);
      json(response, 200, { ok: true });
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/settings") {
      const body = await readJsonBody(request);
      const current = loadDashboardSettings();
      const next = {
        ...current,
        ...body
      };
      saveDashboardSettings(next);
      json(response, 200, { ok: true, settings: next });
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/review-action") {
      const body = await readJsonBody(request);
      const result = updateSenderReviewItem(body.id, body.action);
      syncSenderReviewQueue("data/inbox.gmail.json");
      json(response, 200, { ok: true, result });
      return;
    }

    if (request.method === "GET" && url.pathname === "/api/proposals") {
      const proposalsPath = projectPath("data/proposals.store.json");
      const proposals = fs.existsSync(proposalsPath)
        ? JSON.parse(fs.readFileSync(proposalsPath, "utf8"))
        : [];
      json(response, 200, proposals);
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/job-profile") {
      const body = await readJsonBody(request);
      fs.writeFileSync(projectPath("data/job-agent.profile.json"), JSON.stringify(body, null, 2));
      json(response, 200, { ok: true });
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/job-action") {
      const body = await readJsonBody(request);
      const matchesPath = projectPath("data/job-matches.json");
      const matches = JSON.parse(fs.readFileSync(matchesPath, "utf8"));
      const updated = matches.map((item) => {
        if (item.id !== body.id) {
          return item;
        }

        if (body.action === "shortlist") {
          return { ...item, status: "shortlisted" };
        }

        if (body.action === "apply_later") {
          return { ...item, status: "apply_later" };
        }

        if (body.action === "draft_needed") {
          return { ...item, status: "draft_needed" };
        }

        if (body.action === "dismiss") {
          return { ...item, status: "dismissed" };
        }

        if (body.action === "review") {
          return { ...item, status: "review" };
        }

        return item;
      });

      fs.writeFileSync(matchesPath, JSON.stringify(updated, null, 2));
      json(response, 200, { ok: true });
      return;
    }

    serveStatic(request, response);
  } catch (error) {
    json(response, 500, {
      error: error.message
    });
  }
});

const settings = loadDashboardSettings();
const port = Number(process.env.GMAIL_DASHBOARD_PORT ?? settings.port ?? 4312);
const host = "127.0.0.1";

server.listen(port, host, () => {
  console.log(`Gmail assistant dashboard running at http://${host}:${port}`);
});

setInterval(() => {
  maybeAutoRun().catch((error) => {
    const settings = loadDashboardSettings();
    settings.lastRunStatus = "error";
    settings.lastRunError = error.message;
    saveDashboardSettings(settings);
  });
}, 60 * 1000);
