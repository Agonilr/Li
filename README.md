# 李认 · 个人主页（杂志风格）

云南师范大学信息学院 · 数据科学与大数据技术 2023 级本科生 **李认** 的个人展示网页。

## 页面

| 编号 | 页面 | 说明 |
| --- | --- | --- |
| §01 | index.html | 首页：全屏 Hero + 证书掠影轮播 + 编辑导读 |
| §02 | about.html | 个人简介：基本信息 / 技能 / 信仰与担当 |
| §03 | honors.html | 荣誉奖项：国家级到院级十二项荣誉 |
| §04 | certificates.html | 证书与文档：自动扫描 images/ 与 docs/ |
| §05 | analysis.html | 数据分析：证书统计图表（纯 Canvas 绘制） |
| §06 | contact.html | 联系方式 |

## 技术要点

- **零依赖**：纯 HTML + CSS + 原生 JavaScript（Canvas 图表自绘），无第三方库，本地双击即可运行
- **杂志风格**：复古纸张米黄底 + 砖红强调 + 衬线/等宽字体，居中"纸张"页面布局
- **证书自动加载**：`js/manifest.js` 按 `images/` 与 `docs/` 文件夹实际内容生成文件清单，增删证书后重新生成该文件即可自动更新页面
- **图表自动统计**：`js/charts.js` 依据证书文件名关键词自动分类统计（等级/类型/年份）

## 本地使用

直接双击 `index.html` 打开即可。

新增/删除证书后，在项目根目录运行以下命令重新生成 `js/manifest.js`：

```powershell
$certNames = Get-ChildItem images -File | Where-Object { $_.Extension -in '.jpg','.jpeg','.png' } | ForEach-Object Name | Sort-Object
$docNames  = Get-ChildItem docs -File  | Where-Object { $_.Extension -eq '.docx' } | ForEach-Object Name | Sort-Object
$lines = @('window.CERT_FILES = ['); $lines += (($certNames | ForEach-Object { "  `"$_`"" }) -join ",`n"); $lines += '];'
$lines += ''; $lines += 'window.DOC_FILES = ['; $lines += (($docNames | ForEach-Object { "  `"$_`"" }) -join ",`n"); $lines += '];'
Set-Content js\manifest.js ($lines -join "`n") -Encoding UTF8
```

## 部署

双击 `deploy.bat` 推送到 GitHub 远程仓库；仓库启用 GitHub Pages 后即可访问
`https://agonilr.github.io/Li/`。

---
© 李认 · 云南师范大学信息学院 · 数据科学与大数据技术 2023级
