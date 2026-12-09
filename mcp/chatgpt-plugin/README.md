# VisionBay VisionHub ChatGPT Plugin

ChatGPT/Codex plugin package for the local VisionHub MCP server.

## Requirements

- VisionHub is running at `http://localhost:3000`.
- The MCP server is healthy at `http://localhost:3003/mcp`.
- ChatGPT/Codex is running on the same Windows machine.

## Install

Import this directory as a local ChatGPT/Codex plugin, or use the packaged
`auto-ontology-chatgpt-plugin.zip`.

The MCP entry is already configured:

```json
{
  "url": "http://localhost:3003/mcp",
  "enabled": true
}
```

Restart ChatGPT after installation. On first use, approve the OAuth login and
sign in to VisionHub with the local administrator account.

## Suggested prompts

- `Check whether VisionHub is ready.`
- `Which business terms are available?`
- `Check whether this question is answerable: last month's revenue by region.`
- `Answer this question using the semantic layer and include the SQL and rows.`

The plugin exposes read-only tools. It does not include database credentials,
model API keys, or VisionHub access tokens.
