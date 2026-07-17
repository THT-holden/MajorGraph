# 知识图谱内容 SOP · MajorGraph

> **详细方法**（检索闸门、分析单元口径、垂类 Agent、阶段映射）以 [`CONTENT_PIPELINE.md`](CONTENT_PIPELINE.md) 为准。  
> 本文只保留日常短步骤；与 CONTENT_PIPELINE 冲突时改对齐 CONTENT_PIPELINE。

## 1. 新增人物
1. 在 `figures/{id}.json` 填写：时间序 `chronOrder`、代表作 `works[]`（含 `imageUrl` + `wikiUrl`）、`quotes[]`（含 `source`）
2. 在 `graph.json` 增加节点与边
3. `python scripts/kg-ingest/validate_graph.py`

## 2. PDF 全本入库（按你方要求）
1. 将 PDF 放入 `ingest/pdfs/`（可来自公版扫描、已购电子版；来源不明先标待核验，见 CONTENT_PIPELINE）
2. `python scripts/kg-ingest/fetch_pdfs.py --major architecture` → 提取文本到 `sources/{id}/`
3. `python scripts/kg-build/build.py --major architecture --figure {id}` → `dist/rag/`

## 3. 引文来源优先级
1. 原著 / Wikiquote（primary）
2. 维基百科、访谈、公众号/小红书等（secondary，须 `source` URL 或篇名）
3. 展示可用 secondary；RAG 优先 primary

## 4. 从 GitHub 复用
- 检索 `architecture quotes json`、`architect knowledge graph` 等仓库
- 复制结构到 `content/`，改 `source` 与图片 URL，勿直接照搬无出处内容

## 5. 流水线索引
| 阶段 | 见 |
|------|-----|
| Reach 检索 / 待核验 / 文本化 / 单元切分 / 垂类调校 | `CONTENT_PIPELINE.md` |
| 工具命令与本机路径 | `CAPABILITY_MAP.md` |
| 当前任务 | `NEXT_TASK.md` |
