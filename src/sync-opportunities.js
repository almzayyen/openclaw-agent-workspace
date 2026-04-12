import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyMessage, inferUrgency } from "./lib/router.js";
import { buildActionPlan } from "./lib/actions.js";
import { scoreOpportunity } from "./lib/scoring.js";
import { buildDailyActionItem } from "./lib/daily-actions.js";
import { loadSourceEntries } from "./lib/sources.js";
import { readStore, writeStore } from "./lib/store.js";
import { buildOpportunityRecord, upsertOpportunityRecords } from "./lib/opportunities.js";
import { buildProposalDraft, shouldCreateProposalDraft, upsertProposalRecords } from "./lib/proposals.js";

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
const operatingSystem = loadJson("./operating-system.json");
const sourceEntries = loadSourceEntries(__dirname, sourceFile);

const actionItems = sourceEntries.map((entry) => {
  const category = classifyMessage(entry);
  const urgency = inferUrgency(entry, category);
  const plan = buildActionPlan(entry, category, profile);
  const opportunityScore = scoreOpportunity(entry, category, operatingSystem);

  return {
    entry,
    actionItem: buildDailyActionItem(entry, category, urgency, opportunityScore, plan)
  };
});

const nextOpportunityRecords = actionItems.map(({ entry, actionItem }) => buildOpportunityRecord(entry, actionItem));

const opportunitiesPath = path.join(__dirname, "../data/opportunities.store.json");
const proposalsPath = path.join(__dirname, "../data/proposals.store.json");
const proposalsDirectory = path.join(__dirname, "../data/proposals");

const currentOpportunities = readStore(opportunitiesPath);
const mergedOpportunities = upsertOpportunityRecords(currentOpportunities, nextOpportunityRecords);
writeStore(opportunitiesPath, mergedOpportunities);

const nextProposalRecords = mergedOpportunities
  .filter((opportunity) => shouldCreateProposalDraft(opportunity.category))
  .map((opportunity) => buildProposalDraft(opportunity, profile, operatingSystem));

const currentProposals = readStore(proposalsPath);
const mergedProposals = upsertProposalRecords(currentProposals, nextProposalRecords);
writeStore(proposalsPath, mergedProposals);

fs.mkdirSync(proposalsDirectory, { recursive: true });

for (const proposal of mergedProposals) {
  const filePath = path.join(proposalsDirectory, proposal.fileName);

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, proposal.content);
  }
}

printSection("Opportunity Sync");
console.log(`Source items processed: ${sourceEntries.length}`);
console.log(`Source file: ${sourceFile}`);
console.log(`Stored opportunities: ${mergedOpportunities.length}`);
console.log(`Stored proposal drafts: ${mergedProposals.length}`);

printSection("Shortlisted Opportunities");
for (const opportunity of mergedOpportunities.filter((item) => item.status === "shortlisted")) {
  console.log(`[${opportunity.priority}] ${opportunity.sender}`);
  console.log(`- Category: ${opportunity.category}`);
  console.log(`- Status: ${opportunity.status}`);
  console.log(`- Next action: ${opportunity.nextAction}`);
}
