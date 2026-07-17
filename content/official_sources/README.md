# 官方来源文本缓存

本目录保存 MajorGraph 多专业星图用到的官方来源文本与抓取记录。

## 当前来源

- `sources.json`：来源台账，记录 URL、机构、抓取状态与用途。
- `moe_undergraduate_catalog_2026.md`：教育部 2026 年本科专业目录的星图可用摘录。
- `moe_major_adjustment_reform_2023.md`：教育部等五部门专业设置调整优化改革方案摘录。

## 使用约束

- 这里只放官方来源或官方入口的文本化结果，不放商业志愿填报站内容。
- 星图人物、作品、引文仍须回到各专业 `figures/*.json` 单独核验。
- 若后续脚本能稳定下载 PDF，应把完整 PDF 放入对应专业或 atlas 的 `ingest/`，并补全文本层抽取。
