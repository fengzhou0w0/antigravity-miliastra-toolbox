# SPDX-License-Identifier: MIT
# Windows one-click installer for antigravity-miliastra-toolbox -> ~/.gemini/config/plugins/miliastra-toolbox
param(
    [string]$TargetDir = (Join-Path $HOME ".gemini\config\plugins\miliastra-toolbox"),
    [string]$McpUrl = $env:MILIASTRA_MCP_URL
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

Write-Host "==> [1/2] Deploying plugin bundle to $TargetDir..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null

$TopFiles = @(
    "plugin.json",
    "mcp_config.json",
    "README.md",
    "LICENSE",
    "THIRD_PARTY_NOTICES.md",
    "CHANGELOG.md"
)
foreach ($f in $TopFiles) {
    $src = Join-Path $RepoRoot $f
    if (Test-Path $src) {
        Copy-Item -Path $src -Destination (Join-Path $TargetDir $f) -Force
    }
}

$Dirs = @("assets", "skills")
foreach ($d in $Dirs) {
    $srcDir = Join-Path $RepoRoot $d
    $dstDir = Join-Path $TargetDir $d
    if (Test-Path $srcDir) {
        if (Test-Path $dstDir) {
            try {
                Remove-Item -Path $dstDir -Recurse -Force -ErrorAction Stop
            } catch {
                Write-Host "    Note: $d directory is in use; overwriting files in place..." -ForegroundColor Yellow
            }
        }
        New-Item -ItemType Directory -Force -Path $dstDir | Out-Null
        Copy-Item -Path (Join-Path $srcDir "*") -Destination $dstDir -Recurse -Force
    }
}

if ($McpUrl) {
    $cfgPath = Join-Path $TargetDir "mcp_config.json"
    if (Test-Path $cfgPath) {
        $cfg = Get-Content -Path $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
        if ($cfg.mcpServers -and $cfg.mcpServers."miliastra-toolbox") {
            $cfg.mcpServers."miliastra-toolbox".url = $McpUrl
            $cfg | ConvertTo-Json -Depth 10 | Set-Content -Path $cfgPath -Encoding UTF8
        }
    }
}

Write-Host "==> [2/2] Refreshing Antigravity Language Server MCP registry (if active)..." -ForegroundColor Cyan
$lsAddr = if ($env:ANTIGRAVITY_LS_ADDRESS) { $env:ANTIGRAVITY_LS_ADDRESS } else { "localhost:5387" }
if ($env:ANTIGRAVITY_CSRF_TOKEN) {
    try {
        $headers = @{
            "Content-Type" = "application/json"
            "x-codeium-csrf-token" = $env:ANTIGRAVITY_CSRF_TOKEN
        }
        Invoke-RestMethod -Uri "http://$lsAddr/exa.language_server_pb.LanguageServerService/RefreshMcpServers" `
            -Method Post -Headers $headers -Body '{"serverName":"miliastra-toolbox_miliastra-toolbox"}' -TimeoutSec 5 | Out-Null
        Write-Host "    MCP hot-reload signal sent to $lsAddr." -ForegroundColor Green
    } catch {
        Write-Host "    Note: Language Server refresh skipped ($($_.Exception.Message))." -ForegroundColor Yellow
    }
}

Write-Host "`nDone! Plugin installed at: $TargetDir" -ForegroundColor Green
Write-Host "Manage in Antigravity Customizations: customization://miliastra-toolbox" -ForegroundColor Cyan
