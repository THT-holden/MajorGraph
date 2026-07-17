# MajorGraph · AI 协作说明

> 短总纲。完整约束见 `docs/AGENT_CONSTRAINTS.md`；产品契约见 `docs/PRODUCT.md`。

1. **唯一任务来源**：`docs/NEXT_TASK.md`（同时只 1 个 active）
2. **产品契约**：`docs/PRODUCT.md`（测评→星球→点人见作品/名言→文献对话；第四入口=未来之城）
3. **唯一内容真相源**：`content/` — 禁止手改 `product/data` 生成物
4. **内容流水线（方法源）**：`docs/CONTENT_PIPELINE.md` — Reach 检索→文本化→分析单元→图谱/RAG→出图→垂类 Agent；短步骤见 `docs/KG_WORKFLOW.md`
5. **科研测评与合法 RAG**：`docs/RESEARCH_FOUNDATION.md` — RIASEC/SCCT 题库；RAG≠训练；禁止盗版语料
6. **禁止读/改**：`archive/**`（含旧游戏半成品）；未来之城只经 Showcase/独立验收物接入
7. **单会话一层**：只改 product **或** content **或** scripts 之一（docs 可随完成项更新）
8. **模块上限**：单文件 ≤500 行
9. **知识星球硬条件**：点人 = 转镜头 + 侧栏 `works`（图+说明）+ `quotes`（带 source）；本地 vendor 贴图
10. **引文诚实**：不伪造；RAG 须 citations / stub 须标明；无证据须拒答
11. **完成后**：更新 `docs/PROGRESS.md` + 列 3 条验收步骤

**工程优化不得擅自开干**：见 `docs/ENGINEERING.md`，须先写入 NEXT_TASK。

入口命令：`python scripts/serve.py`
