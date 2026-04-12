import { fetchGmailInbox } from "./lib/gmail-workflow.js";

function printSection(title) {
  console.log(`\n${title}`);
  console.log("-".repeat(title.length));
}

async function main() {
  const result = await fetchGmailInbox();

  printSection("Gmail Fetch");
  console.log(`Query: ${result.query}`);
  console.log(`Messages fetched: ${result.messagesFetched}`);
  console.log(`Saved to: ${result.outputPath}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
