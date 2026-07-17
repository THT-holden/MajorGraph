# 能力地图

| 领域 | 已选 | 不做 |
|------|------|------|
| UI | 原生 H5 + globe.gl | React 全家桶 |
| 地球 | globe.gl arcs + html markers | Cesium |
| 向量库 | Chroma 本地 → dist 打包 | 首版 Pinecone |
| 嵌入/对话 | OpenRouter API | 自训模型 |
| PDF | PyMuPDF/pdfplumber 切片；扫描件走 OCR（标记抽取状态） | 手工复制全文当 primary |
| 抓取 | Wikiquote/维基/ GitHub 镜像再改；**Agent Reach**（官方/可溯源限定） | 无出处论坛全文 |
| 内容方法 | `docs/CONTENT_PIPELINE.md` | 把政策课题整库当星图语料 |
| 出附图 | 可选 scipilot-figure-skill（黑白蓝科研风） | 花哨无口径统计图 |
| 部署 | Docker 单镜像静态+API+dist | 多服务 |

## 仓内命令入口

| 能力 | 命令 / 路径 | 备注 |
|------|-------------|------|
| 本地服务 | `python scripts/serve.py` | `http://127.0.0.1:8787/product/index.html` |
| 图谱校验 | `python scripts/kg-ingest/validate_graph.py` | |
| PDF 拉取/抽取 | `python scripts/kg-ingest/fetch_pdfs.py --major architecture` | 以脚本 `--help` 为准 |
| RAG 构建 | `python scripts/kg-build/build.py --major architecture --figure {id}` | 产物进 `dist/` |
| Smoke | `python scripts/smoke.py` | |

## 外部 Skill / 工具（本机安装后在此登记路径）

| 能力 | 登记处（填写） | 用途 |
|------|----------------|------|
| Agent Reach | `F:/Codex/skills/agent-reach/SKILL.md`；PowerShell 用 `mcporter.cmd call ...` 避免 ps1 执行策略 | 阶段①定向检索与下载 |
| OCR（若独立） | `_待填_` | 弱文本 PDF |
| scipilot-figure-skill | `_待填：常见在 ~/.cursor/skills/..._` | 阶段⑦分析附图 |
| 方法参考仓（可选） | 如桌面「场景相关政策」仅作方法对照 | **禁止**默认导入其政策 PDF |

> 装好外部能力后：改本表「登记处」单元格，并在 `CONTENT_PIPELINE.md` §9 勾掉对应项。不必把绝对路径写进业务脚本。
