/* =========================================================
   李认个人主页 - main.js（杂志风格版）
   功能：
   1. 页面淡入动画
   2. 自动加载 images/ 证书图片（jpg/png）
   3. 自动加载 docs/ Word 文档（.docx）并提供下载
   4. 图片灯箱预览
   5. 滚动渐显动画（IntersectionObserver）
   6. 页脚年份 + 联系方式填充
   ========================================================= */

(function () {
    "use strict";

    /* ---------- 配置区（可自行修改） ---------- */
    var CONFIG = {
        imagesDir: "images/",          // 证书图片目录
        docsDir: "docs/",              // Word 文档目录
        email: "liren@example.ynnu.edu.cn", // 联系方式：邮箱（请替换）
        github: "https://github.com/yourname" // 联系方式：GitHub（请替换）
    };

    var $ = function (sel) {
        return document.querySelector(sel);
    };
    var $$ = function (sel) {
        return Array.prototype.slice.call(document.querySelectorAll(sel));
    };

    /* =========================================================
       1. 页面淡入动画
       ========================================================= */
    function initPageFade() {
        function show() {
            document.body.classList.add("loaded");
        }
        window.addEventListener("load", show);
        if (document.readyState === "complete") {
            show();
        }
    }

    /* =========================================================
       2. 自动加载 images/ 证书图片
       优先使用 js/manifest.js 生成的 window.CERT_FILES 清单
       （该清单与 images/ 文件夹实际内容同步）；
       若清单不存在，则回退为探测一组候选文件名。
       ========================================================= */
    function loadCertificates() {
        var grid = $("#certGrid");
        if (!grid) return; // 非证书页面不执行

        grid.innerHTML = '<p class="loading-hint">正在扫描证书图片……</p>';

        // 方式一：使用 manifest.js 生成的文件清单（推荐）
        if (window.CERT_FILES && window.CERT_FILES.length) {
            renderCertificates(grid, window.CERT_FILES);
            return;
        }

        // 方式二：浏览器无法直接“列出目录”，回退探测候选文件名。
        var CERT_NAMES = [
            "证书1.jpg", "证书1.png", "证书1.jpeg",
            "证书2.jpg", "证书2.png", "证书2.jpeg",
            "证书3.jpg", "证书3.png", "证书3.jpeg",
            "证书4.jpg", "证书4.png", "证书4.jpeg",
            "证书5.jpg", "证书5.png", "证书5.jpeg",
            "证书6.jpg", "证书6.png", "证书6.jpeg"
        ];

        var found = [];
        var pending = CERT_NAMES.length;

        if (pending === 0) {
            grid.innerHTML = '<p class="empty-hint">images/ 文件夹中没有找到证书图片。</p>';
            return;
        }

        CERT_NAMES.forEach(function (name) {
            var img = new Image();
            img.onload = function () {
                found.push(name);
                if (--pending === 0) {
                    renderCertificates(grid, found);
                }
            };
            img.onerror = function () {
                if (--pending === 0) {
                    renderCertificates(grid, found);
                }
            };
            img.src = CONFIG.imagesDir + encodeURIComponent(name);
        });
    }

    function renderCertificates(grid, names) {
        if (names.length === 0) {
            grid.innerHTML =
                '<p class="empty-hint">未在 images/ 文件夹中发现证书图片。' +
                '请将 jpg/png 格式的证书图片放入 images/ 文件夹，' +
                '并重新生成 js/manifest.js 后刷新页面。</p>';
            return;
        }

        grid.innerHTML = "";
        names.forEach(function (name) {
            var card = document.createElement("div");
            card.className = "cert-card fade-in";
            card.setAttribute("tabindex", "0");
            card.setAttribute("role", "button");
            card.setAttribute("aria-label", "预览证书：" + name);

            var thumb = document.createElement("div");
            thumb.className = "cert-thumb";

            var img = document.createElement("img");
            img.src = CONFIG.imagesDir + encodeURIComponent(name);
            img.alt = "证书：" + name;
            img.loading = "lazy";

            var info = document.createElement("div");
            info.className = "cert-info";

            var nameEl = document.createElement("p");
            nameEl.className = "cert-name";
            nameEl.textContent = name;

            var meta = document.createElement("p");
            meta.className = "cert-meta";
            meta.textContent = "点击查看大图";

            thumb.appendChild(img);
            info.appendChild(nameEl);
            info.appendChild(meta);
            card.appendChild(thumb);
            card.appendChild(info);

            card.addEventListener("click", function () {
                openLightbox(img.src, name);
            });
            card.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openLightbox(img.src, name);
                }
            });

            grid.appendChild(card);
        });
    }

    /* =========================================================
       3. 自动加载 docs/ Word 文档（.docx）
       优先使用 js/manifest.js 生成的 window.DOC_FILES 清单；
       若清单不存在，则依次尝试：
       a) 读取 docs/manifest.json（若存在）；
       b) 探测一组候选文件名（DOC_NAMES）。
       ========================================================= */
    function loadDocuments() {
        var grid = $("#docGrid");
        if (!grid) return; // 非证书页面不执行

        grid.innerHTML = '<p class="loading-hint">正在扫描 Word 文档……</p>';

        // 方式一：使用 manifest.js 生成的文件清单（推荐）
        if (window.DOC_FILES && window.DOC_FILES.length) {
            renderDocuments(grid, window.DOC_FILES);
            return;
        }

        // 方式二：尝试读取 docs/manifest.json（若存在）
        fetch(CONFIG.docsDir + "manifest.json")
            .then(function (res) {
                if (!res.ok) throw new Error("no manifest");
                return res.json();
            })
            .then(function (manifest) {
                var files = (manifest && manifest.files) || [];
                renderDocuments(grid, files);
            })
            .catch(function () {
                // 方式三：探测候选文件名
                var DOC_NAMES = [
                    "个人简历.docx",
                    "获奖材料.docx",
                    "证明材料.docx",
                    "自我介绍.docx",
                    "证书汇总.docx",
                    "文档1.docx",
                    "文档2.docx",
                    "文档3.docx",
                    "文档4.docx",
                    "文档5.docx"
                ];
                var found = [];
                var pending = DOC_NAMES.length;

                if (pending === 0) {
                    grid.innerHTML = '<p class="empty-hint">docs/ 文件夹中没有找到 Word 文档。</p>';
                    return;
                }

                DOC_NAMES.forEach(function (name) {
                    var xhr = new XMLHttpRequest();
                    xhr.open("GET", CONFIG.docsDir + encodeURIComponent(name), true);
                    xhr.onload = function () {
                        if (xhr.status === 200 || xhr.status === 0) {
                            found.push(name);
                        }
                        if (--pending === 0) {
                            renderDocuments(grid, found);
                        }
                    };
                    xhr.onerror = function () {
                        if (--pending === 0) {
                            renderDocuments(grid, found);
                        }
                    };
                    xhr.send();
                });
            });
    }

    function renderDocuments(grid, names) {
        if (names.length === 0) {
            grid.innerHTML =
                '<p class="empty-hint">未在 docs/ 文件夹中发现 Word 文档。' +
                '请将 .docx 文档放入 docs/ 文件夹并重新生成 js/manifest.js，' +
                '或创建 docs/manifest.json（格式：{"files": ["文件1.docx", ...]}）后刷新页面。</p>';
            return;
        }

        grid.innerHTML = "";
        names.forEach(function (name) {
            var card = document.createElement("div");
            card.className = "doc-card fade-in";

            var icon = document.createElement("div");
            icon.className = "doc-icon";
            icon.textContent = "DOC";

            var body = document.createElement("div");
            body.className = "doc-body";

            var nameEl = document.createElement("p");
            nameEl.className = "doc-name";
            nameEl.textContent = name;

            var meta = document.createElement("p");
            meta.className = "doc-meta";
            meta.textContent = "Word 文档 · 点击下载";

            var link = document.createElement("a");
            link.className = "doc-download";
            link.href = CONFIG.docsDir + encodeURIComponent(name);
            link.download = name;
            link.textContent = "下载";

            body.appendChild(nameEl);
            body.appendChild(meta);
            card.appendChild(icon);
            card.appendChild(body);
            card.appendChild(link);
            grid.appendChild(card);
        });
    }

    /* =========================================================
       4. 图片灯箱
       ========================================================= */
    function initLightbox() {
        var lightbox = $("#lightbox");
        var closeBtn = $("#lightboxClose");
        if (!lightbox || !closeBtn) return;

        function close() {
            lightbox.classList.remove("show");
            lightbox.setAttribute("aria-hidden", "true");
        }

        closeBtn.addEventListener("click", close);
        lightbox.addEventListener("click", function (e) {
            if (e.target === lightbox) close();
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") close();
        });
    }

    function openLightbox(src, name) {
        var lightbox = $("#lightbox");
        var lightboxImg = $("#lightboxImg");
        if (!lightbox || !lightboxImg) return;
        lightboxImg.src = src;
        lightboxImg.alt = name || "证书大图";
        lightbox.classList.add("show");
        lightbox.setAttribute("aria-hidden", "false");
    }

    /* =========================================================
       4.5 证书轮播（横向无缝循环滚动）
       ========================================================= */
    function initCarousels() {
        $$(".carousel").forEach(function (root) {
            buildCarousel(root);
        });
    }

    function buildCarousel(root) {
        var files = window.CERT_FILES || [];
        var track = root.querySelector(".carousel-track");
        if (!track) return;

        if (files.length === 0) {
            root.style.display = "none";
            return;
        }

        var speed = root.getAttribute("data-speed") || "42";

        // 生成一组证书（缩略卡片 + 文件名）
        function renderGroup() {
            var group = document.createElement("div");
            group.className = "marquee-group";
            files.forEach(function (name) {
                var slide = document.createElement("div");
                slide.className = "carousel-slide";
                slide.setAttribute("role", "button");
                slide.setAttribute("aria-label", "预览证书：" + name);

                var img = document.createElement("img");
                img.src = CONFIG.imagesDir + encodeURIComponent(name);
                img.alt = "证书：" + name;
                img.loading = "lazy";

                var cap = document.createElement("div");
                cap.className = "slide-caption";
                cap.textContent = name;

                slide.appendChild(img);
                slide.appendChild(cap);
                slide.addEventListener("click", function () {
                    openLightbox(img.src, name);
                });
                group.appendChild(slide);
            });
            return group;
        }

        // 渲染两份完全相同的分组，通过 -50% 位移实现无缝循环
        track.innerHTML = "";
        track.appendChild(renderGroup());
        track.appendChild(renderGroup());
        track.style.animationDuration = speed + "s";
    }

    /* =========================================================
       4.6 目录条目滚动渐显（错落浮现）
       ========================================================= */
    function prepareReveals() {
        $$(".catalog-item").forEach(function (el, i) {
            el.classList.add("fade-in");
            el.style.transitionDelay = Math.min(i, 5) * 70 + "ms";
        });
    }

    /* =========================================================
       4.7 统计数字滚动计数
       ========================================================= */
    function initCountUp() {
        var els = $$(".stat-num[data-count]");
        if (els.length === 0) return;

        if (!("IntersectionObserver" in window)) {
            els.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                var target = parseInt(el.getAttribute("data-count"), 10) || 0;
                animateNumber(el, target, 1000);
                observer.unobserve(el);
            });
        }, { threshold: 0.4 });

        els.forEach(function (el) { observer.observe(el); });
    }

    function animateNumber(el, target, duration) {
        var start = performance.now();
        function step(now) {
            var p = Math.min((now - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);
            el.textContent = String(Math.round(target * eased));
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    /* =========================================================
       5. 滚动渐显动画（IntersectionObserver）
       ========================================================= */
    function initFadeInOnScroll() {
        var targets = $$(".fade-in:not(.visible)");
        if (targets.length === 0) return;

        if (!("IntersectionObserver" in window)) {
            targets.forEach(function (el) { el.classList.add("visible"); });
            return;
        }

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        targets.forEach(function (el) {
            observer.observe(el);
        });
    }

    /* =========================================================
       6. 页脚年份 + 联系方式
       ========================================================= */
    function initFooterAndContact() {
        var yearEl = $("#year");
        if (yearEl) yearEl.textContent = new Date().getFullYear();

        var emailEl = $("#contactEmail");
        if (emailEl) {
            emailEl.innerHTML = '<a href="mailto:' + CONFIG.email + '">' + CONFIG.email + "</a>";
        }

        var githubEl = $("#contactGithub");
        if (githubEl) {
            githubEl.innerHTML =
                '<a href="' + CONFIG.github + '" target="_blank" rel="noopener">' +
                CONFIG.github.replace(/^https?:\/\//, "") + "</a>";
        }
    }

    /* =========================================================
       启动
       ========================================================= */
    document.addEventListener("DOMContentLoaded", function () {
        initPageFade();
        initLightbox();
        loadCertificates();
        loadDocuments();
        initFooterAndContact();
        prepareReveals();
        initCarousels();
        // 证书/文档渲染、统计填充完成后执行渐显观察与数字滚动
        setTimeout(function () {
            initCountUp();
            initFadeInOnScroll();
        }, 400);
    });
})();
