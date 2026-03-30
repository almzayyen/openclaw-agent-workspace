# Command Center

## Purpose

Turn captured messages and opportunities into a short daily operating list.

This is the layer that will later plug into `Align`.

## What it does now

- classifies inbound items
- scores opportunity quality
- generates structured action items
- groups today’s highest-leverage work
- exports tasks in JSON-friendly shape

## Daily workflow

Use this sequence:

1. Collect inbound messages and links.
2. Run the command center.
3. Review `A` and `B` opportunities first.
4. Approve outreach, proposals, and follow-ups.
5. Push accepted tasks into your task system.

## Task types

The current scaffold generates actions like:

- `reply`
- `proposal`
- `follow_up`
- `research`
- `apply`
- `network`

## Future Align integration

When you are ready, connect the output shape to Align using:

- task title
- priority
- due window
- category
- source
- notes

The current JSON export is intentionally simple so it can map cleanly to another system.
