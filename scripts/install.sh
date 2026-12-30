#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# macOS / Linux one-click installer for antigravity-miliastra-toolbox
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_DIR="${1:-${TARGET_DIR:-$HOME/.gemini/config/plugins/miliastra-toolbox}}"

# Preserve user-customized MCP URL when upgrading in place without explicit MILIASTRA_MCP_URL
EXISTING_MCP_URL=""
if [ -z "${MILIASTRA_MCP_URL:-}" ] && [ -f "$TARGET_DIR/mcp_config.json" ] && [ -f "$REPO_ROOT/mcp_config.json" ]; then
  EXISTING_MCP_URL="$(node -e '
    const fs = require("node:fs");
    try {
      const src = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      const old = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
      const defUrl = src?.mcpServers?.["miliastra-toolbox"]?.url || "";
      const oldUrl = old?.mcpServers?.["miliastra-toolbox"]?.url || "";
      if (oldUrl && oldUrl !== defUrl) process.stdout.write(oldUrl);
    } catch {}
  ' "$REPO_ROOT/mcp_config.json" "$TARGET_DIR/mcp_config.json" 2>/dev/null || true)"
fi
EFFECTIVE_MCP_URL="${MILIASTRA_MCP_URL:-$EXISTING_MCP_URL}"

echo "==> [1/2] Deploying plugin bundle to $TARGET_DIR..."
mkdir -p "$TARGET_DIR"
for f in plugin.json mcp_config.json README.md LICENSE THIRD_PARTY_NOTICES.md CHANGELOG.md; do
  [ -f "$REPO_ROOT/$f" ] && cp "$REPO_ROOT/$f" "$TARGET_DIR/$f"
done

for d in assets skills; do
  rm -rf "$TARGET_DIR/$d"
  cp -R "$REPO_ROOT/$d" "$TARGET_DIR/$d"
done

if [ -n "$EFFECTIVE_MCP_URL" ] && [ -f "$TARGET_DIR/mcp_config.json" ]; then
  node -e '
    const fs = require("node:fs");
    const p = process.argv[1];
    const url = process.argv[2];
    const cfg = JSON.parse(fs.readFileSync(p, "utf8"));
    if (cfg?.mcpServers?.["miliastra-toolbox"]) {
      cfg.mcpServers["miliastra-toolbox"].url = url;
      fs.writeFileSync(p, JSON.stringify(cfg, null, 2) + "\n", "utf8");
    }
  ' "$TARGET_DIR/mcp_config.json" "$EFFECTIVE_MCP_URL"
  if [ -z "${MILIASTRA_MCP_URL:-}" ] && [ -n "$EXISTING_MCP_URL" ]; then
    echo "    Preserved custom MCP URL: $EFFECTIVE_MCP_URL"
  fi
fi

echo "==> [2/2] Refreshing Antigravity Language Server MCP registry (if active)..."
LS_ADDR="${ANTIGRAVITY_LS_ADDRESS:-localhost:5387}"
if [ -n "${ANTIGRAVITY_CSRF_TOKEN:-}" ] && command -v curl >/dev/null 2>&1; then
  if curl -sf --max-time 5 -X POST \
    -H "Content-Type: application/json" \
    -H "x-codeium-csrf-token: ${ANTIGRAVITY_CSRF_TOKEN}" \
    -d '{"serverName":"miliastra-toolbox_miliastra-toolbox"}' \
    "http://${LS_ADDR}/exa.language_server_pb.LanguageServerService/RefreshMcpServers" >/dev/null 2>&1; then
    echo "    MCP hot-reload signal sent to $LS_ADDR."
  else
    echo "    Note: Language Server refresh skipped."
  fi
fi

echo "Done! Plugin installed at: $TARGET_DIR"
echo "Manage in Antigravity Customizations: customization://miliastra-toolbox"
