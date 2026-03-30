# Workflows

## 1. Inbox Triage

Incoming messages should be classified into one of these buckets:

- `proposal`
- `client_follow_up`
- `job_application`
- `networking`
- `admin`
- `ignore`

For each message, the assistant should produce:

- category
- urgency
- confidence
- suggested next action
- missing information
- whether human approval is required

## 2. Proposal Workflow

When the assistant detects a proposal request:

1. Extract the client, problem, budget hints, timeline, and deliverables.
2. Score fit on:
   - problem clarity
   - urgency
   - budget signal
   - authority
   - implementation fit
3. Identify missing details.
4. Draft a response that either:
   - asks 3 clarifying questions, or
   - proposes a scoped engagement.
5. Disqualify quickly if the lead is weak.
4. Generate a proposal outline:
   - problem
   - proposed solution
   - scope
   - timeline
   - price
   - next step
6. Queue a follow-up reminder if no reply arrives.

## 3. Job Application Workflow

When the assistant detects a role:

1. Extract company, role title, source, location, and application deadline if present.
2. Match the role against your profile:
   - strengths to emphasize
   - likely gaps
   - portfolio items to mention
3. Generate:
   - application summary
   - tailored bullet points
   - cover letter draft starter
   - next action checklist
4. Add a reminder for:
   - apply
   - follow up
   - interview prep

## 4. Daily Digest

Each day, the assistant should summarize:

- hot leads needing reply
- stale proposals
- active job applications
- high-priority follow-ups
- one suggested focus block for the day

## 5. Guardrails

The assistant should not:

- send final proposals automatically
- submit job applications automatically
- invent pricing or credentials
- archive important threads without review
- spend serious drafting time on poor-fit leads

Use approval gates for all external actions that affect money, reputation, or commitments.
