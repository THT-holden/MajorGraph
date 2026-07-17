# 内容流水线 · MajorGraph（方法真相源）

> **地位**：本文件是「检索 → 文本化入库 → 分析单元 → 图谱/RAG → 出图 → 垂类 Agent 调校」的**唯一方法说明**。  
> **短步骤仍见**：`docs/KG_WORKFLOW.md`（操作清单）；冲突时以**本文**为准。  
> **能力入口**：`docs/CAPABILITY_MAP.md`。  
> **来源**：政策课题「场景相关政策知识库」方法迁移（Agent Reach + 文本缓存 + 文件/文献级证据 + 科研出图），已改写成星图口径。  
> **最后更新**：2026-07-14

---

## 0. 目标与非目标

### 目标

- 为每个专业（首样板：建筑 `architecture`）建立**可追溯**的文献/人物语料库。
- 用统一流水线产出：结构化内容（`content/`）→ 图谱校验 → RAG（`dist/`）→ 星球可视 / 对话。
- 支持**垂类 Agent**（先建筑，再复制到其他 major）：同一套阶段，换词表与验收。

### 非目标

- 不把「场景政策课题」的 200+ PDF 整库迁入本仓。
- 不手改 `product/data` / 已生成物；真相源只在 `content/`。
- 不伪造引文；无官方/可核验来源 → **待核验**，不进主库。
- 不代替 `docs/PRODUCT.md` 的产品契约（点人侧栏 works/quotes 等）。

---

## 1. 端到端阶段（总览）

```text
① 定向检索与下载（Agent Reach + 来源闸门）
        ↓
② 原文入库（ingest/pdfs 或 corpus；原件尽量不动）
        ↓
③ 文本化（文本层抽取 / OCR）→ sources/ 或文本缓存
        ↓
④ 分析单元切分（默认见 §4；写入台账/切片清单）
        ↓
⑤ 结构化写入 content/（figures、graph、quotes、source 元数据）
        ↓
⑥ 校验 + RAG 构建（validate_graph → kg-build → dist/）
        ↓
⑦ 出图 / 星球展示 / 对话验收
        ↓
⑧ 垂类 Agent 调校（词表、prompt、验收表）→ 可复制到下一专业
```

旁路：

- **待核验**：缺 URL / 出处不明 → 单独清单，禁止入主图谱与 RAG primary。
- **已剔除**：与专业无关或版权不可用 → 不进 `content/` 主路径。

---

## 2. 政策方法 → 星图映射

| 政策课题概念 | MajorGraph 对应 |
|--------------|-----------------|
| Agent Reach 检索政策 PDF | 检索公版著作、人物传记 PDF、Wikiquote/维基可核验页、已购电子版 |
| 政策文件库 | `content/majors/{major}/ingest/pdfs/` 与/或 `corpus/` |
| 政策文件总台账 | 人物/来源元数据：`figures/*.json`、`graph.json`、ingest seeds、切片清单（可后续加 `ledger.csv`） |
| 1 文件 = 1 证据单元 | **默认**：1 份入库 PDF（或 1 个稳定来源文档）= 1 条语料来源单元；RAG 再按页/段切片（§4） |
| 两级分类（层级×部门） | **专业 → 人物/流派 → 作品或文献类型** |
| 场景术语打标 | 专业词表 + 人物主题标签（建筑样板自建 `vocab/` 时可挂于此） |
| 科研出图 | 星球丝线、时间序、人物关系；统计图用 scipilot 风格时另出 `docs`/`dist` 附图 |
| 垂类 Agent | `architecture` Agent 调校包 → 其他 major 复用阶段替换词表 |

---

## 3. 目录契约（输入 / 输出）

以建筑样板为例（其他专业改 `{major}`）：

```text
content/majors/architecture/
├── figures/{id}.json          # 人物：works[] / quotes[] / chronOrder
├── graph.json                 # 节点与影响边
├── ingest/
│   ├── seeds.yaml             # 种子 URL / 书目
│   └── pdfs/                  # 待处理或已下载 PDF（若采用此布局）
├── corpus/                    # fetch 脚本输出目录（以实际脚本为准）
└── sources/{id}/              # 抽取后的纯文本（按人物或文献）

dist/
├── chroma/ 或 rag/            # 向量库产物（以 kg-build 为准）
└── vendor/                    # 贴图等运行素材

scripts/
├── kg-ingest/fetch_pdfs.py
├── kg-ingest/validate_graph.py
└── kg-build/build.py
```

**约定**：

1. 人只改 `content/` 与本方法文档；生成物进 `dist/`。  
2. 新增下载技能/CLI 后，在 `CAPABILITY_MAP.md` 登记**命令与路径**，本文只保留阶段逻辑。  
3. 绝对路径（本机 skill 安装目录）写在 CAPABILITY_MAP，不写死在业务脚本里。

---

## 4. 分析单元口径（默认值）

### 4.1 来源层（入库 / 台账）

- **默认**：**1 份 PDF（或 1 个核验过的源文件）= 1 条来源单元**。  
- 保留：标题、作者/人物绑定、来源 URL、下载日、抽取状态（文本层 / OCR）、核验状态。  
- **不**把「一页一段」当作来源台账的主行（避免与政策课题早期段落切分同样的重复计权问题出现在「来源统计」上）。

### 4.2 RAG / 对话层（检索切片）

- 在来源单元之内，允许按页或自然段做**检索切片**（embedding chunk）。  
- 切片必须带回：`source_id`、页码或偏移、原文短引 → 对话 `citations` 可点回。  
- 统计「有多少文献支撑某观点」时，按**来源单元**计；「命中哪一段」按切片计。两套口径不得混用。

### 4.3 何时允许改口径

写入 `docs/DECISIONS.md`，并改本节。例如：诗文集改为「1 首诗 = 1 来源单元」。

---

## 5. 分阶段说明与命令钩子

> 下列命令以仓内现有脚本为准；Agent Reach / OCR 具体 CLI 以 CAPABILITY_MAP 登记为准。

### ① 定向检索与下载

- **约束**：可溯源优先（公版、已购、官方归档、带 URL 的 Wikiquote/维基）；拒绝无出处论坛全文当 primary。  
- **工具**：Agent Reach skill（本机已装则用之）+ `ingest/seeds.yaml`。  
- **输出**：PDF/网页原文 → `ingest/pdfs` 或脚本规定的 `corpus/`；种子状态「已下载 / 待下载 / 待核验」。

### ②–③ 文本化

- 有文本层 → 直接抽到 `sources/{id}/`。  
- 扫描件 → OCR，抽取状态标记为 OCR，须抽样复核。  
- 现有入口：`python scripts/kg-ingest/fetch_pdfs.py --major architecture`（以脚本参数为准）。

### ④–⑤ 结构化

- 更新 `figures/{id}.json`（works 图+说明、quotes+source）。  
- 更新 `graph.json` 节点与边。  
- 引文优先级见 KG_WORKFLOW §3（primary / secondary）。

### ⑥ 校验与 RAG

```bash
python scripts/kg-ingest/validate_graph.py
python scripts/kg-build/build.py --major architecture --figure {id}
```

产物进 `dist/`；对话经 `scripts/serve.py` 的 `/api/kg-chat`，必须能返回 `citations`。

### ⑦ 展示与出图

- 产品面：知识星球点人 = 镜头 + works + quotes（见 PRODUCT）。  
- 分析附图（可选）：科研黑白蓝风格，参考 scipilot-figure-skill；图注写清口径（来源单元 vs 切片）。

### ⑧ 垂类 Agent 调校

每个专业一套「调校卡」（可放 `content/majors/{major}/agent/`，尚未建则先记在本文）：

| 项 | 内容 |
|----|------|
| 角色 | 如「建筑史助教：只依据已入库文献与引文」 |
| 词表 | 学派、作品类型、关键术语 |
| 检索偏好 | primary > secondary；禁止编造页码 |
| 验收 | 抽 5 问：须带 citations；无库则明示缺口 |

建筑样板跑通后：复制目录树 → 换 seeds / 词表 / 人物 → 不改阶段编号。

---

## 6. 与现有文档的优先级

| 问题 | 查 |
|------|----|
| 内容怎么采、怎么切、怎么进 RAG | **本文** |
| 新增人物三步怎么点 | `docs/KG_WORKFLOW.md` |
| 点人页面必须长什么样 | `docs/PRODUCT.md` |
| AI 协作禁令 | `docs/AGENT_CONSTRAINTS.md` + `AGENTS.md` |
| 工具装在哪、命令是什么 | `docs/CAPABILITY_MAP.md` |
| 本周唯一任务 | `docs/NEXT_TASK.md` |
| 口径是否变更过 | `docs/DECISIONS.md` |

---

## 7. 记忆更新规则（人 + Agent）

| 变更类型 | 改哪里 | 不要做什么 |
|----------|--------|------------|
| 方法/口径（切分、来源闸门、阶段） | **本文** + `DECISIONS.md` 一条 | 不要只改对话记忆 |
| 推进某一步实现 | `NEXT_TASK.md` / `PROGRESS.md` | 不要把运行日志堆进本文 |
| 新装 skill / CLI / 路径 | `CAPABILITY_MAP.md` | 不要在业务脚本写死私人桌面路径 |
| 产品体验变更 | `PRODUCT.md` 先 | 不要只改前端 |

---

## 8. 最小验收（建筑样板接通流水线时）

1. `seeds.yaml` 中至少 1 条 PDF **已下载**且来源字段完整。  
2. 对应文本进入 `sources/`（或脚本约定目录），抽取状态可区分文本层/OCR。  
3. `validate_graph.py` 通过；相关 `quotes`/`works` 带 `source`。  
4. `kg-build` 后对话返回**带 citations** 的片段（非 stub）。  
5. 星球点人仍满足 PRODUCT：works 图+说明 + quotes。

---

## 9. 附录 · 待登记的外部能力（安装后写入 CAPABILITY_MAP）

- [x] Agent Reach：`F:/Codex/skills/agent-reach/SKILL.md`；PowerShell 优先 `mcporter.cmd call ...`  
- [ ] OCR 引擎（若与 fetch 分离）：命令与标记约定  
- [ ] scipilot-figure-skill：出附图时的调用方式  
- [ ] （可选）政策课题仅作方法参考仓路径，**不**默认读其政策 PDF  

*本文可随 TASK 进展增量补命令细节；阶段序号保持稳定，便于垂类复用。*
