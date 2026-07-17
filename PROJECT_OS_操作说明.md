# 创业项目工程操作系统 — 操作说明（模板）

> **用途**：本文件是《未来之城》项目复盘后提炼的**通用操作手册**，已挂接到 MajorGraph。  
> **MajorGraph 产品/约束真相源**：`docs/PRODUCT.md`、`docs/AGENT_CONSTRAINTS.md`、`AGENTS.md`（勿只改本模板而忘了那三份）。  
> **状态**：MajorGraph 专用条目持续填入；通用模板句仍保留。  
> **最后更新**：2026-07-14

---

## 0. 为什么需要这份文件

《未来之城》后期推进受阻，根因不是技术能力，而是缺少「操作系统」：

| 症状 | 根因 |
|------|------|
| Cursor 换会话就接不上 | 无检查点（PROGRESS / NEXT_TASK） |
| 改一处怕坏全局 | 无验收闭环（smoke + ACCEPTANCE） |
| AI 改错目录 / 重复造轮子 | 无文件分层与能力地图 |
| 两人各干各的 | 无领地划分与同步协议 |
| 单文件膨胀（engine.js 4900 行） | 无模块上限与上下文切片规则 |

**公式**：可持续推进 = 可恢复的状态 + 可验证的改动 + 可治理的架构 + 可控的上下文

---

## 1. 项目基本信息

```text
项目名称：专业星图 / MajorGraph
项目类型：[x] Web App  [ ] 小程序  [x] AI 产品  [ ] 游戏  [ ] 其他：____
技术栈：静态 H5 + Python http.server + globe.gl + Chroma RAG（规划中）
合伙人：[待填写]
仓库地址：Startup_project715（本地）
官方启动命令：python scripts/serve.py → http://127.0.0.1:8787/product/index.html
```

---

## 2. 文件分层设计（Day 0 必做）

### 2.1 仓库边界决策

- [ ] **方案 A**：拆成多个仓库（product / content / archive）
- [ ] **方案 B**：单仓库 mono，但物理隔离 + `.cursorignore`

**本项目选择**：方案 B — 单仓库 mono，`archive/` 与 `dist/` 进 `.cursorignore`

### 2.2 推荐目录结构（复制后按项目改名）

```text
[项目根]/
├── README.md                 # 30 秒：怎么跑、入口在哪
├── AGENTS.md                 # 给 AI 的总说明（≤1 页）
├── PROJECT_OS_操作说明.md    # 本文件
├── .cursor/
│   └── rules/
│       ├── global.mdc        # 全局：单任务、禁扩 scope
│       ├── product.mdc       # 仅 product/** 或 src/** 生效
│       └── content.mdc       # 仅 content/** 生效
├── .cursorignore             # archive、dist、大素材
├── .gitignore
├── .env.example              # 密钥永不进 README
├── docs/
│   ├── ARCHITECTURE.md       # 1 页数据流 + 禁止项
│   ├── CAPABILITY_MAP.md     # 用什么库、不引什么库
│   ├── PROGRESS.md           # 进度板
│   ├── NEXT_TASK.md          # 唯一 active 任务
│   ├── DECISIONS.md          # 重大决策日志
│   └── ACCEPTANCE.md         # 验收清单
├── content/                  # 人类友好的源（md/json/yaml）— 唯一真相源
├── scripts/                  # 生成、校验、smoke
├── product/                  # 实际运行代码（或 src/、app/）
│   ├── [源码]
│   └── tests/ 或 smoke/
└── archive/                  # 大图、源文件、历史版本（建议 ignore）
```

**本项目实际目录**：

```text
Startup_project715/
├── content/majors/architecture/   # 图谱真相源（figures、graph、ingest）
├── product/                       # H5（kg、assessment、library…）
├── scripts/                       # serve、smoke、kg-ingest、kg-build
├── docs/                          # PROGRESS、NEXT_TASK、架构
└── archive/future-city-game/      # 《未来之城》半成品（产品不引用）
```

### 2.3 铁律

1. **单一真相源**：人只改 `content/`，运行文件由脚本生成；AI 禁止手搓大段生成物
2. **模块大小上限**：单文件 ≤ 500 行；单函数 ≤ 80 行；超出必须拆
3. **运行资源与归档分离**：`archive/` 不进 AI 索引
4. **密钥**：只用 `.env` + `.env.example`，禁止写进 README / Dockerfile

### 2.4 `.cursorignore` 建议忽略

```text
archive/**
dist/
build/
node_modules/
*.psd
*.mp4
*.zip
.env
.edge-headless-profile/
```

**本项目补充**：[待填写]

---

## 3. 上下文记忆控制（最重要）

### 3.1 三文件记忆系统

| 文件 | 路径 | 谁更新 | 内容 |
|------|------|--------|------|
| 进度板 | `docs/PROGRESS.md` | 每完成一小步 | Done / Doing / Blocked |
| 当前任务 | `docs/NEXT_TASK.md` | 同时只 1 个 active | 任务、允许改、禁止改、验收 3 条 |
| 决策日志 | `docs/DECISIONS.md` | 有分歧就记 | 决定了什么、为什么、放弃了什么 |

### 3.2 `docs/PROGRESS.md` 模板

```markdown
# 项目进度

## 当前 Milestone
[M0 / M1 / …]：[待填写目标]

## Done
- [ ] 

## Doing
- [ ] （应对应 NEXT_TASK 一条）

## Blocked
- 

## 本周演示目标
[待填写：这周末能演示什么]
```

### 3.3 `docs/NEXT_TASK.md` 模板

```markdown
# TASK-001 [active | blocked | done]

## 目标
一句话，可验证

## 负责人
A / B

## 允许修改
- 

## 禁止修改
- 

## 验收标准
1. 
2. 
3. 

## 上下文（给 Cursor）
- 相关文件：
- 不必读：

## 状态
[ ] 实现  [ ] smoke  [ ] 验收  [ ] 合并
```

### 3.4 `docs/DECISIONS.md` 模板

```markdown
## YYYY-MM-DD 决策标题
- **背景**：
- **选项 A**：
- **选项 B**：
- **决定**：
- **复盘条件**：（何时再议）
```

### 3.5 Cursor Rules 要点（待复制到 `.cursor/rules/`）

**global.mdc**（`alwaysApply: true`）应包含：

- 以 `docs/NEXT_TASK.md` 为唯一任务来源，不擅自扩展 scope
- 单会话只允许一个关切点：[剧情 | 前端 | 后端 | 数据 | AI | 部署] 五选一
- 卡住时先缩小任务，禁止同时改多层（如 engine + css + 文案）
- 修改前：Grep 定位 → 只 Read 相关 100–300 行
- 完成后必须列出：改了哪些文件 + 3 条手动验收步骤

**目录级 .mdc**：按 `globs` 限制可改范围。

**Rules 总长度建议 ≤ 60 行**；长文档放 `docs/`，需要时 `@` 引用。

### 3.6 会话协议（两人 + AI 共用）

**开新 Cursor 对话时，第一条消息固定格式：**

```text
@docs/NEXT_TASK.md @docs/PROGRESS.md @docs/PRODUCT.md @AGENTS.md
我是 [A/B]，本次只做 NEXT_TASK，不扩展 scope。对齐产品交互契约后再改代码。
```

**结束会话前必须：**

1. 更新 `docs/PROGRESS.md`
2. 写好下一个 `docs/NEXT_TASK.md`（或标 Blocked）
3. `git commit`（消息含 TASK 编号）

### 3.7 上下文预算

| 任务类型 | 应 @ / 注入 | 应避免 |
|----------|-------------|--------|
| 点人/地球 UI | PRODUCT、`product/kg/index.html`、1 个 figure JSON | archive、全部 figures、vendor 源码 |
| RAG / serve | ARCHITECTURE、serve 对话段、seeds | 整本 PDF |
| 内容补全 | KG_WORKFLOW、人物 JSON 模板 | product 全目录 |
| 文档 / OS | PRODUCT + AGENT_CONSTRAINTS + NEXT_TASK | 大 JS |

**经验法则**：每轮 1–3 个文件，每个 100–300 行，一个关切点。详表见 `docs/AGENT_CONSTRAINTS.md` §5。

---

## 4. 两人合作配合

### 4.1 领地划分（待填写）

| 人 | 主领地 | 负责 |
|----|--------|------|
| A | | |
| B | | |

**交叉区**（`docs/NEXT_TASK.md`、`docs/ARCHITECTURE.md`）：两人都可改，改前在 PROGRESS 或群里说一声。

### 4.2 角色与门禁

| 步骤 | 谁 | 产出 | 门禁 |
|------|-----|------|------|
| 拆任务 | 一起（周会） | 本周 3 个 TASK 排队 | — |
| 写需求+验收 | A | `NEXT_TASK.md` | 无验收标准 → B 不开工 |
| 实现 | B + Cursor | 代码 | — |
| Smoke | B | 脚本通过 | 不过 → 不交给 A 验收 |
| 验收 | A | ACCEPTANCE 打勾 | 不过 → 只修失败项 |
| 合并 | 任一人 | 更新 PROGRESS + commit | — |

### 4.3 Git 流程

```text
main          # 可演示、可部署
dev           # 日常集成
feat/TASK-xxx # 一任务一分支
```

- 一个 `feat/` = 一个 `NEXT_TASK`
- 合并前：smoke + 对方扫一眼
- **禁止**两人在同一文件上各开一个 Cursor 大改

### 4.4 同步节奏

| 频率 | 内容 |
|------|------|
| 每日 ~5min | 看 PROGRESS，认领/更新 NEXT_TASK |
| 每任务 | TAI 闭环（见第 5 节） |
| 每周 ~30min | 过 DECISIONS、调 Milestone、删过时任务 |

---

## 5. 创业工程推进与验收

### 5.1 Milestone 切片（待填写）

| 阶段 | 目标 | Definition of Done | 目标日期 |
|------|------|-------------------|----------|
| M0 | 仓库 OS 就绪 | docs/rules/smoke 空跑通 | |
| M1 | 核心链路通 | 一个用户路径走完 | |
| M2 | 第一个验证点 | [付费/留存/演示] | |
| M3 | | | |

### 5.2 TAI 循环

```text
NEXT_TASK → 实现 → L0 Smoke（自动）→ L1 验收（人工）→ 合并 + 更新 PROGRESS → 复盘写入 DECISIONS
```

### 5.3 `docs/ACCEPTANCE.md` 模板

```markdown
# 验收清单

## M0 — 仓库就绪
- [ ] README 启动命令可跑通
- [ ] smoke 脚本 exit 0
- [ ] .env.example 齐全，无密钥泄露

## M1 — 核心链路
- [ ] [待填写步骤 1]
- [ ] [待填写步骤 2]
- [ ] [待填写步骤 3]

## 回归项（每次合并必测）
- [ ] [待填写：上次坏过的功能]
```

### 5.4 L0 Smoke 脚本（待实现）

**路径**：`scripts/smoke.[py|sh|js]` — [待填写]

**至少检查**：

- [ ] 能 build / 能启动
- [ ] 关键配置/schema 合法
- [ ] 路由/链接无死链
- [ ] [项目特定项]

### 5.5 创业验收四问（每周）

- **价值**：这周做的能演示给投资人/用户吗？
- **成本**：是否引入不必要复杂度？
- **可逆**：能否在一周内拆掉？
- **记忆**：PROGRESS / DECISIONS 更新了吗？

---

## 6. 架构与能力地图（待填写）

### 6.1 `docs/ARCHITECTURE.md` 要点

- 画数据流：content → 生成 → product → 部署
- 写清**禁止项**（如：MVP 不上微服务、不引 XX 库）
- 标明**唯一入口**和**官方启动命令**

### 6.2 `docs/CAPABILITY_MAP.md` 模板

| 领域 | 已选方案 | 适用场景 | 明确不做 |
|------|----------|----------|----------|
| UI | [待填写] | | |
| 状态管理 | [待填写] | | |
| 后端/API | [待填写] | | |
| 数据库 | [待填写] | | |
| AI/Agent | [待填写] | | |
| 部署 | [待填写] | | |
| 测试 | [待填写] | | |

---

## 7. 新项目启动清单

### Day 0（4–6h，不写业务）

- [ ] 定仓库边界（§2.1）
- [ ] 建 `docs/` 六件套 + 根 `README` + `AGENTS.md`
- [ ] 写 `.cursor/rules/global.mdc` + 目录规则
- [ ] 写 `ARCHITECTURE.md` + `CAPABILITY_MAP.md`
- [ ] `.cursorignore` + `.gitignore` + `.env.example`
- [ ] 两人对齐领地（§4.1）与 Git 流程（§4.3）
- [ ] 填写本文件 §1 项目基本信息

### Day 1

- [ ] 最小可运行骨架
- [ ] 第一条 smoke 脚本
- [ ] `ACCEPTANCE.md` M0 验收项
- [ ] 第一个 `NEXT_TASK`：只完成 M0

### Day 2 起

- 严格 **一任务一会话、一任务一 commit**
- 超 2 天任务 → 拆成两个 `NEXT_TASK`
- 每周只追 **1 个核心 Milestone**

---

## 8. 操作口诀

1. **先 OS，后业务**
2. **记忆在文件，不在聊天**
3. **一会话一任务一层**
4. **A 写验收，B 写代码，过 smoke 才合并**
5. **真相源只有一个**
6. **每周只演示一刀，刀刀可验收**

---

## 9. 给「下一个对话」的提示词（复制即用）

```text
我要按 PROJECT_OS_操作说明.md 为新项目搭建工程操作系统。
项目信息：[填写名称、类型、技术栈、合伙人分工]
请帮我：
1. 填写 §1 项目基本信息
2. 定最终目录树（§2.2）
3. 生成 .cursor/rules/global.mdc 全文
4. 生成 docs/ 下各模板文件的初始内容
5. 定 M0–M2 Milestone 与 ACCEPTANCE 清单
6. 写第一条 smoke 脚本骨架
不要开始写业务代码，先把 OS 搭完。
```

---

## 10. 《未来之城》教训对照（勿重蹈）

| 旧项目做法 | 新项目应改成 |
|------------|--------------|
| 后期才写 PROJECT_STRUCTURE | Day 0 有 ARCHITECTURE |
| 无 PROGRESS / NEXT_TASK | 三文件记忆系统 |
| 无 .cursor/rules | Rules 随仓库初始化 |
| engine.js 单文件 4900 行 | 模块行数上限 |
| 1.4GB 归档与成品同仓 | archive 独立或 ignore |
| 直接改 story-vol1.js | content → script → product |
| 肉眼验收 | smoke + ACCEPTANCE |
| API Key 进 README | .env + example |

---

*本文件可在新项目中复制为 `PROJECT_OS_操作说明.md`，删除「未来之城」相关对照节后作为独立仓库的 OS 手册。*
