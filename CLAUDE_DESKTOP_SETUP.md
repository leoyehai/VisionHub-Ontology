# Claude Desktop: VisionHub

1. Confirm the local MCP service is running:

   ```powershell
   cd D:\NVIDIA-Auto-Ontology\auto-ontology
   docker compose ps auto-ontology-mcp
   ```

2. Current Claude Desktop builds on this machine read their config from:

   ```text
   %LOCALAPPDATA%\Claude-Data\claude_pzs8sxrjxfjjc\claude_desktop_config.json
   ```

   Merge the `visionhub` entry from `claude_desktop_config.json` into that
   file's `mcpServers` object. Older Claude Desktop builds may instead use
   `%APPDATA%\Claude\claude_desktop_config.json`.

3. Fully quit and reopen Claude Desktop.

4. Approve the MCP login request and sign in to VisionHub with the local
   administrator account.

5. Confirm that `visionhub` appears in Claude's connectors, then try:

   ```text
   Use check_readiness on VisionHub.
   ```

The MCP URL is `http://localhost:3003/mcp`. The configuration contains no
passwords, database credentials, or API keys.
