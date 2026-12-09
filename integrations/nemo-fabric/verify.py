#!/usr/bin/env python3
from __future__ import annotations

import argparse
import asyncio
import json
from pathlib import Path
from typing import Any

from run_agent import DEFAULT_CONFIG, run


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Verify Fabric, VisionHub MCP, and Relay ATOF integration."
    )
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_CONFIG.parent / "artifacts" / "verification.json",
    )
    return parser.parse_args()


def _messages(value: Any) -> list[dict[str, Any]]:
    if not isinstance(value, dict):
        return []
    output = value.get("output")
    if not isinstance(output, dict):
        return []
    messages = output.get("messages")
    return [item for item in messages or [] if isinstance(item, dict)]


def _called_tool(messages: list[dict[str, Any]], tool_name: str) -> bool:
    for message in messages:
        for call in message.get("tool_calls") or []:
            if isinstance(call, dict) and call.get("name") == tool_name:
                return True
    return False


def verify_result(result: dict[str, Any]) -> None:
    if result.get("status") != "succeeded":
        error = result.get("error")
        raise RuntimeError(f"Fabric invocation failed: {error}")
    messages = _messages(result)
    if not _called_tool(messages, "check_readiness"):
        raise RuntimeError("Deep Agents did not call the VisionHub check_readiness tool")
    if not _called_tool(messages, "ask_question"):
        raise RuntimeError("Deep Agents did not call the VisionHub ask_question tool")
    output = result.get("output")
    if not isinstance(output, dict) or output.get("mcp", {}).get("unavailable"):
        raise RuntimeError("VisionHub MCP was reported unavailable")

    relay_artifacts = output.get("relay_artifacts") or []
    artifact_paths = [
        Path(str(item.get("path")))
        for item in relay_artifacts
        if isinstance(item, dict) and item.get("path")
    ]
    configured_atof = DEFAULT_CONFIG.parent / "artifacts" / "nemo-relay" / "events.jsonl"
    if not artifact_paths:
        artifact_paths = [configured_atof]
    if not any(path.is_file() and path.stat().st_size > 0 for path in artifact_paths):
        raise RuntimeError("Relay did not produce a non-empty ATOF event file")


async def main_async(args: argparse.Namespace) -> None:
    prompt = (
        "Call check_readiness now. Do not infer readiness. If ready is true, call "
        "ask_question with this exact question: 'How many records are available "
        "in the connected data?' Return a concise JSON object containing both "
        "tool results."
    )
    result = await run(prompt, args.config)
    verify_result(result)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"NeMo Fabric verification passed: {args.output}")


def main() -> None:
    asyncio.run(main_async(parse_args()))


if __name__ == "__main__":
    main()
