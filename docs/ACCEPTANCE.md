# 验收清单 · MajorGraph

## M0 — 仓库就绪
- [x] README 启动命令可跑通：`python scripts/serve.py`
- [x] `AGENTS.md` + `docs/NEXT_TASK.md` 存在
- [ ] `scripts/smoke.py` exit 0（持续维护）
- [ ] `.env.example` 齐全，仓库无密钥

## M1 — 核心链路（知识星球）
- [ ] 打开 `/product/kg/index.html` 可见浅色地球、国家边界、专家点位与作品/城市标注（本地 vendor，非空白球）
- [ ] 点击底部专家：相机转动 + 侧栏切换为该人
- [ ] 侧栏可见：代表作图或作品占位 + 作品名 + 关键名言 + 专业 Agent 书籍包
- [ ] 点击地球光点：同时间序按钮，契约一致
- [ ] `?major=computer_science` 等 9 个专业参数均能进入对应专业星球

## M2 — RAG 对话（对应 TASK-002）
- [ ] 对话返回非纯 stub 文案（或明确配置缺失提示）
- [ ] 响应含 `citations`（有检索时）
- [ ] 禁止无出处扮演式长文充数

## 回归项（每次合并必测）
- [ ] 首页导航只保留：首页、专业星球、测评、未来之城
- [x] `/product/novel/index.html` 展示未来之城入口（可玩链接 + 档案馆）
- [x] `/product/novel/city/game/index.html` 第一卷剧情可开（独立验收物）
- [ ] 测评入口显示 9 个专业，建筑测评题数包含新增题
- [ ] 地球国界仍可见（无 `globeOffset` 类 API 报错）
- [ ] 点两名不同人物，侧栏内容确实切换
- [ ] 8787 仅一个 serve 进程在听

## M3 — 科研题库与合法 RAG（排队）
- [ ] `docs/RESEARCH_FOUNDATION.md` 已被 PRODUCT / NEXT_TASK 引用
- [ ] 建筑 + 计算机各 24 题试测版，题项带 construct 与 sourceIds
- [ ] 至少 9 位专家的合法来源台账（公版 / OA / 已购授权）
- [ ] `/api/kg-chat` 有检索时返回 citations；无证据则拒答并标明缺口
- [ ] 小样本评测覆盖 faithfulness / answer relevance / citation 可点回
