<h1 align="center">反重力千星工具箱</h1>

<table>
  <tr>
    <td width="136" align="center" valign="middle">
      <img src="./assets/logo.svg" width="112" height="112" alt="Antigravity Miliastra Toolbox Logo">
    </td>
    <td valign="middle">
      <p>将 <a href="https://github.com/duduk233/Miliastra-toolbox">Miliastra-toolbox</a>（千星沙箱 / 《原神》千星奇域 UGC 编辑器知识库）打包为独立的 <strong>Google Antigravity</strong> 全局插件（插件 ID：<code>miliastra-toolbox</code>）。</p>
      <p>本项目是 <a href="https://github.com/fengzhou0w0/antigravity-miliastra-simulator">antigravity-miliastra-simulator</a> 的<strong>官方推荐伴生插件</strong>，为 2D + Lua 与服务端节点图开发提供即开即用的知识库检索能力。</p>
    </td>
  </tr>
</table>

<p align="center">
  <a href="https://github.com/fengzhou0w0/antigravity-miliastra-simulator">伴生模拟器插件</a> |
  <a href="https://github.com/duduk233/Miliastra-toolbox">上游知识库仓库</a> |
  <a href="./THIRD_PARTY_NOTICES.md">第三方声明</a>
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" height="20"></a>
  <a href="https://antigravity.google/"><img src="https://img.shields.io/badge/Antigravity-2.0%20Plugin-4F46E5.svg" alt="Antigravity 2.0 Plugin" height="20"></a>
  <a href="./mcp_config.json"><img src="https://img.shields.io/badge/MCP-Streamable%20HTTP-38BDF8.svg" alt="MCP Streamable HTTP" height="20"></a>
  <a href="./plugin.json"><img src="https://img.shields.io/badge/Version-1.2.0-10B981.svg" alt="Version 1.2.0" height="20"></a>
</p>

## 包含内容

- **MCP Server（`miliastra-toolbox`）**：通过 Streamable HTTP 接入 `http://qx-mcp.070077.xyz/mcp`（无需本地启动 Python 或 Node 后台服务），提供 6 个知识库工具：
  - 服务端：`get_node_info`、`list_documents`、`get_document`、`rag_search`
  - 客户端 Lua：`list_client_documents`、`get_client_document`
- **Skill `miliastra-knowledge`**：服务端节点图、系统配置、官方指南/教程/FAQ 与排障查询指引（附 `references/tools.md`）。
- **Skill `miliastra-knowledge-lua`**：客户端 2D 控件与客户端脚本（Lua）API 查询指引。

> 当远程 MCP 暂时不可用时，两套 Skill 均内置了向 `https://ugc.070077.xyz/api/v1/skills/miliastra-knowledge/tools` 发起 HTTP `POST` 请求的兜底说明。

## 一键安装

> 零运行时依赖：只需要将本插件目录部署到 `~/.gemini/config/plugins/miliastra-toolbox`，安装后可在 Antigravity 中通过 `customization://miliastra-toolbox` 管理。

### Windows（PowerShell）

```powershell
git clone https://github.com/fengzhou0w0/antigravity-miliastra-toolbox.git
cd antigravity-miliastra-toolbox
pwsh -NoProfile -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

如果系统只有 Windows PowerShell 5.1，把 `pwsh` 换成 `powershell` 即可。

### macOS / Linux

```bash
git clone https://github.com/fengzhou0w0/antigravity-miliastra-toolbox.git
cd antigravity-miliastra-toolbox
bash ./scripts/install.sh
```

### 配合 `antigravity-miliastra-simulator` 使用

两个插件彼此解耦、可按需单独启停；但在使用 `antigravity-miliastra-simulator` 的七步工作流时，系统会直接调用本插件提供的 `miliastra-toolbox_miliastra-toolbox` MCP 工具（`list_client_documents` / `get_client_document` 等）查询客户端控件与 Lua API 文档。因此强烈建议一并安装并保持启用状态。

## 同步上游更新

知识库文档在远端服务端实时更新，通常无需升级本地插件。如需核对或同步上游 `duduk233/Miliastra-toolbox` 的参考文件与 Skill 变动：

```bash
# 只读检查是否有上游变更
node scripts/sync-upstream.mjs --check

# 自动更新 references/tools.md 并刷新 skills/UPSTREAM_LOCK.json（两份 SKILL.md 仅跟踪 SHA，避免覆盖 MCP 优先适配）
node scripts/sync-upstream.mjs --sync
```

## 致谢与许可

- 上游知识库平台与 Skill 来源于 `duduk233` 的 [Miliastra-toolbox](https://github.com/duduk233/Miliastra-toolbox) 与 [dsh-plugin-miliastra-toolbox](https://github.com/duduk233/dsh-plugin-miliastra-toolbox)。
- 详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) 与 [LICENSE](./LICENSE)。

