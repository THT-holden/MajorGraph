# MajorGraph 专业星图

MajorGraph 是一个面向专业认知与升学探索的网页产品。它把专业测评、知识星图、代表人物、作品资料和带来源的问答放在同一套体验中。

## 主要功能

- 专业测评：根据回答生成专业方向建议；
- 知识星图：查看专业之间的关系；
- 人物与作品：从代表人物进入作品、观点和资料；
- 专业问答：默认使用本地语料，也可以接入 DeepSeek 等 OpenAI 兼容接口；
- 本地优先：网页库和主要资源已经放在仓库中，不需要 npm。

## 下载代码

可以点击 GitHub 页面右上角的 `Code`，再选择 `Download ZIP`；也可以使用 Git：

```bash
git clone https://github.com/THT-holden/MajorGraph.git
cd MajorGraph
```

## 运行环境

- Windows、macOS 或 Linux；
- Python 3.10 及以上版本；
- Chrome、Edge、Safari 或 Firefox。

## 快速开始

Windows 可以双击根目录的 `start.bat`。macOS 或 Linux 可以执行：

```bash
bash start.sh
```

也可以直接运行：

```bash
python scripts/serve.py
```

启动后打开：

- 首页：`http://127.0.0.1:8787/product/index.html`
- 专业测评：`http://127.0.0.1:8787/product/assessment/index.html`
- 知识星图：`http://127.0.0.1:8787/product/kg/index.html`

不要直接双击 `product` 里的 HTML。测评、图片和专业数据需要通过本地服务读取。

## 可选：接入 DeepSeek

不配置 API Key 时，专业问答仍然可以使用本地语料检索。需要模型生成回答时：

1. 把 `.env.example` 复制为 `.env.local`；
2. 在 `.env.local` 中填写自己的 `LLM_API_KEY`；
3. 根据服务商文档调整 `LLM_BASE_URL` 和 `LLM_MODEL`；
4. 重新启动本地服务。

默认示例使用 DeepSeek 的 OpenAI 兼容地址：

```dotenv
LLM_API_KEY=
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_MODEL=deepseek-chat
```

`.env.local` 已被 Git 忽略。不要把真实 Key 写进 README、源代码、Dockerfile 或提交记录。

## 不配置 API Key 会怎样

- 首页、测评、知识星图、人物和作品内容可以正常使用；
- 专业问答会使用本地语料生成带来源的结果；
- 页面不会要求访问者在浏览器中填写或保存 Key。

## 更换端口

macOS 或 Linux：

```bash
SERVE_PORT=8788 python scripts/serve.py
```

Windows PowerShell：

```powershell
$env:SERVE_PORT=8788
python scripts/serve.py
```

## 自检

```bash
python scripts/smoke.py
python -m unittest discover -s scripts -p "test_*.py" -v
```

`smoke.py` 通过时会输出 `SMOKE OK`。

## 项目结构

| 路径 | 内容 |
|---|---|
| `product/` | 可运行网页、测评、星图与人物页面 |
| `content/` | 专业、人物、文献与来源数据 |
| `dist/vendor/` | 本地网页依赖和地图资源 |
| `scripts/` | 本地服务器、检查脚本与测试 |
| `docs/` | 产品结构、内容流程与研究基础 |

## 安全说明

- 只从环境变量或本地环境文件读取模型凭据；
- `.env.local`、日志、缓存和本地数据库不会进入仓库；
- 如果 Key 曾经出现在公开文件或提交中，请在服务商后台撤销，而不是只删除文件；
- 公开部署时建议在服务端设置调用额度、访问频率和日志脱敏。

## 开源许可

本项目使用 [MIT License](LICENSE)。你可以学习、修改和再发布代码，但需要保留许可证和版权声明。
