# Gmail Dashboard

## Goal

Operate the Gmail assistant from a browser instead of the command line.

## What it controls

- fetch Gmail
- refresh daily summary
- review sender suggestions
- blocked sender preview
- allowlist and blocked rules
- schedule interval
- auto-run setting

## Run

```bash
npm run gmail-dashboard
```

Then open:

`http://127.0.0.1:4312`

## Notes

- the dashboard is local only
- it binds to loopback only
- it uses the same Gmail workflow modules as the CLI scripts
- it is designed for the Gmail assistant phase, separate from future job-board agents
