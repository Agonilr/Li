@echo off
chcp 65001 >nul
title 李认个人主页 - 一键部署
cd /d "%~dp0"

echo ============================================
echo   李认个人主页 · 一键部署到 GitHub
echo   远程仓库: https://github.com/Agonilr/Li.git
echo ============================================
echo.

echo [1/2] 检查远程仓库...
git remote -v | findstr /i "origin" >nul
if errorlevel 1 (
    git remote add origin https://github.com/Agonilr/Li.git
    echo       已添加远程地址 origin
) else (
    echo       远程地址已存在
)
echo.

echo [2/2] 正在推送（如弹出 GitHub 登录窗口请登录）...
git push -u origin main
if errorlevel 1 (
    echo.
    echo 推送失败！
    echo 可能原因：网络不通、未登录 GitHub，或仓库尚未创建。
    echo 请先在 https://github.com/new 创建名为 Li 的空仓库（不要勾选 README），再重试。
) else (
    echo.
    echo ============================================
    echo   推送成功！
    echo   网页地址: https://agonilr.github.io/Li/
    echo   若首次访问 404，请到仓库 Settings - Pages，
    echo   将 Source 设为 "Deploy from a branch"，
    echo   分支选 main，目录选 / (root)，保存后等待 1-2 分钟。
    echo ============================================
)
echo.
pause
