# 专业星图 Atlas

本目录是多专业星图的内容骨架，服务对象是高中毕业生。

## 文件

- `national_undergraduate_atlas.json`：依据教育部 2026 本科专业目录整理的门类 / 专业类结构。
- `star_map_blueprints.json`：把门类和专业类转成 MajorGraph 星图的建模规则。
- `expert_route_seeds.json`：第一批可做专家线路图的专业候选，所有人物均标记为待核验。

## 和 `content/majors/` 的关系

- `major_atlas` 解决“有哪些专业谱系、先做哪些、怎么解释给高中生”。
- `content/majors/{major}` 解决“某个专业里有哪些人物、作品、引文、关系和 Agent”。
- 只有完成引文、作品和来源核验后，候选人物才能进入具体专业的 `figures/*.json`。

## MVP 顺序

1. 继续保留建筑类作为可运行样板。
2. 计算机类测评试测版已接入产品（24 题）。
3. 按 `assessment_blueprint.json` 与 `docs/RESEARCH_FOUNDATION.md` 补齐其余 7 个专业题库。
4. 按 `expert_corpus_ledger.json` 仅纳入合法语料，再做 RAG。
