# Connectors

## Goal

Move from manual capture to connected sources.

## What can be automated safely

### Email

Email is the best first connector.

Good options:

- Gmail API
- Outlook / Microsoft Graph
- IMAP for generic inboxes

Safe automations:

- read new inbound messages
- label or categorize messages
- extract leads, jobs, and follow-ups
- draft replies
- create daily tasks
- queue responses for approval

## What should stay approval-gated

For external communication, especially money-related communication:

- sending proposals
- sending outreach
- quoting pricing
- committing to scope

## Upwork

Use extreme caution.

The safe default is:

- read notifications if you have a compliant integration path
- summarize job posts you manually open or forward
- draft proposals for review
- track follow-ups and statuses

Do not assume it is safe to:

- auto-apply to jobs
- auto-send proposals
- scrape the site
- simulate browser actions

## Suggested connector order

1. email inbox
2. calendar
3. notes / docs store
4. job boards and saved searches
5. CRM or task system
6. client chat channels

This gives you the most leverage early.

## Integration model

Each connector should normalize data into the same shape:

- `source`
- `sender`
- `message`
- `receivedAt`
- `url`
- `metadata`

That lets the same scoring and task-generation logic work everywhere.
