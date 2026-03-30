# OpenClaw Setup Notes

## What I verified

From the current official OpenClaw docs:

- the recommended quick setup uses the install script
- onboarding is done with `openclaw onboard`
- the dashboard can be opened with `openclaw dashboard`
- current docs expect Node `22+`

Your machine currently has Node `20.19.4`, so you should upgrade Node before trying to install OpenClaw.

## Recommended local setup path

1. Upgrade Node to version `22` or newer.
2. Install OpenClaw using the official installer.
3. Run onboarding.
4. Start with the dashboard before connecting external chat channels.
5. Add one channel only after the assistant behavior feels safe.

## Commands from the official docs

After upgrading Node, the OpenClaw docs point to this flow:

```bash
curl -fsSL https://openclaw.ai/install.sh | bash
openclaw onboard --install-daemon
openclaw gateway status
openclaw dashboard
```

## Suggested first-use approach

For your project, start with:

- local dashboard testing
- one tightly-scoped assistant profile
- proposal and job workflows in approval-only mode

Only then expand to Telegram, WhatsApp, or other channels.

## Tailoring strategy

The setup docs also note that personalization should live outside the main product source, in your OpenClaw home/workspace files. That is useful for you because it means:

- easier upgrades later
- your prompts and memories stay portable
- client-specific variants can be spun up without rewriting everything

## Recommended initial behavior

Configure the assistant to:

- summarize first
- draft second
- ask before sending
- maintain a structured opportunity list

That balance is much safer than trying to fully automate outreach on day one.

## Sources

- [OpenClaw Getting Started](https://docs.openclaw.ai/start/getting-started)
- [OpenClaw Setup](https://docs.openclaw.ai/start/setup)
- [OpenClaw Onboarding Overview](https://docs.openclaw.ai/start/onboarding-overview)
- [OpenClaw Home](https://docs.openclaw.ai/)
