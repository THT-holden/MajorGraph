# 项目进度

## 当前 Milestone
**M1.5** — 从建筑样板扩展到多专业星图 atlas

## Done
- [x] 创建 `Startup_project715` 根目录与 OS 文档
- [x] `platform/` 迁入 `product/`
- [x] 建筑 T1 八人 `figures/*.json` + `graph.json`（时间序 + 影响弧线）
- [x] `product/kg/` 地球丝线 + 时间序 + 人物详情 + 对话页（RAG stub）
- [x] `product/index.html` 品牌改为 MajorGraph
- [x] `scripts/serve.py` + `smoke.py` 通过
- [x] 使用 Agent Reach search/web 路线抓取教育部 2026 本科专业目录、2023 专业设置调整优化改革方案、阳光高考专业知识库入口
- [x] 新增 `content/official_sources/`：官方来源台账与文本化摘录
- [x] 新增 `content/major_atlas/`：13 门类、专业类映射、星图蓝图、第二批专家路线候选
- [x] TASK-005 UI 更新：首页首屏改为专业星图入口；知识星球改为全屏地球舞台 + 右侧人物档案面板；桌面/移动截图与 smoke 通过
- [x] TASK-006 地球舞台增强：新增深空背景层、城市级聚焦、国家/城市焦点卡、人物城市标签、代表作点位标签；桌面/移动截图与 smoke 通过
- [x] TASK-007 MVP 产品收敛：产品入口只保留首页、专业星球、测评、游戏；删除旧 `product/globe`、`product/growth`、`product/library`
- [x] TASK-007 多专业星图展示：新增 `content/major_atlas/showcase.json`，形成 9 个专业 × 每专业 9 位专家的展示种子与 Agent 书籍包
- [x] TASK-007 浅色国界地球：`product/kg/` 改为本地 GeoJSON 国界 + 浅色 globe.gl 舞台，支持 `?major=` 切换、专家点位、城市/作品标注和右侧大专家面板
- [x] TASK-007 代表作图片索引：专家面板优先读取本地 `product/assets/expert-images/manifest.json`，失败时回退到展示源图片或作品占位
- [x] TASK-007 测评扩展：专业测评入口扩展为 9 个专业，建筑测评新增图片风格偏好、考研方向、职业路径题
- [x] TASK-007 未来之城 Showcase：第四入口改名并改为概念展示页（非拼装 archive）
- [x] TASK-007b 未来之城可玩接入：`product/novel/city/` 独立验收物（档案馆 + 第一卷剧情）；入口页已接线；运行时不依赖 archive
- [x] TASK-007f 对话按问题作答；去掉英文书名与解释小字
- [x] 科研底座：新增 `docs/RESEARCH_FOUNDATION.md` + `assessment_blueprint.json` + 研究证据台账
- [x] 计算机类测评试测版：`product/data/majors/computer_science.json`（24 题，可测评）

## 近期完成（产品反馈轮 · 2026-07-17）
- [x] 首页：去掉「门类/星座」旧导语；流程改为游戏→测评→星球；目录数据链到教育部原文
- [x] 导航统一：测评 → 知识星球 → 未来之城
- [x] 测评：未测评/已测评标签；结果信 localStorage；已测进信 + 重测
- [x] 知识星球：`{人名} Agent` +「进入对话」；地名 `国家-城市`
- [x] 文案去土味：「开测/开玩」等已改回正常表述
- [x] 建筑类 9 人真实感头像 + 代表作图已生成并挂载；计算机类头像已补；临床/设计等部分头像已挂
- [x] 未来之城文案收短

## 近期完成（TASK-012 进行中）
- [x] agent-reach Exa 检索 + Gutenberg/Avalon 批量下载，补强多人至 3 部全文
- [x] 状态表 `FULLTEXT_3_STATUS.md`：已达≥3 / 未满3 / 仍为0

## 近期完成（TASK-011）
- [x] agent-reach Exa 检索公版/OA；新增霍姆斯、汉谟拉比、香农、图灵、恩格尔巴特、布伦特兰、蒙台梭利等全文/抽文本入库
- [x] 输出 `corpus/OA_FETCH_REPORT.md`：已下 / 请用户下 URL / 版权挡下名单

## 近期完成（TASK-010）
- [x] 81 位专家每人 4 部文献策展包（`corpus/literature_catalog.json` + packs）
- [x] 额外下载 13 部 Gutenberg，公版源合计约 23 部切块入库
- [x] `expert_corpus.json` 重建至 ~2401 chunks；showcase 写入 `literature` 字段
- [x] 本地检索提高 `literature` 权重

## Doing
- [ ] TASK-007：桌面/移动最终浏览器验收与截图复核
- [ ] TASK-008：继续补其余 7 个专业各 24 题；建筑题补 construct/sourceIds
- [ ] TASK-011：真 RAG + 引用 UI + Agent 作答契约（不是模型训练）
- [ ] 双真相源收敛：星球 UI 现读 `showcase.json`，正式 RAG 前需迁入 `content/majors/{id}/figures` 并补 source
- [ ] 有公版条件的专家继续替换策展为更多原文切块

## 近期完成（Skill × 产品对话接入）
- [x] 建筑三人合法来源扩至 **18 条/人**（共 54 条），`sources_index.json` + `index.json`
- [x] `serve.py`：`/api/kg/sources`、对话合并 `public_source` 检索、返回 `sourcesIndex` 与可点击 `url`
- [x] `product/kg/chat.html`：右侧来源索引面板 + 回答下方引用链接

## 近期完成（Skill 试点 · 建筑三人）
- [x] `content/major_atlas/skills/`：勒·柯布西耶、梁思成、文丘里 视角 Skill（女娲式蒸馏 + manifest 来源台账）
- [x] 合法来源：五要点节选、Cohen Modulor OA、梁陈方案 OA 史学、NBM Scully Prize transcript 等
- [x] `skills/PILOT_REPORT.md` 记录与 RAG/训练的区别及后续接入项

## 近期完成（TASK-009）
- [x] 下载 Gutenberg 公版 10 部至 `content/major_atlas/corpus/raw/`（希波克拉底、莫里斯、斯密、杜威、亚里士多德、论语、卢梭、孟德斯鸠、詹姆斯、李嘉图）
- [x] `build_corpus.py` → `expert_corpus.json`：81 专家，约 1100+ 切块（含 600 PD + 23 中文策展）
- [x] 本地语料作答：中文提问优先策展语料，过滤英文长摘录；希波克拉底「誓言 / 五句名言」可答

## 近期修复
- [x] 知识星球地球：去掉不存在的 `globeOffset`；改用本地 `three.min.js` + `globe.gl` + `earth-night.jpg`（离线可贴图）
- [x] 删除误下载的建筑坏图，重建专家图片 manifest，避免右侧面板优先命中无效 jpg
- [x] 第四入口改为「未来之城」Showcase：`product/novel/index.html`；导航全站统一；`smoke` 通过
- [x] 未来之城可玩版本迁入 `product/novel/city/`（约 76MB 独立验收物），入口可进档案馆与剧情游戏
- [x] 侧栏 Works 空黑块 → Portrait 经典画像；Agent 增加「进入文献对话」入口
- [x] 去掉伪作品 SVG；无名著封面不再作为专家卡图片展示
- [x] 对话从 stub 改为本地语料检索作答（`content/major_atlas/expert_corpus.json`）
- [x] 对话去 boilerplate；书单中文化；去掉解释性小字与英文标签
- [x] 对话去掉「结合已收录材料…」套话；81 人本地画像全覆盖（南丁格尔等）

## 文档 OS（2026-07-14）
- [x] `docs/PRODUCT.md` 产品契约
- [x] `docs/AGENT_CONSTRAINTS.md` + `AGENTS.md` + `.cursor/rules/global.mdc`
- [x] `docs/ENGINEERING.md` / `ACCEPTANCE.md` / `DECISIONS.md`
- [x] `docs/CONTENT_PIPELINE.md` 内容流水线方法源 + AGENTS/KG_WORKFLOW/CAPABILITY_MAP 挂接
- [x] CAPABILITY_MAP 补全本机 Agent Reach skill 路径
- [x] `docs/RESEARCH_FOUNDATION.md`：九专业理解、RIASEC/SCCT 测评、合法语料闸门、RAGAS 验收
- [ ] CAPABILITY_MAP 补全 OCR / scipilot 路径
- [ ] **下一优先实现**：TASK-008 题库规范与建筑/计算机 24 题

## Blocked
- 开发环境难直连 Wikimedia；部分画像为本地生成档案风临时资产。
- 王如松 / 曲格平等仍缺可靠公开肖像。
- 现代版权著作不可整书入库；当前语料以名言/定位/书名线索为主。
- 仍受版权保护的现代名著不可直接下载入库；需公版/开放获取/已购授权路径。

## 本周演示目标
本地可演示首页、测评、专业星球、未来之城四入口；专业星球可切换 9 个专业并点选 81 位专家查看作品、名言与 Agent 资料包；开始按科研底座推进题库与合法 RAG。
