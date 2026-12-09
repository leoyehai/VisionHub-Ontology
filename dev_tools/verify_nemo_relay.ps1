# SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
# All rights reserved.
# SPDX-License-Identifier: Apache-2.0

$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$relay = Join-Path $env:LOCALAPPDATA 'nemo-relay\bin\nemo-relay.exe'
$eventsPath = Join-Path $repoRoot 'logs\nemo-relay\events.jsonl'

if (-not (Test-Path -LiteralPath $relay)) {
    throw "NeMo Relay is missing: $relay"
}

$portReady = Test-NetConnection -ComputerName 127.0.0.1 -Port 4040 -InformationLevel Quiet
if (-not $portReady) {
    throw 'NeMo Relay is not listening on 127.0.0.1:4040'
}

$pluginJson = & $relay plugins list --user --json
if ($LASTEXITCODE -ne 0) {
    throw 'Unable to read NeMo Relay plugin state'
}
$pluginState = $pluginJson | ConvertFrom-Json
$switchyard = @($pluginState.data | Where-Object { $_.id -eq 'nvidia.switchyard' })
if ($switchyard.Count -ne 1 -or -not $switchyard[0].enabled) {
    throw 'Switchyard is not enabled'
}
if ($switchyard[0].validation_state -ne 'valid' -or $switchyard[0].policy_state -ne 'valid') {
    throw 'Switchyard validation or policy state is invalid'
}

$body = @{
    model = 'switchyard/visionhub'
    messages = @(@{ role = 'user'; content = 'Reply with VISIONHUB_RELAY_VERIFY_OK.' })
    stream = $false
} | ConvertTo-Json -Depth 5

$response = Invoke-RestMethod `
    -Method Post `
    -Uri 'http://127.0.0.1:4040/v1/chat/completions' `
    -ContentType 'application/json' `
    -Body $body `
    -TimeoutSec 120

$content = [string]$response.choices[0].message.content
if ($content -notlike '*VISIONHUB_RELAY_VERIFY_OK*') {
    throw 'Relay response verification failed'
}

if (-not (Test-Path -LiteralPath $eventsPath)) {
    throw "ATOF event file is missing: $eventsPath"
}

$routingEvents = @(
    Get-Content -LiteralPath $eventsPath |
        ForEach-Object {
            try { $_ | ConvertFrom-Json -ErrorAction Stop } catch { $null }
        } |
        Where-Object {
            $_ -and $_.kind -eq 'mark' -and $_.name -eq 'switchyard.routing.decision'
        }
)
if ($routingEvents.Count -eq 0) {
    throw 'No Switchyard routing decision was recorded'
}

$decision = $routingEvents[-1].data
if ($decision.selected_model -ne 'nvidia/nemotron-3.5-lightning-30b-a3b') {
    throw "Unexpected selected model: $($decision.selected_model)"
}
if ($decision.fallback_used) {
    throw 'Switchyard unexpectedly used fallback'
}

[pscustomobject]@{
    RelayPort = 4040
    SwitchyardEnabled = $switchyard[0].enabled
    ValidationState = $switchyard[0].validation_state
    PolicyState = $switchyard[0].policy_state
    ResponseModel = $response.model
    SelectedModel = $decision.selected_model
    ServedModel = $decision.served_model
    Algorithm = $decision.algorithm
    FallbackUsed = $decision.fallback_used
    RoutingEvents = $routingEvents.Count
    AtofFile = $eventsPath
    Result = 'VISIONHUB_RELAY_VERIFY_OK'
} | Format-List
