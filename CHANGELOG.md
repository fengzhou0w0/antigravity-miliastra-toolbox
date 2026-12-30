# 更新日志

本文件记录 `antigravity-miliastra-toolbox` 的所有重要变更。

## [Unreleased]

### 优化
- 美化 `README.md` 顶部排版：嵌入 `assets/logo.svg` 图标，采用居中标题、左图右文简介、居中快捷链接与徽章栏布局。

### 新增
- 安装与上游校验脚本支持通过可选参数或环境变量指定自定义 MCP 地址与本地同步目录，默认行为保持不变。
- 新增插件图标 `assets/logo.svg`（与 `antigravity-miliastra-simulator` 同系列深靛蓝+金色视觉风格），并在 `plugin.json` 与安装脚本中配置部署。
- 新增 `scripts/sync-upstream.mjs` 与 `skills/UPSTREAM_LOCK.json`，支持一键检查/同步上游 `duduk233/Miliastra-toolbox` 的 `references/tools.md`，并跟踪两份 `SKILL.md` 与 `dsh-plugin-miliastra-toolbox` 的上游变更。

### 修复
- 修复 `scripts/sync-upstream.mjs` 在 `--check` 模式下未比对 `duduk233/dsh-plugin-miliastra-toolbox` 的 `commit` 与 `version` 导致漏报上游漂移的问题。

### 调整
- 对齐上游 `dsh-plugin-miliastra-toolbox` `v0.3.0`（`9622b03`），更新 `skills/UPSTREAM_LOCK.json`；同步收敛两份 `SKILL.md` 的目录筛选引导、去除硬编码文档篇数，并明确网络/超时错误不要靠更换关键词重复请求（保留 Antigravity MCP 优先与 HTTP Skill API 兜底说明）。
- 将上游 `miliastra-knowledge/SKILL.md` 与 `miliastra-knowledge-lua/SKILL.md` 的新增要点（独立语料说明、`排障与玩法方案`、`rag_search` 参数与截断提示、`total=0` 处理等）合并至本地 MCP 优先版本。
- 在 `THIRD_PARTY_NOTICES.md` 中明确区分本仓库 MIT 封装脚本与上游知识库/原始技能的版权边界。

## [1.2.0] - 2026-12-26

### 新增
- 将本地 `miliastra-toolbox` 插件整理为独立开源仓库 `antigravity-miliastra-toolbox`，便于配合 `antigravity-miliastra-simulator` 一同安装。
- 新增 Windows（`scripts/install.ps1`）与 macOS / Linux（`scripts/install.sh`）一键安装脚本，默认部署至 `~/.gemini/config/plugins/miliastra-toolbox`。
- 补充 `README.md`、`LICENSE`、`THIRD_PARTY_NOTICES.md` 与 `.gitignore`。
