# NeMo Helix staging

This directory contains templates, not a live Helix connection. No endpoint,
workspace, or credential is committed.

## Trace-only intake

1. Create a workspace-level agent identity in Helix and use the exact
   `visionhub-semantic-agent` identity expected by the relay resource.
2. Set `HELIX_OTLP_ENDPOINT` to
   `/apis/intake/v2/workspaces/{workspace}/ingest/otlp/v1/traces`.
3. Set `HELIX_AUTHORIZATION` to the complete header value, including `Bearer`.
4. Export the values and run:

   ```bash
   set -a
   source helix/.env
   set +a
   uv run python helix/render.py
   ```

   This validates and writes the ignored `agent.helix.local.json` file. Pass
   that file to `run_agent.py --config` while the required environment values
   remain available.
5. Keep `enable_full_payloads` disabled until the deployment's data-governance
   review explicitly permits full prompts and responses.

The Fabric runtime sends telemetry through Relay 0.11. The existing Windows
Relay 0.10 process remains separate and continues serving VisionHub's own model
traffic.

## Remote agent registration

Do not register the existing VisionHub `/api/chat/completions` endpoint with
Helix. It accepts a custom `{question, conversation_id}` request rather than
standard OpenAI Chat Completions `messages`.

Use `agent-registration.template.json` only after VisionHub exposes an
OpenAI-compatible facade at a Helix-reachable HTTPS URL. The facade should
translate standard `messages` requests to VisionHub's current question API and
translate VisionHub SSE output back to standard Chat Completions chunks.
