# MajorGraph 专业星图

面向高中生的专业认知原型：未来之城（含剧情游戏）→ 专业测评 → 知识星球（专家 / 作品 / 对话）。

下载后**不要双击 HTML**，请用下面方式启动本地服务。

## 运行环境

- Windows / macOS / Linux
- Python 3.10+（只需标准库，一般不用 `pip install`）
- 浏览器：Chrome / Edge / Safari / Firefox
- 不需要 npm；对话功能无 API key 也能用（本地语料 / stub）

## 朋友下载后 30 秒启动

**方式 A（推荐）**

1. 安装 [Python 3](https://www.python.org/downloads/)（Windows 安装时勾选 Add to PATH）
2. 解压或 `git clone` 本仓库
3. Windows：双击根目录 `start.bat`  
   macOS / Linux：终端执行 `bash start.sh` 或 `python3 scripts/serve.py`
4. 浏览器打开：

```text
http://127.0.0.1:8787/product/index.html
```

**方式 B（命令行）**

```bash
cd Startup_project715
python scripts/serve.py
```

端口被占用时：

```bash
# macOS / Linux
SERVE_PORT=8788 python scripts/serve.py

# Windows PowerShell
$env:SERVE_PORT=8788; python scripts/serve.py
```

## 页面入口

| 页面 | 地址 |
|---|---|
| 首页 | `http://127.0.0.1:8787/product/index.html` |
| 专业测评 | `http://127.0.0.1:8787/product/assessment/index.html` |
| 知识星球 | `http://127.0.0.1:8787/product/kg/index.html` |
| 未来之城 | `http://127.0.0.1:8787/product/novel/index.html` |
| 未来之城剧情游戏 | `http://127.0.0.1:8787/product/novel/city/game/index.html` |
| 未来之城档案馆 | `http://127.0.0.1:8787/product/novel/city/index.html` |

游戏与档案馆资源都在 `product/novel/city/` 内，**不依赖**仓库外的 `archive/` 目录。

## 下载后打不开怎么办

不要直接双击 HTML 文件。知识星球、测评、游戏都依赖本地静态服务读取 JSON、图片和脚本，所以请一定用：

```bash
python scripts/serve.py
```

然后从浏览器访问 `http://127.0.0.1:8787/product/index.html`。

## 自检

提交或分享前运行：

```bash
python scripts/smoke.py
```

通过时会输出：

```text
SMOKE OK
```

## 目录说明

| 路径 | 用途 |
|---|---|
| `product/` | 可打开的网页产品 |
| `product/novel/city/` | 未来之城档案馆与剧情游戏，已作为运行资产保留 |
| `content/` | 专业星图、专家、文献与官方来源数据 |
| `dist/vendor/` | 本地 Three.js / globe.gl / 地球贴图，避免依赖 CDN |
| `scripts/` | 本地服务与检查脚本 |
| `docs/` | 产品说明、验收清单、进度 |

`archive/` 是历史备份，不参与运行，也不会上传到发布仓库。
