import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyMessage, inferUrgency } from "./lib/router.js";
import { buildActionPlan } from "./lib/actions.js";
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

printSection("Founder Inbox Copilot Demo");
console.log(`Profile: ${profile.headline}`);
console.log(`Positioning: ${operatingSystem.positioning.shortPitch}`);
console.log(`Target clients: ${profile.targetClients.join(", ")}`);
console.log(`Target roles: ${profile.targetRoles.join(", ")}`);
console.log(`Primary offers: ${operatingSystem.positioning.primaryOffers.join(", ")}`);
console.log(
  `Proposal follow-up cadence: day ${operatingSystem.proposalSystem.followUpCadenceDays.join(" and day ")}`
);

for (const entry of inbox) {
  const category = classifyMessage(entry);
  const urgency = inferUrgency(entry, category);
  const plan = buildActionPlan(entry, category, profile);

  printSection(`${entry.sender} via ${entry.source}`);
  console.log(`Message: ${entry.message}`);
  console.log(`Category: ${category}`);
  console.log(`Urgency: ${urgency}`);
  console.log(`Next action: ${plan.nextAction}`);
  console.log(`Approval required: ${plan.approvalRequired ? "yes" : "no"}`);
  console.log("Notes:");

  for (const note of plan.notes) {
    console.log(`- ${note}`);
  }

  if (plan.draftStarter) {
    console.log("Draft starter:");
    console.log(plan.draftStarter);
  }
}
