# 工程优化建议 · MajorGraph

> 产品理解已对齐后，下列为工程改进 backlog（按优先级）。未写入 `NEXT_TASK` 前**不要擅自开工**。  
> **最后更新**：2026-07-14

---

## P0 — 稳定性 / 演示必过（建议下一则任务拆条）

| 项 | 问题 | 建议 |
|----|------|------|
| 点人→侧栏契约 | 点击光点/时间序后，侧栏作品图与名言偶发不同步或图裂 | 统一 `focusFigure(id)` 单路径；图加 `onerror` 占位；侧栏先文案后图 |
| vendor 完整性 | `globe.gl.module.js` 曾是 404 占位串；端口多重监听致连不上 | `scripts/smoke.py` 断言 vendor 文件大小/魔数；serve 启动前检测端口占用 |
| 本地三件套 | CDN 一挂地球就黑 | 固定只用 `dist/vendor/{three.min,globe.gl.min,earth-night.jpg}` |
| serve 进程 | 多次启动僵尸占 8787 | serve 打印 PID；文档写清「只保留一个 python serve」 |

---

## P1 — 内容与构建管线

| 项 | 建议 |
|----|------|
| 图片资产 | 关键作品图镜像到 `content/.../assets/` 或 `dist/media/`，JSON 用相对路径，防 Wikimedia 热链失效 |
| validate 加强 | `validate_graph.py` 检查：每人 works≥1、quotes≥2、imageUrl 可 HEAD、边两端存在 |
| ingest → RAG | 按 TASK-002：PDF → chunk → embed → `dist/`；`/api/kg-chat` 返回真 `citations` |
| CONTENT_PIPELINE 接通 | TASK-002 后新开任务：按 `CONTENT_PIPELINE.md` §8 做建筑样板端到端验收；登记 Reach/OCR 到 CAPABILITY_MAP |
| 垂类 Agent 卡 | 建筑样板跑通后建 `content/majors/architecture/agent/`（角色/词表/验收五问） |
| sync 脚本 | 可选 `scripts/sync_content.py`：校验通过才允许演示 tag |

---

## P2 — 交互与可发现性

| 项 | 建议 |
|----|------|
| 弧线可点 | 点击 chron/influence 弧 → focus 目标人物（写进 PRODUCT 契约再实现） |
| 加载态 | 地球就绪前禁用时间序按钮，避免「点了无 globe」 |
| 深链 | `kg/index.html?figure=mies` 打开即 focus，便于分享与验收 |
| 无障碍 | marker 可键盘聚焦；侧栏 `aria-live` 播报名言标题 |

---

## P3 — 架构与协作 OS

| 项 | 建议 |
|----|------|
| Cursor Rules | 已用 `global.mdc`；可加 `product.mdc` / `content.mdc` globs 锁目录 |
| ACCEPTANCE 回归 | 每次合并必测：地球贴图可见 + 点第二人侧栏切换 |
| 模块拆分 | `product/kg/index.html` 内联脚本逼近上限时，抽 `kg/globe-app.js`（仍 ≤500 行/文件） |
| 观测 | serve 对 `/api/kg-chat` 打简单 access log（mode=stub/rag），便于演示排障 |

---

## 明确不做（防优化冲动）

- 不为「工程漂亮」上 React / 状态管理库 / Cesium  
- **不直接把 `archive/future-city-game` 拼进产品**；只允许通过独立验收后的 Showcase / 可玩构建物接入  
- 不把 RAG 误称「训练了专家模型」；不下载仍受版权保护的盗版 PDF 入库  
- 不在未设验收标准时并行开 T2 人物 + RAG + UI 重构

---

## 建议的任务切片顺序

```text
1) TASK-007 收尾：桌面/移动验收 + 未来之城 Showcase（已完成前端落地）
2) TASK-008：科研题库规范 + 建筑/计算机 24 题试测版
3) TASK-009：81 人合法来源台账 + 9 人公版/OA 样板
4) TASK-010：真 RAG + citations UI + RAGAS/人工评测
5) 作品图本地镜像、弧线可点、?figure= 深链
```

每一条必须先进 `docs/NEXT_TASK.md` 再动手。方法基线见 `docs/RESEARCH_FOUNDATION.md`。
