# Gmail Assistant

## Goal

Turn Gmail into a calm execution inbox.

The assistant should:

- summarize what matters today
- classify email by action type
- surface follow-ups and commitments
- keep low-value senders under control
- avoid losing important messages by mistake

## Core categories

- `reply_today`
- `follow_up`
- `client`
- `recruiter`
- `admin`
- `newsletter`
- `spam_candidate`
- `ignore`

## Spam handling model

Use a conservative model:

1. Default to allowing all senders through.
2. Detect repeated low-value senders as `review_sender`.
3. Do not auto-mark them as spam just because they look noisy.
4. Only apply Gmail spam actions to senders you explicitly move into blocked rules.
5. Always keep an allowlist for trusted senders and domains.

## Safety rule

`review suggestions can be automatic, spam action must be explicit`

## Daily summary output

The daily summary should answer:

- what needs a reply today
- what is waiting on you
- what can be ignored
- which senders look spammy
- what important items are at risk of being missed
