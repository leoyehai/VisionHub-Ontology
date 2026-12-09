---
name: visionhub
description: Query the local VisionHub deployment through its read-only MCP server.
license: Apache-2.0
---

# VisionHub

Use the `visionhub` MCP tools to inspect and query the governed semantic
layer.

## Recommended workflow

1. Call `check_readiness`.
2. Use `search_terms` or `describe_table` to understand the available vocabulary.
3. Call `check_answerable` before executing a non-trivial question.
4. If answerable, call `ask_question`.
5. Include the returned SQL, rows, and validation steps in the response.

## Example prompts

- `Check whether VisionHub is ready.`
- `Which business terms are available?`
- `Check whether last month's revenue by region is answerable.`
- `Answer the question with SQL, result rows, and semantic-layer evidence.`

## Connection

The plugin connects to:

```text
http://localhost:3003/mcp
```

VisionHub must be running locally. On first use, complete the OAuth prompt
and sign in through the normal VisionHub login page.

The plugin is read-only. It contains no database password, API key, or access
token.
