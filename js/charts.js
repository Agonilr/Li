/* =========================================================
   数据分析图表 - charts.js（杂志风格配色）
   纯 Canvas 实现，无第三方依赖，本地（file://）打开即可运行。
   图表：环形图（荣誉等级分布）、柱状图（年度趋势）、
         横向条形图（活动类型分布）、雷达图（综合能力）
   数据：依据 js/manifest.js 的 window.CERT_FILES（images/ 文件夹
         实际证书文件名）自动统计，新增证书后自动更新。
   配色：复古纸张 + 砖红 #b83b26 + 深木炭 #2b2b2a
   ========================================================= */

(function () {
    "use strict";

    /* 主题色板（杂志风：砖红 / 赭金 / 木炭 / 灰褐） */
    var PALETTE = [
        "#b83b26", "#8a6d3b", "#4a4a44", "#9a8f7a",
        "#c9a227", "#706b5e", "#a0522d", "#6b5b4e", "#b0a995"
    ];

    var LEVEL_COLORS = {
        "国家级": "#b83b26", "省部级": "#8a6d3b", "校级": "#4a4a44",
        "院级": "#9a8f7a", "社区级": "#c9a227", "协议证明": "#b0a995"
    };

    var TYPE_COLORS = {
        "学科竞赛": "#b83b26", "志愿服务与公益": "#8a6d3b", "综合荣誉": "#4a4a44",
        "社会实践": "#9a8f7a", "协议证明": "#b0a995", "科研项目": "#a0522d",
        "学生工作": "#6b5b4e"
    };

    var FONT_FAMILY = "'Georgia','Noto Serif SC','Source Han Serif CN','SimSun',serif";

    /* ---------- 画布初始化（适配高清屏） ---------- */
    function setup(canvas) {
        var dpr = window.devicePixelRatio || 1;
        var w = canvas.clientWidth || (canvas.parentNode ? canvas.parentNode.clientWidth : 320);
        var h = canvas.clientHeight || Math.round(w * 0.72);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        var ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        return { ctx: ctx, w: w, h: h };
    }

    function font(px, weight) {
        return (weight || "400") + " " + px + "px " + FONT_FAMILY;
    }

    function niceMax(v) {
        if (v <= 5) return 5;
        var m = Math.pow(10, Math.floor(Math.log10(v)));
        return Math.ceil(v / m) * m;
    }

    /* ---------- 环形图 ---------- */
    function donut(canvas, legendEl, items, centerLabel) {
        var s = setup(canvas);
        var ctx = s.ctx, w = s.w, h = s.h;
        var cx = w / 2, cy = h / 2;
        var outer = Math.min(w, h) / 2 - 14;
        var inner = outer * 0.6;
        var total = items.reduce(function (a, b) { return a + b.value; }, 0) || 1;

        var start = -Math.PI / 2;
        items.forEach(function (it, i) {
            var angle = (it.value / total) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(cx, cy, outer, start, start + angle);
            ctx.arc(cx, cy, inner, start + angle, start, true);
            ctx.closePath();
            ctx.fillStyle = it.color || PALETTE[i % PALETTE.length];
            ctx.fill();
            start += angle;
        });

        // 中心文字
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#b83b26";
        ctx.font = font(Math.round(outer * 0.34), "800");
        ctx.fillText(String(total), cx, cy - 10);
        ctx.fillStyle = "#706b5e";
        ctx.font = font(12);
        ctx.fillText(centerLabel || "份", cx, cy + 16);

        // 图例
        if (legendEl) {
            legendEl.innerHTML = "";
            items.forEach(function (it, i) {
                var row = document.createElement("div");
                row.className = "legend-item";
                var dot = document.createElement("span");
                dot.className = "legend-dot";
                dot.style.background = it.color || PALETTE[i % PALETTE.length];
                var lab = document.createElement("span");
                lab.textContent = it.label + " · " + it.value;
                row.appendChild(dot);
                row.appendChild(lab);
                legendEl.appendChild(row);
            });
        }
    }

    /* ---------- 柱状图 ---------- */
    function bar(canvas, labels, values, opts) {
        opts = opts || {};
        var s = setup(canvas);
        var ctx = s.ctx, w = s.w, h = s.h;
        var padL = 36, padR = 16, padT = 28, padB = 42;
        var max = niceMax(Math.max.apply(null, values.concat([1])));
        var plotH = h - padT - padB;
        var baseY = h - padB;
        var bw = (w - padL - padR) / labels.length;

        // 网格线与刻度
        ctx.font = font(11);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        for (var g = 0; g <= 4; g++) {
            var gy = baseY - plotH * g / 4;
            var gv = Math.round(max * g / 4 * 10) / 10;
            ctx.beginPath();
            ctx.moveTo(padL, gy);
            ctx.lineTo(w - padR, gy);
            ctx.strokeStyle = "#c9c2a8";
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = "#706b5e";
            ctx.fillText(String(gv), padL - 6, gy);
        }

        // 柱子
        labels.forEach(function (lab, i) {
            var bh = plotH * values[i] / max;
            var x = padL + bw * i + bw * 0.2;
            var y = baseY - bh;
            var grad = ctx.createLinearGradient(0, y, 0, baseY);
            grad.addColorStop(0, opts.colorTop || "#b83b26");
            grad.addColorStop(1, opts.colorBottom || "#7a2c1a");
            ctx.fillStyle = grad;
            ctx.beginPath();
            if (ctx.roundRect) {
                ctx.roundRect(x, y, bw * 0.6, bh, [3, 3, 0, 0]);
            } else {
                ctx.rect(x, y, bw * 0.6, bh);
            }
            ctx.fill();

            // 数值
            ctx.fillStyle = "#b83b26";
            ctx.font = font(12, "700");
            ctx.textAlign = "center";
            ctx.fillText(String(values[i]), x + bw * 0.3, y - 7);

            // 底部标签
            ctx.fillStyle = "#706b5e";
            ctx.font = font(11);
            ctx.fillText(lab, x + bw * 0.3, baseY + 18);
        });
    }

    /* ---------- 横向条形图 ---------- */
    function hbar(canvas, items) {
        var s = setup(canvas);
        var ctx = s.ctx, w = s.w, h = s.h;
        var padT = 12, padB = 8;
        var labelW = 100;
        var max = niceMax(Math.max.apply(null, items.map(function (it) { return it.value; }).concat([1])));
        var rowH = (h - padT - padB) / items.length;
        var barX = labelW + 12;
        var barW = w - barX - 48;
        var barH = Math.min(rowH * 0.52, 22);

        ctx.textBaseline = "middle";
        items.forEach(function (it, i) {
            var cy = padT + rowH * i + rowH / 2;
            var bw = barW * it.value / max;

            // 标签
            ctx.fillStyle = "#2b2b2a";
            ctx.font = font(12);
            ctx.textAlign = "right";
            ctx.fillText(it.label, labelW - 8, cy);

            // 轨道
            ctx.fillStyle = "#dad4bc";
            ctx.fillRect(barX, cy - barH / 2, barW, barH);

            // 数据条
            ctx.fillStyle = it.color || PALETTE[i % PALETTE.length];
            ctx.fillRect(barX, cy - barH / 2, Math.max(bw, barH), barH);

            // 数值
            ctx.fillStyle = "#b83b26";
            ctx.font = font(12, "700");
            ctx.textAlign = "left";
            ctx.fillText(String(it.value), barX + Math.max(bw, barH) + 8, cy);
        });
    }

    /* ---------- 雷达图 ---------- */
    function radar(canvas, labels, values, opts) {
        opts = opts || {};
        var s = setup(canvas);
        var ctx = s.ctx, w = s.w, h = s.h;
        var cx = w / 2, cy = h / 2;
        var R = Math.min(w, h) / 2 - 38;
        var n = labels.length;
        var max = opts.max || 100;

        function pt(i, r) {
            var a = -Math.PI / 2 + i * Math.PI * 2 / n;
            return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
        }

        // 网格环
        for (var g = 1; g <= 4; g++) {
            ctx.beginPath();
            for (var i = 0; i <= n; i++) {
                var p = pt(i % n, R * g / 4);
                if (i === 0) ctx.moveTo(p[0], p[1]);
                else ctx.lineTo(p[0], p[1]);
            }
            ctx.closePath();
            ctx.strokeStyle = "#c9c2a8";
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // 轴线
        for (var j = 0; j < n; j++) {
            var p2 = pt(j, R);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(p2[0], p2[1]);
            ctx.strokeStyle = "#c9c2a8";
            ctx.stroke();
        }

        // 数据多边形
        ctx.beginPath();
        for (var k = 0; k < n; k++) {
            var d = pt(k, R * Math.min(values[k] / max, 1));
            if (k === 0) ctx.moveTo(d[0], d[1]);
            else ctx.lineTo(d[0], d[1]);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(184, 59, 38, 0.18)";
        ctx.fill();
        ctx.strokeStyle = "#b83b26";
        ctx.lineWidth = 2;
        ctx.stroke();

        // 数据点
        ctx.fillStyle = "#8a6d3b";
        for (var m = 0; m < n; m++) {
            var dp = pt(m, R * Math.min(values[m] / max, 1));
            ctx.beginPath();
            ctx.arc(dp[0], dp[1], 3.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // 轴标签
        ctx.fillStyle = "#706b5e";
        ctx.font = font(12);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (var l = 0; l < n; l++) {
            var lp = pt(l, R + 22);
            ctx.fillText(labels[l], lp[0], lp[1]);
        }
    }

    /* ---------- 证书文件名分类 ---------- */
    function classify(name) {
        var level = "其他";
        if (/国家级/.test(name)) level = "国家级";
        else if (/省部级/.test(name)) level = "省部级";
        else if (/校级/.test(name)) level = "校级";
        else if (/院级/.test(name)) level = "院级";
        else if (/社区级|街道级|社区/.test(name)) level = "社区级";

        var type = "其他";
        if (/星级志愿者|优秀共青团干部|奖学金|第二课堂|青马|马克思主义/.test(name)) {
            type = "综合荣誉";
        } else if (/协议|证明/.test(name)) {
            type = "协议证明";
        } else if (/三下乡|社会实践|实践团|暑期/.test(name)) {
            type = "社会实践";
        } else if (/志愿者|志愿|气象|管道|公益|嘉许|最佳合伙人/.test(name)) {
            type = "志愿服务与公益";
        } else if (/数学建模|挑战杯|创新大赛|三创|电子商务|航空航天|无人机/.test(name)) {
            type = "学科竞赛";
        } else if (/科研|算法|研究/.test(name)) {
            type = "科研项目";
        } else if (/聘书/.test(name)) {
            type = "学生工作";
        }

        var m = name.match(/20\d{2}/);
        return { level: level, type: type, year: m ? m[0] : null };
    }

    /* ---------- 汇总统计 ---------- */
    function summarize() {
        var files = window.CERT_FILES || [];
        var levelCount = {}, typeCount = {}, yearCount = {};
        files.forEach(function (n) {
            var c = classify(n);
            levelCount[c.level] = (levelCount[c.level] || 0) + 1;
            typeCount[c.type] = (typeCount[c.type] || 0) + 1;
            if (c.year) yearCount[c.year] = (yearCount[c.year] || 0) + 1;
        });
        return { files: files, total: files.length, levelCount: levelCount, typeCount: typeCount, yearCount: yearCount };
    }

    /* ---------- 页面渲染 ---------- */
    function setText(id, text) {
        var el = document.getElementById(id);
        if (el) el.textContent = String(text);
    }

    function levelItemsOf(data) {
        return ["国家级", "省部级", "校级", "院级", "社区级", "协议证明"]
            .filter(function (k) { return data.levelCount[k]; })
            .map(function (k) { return { label: k, value: data.levelCount[k], color: LEVEL_COLORS[k] }; });
    }

    function typeItemsOf(data) {
        return ["学科竞赛", "志愿服务与公益", "综合荣誉", "社会实践", "协议证明", "科研项目", "学生工作"]
            .filter(function (k) { return data.typeCount[k]; })
            .map(function (k) { return { label: k, value: data.typeCount[k], color: TYPE_COLORS[k] }; });
    }

    function renderAnalysis() {
        var data = summarize();

        // 统计卡
        setText("statTotal", data.total);
        setText("statTotalCard", data.total);
        setText("coverTotal", data.total);
        setText("insightTotal", data.total);
        setText("statNational", data.levelCount["国家级"] || 0);
        setText("statContest", data.typeCount["学科竞赛"] || 0);
        setText("statVolunteer", data.typeCount["志愿服务与公益"] || 0);

        // 为统计数字标注目标值，供 main.js 滚动计数动画读取
        ["statTotalCard", "statNational", "statContest", "statVolunteer"].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.setAttribute("data-count", el.textContent);
        });

        if (data.total === 0) {
            var hint = document.getElementById("chartHint");
            if (hint) hint.style.display = "block";
            return;
        }

        // 绘制
        donut(document.getElementById("chartDonut"), document.getElementById("legendDonut"), levelItemsOf(data), "份证书");
        hbar(document.getElementById("chartTypes"), typeItemsOf(data));
        bar(document.getElementById("chartYears"), ["2023", "2024", "2025", "2026"],
            ["2023", "2024", "2025", "2026"].map(function (y) { return data.yearCount[y] || 0; }),
            { colorTop: "#b83b26", colorBottom: "#7a2c1a" });
        radar(document.getElementById("chartRadar"),
            ["Python / 数据分析", "机器学习 / 挖掘", "SQL / 数据库", "数学建模", "组织管理", "团队协作"],
            [90, 85, 80, 90, 88, 92], { max: 100 });

        // 说明文字
        var yearNote = document.getElementById("yearNote");
        if (yearNote) {
            var withYear = ["2023", "2024", "2025", "2026"].reduce(function (a, y) { return a + (data.yearCount[y] || 0); }, 0);
            yearNote.textContent = "按文件名标注年份统计：2023 年 " + (data.yearCount["2023"] || 0) +
                " 份、2024 年 " + (data.yearCount["2024"] || 0) +
                " 份、2025 年 " + (data.yearCount["2025"] || 0) +
                " 份、2026 年 " + (data.yearCount["2026"] || 0) +
                " 份；另有 " + (data.total - withYear) + " 份未标注年份。";
        }
    }

    /* ---------- 重绘（响应窗口/容器尺寸变化） ---------- */
    var drawFns = [];
    function register(fn) { drawFns.push(fn); }

    function redrawAll() {
        drawFns.forEach(function (fn) {
            try { fn(); } catch (e) { /* 忽略单个图表错误 */ }
        });
    }

    var resizeTimer = null;
    window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(redrawAll, 150);
    });

    /* ---------- 启动 ---------- */
    document.addEventListener("DOMContentLoaded", function () {
        // 仅当页面存在图表容器时执行
        if (!document.getElementById("chartDonut")) return;

        register(function () {
            var data = summarize();
            if (data.total === 0) return;
            donut(document.getElementById("chartDonut"), document.getElementById("legendDonut"), levelItemsOf(data), "份证书");
        });
        register(function () {
            var data = summarize();
            if (data.total === 0) return;
            hbar(document.getElementById("chartTypes"), typeItemsOf(data));
        });
        register(function () {
            var data = summarize();
            if (data.total === 0) return;
            var years = ["2023", "2024", "2025", "2026"];
            bar(document.getElementById("chartYears"), years,
                years.map(function (y) { return data.yearCount[y] || 0; }),
                { colorTop: "#b83b26", colorBottom: "#7a2c1a" });
        });
        register(function () {
            radar(document.getElementById("chartRadar"),
                ["Python / 数据分析", "机器学习 / 挖掘", "SQL / 数据库", "数学建模", "组织管理", "团队协作"],
                [90, 85, 80, 90, 88, 92], { max: 100 });
        });

        // 首次渲染（等布局完成）
        setTimeout(renderAnalysis, 60);
    });
})();
