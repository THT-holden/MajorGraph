# 架构说明 · MajorGraph

## 数据流

```text
content/majors/{major}/     人工 + ingest 脚本写入
        ↓ scripts/sync_content.py（可选）
        ↓ scripts/kg-build/   PDF/MD → chunk → embed → dist/rag/
product/                    读取 content（fetch JSON）渲染 H5
        ↓ scripts/serve.py
用户浏览器                  静态 + POST /api/kg-chat
```

## 唯一入口

- 产品首页：`product/index.html`
- 知识星球：`product/kg/index.html`
- 官方启动：`python scripts/serve.py`

## 相关控制文档

- 产品契约：`docs/PRODUCT.md`
- AI 约束：`docs/AGENT_CONSTRAINTS.md`
- 工程 backlog：`docs/ENGINEERING.md`

## 禁止项（MVP）

- 不上微服务、不上 K8s
- 不依赖 `archive/` 内游戏代码
- 不在 product 内手搓大段 JSON（从 content 读）

## 引文与 PDF

- 全本 PDF 存放：`content/majors/{major}/ingest/pdfs/`
- 构建：`scripts/kg-build/build.py` 切片入库
- 展示引文可来自名著、访谈、公众号等，须带 `source` 字段
