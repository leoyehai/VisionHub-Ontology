# SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
# All rights reserved.
# SPDX-License-Identifier: Apache-2.0

$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $repoRoot '.env'
$relay = Join-Path $env:LOCALAPPDATA 'nemo-relay\bin\nemo-relay.exe'

if (-not (Test-Path -LiteralPath $relay)) {
    throw "NeMo Relay is not installed at $relay"
}
if (-not (Test-Path -LiteralPath $envFile)) {
    throw "Missing environment file: $envFile"
}

$keyLine = Get-Content -LiteralPath $envFile |
    Where-Object { $_ -match '^DEFAULT_MODELS_API_KEY=' } |
    Select-Object -First 1
if (-not $keyLine) {
    throw 'DEFAULT_MODELS_API_KEY is missing from .env'
}

$env:NVIDIA_API_KEY = $keyLine.Split('=', 2)[1]
$env:NEMO_RELAY_OPENAI_BASE_URL = 'https://integrate.api.nvidia.com/v1'
Set-Location -LiteralPath $repoRoot

& $relay --bind 127.0.0.1:4040
if ($LASTEXITCODE -ne 0) {
    throw "NeMo Relay exited with code $LASTEXITCODE"
}
