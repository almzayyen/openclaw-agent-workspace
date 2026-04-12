# Founder Inbox Copilot

A portfolio-ready OpenClaw project for a personal AI assistant that helps you:

- triage founder inbox messages
- manage client proposals
- track freelance opportunities
- organize job applications
- prepare follow-ups from chat

This repo is intentionally split into two parts:

1. `docs/` explains the product, workflows, and OpenClaw setup.
2. `src/` gives you a small runnable planning scaffold you can customize before wiring it into OpenClaw.

## Why this project is strong

This is a realistic freelance/startup product because it solves a real workflow:

- too many incoming messages
- too many half-finished proposals
- inconsistent job application tracking
- slow follow-up and poor visibility

With OpenClaw, the assistant can live in the messaging tools you already use, while your custom workflow logic stays yours.

## Current local constraints

Your machine currently has:

- Node `v20.19.4`
- no `openclaw` CLI installed yet

According to the current OpenClaw docs, the recommended setup now expects Node `22+`.

See [docs/openclaw-setup.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/openclaw-setup.md) before installing.

## Repo layout

- [docs/product-brief.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/product-brief.md)
- [docs/offer-stack.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/offer-stack.md)
- [docs/founder-service-playbook.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/founder-service-playbook.md)
- [docs/command-center.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/command-center.md)
- [docs/connectors.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/connectors.md)
- [docs/email-ops.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/email-ops.md)
- [docs/gmail-connector.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/gmail-connector.md)
- [docs/gmail-assistant.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/gmail-assistant.md)
- [docs/runtime-stack.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/runtime-stack.md)
- [docs/automation-boundaries.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/automation-boundaries.md)
- [docs/openclaw-integration-plan.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/openclaw-integration-plan.md)
- [docs/opportunity-engine.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/opportunity-engine.md)
- [docs/opportunity-store.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/opportunity-store.md)
- [docs/free-model-stack.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/free-model-stack.md)
- [docs/proposal-engine.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/proposal-engine.md)
- [docs/fast-track.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/fast-track.md)
- [docs/workflows.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/workflows.md)
- [docs/openclaw-setup.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/openclaw-setup.md)
- [docs/customization.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/customization.md)
- [src/demo.js](/Users/abdelsalam/Projects/open-claw-experiments/src/demo.js)
- [src/command-center.js](/Users/abdelsalam/Projects/open-claw-experiments/src/command-center.js)
- [src/sync-opportunities.js](/Users/abdelsalam/Projects/open-claw-experiments/src/sync-opportunities.js)
- [src/connectors.example.json](/Users/abdelsalam/Projects/open-claw-experiments/src/connectors.example.json)
- [src/gmail.config.example.json](/Users/abdelsalam/Projects/open-claw-experiments/src/gmail.config.example.json)
- [src/fetch-gmail.js](/Users/abdelsalam/Projects/open-claw-experiments/src/fetch-gmail.js)
- [src/gmail-summary.js](/Users/abdelsalam/Projects/open-claw-experiments/src/gmail-summary.js)
- [src/gmail-apply-rules.js](/Users/abdelsalam/Projects/open-claw-experiments/src/gmail-apply-rules.js)
- [src/gmail-dashboard.js](/Users/abdelsalam/Projects/open-claw-experiments/src/gmail-dashboard.js)
- [src/operating-system.json](/Users/abdelsalam/Projects/open-claw-experiments/src/operating-system.json)
- [src/openclaw.free-tier.example.jsonc](/Users/abdelsalam/Projects/open-claw-experiments/src/openclaw.free-tier.example.jsonc)
- [src/prompts/system.md](/Users/abdelsalam/Projects/open-claw-experiments/src/prompts/system.md)
- [src/lib/router.js](/Users/abdelsalam/Projects/open-claw-experiments/src/lib/router.js)
- [src/lib/actions.js](/Users/abdelsalam/Projects/open-claw-experiments/src/lib/actions.js)
- [src/assistant-profile.example.json](/Users/abdelsalam/Projects/open-claw-experiments/src/assistant-profile.example.json)
- [data/inbox.sample.json](/Users/abdelsalam/Projects/open-claw-experiments/data/inbox.sample.json)

## Run the starter scaffold

```bash
node src/demo.js
node src/command-center.js
node src/sync-opportunities.js
node src/fetch-gmail.js
node src/gmail-summary.js
node src/gmail-apply-rules.js
npm run gmail-dashboard
```

The Gmail assistant now follows a whitelist-first safety model: noisy senders are suggested for review first, and actual spam/block actions stay explicit and approval-gated.

This does not require OpenClaw yet. It simulates the workflow-engine layer that OpenClaw will feed and orchestrate later.

## Suggested build order

1. Customize [src/assistant-profile.example.json](/Users/abdelsalam/Projects/open-claw-experiments/src/assistant-profile.example.json) with your niche, pricing, resume highlights, and preferred tone.
2. Review the workflows in [docs/workflows.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/workflows.md).
3. Upgrade Node and install OpenClaw using [docs/openclaw-setup.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/openclaw-setup.md).
4. Connect one channel first, ideally Telegram or the local dashboard.
5. Replace the sample routing logic with your live rules and prompts.
6. Tune the qualification and proposal system in [src/operating-system.json](/Users/abdelsalam/Projects/open-claw-experiments/src/operating-system.json).
7. Follow [docs/openclaw-integration-plan.md](/Users/abdelsalam/Projects/open-claw-experiments/docs/openclaw-integration-plan.md) to wire this repo into OpenClaw.

## What comes next

The next implementation step is to wire this logic into your OpenClaw workspace so messages can trigger:

- proposal drafting
- proposal follow-up reminders
- client qualification
- job application summaries
- tailored resume/cover letter drafts
- daily opportunity digests

## Planned later

After the first working OpenClaw-connected flow is stable, add OpenProse to express the most valuable multi-step workflows more natively inside the OpenClaw ecosystem.
