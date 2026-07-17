# 建筑类 · 内容目录

## 用途
本专业知识图谱唯一真相源：人物、引文、代表作、PDF、全图关系。

## 谁改
- 人改：`figures/*.json`、`sources/*.md`、`ingest/seeds.yaml`
- 脚本：`ingest/` 抓取、`../scripts/kg-build/` 向量库

## T1 核心八人（按出生年排序，`chronOrder` 1–8）
密斯 → 柯布 → 梁思成 → 贝聿铭 → 文丘里 → 弗兰姆普敦 → 盖尔 → 安藤

## 验收
- `python scripts/kg-ingest/validate_graph.py` exit 0
- 每人 ≥1 建筑代表作图 + wiki + 2 条引文含 source
