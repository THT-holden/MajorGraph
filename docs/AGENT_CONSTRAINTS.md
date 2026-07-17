# AI / Prompt 全程约束 · MajorGraph

> 人与 AI 共用。Rules 放短摘要；本文放完整约束。改产品前先对齐 `docs/PRODUCT.md`。  
> **最后更新**：2026-07-14

---

## 0. 开场协议（每会话第一条）

```text
@docs/NEXT_TASK.md @docs/PROGRESS.md @docs/PRODUCT.md @AGENTS.md
# 若改动 ingest / sources / RAG / 人物入库，另读：
@docs/CONTENT_PIPELINE.md @docs/KG_WORKFLOW.md
本次只做 NEXT_TASK，不扩展 scope。对齐产品交互契约后再改代码。
```

结束前：更新 `PROGRESS.md`；必要时改写下一则 `NEXT_TASK`；列 3 条手工验收。

---

## 1. 硬约束（违反即停）

| # | 约束 | 说明 |
|---|------|------|
| 1 | 唯一任务源 | 只执行 `docs/NEXT_TASK.md` 中 `[active]`；禁止顺手做下一题 |
| 2 | 唯一内容真相源 | 人物/图谱/引文只在 `content/`；禁止手改 `product/data` 生成物 |
| 3 | 禁区 | 禁止读/改 `archive/**`（旧游戏半成品）；产品不得 import archive |
| 4 | 单会话一层 | 同会话只改 **product** 或 **content** 或 **scripts** 之一；`docs/**` 可随完成项更新 |
| 5 | 模块上限 | 单文件 ≤ 500 行；单函数建议 ≤ 80 行；超限先拆再加功能 |
| 6 | 交互契约 | 改知识星球点击相关代码时，必须满足 `PRODUCT.md` §3（点人 → 相机 + 侧栏 works/quotes） |
| 7 | 引文诚实 | 禁止伪造引文；RAG/对话须带 `source`/`citations`；stub 须明示 stub |
| 8 | 密钥 | 只用 `.env`；禁止写入 README / 提交密钥 |
| 9 | 能力边界 | 遵守 `CAPABILITY_MAP.md`：不上 React 全家桶、不上 Cesium、不上 K8s |
| 10 | 完成后 | 更新 `PROGRESS.md` + 列出改动文件 + **3 条验收步骤** |

---

## 2. Prompt 行为规范（怎么干活）

1. **先 Grep/定位，再小范围 Read**（100–300 行），禁止整仓无目的通读。
2. **卡住先缩小任务**，禁止同时改 engine + CSS + 文案 + 内容。
3. **修 bug 可碰** `NEXT_TASK`「禁止修改」中标注「除非修 bug」的文件；功能扩展不可借 bug 名义改。
4. **用户未明确要求不 commit / 不 push / 不扩 scope。**
5. **回复语言**：默认简体中文；验收步骤可执行、可复现。
6. **不确定产品意图时**：先用 5 行对齐 `PRODUCT.md`，再改代码（本次对话已确认主线后，以文档为准）。

---

## 3. 知识星球专用约束

- 地球贴图与 vendor：**优先本地** `dist/vendor/`（`three.min.js`、`globe.gl.min.js`、`earth-night.jpg`），禁止 MVP 依赖 CDN 才能看见球。
- **禁止**调用当前 `globe.gl@2.32` 不存在的 API（如 `globeOffset`）。
- 点人必须以人物 `id` 为键拉取/已缓存的 `figures/{id}.json` 渲染侧栏；禁止「只转镜头不刷新面板」。
- `works[].imageUrl` 外链失败时：侧栏仍应显示题名、年份、`modelNote`、引文（图可降级占位，但不能整卡空白）。

---

## 4. 内容写入约束（改 content 时）

- 每人 ≥1 代表作（含 `imageUrl` + `wikiUrl` + `modelNote`）+ ≥2 条带 `source` 的引文。
- `graph.json` 的 `t1Sequence` 与边类型须与展示一致；改完跑 `scripts/kg-ingest/validate_graph.py`。
- 引文优先级见 `KG_WORKFLOW.md`：RAG 优先 primary。

---

## 5. 上下文预算（省 token）

| 任务类型 | 应注入 | 避免 |
|----------|--------|------|
| 点人/地球 UI | PRODUCT §3、`product/kg/index.html`、1 个 figure JSON 样例 | archive、全部 figures |
| RAG/serve | ARCHITECTURE、`serve.py` 对话段、seeds | 整份 PDF |
| 内容补全 | KG_WORKFLOW、1 人 JSON 模板 | product 全目录 |
| 纯文档/OS | 本文 + PRODUCT + NEXT_TASK | 任意大 JS/vendor |

经验法则：每轮 1–3 个文件，一个关切点。

---

## 6. Cursor Rules 落地

短规则见 `.cursor/rules/global.mdc`（alwaysApply）。  
长文留在 `docs/`，需要时 `@docs/PRODUCT.md` `@docs/AGENT_CONSTRAINTS.md`。
