# OpenClaw Integration Plan

## Option 1

Keep this repo as the workflow engine.

Use OpenClaw as the runtime and connector layer.

## Division of responsibility

### This repo owns

- opportunity scoring
- proposal drafting logic
- follow-up rules
- founder-specific qualification
- daily action generation
- task export for Align

### OpenClaw owns

- inbox and channel connections
- model provider routing
- sessions and memory
- dashboard access
- auth to external providers
- tool execution

## Why this is the fastest path

It keeps your business logic portable.

That means:

- you can test workflows without waiting on every integration
- you can evolve your offer without touching gateway internals
- you can later swap connectors with less pain
- you can reuse the same logic across personal and client deployments

## Practical architecture

1. OpenClaw receives messages or source content.
2. OpenClaw forwards normalized data into this workflow engine.
3. This repo scores, classifies, and generates actions.
4. OpenClaw returns summaries, drafts, or tasks to the right interface.
5. Final external actions stay approval-gated.

## First real integrations to build

1. email inbox ingestion
2. opportunity store with statuses
3. proposal draft store
4. daily digest trigger
5. Align export or sync

## Opportunity sources to prioritize

- email inbox
- Upwork notifications or manually shared job links
- Arc.dev
- Remote.co
- Working Nomads
- referrals
- founder communities

## Rule for marketplace sources

Use the system to:

- summarize
- shortlist
- draft
- track

Do not use it to auto-submit or simulate platform actions.
