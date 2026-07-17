# 专家视角 Skill（女娲/仓颉式蒸馏 · MajorGraph 试点）

> **不是模型训练**；产出为 Agent Skills 协议的 `SKILL.md`，供对话层作**分析框架**约束。  
> 事实断言仍须走 RAG（`expert_corpus.json`）并带引用；Skill 管「如何思考、如何提问」，不假装本人。

## 与 RAG 的分工

| 层 | 产物 | 用途 |
|----|------|------|
| RAG | `expert_corpus.json` 切块 | 可核查引文、史实、概念 |
| 视角 Skill | `skills/*/SKILL.md` | 心智模型、决策启发式、诚实边界 |

## 试点（2026-07-17）

| 目录 | 专家 | 主书 |
|------|------|------|
| `architecture-corbusier/` | 勒·柯布西耶 | 《走向新建筑》 |
| `architecture-liang-sicheng/` | 梁思成 | 《中国建筑史》 |
| `architecture-venturi/` | 文丘里 | 《建筑的复杂性与矛盾性》 |

详见 `PILOT_REPORT.md`。

## 采集原则

- 仅公开、可标注许可的来源（OA 论文、官方演讲稿、课程节选、机构 OA 仓库）
- 不收录网盘扫描版、无许可镜像全书
- 每个来源写入同目录 `manifest.json`

## 使用（Cursor / 兼容 runtime）

将对应目录下的 `SKILL.md` 安装到 skills 目录，或在 `serve.py` 后续接入时按 `expert_id` 加载。
