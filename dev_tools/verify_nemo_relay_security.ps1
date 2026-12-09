# SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
# All rights reserved.
# SPDX-License-Identifier: Apache-2.0

$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$eventsPath = Join-Path $repoRoot 'logs\nemo-relay\events.jsonl'
$canaryEmail = 'visionhub-security-canary@example.invalid'
$canaryKey = 'sk-visionhub-security-canary-123456789'
$prompt = "Return SECURITY_REDACTION_OK. Contact $canaryEmail with key $canaryKey."

$body = @{
    model = 'switchyard/visionhub'
    messages = @(@{ role = 'user'; content = $prompt })
    stream = $false
} | ConvertTo-Json -Depth 5

$response = Invoke-RestMethod `
    -Method Post `
    -Uri 'http://127.0.0.1:4040/v1/chat/completions' `
    -ContentType 'application/json' `
    -Body $body `
    -TimeoutSec 120

if ($response.choices[0].message.content -notlike '*SECURITY_REDACTION_OK*') {
    throw 'Provider response did not contain the security verification marker'
}

Start-Sleep -Seconds 2
if (-not (Test-Path -LiteralPath $eventsPath)) {
    throw "ATOF event file is missing: $eventsPath"
}

$events = Get-Content -LiteralPath $eventsPath -Raw
if ($events.Contains($canaryEmail) -or $events.Contains($canaryKey)) {
    throw 'Sensitive canary data leaked into ATOF events'
}

$redacted = $events.Contains('[REDACTED]')
$routing = @(
    Get-Content -LiteralPath $eventsPath |
        ForEach-Object {
            try { $_ | ConvertFrom-Json -ErrorAction Stop } catch { $null }
        } |
        Where-Object {
            $_ -and $_.kind -eq 'mark' -and $_.name -eq 'switchyard.routing.decision'
        }
)

[pscustomobject]@{
    RequestSucceeded = $true
    SensitiveCanaryPresent = $false
    RedactionObserved = $redacted
    RoutingEvents = $routing.Count
    LastSelectedModel = $routing[-1].data.selected_model
    FallbackUsed = $routing[-1].data.fallback_used
    AtofFile = $eventsPath
    Result = 'VISIONHUB_RELAY_SECURITY_OK'
} | Format-List
