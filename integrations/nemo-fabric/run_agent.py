#!/usr/bin/env python3
from __future__ import annotations

import argparse
import asyncio
import json
import os
import re
import sys
from pathlib import Path
from typing import Any

from nemo_fabric import Fabric, FabricConfig


ENV_REFERENCE = re.compile(r"\$\{([A-Za-z_][A-Za-z0-9_]*)\}")
DEFAULT_CONFIG = Path(__file__).with_name("agent.json")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Run one prompt through the VisionHub NeMo Fabric agent."
    )
    parser.add_argument("prompt", help="Prompt sent to the Deep Agents runtime")
    parser.add_argument(
        "--config",
        type=Path,
        default=DEFAULT_CONFIG,
        help=f"Fabric agent config (default: {DEFAULT_CONFIG.name})",
    )
    parser.add_argument(
        "--output",
        type=Path,
        help="Optional path for the complete normalized RunResult JSON",
    )
    return parser.parse_args()


def _referenced_environment(value: Any) -> set[str]:
    if isinstance(value, str):
        return set(ENV_REFERENCE.findall(value))
    if isinstance(value, dict):
        names: set[str] = set()
        for item in value.values():
            names.update(_referenced_environment(item))
        return names
    if isinstance(value, list):
        names = set()
        for item in value:
            names.update(_referenced_environment(item))
        return names
    return set()


def load_config(path: Path) -> FabricConfig:
    with path.open(encoding="utf-8") as stream:
        raw = json.load(stream)
    missing = sorted(name for name in _referenced_environment(raw) if not os.getenv(name))
    if missing:
        names = ", ".join(missing)
        raise RuntimeError(f"required environment variables are unset: {names}")

    environment = raw.get("environment") or {}
    model_key = (
        raw.get("models", {}).get("default", {}).get("api_key_env") or "NVIDIA_API_KEY"
    )
    required = {model_key}
    required.update(environment.get("env_names") or ())
    required.discard("FABRIC_RELAY_CONFIG_PATH")
    missing = sorted(name for name in required if not os.getenv(name))
    if missing:
        names = ", ".join(missing)
        raise RuntimeError(f"required environment variables are unset: {names}")

    return FabricConfig.from_mapping(raw)


def expose_virtualenv() -> None:
    if sys.prefix == getattr(sys, "base_prefix", sys.prefix):
        raise RuntimeError(
            "run_agent.py must run inside the integration virtual environment; "
            "use `uv run python run_agent.py ...`"
        )
    scripts = Path(sys.prefix) / "bin"
    os.environ["VIRTUAL_ENV"] = sys.prefix
    os.environ["PATH"] = os.pathsep.join(
        item for item in (str(scripts), os.getenv("PATH")) if item
    )


def prepare_relay_config(config: FabricConfig, base_dir: Path) -> None:
    relay = config.relay
    if relay is None or relay.observability is None:
        raise RuntimeError("agent config must enable Relay observability")
    config_path = base_dir / "artifacts" / "fabric-relay-config.json"
    config_path.parent.mkdir(parents=True, exist_ok=True)
    wrapper = {"relay": {"config": relay.observability.to_mapping()}}
    config_path.write_text(
        json.dumps(wrapper, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    os.environ["FABRIC_RELAY_CONFIG_PATH"] = str(config_path)


async def run(prompt: str, config_path: Path) -> dict[str, Any]:
    expose_virtualenv()
    config = load_config(config_path.resolve())
    base_dir = config_path.resolve().parent
    prepare_relay_config(config, base_dir)
    client = Fabric()
    client.plan(config, base_dir=base_dir)

    runtime = await client.start_runtime(config, base_dir=base_dir, streaming=True)
    async with runtime:
        result = await runtime.invoke(input=prompt)
    return result.to_mapping()


def main() -> int:
    args = parse_args()
    try:
        result = asyncio.run(run(args.prompt, args.config))
    except Exception as error:
        raise SystemExit(f"Fabric run failed: {error}") from error

    encoded = json.dumps(result, indent=2, ensure_ascii=False)
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(encoded + "\n", encoding="utf-8")
    print(encoded)
    return 0 if result.get("status") == "succeeded" else 1


if __name__ == "__main__":
    raise SystemExit(main())
