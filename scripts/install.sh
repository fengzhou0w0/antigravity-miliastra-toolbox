#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# macOS / Linux one-click installer for antigravity-miliastra-toolbox
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_DIR="${1:-$HOME/.gemini/config/plugins/miliastra-toolbox}"

echo "==> [1/2] Deploying plugin bundle to $TARGET_DIR..."
mkdir -p "$TARGET_DIR"
for f in plugin.json mcp_config.json README.md LICENSE THIRD_PARTY_NOTICES.md CHANGELOG.md; do
  [ -f "$REPO_ROOT/$f" ] && cp "$REPO_ROOT/$f" "$TARGET_DIR/$f"
done

for d in assets skills; do
  rm -rf "$TARGET_DIR/$d"
  cp -R "$REPO_ROOT/$d" "$TARGET_DIR/$d"
done

if [ -n "${MILIASTRA_MCP_URL:-}" ] && [ -f "$TARGET_DIR/mcp_config.json" ]; then
  node -e '
    const fs = require("node:fs");
    const p = process.argv[1];
    const url = process.argv[2];
    const cfg = JSON.parse(fs.readFileSync(p, "utf8"));
    if (cfg?.mcpServers?.["miliastra-toolbox"]) {
      cfg.mcpServers["miliastra-toolbox"].url = url;
      fs.writeFileSync(p, JSON.stringify(cfg, null, 2) + "\n", "utf8");
    }
  ' "$TARGET_DIR/mcp_config.json" "$MILIASTRA_MCP_URL"
fi

echo "==> [2/2] Done! Plugin installed at: $TARGET_DIR"
echo "Manage in Antigravity Customizations: customization://miliastra-toolbox"
