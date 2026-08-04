# 验收清单 · MajorGraph

## M0 — 仓库就绪
- [x] README 启动命令可跑通：`python scripts/serve.py`
- [x] `AGENTS.md` + `docs/NEXT_TASK.md` 存在
- [x] `scripts/smoke.py` exit 0（2026-07-22）
- [x] `.env.example` 齐全，仓库无密钥

## M1 — 核心链路（知识星球）
- [ ] 打开 `/product/kg/index.html` 可见浅色地球、国家边界、专家点位与作品/城市标注（本地 vendor，非空白球）
- [ ] 点击底部专家：相机转动 + 侧栏切换为该人
- [ ] 侧栏可见：代表作图或作品占位 + 作品名 + 关键名言 + 专业 Agent 书籍包
- [ ] 点击地球光点：同时间序按钮，契约一致
- [ ] `?major=computer_science` 等 9 个专业参数均能进入对应专业星球

## M2 — RAG 对话（对应 TASK-002）
- [x] 81 位专家均可由本地语料返回非空答复
- [x] 81/81 本地答复均返回 `citations`
- [x] 页面明确标识 AI 文献助教、非本人发言；无正式出处的展示摘记标为待核验
- [x] 医学诊断/用药、个案法律意见、心理诊断/治疗请求由 API 前置边界拒答
- [ ] 配置真实 `LLM_API_KEY` 后验证国产 LLM 响应与安全边界

## 回归项（每次合并必测）
- [ ] 全站导航只保留：首页、测评、知识星球（无未来之城）
- [x] 测评入口显示 9 个专业；全部为通用 8 题 + 专项 24 题
- [ ] 每题答完出现一句微反馈后自动进入下一题；图片题(a6)四张配图可加载
- [x] 9 套题库结构与随机作答通过；结果分数精确限制在 50—100
- [ ] 地球国界仍可见（无 `globeOffset` 类 API 报错）
- [ ] 点两名不同人物，侧栏内容确实切换
- [ ] 8787 仅一个 serve 进程在听

## M3 — 科研题库与合法 RAG（排队）
- [ ] `docs/RESEARCH_FOUNDATION.md` 已被 PRODUCT / NEXT_TASK 引用
- [x] 9 个专业各 24 题试测版，题项带 construct、majorDomain、sourceIds、version 与 reviewStatus
- [ ] 81 位专家逐人完成合法来源台账与展示摘记原始出处核验（当前正式公开来源索引 3/81）
- [ ] `/api/kg-chat` 有检索时返回 citations；无证据则拒答并标明缺口
- [ ] 小样本评测覆盖 faithfulness / answer relevance / citation 可点回
