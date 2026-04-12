# Seeding Data

## What "seeded" means

Seeded data means the app was preloaded with useful example or curated records so the workflow is usable immediately before every live integration is finished.

For the Opportunity Agent, seeded matches are:

- roles pulled from a live search result or public listing
- normalized into the app's job match format
- stored in local JSON for review and action

## What "live" means

Live means the source is actually queried by the running system at runtime.

Right now:

- `Indeed` is the first live search-backed source used to seed matches
- `Arc.dev`, `Remote.co`, and `Working Nomads` are currently seeded from public listings

## How to seed more jobs

You seed more jobs by adding normalized records into:

- `data/job-matches.json`

Each record should include:

- `id`
- `source`
- `status`
- `title`
- `company`
- `location`
- `compensation`
- `postedDate`
- `fitScore`
- `fitNotes`
- `flags`
- `url`

## Why we do this

This lets you:

- start using the agent today
- test the review workflow before every source is automated
- keep the UI and scoring logic moving while source-by-source ingestion is built
