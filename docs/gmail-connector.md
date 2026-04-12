# Gmail Connector

## What it does

This connector reads recent Gmail messages and normalizes them into the same source shape used by the workflow engine.

It is read-only.

Current behavior:

- fetch recent inbox messages
- extract sender, subject, snippet, and received time
- write normalized entries to `data/inbox.gmail.json`

Separate Gmail-assistant commands now handle summary and spam-rule workflows after fetch.

## Intended use

Gmail is primarily your operations inbox, not your main opportunity source.

Use it for:

- recruiter emails
- client follow-ups
- proposal replies
- admin tasks
- daily action items
- reminders and commitments hiding in threads

Do not assume Gmail is where most new opportunities originate.

Your main opportunity discovery should come from:

- Arc.dev
- Remote.co
- Working Nomads
- Upwork notifications or manually reviewed listings
- founder communities
- referrals

## Authentication

The connector supports two modes:

### 1. Direct access token

Set:

- `GMAIL_ACCESS_TOKEN`

Best for quick testing.

### 2. Refresh token flow

Set:

- `GMAIL_CLIENT_ID`
- `GMAIL_CLIENT_SECRET`
- `GMAIL_REFRESH_TOKEN`

The script will exchange the refresh token for an access token using Google OAuth before calling Gmail.

## Optional settings

- `GMAIL_QUERY`
- `GMAIL_MAX_RESULTS`

Good default query:

`in:inbox newer_than:14d`

You can narrow it for action-heavy emails, for example:

`in:inbox newer_than:14d (proposal OR contract OR invoice OR founder OR hiring OR interview OR follow up)`

## Run

```bash
node src/fetch-gmail.js
```

Then review:

- `data/inbox.gmail.json`
- `node src/gmail-summary.js`
- `node src/sync-opportunities.js`
- `node src/command-center.js`

## Official references

This connector is based on Google’s official Gmail API docs for:

- `users.messages.list`
- `users.messages.get`
- OAuth scopes such as `gmail.readonly`
