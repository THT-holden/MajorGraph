# 决策日志 · MajorGraph

## 2026-07-16 未来之城可玩验收物接入
- **背景**：用户确认 `archive/未来之城游戏部分` 已是完整可玩版本，要求直接接入产品第四入口。
- **决定**：一次性只读复制到 `product/novel/city/`（game/showcase/content/reference）；产品入口 `product/novel/index.html` 链接到档案馆与剧情游戏；运行时不再依赖 archive；不拷贝含密钥的 archive README。

## 2026-07-16 未来之城 Showcase + 科研底座
- **背景**：用户要求把产品打造成“九专业理解 + 科研题库 + 81人证据化 Agent + 未来之城入口”的目标模式；十小时后查阅。
- **决定**：
  1. 第四入口从「游戏」改为「未来之城」Showcase，先上概念与核心循环，可玩版本独立验收后再接入；禁止直接拼装 `archive/`。（已由上方「可玩验收物接入」决策更新）
  2. 新增 `docs/RESEARCH_FOUNDATION.md`：用 RIASEC/SCCT 与官方课程标准界定九专业与题库；把“训练”明确为“合法语料 + RAG + 引用评测”，拒绝盗版整书下载。
  3. 后续任务切片为 TASK-008 题库、TASK-009 来源台账、TASK-010 真 RAG。
- **放弃**：一次下载 81 本名著并宣称“训练完模型”；把测评做成娱乐化“最适合专业”判决。
- **复盘条件**：建筑/计算机 24 题试测、9 人合法语料样板、30 问 RAG 评测任一项不过关时，暂停扩专业。

## 2026-07-14 多专业 atlas 先于第二专业产品化
- **背景**：用户明确提出 MajorGraph 目标是面向高中毕业生的大学专业谱系专家线路图，不只是建筑单专业演示；需要先接上国家专业目录口径。
- **决定**：新增 `content/official_sources/` 缓存官方文本摘录，新增 `content/major_atlas/` 作为多专业星图骨架；按教育部 2026 年本科专业目录的 13 门类组织顶层星图，再用专业类和专业生成专家线路图。
- **当前边界**：本次只改 `content` 与 `docs`，不改 `product` 和 `scripts`；候选专家路线不直接进入产品，必须逐人补作品、引文和 source 后才进入 `content/majors/{major}/figures`。
- **放弃**：直接在 `product/data` 手搓多专业假数据；一次性承诺 883 个专业都已有专家 Agent。
- **复盘条件**：计算机类第二样板完成后，再决定是否做经济学类和临床医学类，或先把产品页接入 atlas。

## 2026-07-14 内容流水线方法源挂接
- **背景**：将政策课题「Reach→文本化→分析单元→出图→垂类 Agent」方法迁入星图，需让新会话读懂且不与现有 OS 打架。
- **决定**：以 `docs/CONTENT_PIPELINE.md` 为内容采编/入库**方法真相源**；`KG_WORKFLOW.md` 保留短 SOP；`CAPABILITY_MAP.md` 登记命令与外部 skill 路径；进度仍走 `NEXT_TASK`/`PROGRESS`，口径变更写本日志。
- **默认分析单元**：来源层 1 PDF/1 稳定源文件 = 1 来源单元；RAG 层再切片并强制带回 source_id（见 CONTENT_PIPELINE §4）。
- **放弃**：只用一篇游离大 MD、不挂 AGENTS；或整库拷贝政策 PDF 进星图。
- **复盘条件**：建筑样板按 CONTENT_PIPELINE §8 跑通后，再开「垂类 Agent 调校卡」目录是否落盘。

## 2026-07-14 产品主线与文档真相源
- **背景**：协作与 AI 会话需固定「作品是什么、点人必须交付什么」。
- **决定**：以 `docs/PRODUCT.md` 为产品契约；以 `docs/AGENT_CONSTRAINTS.md` + `AGENTS.md` 为全程 Prompt 约束；工程优化记入 `docs/ENGINEERING.md`，未进 NEXT_TASK 不开工。
- **放弃**：用口头约定或仅 README 一段话代替契约。
- **复盘条件**：M1 演示后若用户路径变更，先改 PRODUCT 再改代码。

## 2026-07-12（左右）地球实现选型
- **决定**：globe.gl + 本地 `dist/vendor` 贴图；不用 Cesium。
- **复盘条件**：若移动端性能不可接受再议。

## 2026-07（初）内容架构
- **决定**：`content/` 唯一真相源；`archive/` 与产品脱钩。
- **复盘条件**：无。
