# VisionHub + NeMo integration

This directory integrates Auto Ontology's governed semantic layer with NeMo
Fabric. Auto Ontology remains the owner of ontology discovery, answerability,
SQL generation, source-database execution, and answer validation. NeMo Fabric
owns harness lifecycle and normalized MCP orchestration.

See [the combined Auto Ontology + NeMo architecture](../../docs/nemo-architecture.md)
for the current deployment and the optional NeMo Helix control plane.

## Components and ownership

| Component               | Current version                | Responsibility                                         | Runtime                                   |
| ----------------------- | ------------------------------ | ------------------------------------------------------ | ----------------------------------------- |
| Auto Ontology web/API   | Repository version             | Auth, REST gateway, catalog, ontology, text-to-SQL     | Docker, ports 3000/3001                   |
| MCP server              | Repository version             | Read-only VisionHub tools                              | Docker, port 3003                         |
| NeMo Relay + Switchyard | Relay 0.10.2, Switchyard 0.3.2 | VisionHub model gateway, routing, PII redaction, ATOF  | Windows, `127.0.0.1:4040`                 |
| NeMo Fabric             | 0.7.0                          | Deep Agents harness lifecycle and normalized results   | Isolated WSL2/uv environment              |
| Embedded Fabric Relay   | 0.11.2                         | Fabric invocation ATOF/telemetry                       | Started per Fabric runtime                |
| NeMo Helix              | Templates only                 | Optional OTLP trace intake and remote-agent governance | Linux/Kubernetes, not currently connected |

Relay 0.10.2 and the embedded Relay 0.11.2 are intentionally separate:

- VisionHub's application model traffic uses Windows Relay 0.10.2 on port 4040.
- Fabric Deep Agents invocations use embedded Relay 0.11.2 under
  `artifacts/nemo-relay/`.
- Do not point both runtimes at the same output file.

## Requirements

- WSL2 Ubuntu 24.04 or another supported Linux host with Python 3.12 and `uv`.
- VisionHub reachable at `http://localhost:3003/mcp`.
- A valid VisionHub OAuth access token in
  `VISIONHUB_MCP_ACCESS_TOKEN`.
- An NVIDIA API key in `NVIDIA_API_KEY`.
- For Windows Relay, `DEFAULT_MODELS_API_KEY` in the repository `.env`.

The integration is pinned separately from the repository:

```toml
nemo-fabric[deepagents,relay,streaming]==0.7.0
mcp<2
```

`mcp<2` is required for compatibility with the 0.7 Deep Agents MCP adapter.
Do not install this integration into Auto Ontology's main Python environment.

## Install and run

From WSL:

```bash
cd /mnt/d/NVIDIA-Auto-Ontology/auto-ontology/integrations/nemo-fabric
uv sync
export NVIDIA_API_KEY=...
export VISIONHUB_MCP_ACCESS_TOKEN=...
uv run python run_agent.py \
  "Check VisionHub readiness, then ask which semantic terms are available."
```

Save the full normalized `RunResult` with:

```bash
uv run python run_agent.py \
  --output artifacts/result.json \
  "Use VisionHub readiness, then describe the available catalog."
```

On the current Windows development host:

```powershell
.\integrations\nemo-fabric\verify.ps1
```

The script refreshes the isolated uv environment, forwards the existing
`mcp-remote` token and NVIDIA key into WSL, and verifies the real MCP tool path.
If the token is expired, run:

```powershell
npx -y mcp-remote http://localhost:3003/mcp
```

Complete browser authorization and stop the proxy when the CLI reports a
successful connection.

## Adjust NeMo Fabric parameters

Edit [`agent.json`](./agent.json). These are the main controls:

| Path                                       | Current value                           | Effect                                                                |
| ------------------------------------------ | --------------------------------------- | --------------------------------------------------------------------- |
| `metadata.name`                            | `visionhub-semantic-agent`              | Agent/runtime identity in results and Helix                           |
| `runtime.timeout_seconds`                  | `180`                                   | Maximum time for one invocation; increase for slow ontology questions |
| `runtime.max_turns`                        | `32`                                    | Deep Agents graph recursion/turn limit, not an LLM-token limit        |
| `models.default.provider`                  | `nvidia`                                | Selects the OpenAI-compatible ChatOpenAI path                         |
| `models.default.model`                     | `nvidia/nemotron-3.5-lightning-30b-a3b` | Model sent by Fabric Deep Agents                                      |
| `models.default.base_url`                  | NVIDIA API catalog `/v1`                | Fabric model endpoint; independent of Windows Relay                   |
| `models.default.temperature`               | `0`                                     | Lower values favor repeatable tool planning                           |
| `models.default.api_key_env`               | `NVIDIA_API_KEY`                        | Credential variable name; do not put the key in JSON                  |
| `mcp.servers.visionhub.url`                | `http://localhost:3003/mcp`             | VisionHub Streamable HTTP MCP endpoint                                |
| `mcp.servers.visionhub.custom_headers`     | bearer environment expansion            | VisionHub MCP authorization                                           |
| `tools.enabled`                            | five read-only VisionHub tools          | Exposes only the approved semantic operations                         |
| `relay.observability.enable_full_payloads` | `false`                                 | Prevents prompt/response payload retention in telemetry               |
| `relay.observability.atof.enabled`         | `true`                                  | Enables Fabric ATOF evidence                                          |
| `relay.observability.atof.sinks[0].mode`   | `append`                                | Preserves per-session Fabric evidence                                 |

After a change:

```powershell
cd integrations\nemo-fabric
.\verify.ps1
```

On WSL, inspect the typed plan without invoking a model:

```bash
NVIDIA_API_KEY=probe VISIONHUB_MCP_ACCESS_TOKEN=probe \
uv run python -c \
"import os; from pathlib import Path; from run_agent import load_config; from nemo_fabric import Fabric; c=load_config(Path('agent.json')); print(Fabric().plan(c, base_dir='.').to_mapping()['capabilities'])"
```

### Safe tuning guidance

- Increase `max_turns` before increasing `timeout_seconds` when the agent is
  reaching its graph recursion limit.
- Increase `timeout_seconds` only for a known slow MCP/model path. It does not
  increase provider-side request limits.
- Keep `temperature=0` for governed SQL/tool flows. Raising it may make tool
  selection and output less repeatable.
- Add a tool to `tools.enabled` only after confirming it exists in the live MCP
  handshake. MCP remains read-only; model changes cannot make it a write API.
- Use an HTTPS MCP URL in non-loopback deployments. Bearer headers over clear
  HTTP are appropriate here only because `localhost` is loopback.

## Adjust NeMo Relay and Switchyard

The Windows process is configured in two places.

### VisionHub routing

The repository `.env` and `docker-compose.yml` control whether Auto Ontology
uses Relay:

```dotenv
REASONING_ENDPOINT=http://host.docker.internal:4040/v1
REASONING_MODEL=switchyard/visionhub
NON_REASONING_ENDPOINT=http://host.docker.internal:4040/v1
NON_REASONING_MODEL=switchyard/visionhub
DEFAULT_MODELS_API_KEY=...
```

Native non-container processes use `localhost:4040`; Compose uses
`host.docker.internal:4040`. Embedding and reranking remain direct provider
calls in the current setup.

Restart Auto Ontology services after changing these values:

```powershell
docker compose -f D:\NVIDIA-Auto-Ontology\auto-ontology\docker-compose.yml `
  up -d --force-recreate auto-ontology ingestion-service
```

### Relay, route, and redaction policy

The local user configuration is managed at:

```text
C:\Users\<user>\.config\nemo-relay\plugins.toml
```

Use the Relay CLI instead of editing it by hand:

```powershell
$relay = Join-Path $env:LOCALAPPDATA 'nemo-relay\bin\nemo-relay.exe'
& $relay plugins edit
& $relay plugins validate nvidia.switchyard
& $relay plugins list --user --json
```

The current route is:

```text
switchyard/visionhub
  -> route type: passthrough
  -> target default
  -> nvidia/nemotron-3.5-lightning-30b-a3b
  -> https://integrate.api.nvidia.com/v1
```

Relevant Switchyard fields are:

| Parameter                   | Current effect                                              |
| --------------------------- | ----------------------------------------------------------- |
| `priority`                  | Plugin ordering when multiple routing plugins are installed |
| `llm_clients.*.base_url`    | Provider base endpoint                                      |
| `llm_clients.*.api_key_env` | Provider credential variable name                           |
| `targets.*.id`              | Physical model selected by a route                          |
| `routes.*.id`               | Virtual model name requested by VisionHub                   |
| `routes.*.type`             | Current `passthrough`; change only with a reviewed policy   |
| `observability.atof.sinks`  | Event output path and file mode                             |
| `pii_redaction.profiles`    | Email, API-key, and bearer-token redactors                  |
| `policy.unknown_*`          | Strict validation rejects unknown configuration values      |

After editing, restart Relay:

```powershell
.\dev_tools\run_nemo_relay.ps1
```

For a persistent session, start it as the current-user background/Startup
process configured by the project. Do not run a second Relay on port 4040.

## Adjust NeMo Helix

Helix is not live in this repository. The files in
[`helix/`](./helix) are validated staging templates.

1. Copy `helix/.env.example` to an ignored local `.env`.
2. Set `HELIX_OTLP_ENDPOINT`,
   `HELIX_AUTHORIZATION`, and `HELIX_ENVIRONMENT`.
3. Render and validate:

   ```bash
   cd integrations/nemo-fabric
   set -a
   source helix/.env
   set +a
   uv run python helix/render.py
   ```

4. Run with `--config agent.helix.local.json`.

Keep `enable_full_payloads=false` unless a data-governance review explicitly
approves prompt/response export. Remote-agent registration additionally requires
an OpenAI-compatible VisionHub façade; the existing
`/api/chat/completions` payload is custom and must not be registered as a
standard Chat Completions endpoint.

## Verification and rollback

Run the complete command path from the repository root:

```powershell
.\dev_tools\verify_nemo_relay.ps1
.\dev_tools\verify_nemo_relay_security.ps1
.\integrations\nemo-fabric\verify.ps1
```

Required evidence:

- Relay listens on `127.0.0.1:4040`.
- Switchyard validation and policy state are `valid`.
- `FallbackUsed` is `False` unless fallback is the intended change.
- Sensitive canaries do not appear in ATOF, while redaction is observed.
- Fabric status is `succeeded`.
- `check_readiness` and `ask_question` appear as real tool calls.
- Fabric Relay wrote a non-empty ATOF artifact.
- VisionHub readiness reports `ready=true`.

Before a risky change, retain:

```powershell
New-Item -ItemType Directory -Force .\integrations\nemo-fabric\artifacts
Copy-Item "$env:USERPROFILE\.config\nemo-relay\plugins.toml" `
  "$env:USERPROFILE\.config\nemo-relay\plugins.toml.bak"
Copy-Item .\integrations\nemo-fabric\agent.json `
  .\integrations\nemo-fabric\artifacts\agent.backup.json
```

Rollback consists of restoring the two configuration files, restarting Relay
and the affected Auto Ontology containers, and rerunning every verification
above. Never store or commit API keys, OAuth access tokens, refresh tokens, or
Helix authorization values.
