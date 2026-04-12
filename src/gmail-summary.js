import { summarizeGmail } from "./lib/gmail-workflow.js";

function printSection(title) {
  console.log(`\n${title}`);
  console.log("-".repeat(title.length));
}

const sourceFile = process.env.GMAIL_SOURCE_FILE ?? "data/inbox.gmail.sample.json";
const result = summarizeGmail(sourceFile);
const summary = result.summary;

printSection("Gmail Daily Summary");
console.log(`Source file: ${sourceFile}`);
console.log(`Messages processed: ${result.messagesProcessed}`);
console.log(`Reply today: ${summary.replyToday.length}`);
console.log(`Watch list: ${summary.watchList.length}`);
console.log(`Review senders: ${summary.reviewSenders.length}`);
console.log(`Spam candidates: ${summary.spamCandidates.length}`);

for (const item of summary.replyToday) {
  console.log(`- ${item.category}: ${item.sender}`);
}
