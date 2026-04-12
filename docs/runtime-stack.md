# Runtime Stack

## Current setup

Your current OpenClaw runtime is designed to stay zero-cost by default.

Order:

1. local Ollama primary
2. local Ollama fallbacks
3. optional Groq free-tier fallbacks

## Why this is good

- local first
- no token spend by default
- cloud overflow only if you want it
- automatic model failover inside OpenClaw

## Current local models

- `ollama/gpt-oss:20b`
- `ollama/gpt-oss:latest`
- `ollama/deepseek-r1:8b`
- `ollama/deepseek-coder-v2:latest`

## Optional Groq models

Recommended fallback order:

- `groq/llama-3.1-8b-instant`
- `groq/llama-3.3-70b-versatile`

## How to enable Groq

1. Put your key in the daemon environment used by OpenClaw.
2. Restart or reload the OpenClaw gateway if needed.
3. Verify model status.

## Important note

Keep Groq optional.

If the local stack works well enough for Gmail and assistant tasks, that is the simplest setup.
