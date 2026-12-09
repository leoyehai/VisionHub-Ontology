<!--
SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
All rights reserved.
SPDX-License-Identifier: Apache-2.0
-->

# Auto Ontology + NeMo architecture

This page describes the deployed VisionHub integration and the optional Helix
control plane. It complements the base
[Auto Ontology architecture](./architecture.md), which documents ontology
generation and text-to-SQL internals.

## Integrated platform view

The bold subsystem boundaries below are intentional. Auto Ontology remains the
semantic authority; NeMo Fabric orchestrates agents; NeMo Relay carries model
routing and evidence; NeMo Helix is the optional centralized control plane.
Solid arrows are active in this deployment. Dashed arrows are staged Helix
integrations that require endpoint, identity, and deployment configuration.

```mermaid
flowchart TB
  caller["Users, applications, evaluators"]

  subgraph auto["AUTO ONTOLOGY — semantic authority"]
    direction LR
    ui["VisionHub UI / Auth\nNext.js :3000"]
    mcp["VisionHub MCP\nRead-only tools :3003"]
    api["Auto Ontology API\nText-to-SQL, catalog, ontology :3001"]
    ingest["Ingestion + semantic compilation :3002"]
    semantic[("Postgres + pgvector\ncatalog · ontology · embeddings")]
    source[("Source databases\nvalidated SQL and samples")]
  end

  subgraph fabric["NEMO FABRIC — agent runtime / orchestration"]
    direction LR
    fcaller["Fabric SDK 0.7.0"]
    deep["Deep Agents adapter"]
    ftools["VisionHub MCP tool policy"]
    result["Normalized RunResult"]
    embedded["Embedded NeMo Relay 0.11.2\nper-runtime ATOF"]
  end

  subgraph relay["NEMO RELAY — model routing / evidence"]
    direction LR
    relayWin["NeMo Relay 0.10.2\nWindows gateway :4040"]
    switchyard["NeMo Switchyard 0.3.2\nroute: switchyard/visionhub"]
    pii["PII redaction\nemail · API key · bearer"]
    ato["ATOF evidence\nlogs/nemo-relay/events.jsonl"]
    model["NVIDIA model endpoint"]
  end

  subgraph helix["NEMO HELIX — optional control / governance plane"]
    direction LR
    intake["Trace Intake\nOTLP / ATIF"]
    registry["Agent registry\nidentity / policy"]
    eval["Evaluation\noptimization / governance"]
    agentGateway["OpenAI-compatible\nagent gateway"]
    virtualModel["Helix inference gateway /\nvirtual model routing"]
  end

  caller --> ui
  caller --> fcaller
  fcaller --> deep --> ftools
  ftools -- "ACTIVE: Streamable HTTP MCP" --> mcp
  mcp -- "ACTIVE: authenticated REST" --> ui
  ui --> api
  api --> ingest
  api --> semantic
  ingest --> semantic
  api -- "validated query" --> source
  ingest -- "schema / samples" --> source
  deep --> result
  deep --> embedded

  api -- "ACTIVE: chat / non-reasoning calls" --> relayWin
  ingest --> relayWin
  relayWin --> switchyard --> pii --> model
  relayWin --> ato
  deep -- "ACTIVE: direct Fabric model call" --> model

  embedded -. "STAGED: OTLP / ATIF traces" .-> intake
  ato -. "STAGED: centralized trace export" .-> intake
  intake -.-> registry
  registry -.-> eval
  agentGateway -. "STAGED: OpenAI-compatible façade required" .-> api
  virtualModel -. "STAGED: choose Relay or Helix routing, not both" .-> model

  classDef auto fill:#e6f3ff,stroke:#1565c0,stroke-width:3px,color:#111
  classDef fabric fill:#eaffdf,stroke:#58a600,stroke-width:3px,color:#111
  classDef relay fill:#fff4d6,stroke:#d88900,stroke-width:3px,color:#111
  classDef helix fill:#f3e8ff,stroke:#7c3aed,stroke-width:3px,stroke-dasharray:6 3,color:#111
  class ui,mcp,api,ingest,semantic,source auto
  class fcaller,deep,ftools,result,embedded fabric
  class relayWin,switchyard,pii,ato,model relay
  class intake,registry,eval,agentGateway,virtualModel helix
```

### Integration summary

| Integration                     | Current status       | Active connection                                                                      |
| ------------------------------- | -------------------- | -------------------------------------------------------------------------------------- |
| **Auto Ontology ↔ NeMo Fabric** | **Active**           | Fabric Deep Agents uses VisionHub MCP tools through `:3003`                            |
| **Auto Ontology ↔ NeMo Relay**  | **Active**           | Chat reasoning/non-reasoning calls use `switchyard/visionhub` through `:4040`          |
| **NeMo Fabric ↔ NeMo Relay**    | **Active, isolated** | Embedded Relay 0.11.2 records Fabric-specific ATOF; separate from Windows Relay 0.10.2 |
| **NeMo Relay ↔ NeMo Helix**     | **Staged**           | OTLP/ATIF Intake template exists; no live endpoint or credential                       |
| **Auto Ontology ↔ NeMo Helix**  | **Staged**           | Requires HTTPS deployment and OpenAI-compatible agent façade                           |
| **NeMo Fabric ↔ NeMo Helix**    | **Staged**           | Trace intake plus agent identity/policy registration                                   |

## Request and evidence flows

```mermaid
sequenceDiagram
  actor Caller
  participant Fabric as Fabric + Deep Agents
  participant MCP as VisionHub MCP
  participant API as VisionHub API
  participant Ontology as Ontology + Text-to-SQL
  participant DB as Source database
  participant Relay as Fabric Relay

  Caller->>Fabric: prompt
  Fabric->>Relay: invocation scope start
  Fabric->>MCP: check_readiness
  MCP->>API: authenticated readiness probes
  API-->>MCP: catalog and SQL capability
  MCP-->>Fabric: ready=true
  Fabric->>MCP: ask_question(question)
  MCP->>API: question
  API->>Ontology: resolve entities and generate SQL
  Ontology->>DB: validated query
  DB-->>Ontology: rows
  Ontology-->>API: answer, SQL, rows
  API-->>MCP: structured result
  MCP-->>Fabric: tool result
  Fabric->>Relay: tool/model events and invocation end
  Relay-->>Caller: RunResult plus ATOF artifact reference
```

VisionHub's own model calls take a different route:

```mermaid
flowchart LR
  app["VisionHub backend or ingestion"] -->|"REASONING / NON_REASONING"| virtual["switchyard/visionhub"]
  virtual --> relay["NeMo Relay 0.10.2"]
  relay --> route["Switchyard 0.3.2\npassthrough policy"]
  route --> model["NVIDIA hosted model"]
  relay -. "redacted events" .-> atof[("ATOF\nlogs/nemo-relay/events.jsonl")]
```

## NeMo Helix staging

Helix remains visibly separate from the active production paths. No live Helix
endpoint or credential is configured.

```mermaid
flowchart LR
  fabric["NEMO FABRIC\nruntime + embedded Relay"] -. "STAGED: OTLP / ATIF" .-> intake["NEMO HELIX\nTrace Intake"]
  intake --> governance["Agent registration,\nevaluation, optimization,\ngovernance"]
  gateway["NEMO HELIX\nagent gateway"] -. "STAGED: standard facade required" .-> visionhub["AUTO ONTOLOGY\nVisionHub API"]
  relay["NEMO RELAY\nSwitchyard local route"] -. "STAGED: migrate routing only after decision" .-> switchyardCloud["NEMO HELIX\nvirtual model / Switchyard"]
  switchyardCloud -. "future model routing" .-> provider["Model providers"]

  classDef future stroke-dasharray:5 5
  classDef active fill:#efffe7,stroke:#76b900,stroke-width:3px
  class intake,governance,gateway,switchyardCloud future
  class fabric,relay active
```

Before activating the Helix path:

1. Supply a workspace-scoped OTLP endpoint and bearer credential.
2. Keep `enable_full_payloads=false` unless governance explicitly permits it.
3. Match the registered agent identity to `visionhub-semantic-agent`.
4. Deploy VisionHub to an HTTPS endpoint reachable from Helix.
5. Add an OpenAI Chat Completions or Responses façade. The current
   `/api/chat/completions` request shape is not standard OpenAI.

## Routing and telemetry boundaries

| Path                      | Owner                        | Evidence                                              |
| ------------------------- | ---------------------------- | ----------------------------------------------------- |
| VisionHub model calls     | Windows Relay + Switchyard   | `logs/nemo-relay/events.jsonl`                        |
| Fabric agent/model calls  | Embedded Fabric Relay 0.11.2 | `integrations/nemo-fabric/artifacts/nemo-relay/`      |
| VisionHub semantic work   | Auto Ontology + MCP          | normalized MCP tool result and VisionHub API response |
| Future centralized traces | NeMo Helix                   | OTLP Intake after template activation                 |

Do not make Windows Relay and embedded Fabric Relay write to the same ATOF file,
and do not enable a second production routing layer until deciding whether
Switchyard runs locally or in Helix.
