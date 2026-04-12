# Opportunity Store

## Purpose

Persist shortlisted work so you can review it over time instead of reprocessing everything from scratch.

## Status flow

Each opportunity moves through:

- `new`
- `shortlisted`
- `drafted`
- `applied`
- `archived`

## What gets saved

Each record includes:

- stable id
- source
- sender
- summary
- category
- score
- priority band
- current status
- next action
- notes

## Proposal drafts

When an opportunity is proposal-related, the sync step also saves:

- a draft file in `data/proposals/`
- the linked opportunity id
- the current draft status

## Workflow

1. Ingest source items.
2. Sync opportunities into the store.
3. Review `shortlisted` items first.
4. Refine proposal drafts.
5. Mark them `applied` or `archived`.

## Why this matters

This gives OpenClaw something durable to work with later:

- daily digests can reference existing opportunities
- follow-ups can target open items only
- Align can ingest stable task references
