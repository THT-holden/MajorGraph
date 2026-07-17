@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo  MajorGraph 专业星图
echo  启动后请打开: http://127.0.0.1:8787/product/index.html
echo  按 Ctrl+C 可停止服务
echo.
python scripts/serve.py
if errorlevel 1 (
  echo.
  echo 启动失败：请确认已安装 Python 3.10+，并在本目录运行。
  pause
)
