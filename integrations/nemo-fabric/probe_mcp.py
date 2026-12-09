#!/usr/bin/env python3
from __future__ import annotations

import asyncio
import os

from langchain_mcp_adapters.client import MultiServerMCPClient


async def main() -> None:
    token = os.environ.get("VISIONHUB_MCP_ACCESS_TOKEN")
    if not token:
        raise RuntimeError("VISIONHUB_MCP_ACCESS_TOKEN is not set")
    client = MultiServerMCPClient(
        {
            "visionhub": {
                "transport": "streamable_http",
                "url": "http://localhost:3003/mcp",
                "headers": {"Authorization": f"Bearer {token}"},
            }
        }
    )
    tools = await asyncio.wait_for(client.get_tools(server_name="visionhub"), 30)
    print("\n".join(tool.name for tool in tools))


if __name__ == "__main__":
    asyncio.run(main())
