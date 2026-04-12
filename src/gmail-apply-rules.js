import { applyBlockedGmailRules, reviewGmailRules } from "./lib/gmail-workflow.js";

function printSection(title) {
  console.log(`\n${title}`);
  console.log("-".repeat(title.length));
}

async function main() {
  const sourceFile = process.env.GMAIL_SOURCE_FILE ?? "data/inbox.gmail.json";
  const applyChanges = process.env.APPLY_GMAIL_RULES === "true";
  const review = reviewGmailRules(sourceFile);

  printSection("Gmail Spam Rule Review");
  console.log(`Source file: ${sourceFile}`);
  console.log(`Review senders: ${review.reviewCandidates.length}`);
  console.log(`Blocked senders from explicit rules: ${review.blockedCandidates.length}`);

  if (review.reviewCandidates.length > 0) {
    printSection("Review Sender Suggestions");

    for (const entry of review.reviewCandidates) {
      console.log(`- ${entry.sender} (${entry.domain})`);
    }
  }

  if (review.blockedCandidates.length > 0) {
    printSection("Explicitly Blocked Senders");
  }

  for (const entry of review.blockedCandidates) {
    console.log(`- ${entry.sender} -> ${entry.messageId}`);
  }

  if (!applyChanges) {
    console.log("Dry run only. Nothing will be changed in Gmail.");
    return;
  }

  const result = await applyBlockedGmailRules(sourceFile, { force: false });

  if (!result.applied) {
    console.log("Approval gate is enabled in gmail.rules.json. Leave APPLY_GMAIL_RULES unset until you explicitly want to apply blocked-sender spam actions.");
    return;
  }

  console.log(`Applied spam label to ${result.count} messages.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
