# Third-Party Notices

This repository packages the upstream Miliastra Wonderland knowledge base MCP endpoint and skills as a standalone **Google Antigravity** plugin (`miliastra-toolbox`).

## Licensing Boundary

- **This repository's packaging files** (`scripts/install.ps1`, `scripts/install.sh`, `scripts/sync-upstream.mjs`, `plugin.json`, `mcp_config.json`, `README.md`, `CHANGELOG.md`) are licensed under the **MIT License** (see `LICENSE`).
- **Upstream knowledge base content, documentation, and original skill definitions** remain subject to their respective upstream repositories and copyright holders listed below.

## `Miliastra-toolbox`

- **Author**: `duduk233`
- **Upstream Repository**: https://github.com/duduk233/Miliastra-toolbox
- **License Note**: Upstream repository currently has no root `LICENSE` file; original SkillHub frontmatter marks the upstream skill definitions as `Proprietary`. Do not treat the remote knowledge base corpus or official game documentation as MIT-licensed.
- **Service Endpoints**:
  - MCP (Streamable HTTP): `http://qx-mcp.070077.xyz/mcp`
  - HTTP Skill API (fallback): `https://ugc.070077.xyz/api/v1/skills/miliastra-knowledge/tools`
- **Usage in This Repository**: Connects via `mcp_config.json`; `skills/miliastra-knowledge/references/tools.md` is tracked verbatim, and both `SKILL.md` files are adapted for Antigravity MCP-first usage with HTTP fallback.

## `dsh-plugin-miliastra-toolbox`

- **Author**: `duduk233`
- **Upstream Repository**: https://github.com/duduk233/dsh-plugin-miliastra-toolbox (`MIT`)
- **Usage in This Repository**: Reference for tool schema parity (6 tools: `get_node_info`, `list_documents`, `get_document`, `rag_search`, `list_client_documents`, `get_client_document`), tracked via `skills/UPSTREAM_LOCK.json`.
