#!/usr/bin/env python3
from __future__ import annotations

import argparse
import copy
import json
import os
import re
from pathlib import Path
from typing import Any

from nemo_fabric import Fabric, FabricConfig


VARIABLE = re.compile(r"\$\{([A-Za-z_][A-Za-z0-9_]*)\}")
ROOT = Path(__file__).resolve().parent.parent


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Render a Helix-enabled Fabric config without committing credentials."
    )
    parser.add_argument("--base", type=Path, default=ROOT / "agent.json")
    parser.add_argument(
        "--template",
        type=Path,
        default=Path(__file__).with_name("relay-otel.template.json"),
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=ROOT / "agent.helix.local.json",
    )
    return parser.parse_args()


def merge(base: dict[str, Any], overlay: dict[str, Any]) -> dict[str, Any]:
    result = copy.deepcopy(base)
    for key, value in overlay.items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = merge(result[key], value)
        else:
            result[key] = copy.deepcopy(value)
    return result


def expand(value: Any) -> Any:
    if isinstance(value, str):
        names = VARIABLE.findall(value)
        missing = sorted(name for name in names if not os.getenv(name))
        if missing:
            raise RuntimeError(
                "required Helix environment variables are unset: "
                + ", ".join(missing)
            )
        return VARIABLE.sub(lambda match: os.environ[match.group(1)], value)
    if isinstance(value, dict):
        return {key: expand(item) for key, item in value.items()}
    if isinstance(value, list):
        return [expand(item) for item in value]
    return value


def main() -> None:
    args = parse_args()
    with args.base.open(encoding="utf-8") as stream:
        base = json.load(stream)
    with args.template.open(encoding="utf-8") as stream:
        template = json.load(stream)

    rendered = merge(base, expand(template))
    environment_names = rendered.setdefault("environment", {}).setdefault(
        "env_names", []
    )
    if "HELIX_AUTHORIZATION" not in environment_names:
        environment_names.append("HELIX_AUTHORIZATION")
    if not os.getenv("HELIX_AUTHORIZATION"):
        raise RuntimeError("required Helix environment variable HELIX_AUTHORIZATION is unset")

    config = FabricConfig.from_mapping(rendered)
    Fabric().plan(config, base_dir=args.base.resolve().parent)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(rendered, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"Rendered Helix-enabled config: {args.output}")


if __name__ == "__main__":
    main()
