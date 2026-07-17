# 建筑类三人 · 视角 Skill 试点报告

**日期**：2026-07-17  
**方法**：借鉴 [女娲 nuwa-skill](https://github.com/alchaincyf/nuwa-skill) 六路采集 + 三重验证思路，按 MajorGraph 契约改写（不假装本人、RAG 引文优先）。

## 人选与理由

| 专家 | 为何入选 |
|------|----------|
| **勒·柯布西耶** | 公开展节（五要点 1926）、OA 史学（Modulor, Cohen 2014）、宪章教育译本；与现代主义主线直接相关 |
| **梁思成** | 中文语境核心；1950 梁陈方案有大量 OA 史学研究；与产品「保护 vs 建设」议题贴合 |
| **文丘里** | NBM 2002 官方演讲 transcript + Archinect 访谈；后现代/复杂性路线，与柯布形成对照 |

## 采集结果摘要

### 勒·柯布西耶（5 条来源）

- ✅ 五要点英文节选（Columbia 课程 PDF，MIT Press 选集转载）
- ✅ Modulor 辩论 OA 论文（DOI 10.5334/ah.by, CC-BY）
- ✅ 雅典宪章教育参考译本（Getty 引用链）
- ✅ Gold 1998 宪章成文史
- ❌ 《走向新建筑》全书 — 仍版权保护，未入库

### 梁思成（6 条来源）

- ✅ UNL OA：1950 北京保护冲突
- ✅ TU Delft：梁陈方案研究仓库
- ✅ Core.ac.uk：保护思想论文
- ✅ Built Heritage：中国保护立法 OA
- ❌ 《中国建筑史》全书 — 需馆购/授权

### 文丘里（5 条来源）

- ✅ NBM Scully Prize 2002 官方 transcript PDF
- ✅ Archinect × Denise Scott Brown 访谈（工作室方法）
- ✅ 「语境论争」OA 学术史
- ❌ MIT Press 两本代表作全书 — 未入库（拒绝 Archive 镜像）

## 产出物

```
content/major_atlas/skills/
├── README.md
├── PILOT_REPORT.md
├── architecture-corbusier/   { manifest.json, SKILL.md }
├── architecture-liang-sicheng/
└── architecture-venturi/
```

## 与「训练模型」的区别

| 用户表述 | 实际做法 |
|----------|----------|
| 全量搜论文访谈 | `manifest.json` 台账 + 可扩展脚本 `_fetch_oa_arch.py` |
| 训练 skill | 写 `SKILL.md`（认知框架），**不改模型权重** |
| 像本人对话 | **分析视角** + 诚实边界；引文走 RAG |

## 下一步（需新开 TASK / 动 product 层）

1. `serve.py`：按 `expert_id` 加载对应 `SKILL.md` 作 system 约束
2. 批量脚本：81 人 OpenAlex author search + 演讲/访谈 URL 台账
3. 可选：安装 `nuwa-skill` 在 Cursor 内对单人做更深度蒸馏，再回迁 `SKILL.md`
4. 建筑类其余 6 人（密斯、贝聿铭、盖尔…）按同样模板扩展

## 验收步骤

1. 打开 `content/major_atlas/skills/architecture-corbusier/SKILL.md`，确认 frontmatter 与「诚实边界」章节存在  
2. 对照 `manifest.json` 中 URL，在浏览器打开至少 2 条来源可访问  
3. 在 Cursor 中将该 Skill 加入 skills 目录，提问：「老城要不要拆低层加高层？」——应答使用框架、不伪造原话、并提示需 RAG 引文  

## 已知限制

- 未接入 `serve.py`，产品对话暂不会自动加载 Skill  
- OpenAlex 泛搜索噪声大；后续需按作者 ORCID / 机构过滤  
- agent-reach Exa 本机 mcporter 报错，本次以 OpenAlex + WebSearch + 直接 URL 为主  
