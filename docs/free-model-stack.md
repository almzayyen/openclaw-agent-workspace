# Free Model Stack

## Reality check

You can get very far on free tiers, but there are tradeoffs:

- free quotas change
- rate limits are tighter
- model availability can change without warning
- some providers use your data to improve products on free plans
- this is fine for personal use and MVPs, weaker for hard production guarantees

If you want zero token spend, the most reliable fallback is local inference with Ollama.

## Recommended zero-paid stack

### Tier 1: Groq

Use Groq first for speed and solid OpenAI-compatible access.

Good starting models from the current Groq docs:

- `groq/llama-3.1-8b-instant`
- `groq/llama-3.3-70b-versatile`
- `groq/openai/gpt-oss-20b`

### Tier 2: OpenRouter free models

Use OpenRouter free models as a rotating fallback pool.

OpenRouter supports:

- `openrouter/free`
- model ids with `:free`

This is useful when one specific provider is flaky.

### Tier 3: Gemini free tier

Use Gemini free tier for:

- cheap-to-free general drafting
- grounded search in some free-tier cases
- overflow when Groq is rate-limited

Tradeoff from the current Google pricing docs:

- free tier exists
- but free tier usage may be used to improve Google products

### Tier 4: Ollama local

Use Ollama for true zero token cost and stable fallback.

This is the strongest "no API credits at all" layer because:

- no token billing
- no provider outages from free-tier quotas
- works well with OpenClaw fallbacks

Tradeoff:

- you pay in local compute, RAM, and latency

## Best routing strategy

Use this order:

1. Groq fast model
2. Groq stronger model
3. OpenRouter free router
4. Gemini free tier
5. Ollama local

That gives you:

- speed first
- stronger reasoning second
- free external overflow third
- local zero-cost durability last

## Search provider strategy

For opportunity discovery:

- primary: Gemini Search or Brave if you have a free key
- fallback: DuckDuckGo

OpenClaw’s DuckDuckGo support is key-free, but the docs call it unofficial and better as a fallback than a production dependency.

## Verified notes

As of March 30, 2026:

- OpenClaw supports Groq directly as a provider.
- OpenClaw supports provider/model fallbacks.
- OpenClaw supports OpenRouter and Ollama.
- Groq’s current docs show free-plan rate limits for several models.
- OpenRouter currently exposes `openrouter/free` and `:free` variants.
- Brave Search currently advertises free monthly credits / free-tier plans depending on plan page.
- Gemini Developer API currently has a free tier for several models, with data-use tradeoffs on free.
