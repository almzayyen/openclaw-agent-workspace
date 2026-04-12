import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyMessage, inferUrgency } from "./lib/router.js";
import { buildActionPlan } from "./lib/actions.js";
import { scoreOpportunity } from "./lib/scoring.js";
import { buildDailyActionItem, summarizeActionItems } from "./lib/daily-actions.js";
import { loadSourceEntries } from "./lib/sources.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const sourceFile = process.env.SOURCE_FILE ?? "../data/inbox.sample.json";

function loadJson(relativePath) {
  const fullPath = path.join(__dirname, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

function printSection(title) {
  console.log(`\n${title}`);
  console.log("-".repeat(title.length));
}

const profile = loadJson("./assistant-profile.example.json");
const inbox = loadSourceEntries(__dirname, sourceFile);
const operatingSystem = loadJson("./operating-system.json");

const actionItems = inbox.map((entry) => {
  const category = classifyMessage(entry);
  const urgency = inferUrgency(entry, category);
  const plan = buildActionPlan(entry, category, profile);
  const opportunityScore = scoreOpportunity(entry, category, operatingSystem);

  return buildDailyActionItem(entry, category, urgency, opportunityScore, plan);
});

actionItems.sort((left, right) => right.score - left.score);

const summary = summarizeActionItems(actionItems);

printSection("Daily Command Center");
console.log(`Business focus: ${operatingSystem.positioning.primaryOffers.join(", ")}`);
console.log(`Tasks generated: ${actionItems.length}`);

for (const [windowName, items] of Object.entries(summary)) {
  printSection(`Due: ${windowName}`);

  if (items.length === 0) {
    console.log("No tasks in this window.");
    continue;
  }

  for (const item of items) {
    console.log(`[${item.priority}] ${item.title}`);
    console.log(`- Type: ${item.type}`);
    console.log(`- Source: ${item.source}`);
    console.log(`- Score: ${item.score}`);
    console.log(`- Next action: ${item.nextAction}`);
  }
}

printSection("Align Export Preview");
console.log(JSON.stringify(actionItems, null, 2));
