# SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
# All rights reserved.
# SPDX-License-Identifier: Apache-2.0

$ErrorActionPreference = 'Stop'

$integrationRoot = $PSScriptRoot
$repoRoot = Split-Path -Parent (Split-Path -Parent $integrationRoot)
$drive = $integrationRoot.Substring(0, 1).ToLowerInvariant()
$wslPath = "/mnt/$drive" + $integrationRoot.Substring(2).Replace('\', '/')

& wsl.exe -d Ubuntu-24.04 -e bash -lc `
    "cd '$wslPath' && uv sync"
if ($LASTEXITCODE -ne 0) {
    throw "Unable to create the isolated WSL integration environment"
}

$tokenFiles = Get-ChildItem `
    -LiteralPath (Join-Path $env:USERPROFILE '.mcp-auth\mcp-remote-v1') `
    -Filter '*_tokens.json' `
    -File `
    -ErrorAction Stop |
    Sort-Object LastWriteTimeUtc -Descending
if ($tokenFiles.Count -eq 0) {
    throw 'No mcp-remote token cache found. Run npx -y mcp-remote http://localhost:3003/mcp and complete OAuth.'
}

$tokens = Get-Content -LiteralPath $tokenFiles[0].FullName -Raw | ConvertFrom-Json
$expiresAt = [DateTimeOffset]::FromUnixTimeMilliseconds([int64]$tokens.expires_at).UtcDateTime
if (-not $tokens.access_token -or $expiresAt -le [DateTime]::UtcNow) {
    throw 'The cached VisionHub MCP token is missing or expired. Re-authenticate with mcp-remote.'
}

$envLine = Get-Content -LiteralPath (Join-Path $repoRoot '.env') |
    Where-Object { $_ -match '^DEFAULT_MODELS_API_KEY=' } |
    Select-Object -First 1
if (-not $envLine) {
    throw 'DEFAULT_MODELS_API_KEY is missing from the repository .env file'
}

$env:VISIONHUB_MCP_ACCESS_TOKEN = [string]$tokens.access_token
$env:NVIDIA_API_KEY = $envLine.Substring('DEFAULT_MODELS_API_KEY='.Length)
$env:WSLENV = @(
    $env:WSLENV
    'VISIONHUB_MCP_ACCESS_TOKEN/u'
    'NVIDIA_API_KEY/u'
) -join ':'

& wsl.exe -d Ubuntu-24.04 -e bash -lc `
    "cd '$wslPath' && uv run python verify.py"
if ($LASTEXITCODE -ne 0) {
    throw "NeMo Fabric integration verification failed"
}
