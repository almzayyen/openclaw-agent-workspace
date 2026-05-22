# OpenClaw Agent Workspace

A local-first starter kit for building personal and professional assistants on top of OpenClaw.

This repository currently includes two agent surfaces:

- `Gmail Assistant`
  - fetch Gmail messages
  - classify inbox activity
  - generate daily highlights
  - review sender actions with allow, block, and dismiss controls
  - schedule recurring runs from a local dashboard
- `Opportunity Agent`
  - store a reusable candidate profile
  - review seeded or ingested job matches from multiple sources
  - manage job states like shortlist, apply later, draft needed, and dismiss

## Highlights

- Local dashboard UI for both agents
- Gmail OAuth support with refresh-token flow
- Whitelist-first email safety model
- Offline-first OpenClaw runtime compatibility
- Ollama-first model stack with optional Groq fallback support
- JSON-backed data model that is easy to inspect and extend

## Project Structure

- `src/`
  - workflow logic
  - Gmail integration
  - local HTTP dashboard
- `web/gmail-dashboard/`
  - browser UI for the current agent workspace
- `data/`
  - sample inbox data
  - dashboard settings
  - job profile and seeded matches
- `docs/`
  - architecture notes
  - Gmail workflow notes
  - opportunity agent notes

## Quick Start

Prerequisites:

- Node `24+`
- Gmail OAuth credentials if you want live Gmail sync
- Optional: OpenClaw + Ollama for local agent runtime integration

Install and run the dashboard:

```bash
npm install
npm run gmail-dashboard
```

Open:

```text
http://127.0.0.1:4312
```

## Gmail Setup

Create a local `.env` file with:

```env
GMAIL_CLIENT_ID=...
GMAIL_CLIENT_SECRET=...
GMAIL_REFRESH_TOKEN=...
```

Then you can run the scripts directly:

```bash
npm run gmail-fetch
npm run gmail-summary
npm run gmail-apply-rules
```

The dashboard uses the same workflow modules as the CLI scripts.

## Privacy and Safety

- Real inbox data is intentionally ignored from Git
- Local `.env` files are ignored from Git
- Sender blocking stays approval-gated by default
- The current dashboard binds to loopback only

## Seeded vs Live Sources

- `Indeed` is the first live-searched opportunity source used in this project
- `Arc.dev`, `Remote.co`, and `Working Nomads` are currently represented as seeded public-listing data
- Additional ingestion sources can be added by normalizing records into `data/job-matches.json`

See:

- [docs/gmail-dashboard.md](docs/gmail-dashboard.md)
- [docs/gmail-assistant.md](docs/gmail-assistant.md)
- [docs/job-agent.md](docs/job-agent.md)
- [docs/seeding.md](docs/seeding.md)

## Scripts

- `npm run gmail-dashboard`
- `npm run gmail-fetch`
- `npm run gmail-summary`
- `npm run gmail-apply-rules`
- `npm run sync-opportunities`
- `npm run command-center`

## Open Source Notes

This repository is structured to be shareable in public:

- no live inbox export is tracked
- no OAuth secret files are tracked
- sample data is genericized

## License

[MIT](LICENSE)
