# TASK-013 [active]

## 目标
整理 MajorGraph 发布仓库，包含专业星图、测评与 `product/novel/city/` 未来之城游戏，确保朋友从 GitHub 下载后按 README 启动即可打开完整页面。

## 允许修改
- `README.md`
- `.gitignore`
- `scripts/**`
- `docs/**`

## 禁止修改
- `archive/**`
- 产品内容与 UI 行为，除非是启动/发布阻断修复

## 验收标准
1. `README.md` 写清楚环境要求、启动命令、入口链接和常见问题。
2. `.gitignore` 排除临时截图、缓存、密钥、本地 AI/IDE 状态和旧 `archive/`，但保留 `product/novel/city/` 游戏运行资产。
3. `python scripts/smoke.py` 校验首页、专业星球、测评、未来之城档案馆与剧情游戏关键文件。
4. Git 本地仓库可初始化、提交；若 GitHub 未授权，明确给出最短上传命令。

## 状态
[ ] README  [ ] ignore  [ ] smoke  [ ] local git  [ ] GitHub remote
