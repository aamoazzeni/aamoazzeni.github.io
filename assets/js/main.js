/* ==========================================================================
   Ali Asghar Moazzeni — Shared Client Scripts
   Zero external dependencies: Theme Switcher, Accessible Mobile Menu,
   Scroll Reveal, Interactive 3-Pillar Convergence Diagram, Citations,
   Tabs, 6x6 Comedy Matrix, Catalog Filter, and Gallery Lightbox
   Bilingual & RTL-aware (English / Persian via <html lang="fa" dir="rtl">)
   ========================================================================== */

(function () {
    "use strict";

    var root = document.documentElement;
    root.classList.add("js-ready");

    var langAttr = (root.getAttribute("lang") || "en").toLowerCase();
    var isFa = langAttr.indexOf("fa") === 0;
    var isRtl = root.getAttribute("dir") === "rtl" || isFa;

    var nextArrowKey = isRtl ? "ArrowLeft" : "ArrowRight";
    var prevArrowKey = isRtl ? "ArrowRight" : "ArrowLeft";

    function toFaDigits(value) {
        var digits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
        return String(value).replace(/\d/g, function (d) {
            return digits[Number(d)];
        });
    }

    /* ----------------------------------------------------------------------
       1. Theme Switcher (Light / Dark Mode with localStorage persistence)
       ---------------------------------------------------------------------- */
    var THEME_KEY = "moazzeni-theme";
    var themeToggleBtn = document.getElementById("theme-toggle");

    function applyTheme(theme) {
        var resolved = theme === "light" ? "light" : "dark";
        root.setAttribute("data-theme", resolved);
        if (themeToggleBtn) {
            var labelText;
            if (isFa) {
                labelText = resolved === "dark" ? "تغییر به حالت روشن" : "تغییر به حالت تیره";
            } else {
                var nextMode = resolved === "dark" ? "light" : "dark";
                labelText = "Switch to " + nextMode + " mode";
            }
            themeToggleBtn.setAttribute("aria-label", labelText);
            themeToggleBtn.setAttribute("title", labelText);
            themeToggleBtn.setAttribute("aria-pressed", resolved === "light" ? "true" : "false");
        }
    }

    var currentTheme = root.getAttribute("data-theme") || "dark";
    applyTheme(currentTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", function () {
            var active = root.getAttribute("data-theme") === "light" ? "light" : "dark";
            var next = active === "dark" ? "light" : "dark";
            applyTheme(next);
            try {
                localStorage.setItem(THEME_KEY, next);
            } catch (e) {
                /* Ignore storage restrictions */
            }
        });
    }

    /* ----------------------------------------------------------------------
       2. Accessible Mobile Navigation Drawer
       ---------------------------------------------------------------------- */
    var mobileBtn = document.getElementById("mobile-menu-btn");
    var mobileDrawer = document.getElementById("mobile-menu");

    if (mobileBtn && mobileDrawer) {
        mobileBtn.addEventListener("click", function () {
            var isOpen = mobileDrawer.classList.toggle("is-open");
            mobileBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });

        mobileDrawer.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                mobileDrawer.classList.remove("is-open");
                mobileBtn.setAttribute("aria-expanded", "false");
            });
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
                mobileDrawer.classList.remove("is-open");
                mobileBtn.setAttribute("aria-expanded", "false");
                mobileBtn.focus();
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. Interactive 3-Pillar Convergence Diagram (Overview Page)
       ---------------------------------------------------------------------- */
    var diagramRoot = document.getElementById("convergence-diagram");
    if (diagramRoot) {
        var tabs = Array.prototype.slice.call(diagramRoot.querySelectorAll('[role="tab"]'));
        var panels = Array.prototype.slice.call(diagramRoot.querySelectorAll('[role="tabpanel"]'));
        var svgNodes = Array.prototype.slice.call(diagramRoot.querySelectorAll(".diagram-node"));

        function activateConvergence(targetKey, shouldFocusTab) {
            tabs.forEach(function (tab) {
                var isMatch = tab.getAttribute("data-target") === targetKey;
                tab.setAttribute("aria-selected", isMatch ? "true" : "false");
                tab.setAttribute("tabindex", isMatch ? "0" : "-1");
                if (isMatch && shouldFocusTab) {
                    tab.focus();
                }
            });

            panels.forEach(function (panel) {
                var isMatch = panel.getAttribute("data-panel") === targetKey;
                if (isMatch) {
                    panel.removeAttribute("hidden");
                } else {
                    panel.setAttribute("hidden", "");
                }
            });

            svgNodes.forEach(function (node) {
                var isMatch = node.getAttribute("data-target") === targetKey;
                node.classList.toggle("is-active", isMatch);
            });
        }

        tabs.forEach(function (tab, index) {
            tab.addEventListener("click", function () {
                activateConvergence(tab.getAttribute("data-target"), false);
            });

            tab.addEventListener("keydown", function (event) {
                var nextIndex = null;
                if (event.key === nextArrowKey || event.key === "ArrowDown") {
                    nextIndex = (index + 1) % tabs.length;
                } else if (event.key === prevArrowKey || event.key === "ArrowUp") {
                    nextIndex = (index - 1 + tabs.length) % tabs.length;
                } else if (event.key === "Home") {
                    nextIndex = 0;
                } else if (event.key === "End") {
                    nextIndex = tabs.length - 1;
                }
                if (nextIndex !== null) {
                    event.preventDefault();
                    activateConvergence(tabs[nextIndex].getAttribute("data-target"), true);
                }
            });
        });

        svgNodes.forEach(function (node) {
            node.addEventListener("click", function () {
                activateConvergence(node.getAttribute("data-target"), false);
            });
            node.addEventListener("keydown", function (event) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    activateConvergence(node.getAttribute("data-target"), false);
                }
            });
        });
    }

    /* ----------------------------------------------------------------------
       4. Interactive Citation Tabs & Copy-to-Clipboard (Research & CV Page)
       ---------------------------------------------------------------------- */
    var citationWidgets = Array.prototype.slice.call(
        document.querySelectorAll("[data-citation-widget]")
    );

    function copyTextToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            try {
                var ta = document.createElement("textarea");
                ta.value = text;
                ta.setAttribute("readonly", "");
                ta.style.position = "fixed";
                ta.style.top = "-9999px";
                document.body.appendChild(ta);
                ta.select();
                var ok = document.execCommand("copy");
                document.body.removeChild(ta);
                if (ok) {
                    resolve();
                } else {
                    reject(new Error("Copy command failed"));
                }
            } catch (err) {
                reject(err);
            }
        });
    }

    citationWidgets.forEach(function (widget) {
        var citeTabs = Array.prototype.slice.call(widget.querySelectorAll('[role="tab"]'));
        var citePanels = Array.prototype.slice.call(widget.querySelectorAll('[role="tabpanel"]'));
        var copyButtons = Array.prototype.slice.call(widget.querySelectorAll("[data-copy-format]"));
        var statusEl = widget.querySelector("[data-copy-status]");

        function activateCitationFormat(formatKey, shouldFocus) {
            citeTabs.forEach(function (tab) {
                var isMatch = tab.getAttribute("data-format") === formatKey;
                tab.setAttribute("aria-selected", isMatch ? "true" : "false");
                tab.setAttribute("tabindex", isMatch ? "0" : "-1");
                if (isMatch && shouldFocus) {
                    tab.focus();
                }
            });
            citePanels.forEach(function (panel) {
                var isMatch = panel.getAttribute("data-format-panel") === formatKey;
                if (isMatch) {
                    panel.removeAttribute("hidden");
                } else {
                    panel.setAttribute("hidden", "");
                }
            });
        }

        citeTabs.forEach(function (tab, index) {
            tab.addEventListener("click", function () {
                activateCitationFormat(tab.getAttribute("data-format"), false);
            });
            tab.addEventListener("keydown", function (event) {
                var nextIdx = null;
                if (event.key === nextArrowKey || event.key === "ArrowDown") {
                    nextIdx = (index + 1) % citeTabs.length;
                } else if (event.key === prevArrowKey || event.key === "ArrowUp") {
                    nextIdx = (index - 1 + citeTabs.length) % citeTabs.length;
                } else if (event.key === "Home") {
                    nextIdx = 0;
                } else if (event.key === "End") {
                    nextIdx = citeTabs.length - 1;
                }
                if (nextIdx !== null) {
                    event.preventDefault();
                    activateCitationFormat(citeTabs[nextIdx].getAttribute("data-format"), true);
                }
            });
        });

        copyButtons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                var fmt = btn.getAttribute("data-copy-format");
                var targetPanel = widget.querySelector('[data-format-panel="' + fmt + '"]');
                var codeEl = targetPanel ? targetPanel.querySelector("code") : null;
                if (!codeEl) return;

                activateCitationFormat(fmt, false);
                var textToCopy = codeEl.textContent.trim();

                copyTextToClipboard(textToCopy)
                    .then(function () {
                        btn.classList.add("is-copied");
                        var labelEl = btn.querySelector("[data-btn-label]");
                        var originalLabel = btn.getAttribute("data-original-label") || (labelEl ? labelEl.textContent : "");
                        if (!btn.getAttribute("data-original-label")) {
                            btn.setAttribute("data-original-label", originalLabel);
                        }
                        if (labelEl) {
                            labelEl.textContent = isFa ? "کپی شد!" : "Copied!";
                        }
                        if (statusEl) {
                            statusEl.textContent = isFa
                                ? "استناد " + fmt.toUpperCase() + " در حافظهٔ کلیپ‌بورد کپی شد."
                                : fmt.toUpperCase() + " citation copied to clipboard.";
                        }
                        window.setTimeout(function () {
                            btn.classList.remove("is-copied");
                            if (labelEl) {
                                labelEl.textContent = originalLabel;
                            }
                            if (statusEl) {
                                statusEl.textContent = "";
                            }
                        }, 2400);
                    })
                    .catch(function () {
                        if (statusEl) {
                            statusEl.textContent = isFa
                                ? "کپی خودکار انجام نشد. لطفاً متن را به‌صورت دستی انتخاب و کپی کنید."
                                : "Unable to copy automatically. Please select the text manually.";
                        }
                    });
            });
        });
    });

    /* ----------------------------------------------------------------------
       5. Accessible Tabbed Inspector Widget (AI & Systems Page)
       ---------------------------------------------------------------------- */
    var tabWidgets = Array.prototype.slice.call(
        document.querySelectorAll("[data-tabs-widget]")
    );

    tabWidgets.forEach(function (widget) {
        var widgetTabs = Array.prototype.slice.call(widget.querySelectorAll('[role="tab"]'));
        var widgetPanels = Array.prototype.slice.call(widget.querySelectorAll('[role="tabpanel"]'));

        function activateWidgetTab(targetKey, shouldFocus) {
            widgetTabs.forEach(function (tab) {
                var isMatch = tab.getAttribute("data-tab-target") === targetKey;
                tab.setAttribute("aria-selected", isMatch ? "true" : "false");
                tab.setAttribute("tabindex", isMatch ? "0" : "-1");
                if (isMatch && shouldFocus) {
                    tab.focus();
                }
            });

            widgetPanels.forEach(function (panel) {
                var isMatch = panel.getAttribute("data-tab-panel") === targetKey;
                if (isMatch) {
                    panel.removeAttribute("hidden");
                } else {
                    panel.setAttribute("hidden", "");
                }
            });
        }

        widgetTabs.forEach(function (tab, index) {
            tab.addEventListener("click", function () {
                activateWidgetTab(tab.getAttribute("data-tab-target"), false);
            });

            tab.addEventListener("keydown", function (event) {
                var nextIdx = null;
                if (event.key === nextArrowKey || event.key === "ArrowDown") {
                    nextIdx = (index + 1) % widgetTabs.length;
                } else if (event.key === prevArrowKey || event.key === "ArrowUp") {
                    nextIdx = (index - 1 + widgetTabs.length) % widgetTabs.length;
                } else if (event.key === "Home") {
                    nextIdx = 0;
                } else if (event.key === "End") {
                    nextIdx = widgetTabs.length - 1;
                }
                if (nextIdx !== null) {
                    event.preventDefault();
                    activateWidgetTab(widgetTabs[nextIdx].getAttribute("data-tab-target"), true);
                }
            });
        });
    });

    /* ----------------------------------------------------------------------
       6. Lightweight Scroll Reveal (Respects prefers-reduced-motion)
       ---------------------------------------------------------------------- */
    var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    var prefersReducedMotion =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (revealItems.length > 0) {
        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            revealItems.forEach(function (el) {
                el.classList.add("is-visible");
            });
        } else {
            var observer = new IntersectionObserver(
                function (entries, obs) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-visible");
                            obs.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
            );

            revealItems.forEach(function (el) {
                observer.observe(el);
            });
        }
    }

    /* ----------------------------------------------------------------------
       7. Interactive 6x6 Tanzanandegi Comedy Matrix (Bilingual EN / FA)
       ---------------------------------------------------------------------- */
    var matrixRootEn = document.getElementById("tanzanandegi-matrix-widget");
    var matrixRootFa = document.getElementById("tanzanandegi-matrix-widget-fa");
    var matrixRoot = matrixRootFa || matrixRootEn;

    if (matrixRoot) {
        var isFaMatrix = Boolean(matrixRootFa);
        var idSuffix = isFaMatrix ? "-fa" : "";

        function toFaNum(num) {
            return String(num).replace(/\d/g, function (d) {
                return "۰۱۲۳۴۵۶۷۸۹"[Number(d)];
            });
        }

        var matrixConfig = isFaMatrix
            ? {
                patternPrefix: "ابرالگو: ",
                layerPrefix: "لایهٔ کمدی: ",
                subLabel: function (n) {
                    return "زیرشاخه‌های سطح اول (" + toFaNum(n) + " شاخه)";
                },
                buildSummary: function (pInfo, lInfo) {
                    return (
                        "در این تقاطع، سازوکار ابرالگوی «" +
                        pInfo.name +
                        "» در لایهٔ «" +
                        lInfo.name +
                        "» فعال می‌شود. زیرشاخه‌های سطح اول این ابرالگو و دامنهٔ ساختاری این لایه در کارت‌های روبه‌رو قابل بررسی است."
                    );
                },
                badLuckTypes: [
                    "آسیب دیدن یا به دردسر افتادن",
                    "به‌وجود آمدن یک مانع طنزآمیز در زمانی که توقع داریم همه‌چیز درست شود",
                    "از بین رفتن شیء بسیار ارزشمند بالادستی توسط فرودست",
                    "ایجاد کردن دردسر به‌خاطر یک خصوصیت غیرعمد (مثل خروپف)"
                ],
                patterns: {
                    contrast: {
                        name: "تضاد",
                        role: "کنار هم قرار دادن، تبدیل یا تشبیه دو امر متضاد برای ایجاد تنش کمیک.",
                        subpatterns: [
                            "دو ویژگی یا حالت روحی انسانی (نظم و شلختگی، باهوش/بدبین و ساده‌لوح، مدرن و سنتی، دانشمند و جاهل، ناجی و خرابکار و…)",
                            "موقعیت مکانی یا زمانی در تقابل با ویژگی یا حالت روحی فرد (مثل پیرزن یا فرد شلخته در منطقهٔ نظامی، بچه به‌عنوان فرمانده، فردوسی در استودیوی رپ، فرد خسیس در جای گران و باکلاس)",
                            "درجهٔ اهمیت‌های متفاوت (خرابکاری کوچک پس از بزرگ یا بالعکس؛ تقابل دو سوژه با اهمیت بسیار متفاوت یا نقیضهٔ اثر فاخر ادبی)",
                            "حالت‌های جاری داستان و دیالوگ‌ها (چرخش از حرف احساسی به سوتی، احترام به بی‌احترامی، دلسوزی به فحش، حماسی/شجاعت به ترس یا اشتباه، غم/شادی به ضربهٔ فیزیکی و…)"
                        ]
                    },
                    exaggeration: {
                        name: "مبالغه",
                        role: "بزرگ‌نمایی ویژگی‌های منفی انسانی یا موقعیت‌های هیجانی فراتر از حد عادی.",
                        subpatterns: [
                            "مبالغه در صفات منفی انسانی (مثل تنبلی، خساست، سخت‌گیری، بی‌خیالی و…)",
                            "مشکلات هیجانی که در زندگی عادی رخ نمی‌دهد (مثل قرار گرفتن با یک حیوان وحشی در یک اتاق)"
                        ]
                    },
                    surprise: {
                        name: "غافلگیری",
                        role: "شکستن انتظار مخاطب از طریق چرخش‌های لفظی، ضایع شدن، بدشانسی یا پایان غافلگیرکننده.",
                        subpatterns: [
                            "تکنیک‌های لفظی (جناس، تغییر اصطلاحات رایج، کلمات من‌درآوردی عمدی/غیرعمدی و غلط املایی تابلوها، توصیف غیرمنتظره، زیگزاگ حالات متضاد در جمله، کلمات دست‌پایین)",
                            "ضایع شدن (زود پسرخاله شدن با فرد مهم یا عبوس، بیان حرف اشتباه و لو رفتن آنی، رهایی از مشکل کوچک و افتادن در مشکل بزرگ‌تر، قیافه گرفتن یا حماسی حرف زدن و ضایع شدن)",
                            "بدشانسی (شامل ۴ گونهٔ مشخص؛ تشریح‌شده در نمونهٔ ویدیویی درس ۰۶)",
                            "پایان غافلگیرکننده (افشای زاویهٔ اصلی داستان در پایان، تبدیل اتفاقی شخص یا شیء به امر بی‌ربط، نقض قوانین علمی، نابودی شخصیت اصلی همراه با بی‌تفاوتی یا نفهمیدن دیگران)"
                        ]
                    },
                    ignorance: {
                        name: "حماقت و تجاهل",
                        role: "ایجاد موقعیت کمیک از رهگذر ناآگاهی، کژفهمی، استدلال نامرتبط یا شکاف آگاهی میان مخاطب و شخصیت.",
                        subpatterns: [
                            "عادات عجیب شخصیت",
                            "ناتوانی در فهم یک موضوع ساده",
                            "خرابکاری به نیت کمک",
                            "تلاش بیهوده برای نجات از خطر",
                            "اهمیت دادن به موضوعات غیرمهم و بی‌توجهی به موضوعات مهم",
                            "بی‌ربطی استدلال به نتیجه‌گیری",
                            "نفهمیدن اصطلاحات رایج",
                            "نفهمیدن صحبت‌های اشاره‌ای (یواشکی)",
                            "خرابکاری‌ها، بهانه‌گیری‌ها، آبروریزی‌ها و تلفظ‌های اشتباه کودکان یا افراد مسن",
                            "خالی بستن یا ادای قهرمان‌ها را درآوردن",
                            "ترس از فناوری‌های جدید",
                            "مخاطب آگاه و شخصیت ناآگاه (حرف زدن پشت سر فرد حاضر، خرابکاری ناآگاهانه، نفهمیدن منظور طرف مقابل در حالی که مخاطب می‌فهمد)"
                        ]
                    },
                    norm: {
                        name: "هنجارشکنی",
                        role: "بر هم زدن قواعد، شأن اجتماعی، حریم‌ها یا آداب پذیرفته‌شده در چارچوب کمدی.",
                        subpatterns: [
                            "آبروریزی در جمع، خیابان یا بین افراد مهم (افشای غیبت، روابط، شکست‌ها، جرایم قضایی، کارهای خارج از شأن و سوتی‌های غیرعمد)",
                            "کارها، حرف‌ها یا صفات ناشایست و مواد چندش (دشنام یا کاربرد غیرتوهینی، رفتارها و صفات نامتعارف، و دسته‌های مواد چندش و ظروفشان)",
                            "استفاده از نقاط حساس بدن (مثل زخمی شدن باسن)",
                            "به بار آوردن یک خرابکاری بسیار بزرگ",
                            "شوخی با افراد یا مکان‌های مشهور یا صاحب قدرت (اسم بردن، استفاده از کاراکترشان در داستان، مبالغه در اشتباهاتشان، ورود طنزآمیز به حریمشان)"
                        ]
                    },
                    repetition: {
                        name: "تکرار",
                        role: "ساخت ریتم و انتظار کمیک از طریق بازگشت هدفمند یک عنصر کلامی، رفتاری یا داستانی.",
                        subpatterns: [
                            "تکیه‌کلام",
                            "تکرار یک کنش غیرعمد (مثل گام برداشتن پیاپی ماموت روی سنجاب و شنیدن فریاد او در هر گام)",
                            "تکرار یک اتفاق، سوژه و…"
                        ]
                    }
                },
                layers: {
                    plot: {
                        name: "طرح داستان",
                        role: "لایهٔ ساختاری روایت: پیاده شدن ابرالگو در گره‌افکنی، جریان رویدادها و گره‌گشایی داستان.",
                        components: []
                    },
                    setting: {
                        name: "مکان و زمان داستان",
                        role: "لایهٔ بستر مکانی و زمانی: به‌کارگیری لوکیشن، محیط و دورهٔ زمانی به‌عنوان بستر اجرای ابرالگو.",
                        components: []
                    },
                    characterization: {
                        name: "شخصیت‌پردازی",
                        role: "لایهٔ طراحی کاراکتر: پیاده‌سازی ابرالگو در اجزای سازندهٔ شخصیت.",
                        components: [
                            "اسم",
                            "ویژگی و عادت‌ها",
                            "علائق",
                            "زندگینامه",
                            "روابط او با دیگران"
                        ]
                    },
                    verbal: {
                        name: "شوخی‌های کلامی و تکیه‌کلام‌ها",
                        role: "لایهٔ زبان و دیالوگ: اجرای ابرالگو در گفت‌وگوها، بازی‌های کلامی و تکیه‌کلام‌ها.",
                        components: []
                    },
                    interstitials: {
                        name: "میانی‌ها",
                        role: "لایهٔ ضرباهنگ و فواصل: اجرای ابرالگو در بخش‌های میانی و گذارهای ریتمیک اثر.",
                        components: []
                    },
                    visuals: {
                        name: "طنز بصری",
                        role: "لایهٔ تصویر و نمایش دیداری: اجرای ابرالگو در عناصر بصری صحنه و شخصیت‌ها.",
                        components: [
                            "شکل",
                            "مکان‌ها",
                            "افراد و…"
                        ]
                    }
                }
            }
            : {
                patternPrefix: "Parent Pattern: ",
                layerPrefix: "Comedy Layer: ",
                subLabel: function (n) {
                    return "First-Level Sub-Patterns (" + n + ")";
                },
                buildSummary: function (pInfo, lInfo) {
                    return (
                        "At this intersection, the " +
                        pInfo.name +
                        " parent pattern operates through the " +
                        lInfo.name +
                        " layer. Inspect its first-level sub-patterns and the structural scope of this layer in the cards alongside."
                    );
                },
                badLuckTypes: [
                    "Getting hurt or falling into trouble",
                    "A comic obstacle emerging right when everything is expected to work out",
                    "A subordinate destroying an object highly valued by a superior",
                    "Causing trouble through an involuntary trait (such as snoring)"
                ],
                patterns: {
                    contrast: {
                        name: "Contrast",
                        role: "Juxtaposing, transforming, or equating two opposites to generate comic tension.",
                        subpatterns: [
                            "Two contrasting human traits or emotional states (orderly vs. messy, clever/cynical vs. naive, modern vs. traditional, scholar vs. fool, savior vs. saboteur, etc.)",
                            "Setting (time/place) clashing with a character's traits or mood (e.g., an elderly or messy person in a military zone, a child as commander/manager, Ferdowsi in a modern rap studio, a miser in a luxury venue)",
                            "Disparate levels of importance (minor mishap after a major disaster or vice versa; pairing high-stakes and trivial subjects, or parodying prestigious literature)",
                            "Shifting story/dialogue states (emotional talk → slip-up, respect → disrespect, sympathy → insult, heroic tone → fear/mistake, joy/grief → physical hit, etc.)"
                        ]
                    },
                    exaggeration: {
                        name: "Exaggeration",
                        role: "Amplifying negative human traits or high-stakes emotional problems beyond realistic bounds.",
                        subpatterns: [
                            "Exaggerating negative human traits (e.g., laziness, stinginess, strictness, carelessness)",
                            "High-tension problems unlikely in everyday life (e.g., being locked in a room with a wild animal)"
                        ]
                    },
                    surprise: {
                        name: "Surprise",
                        role: "Breaking audience expectations via verbal twists, public embarrassment, bad luck, or unexpected endings.",
                        subpatterns: [
                            "Verbal techniques (puns, altered idioms, intentional/unintentional coined words & sign typos, unexpected phrasing, zigzagging opposite tones, low-register comic words)",
                            "Getting deflated / embarrassed (getting overly familiar with a stern authority figure, making an immediately exposed mistake, celebrating escaping a small problem only to hit a bigger one, bragging/acting heroic then getting humbled)",
                            "Bad Luck (4 distinct comic types—featured in Lesson Sample 06)",
                            "Surprise ending (revealing the true angle/context at the end, accidental transformation into something unrelated, violating scientific laws like gravity, main character's demise met with indifference or obliviousness)"
                        ]
                    },
                    ignorance: {
                        name: "Ignorance / Absurdity",
                        role: "Generating humor through unawareness, literalism, flawed reasoning, or dramatic irony between audience and character.",
                        subpatterns: [
                            "Strange personal habits",
                            "Inability to grasp a simple matter",
                            "Causing damage while trying to help",
                            "Futile attempts to escape danger",
                            "Obsessing over trivial matters while ignoring crucial ones",
                            "Disconnect between reasoning and conclusion",
                            "Misunderstanding common idioms",
                            "Missing subtle hints or discreet speech",
                            "Mishaps, excuses, embarrassments, or mispronunciations by children or the elderly",
                            "Bluffing or pretending to be heroic",
                            "Fear of new technologies",
                            "Informed audience vs. unaware character (gossiping about someone right behind them, unknowing sabotage, missing subtext the audience catches)"
                        ]
                    },
                    norm: {
                        name: "Norm Violation",
                        role: "Playfully breaching social etiquette, status dignity, boundaries, or accepted norms within a comedic frame.",
                        subpatterns: [
                            "Public embarrassment among crowds or important people (exposed gossip, private relationships, failures, legal offenses, undignified acts, unintentional blunders)",
                            "Unseemly words, acts, traits, and gross-out elements (mild/non-abusive insults, taboo habits/appearances, and categories of disgusting materials/containers)",
                            "Targeting sensitive body areas (e.g., comic injury to the backside)",
                            "Causing a massive, catastrophic blunder",
                            "Satirizing famous or powerful people/places (name-dropping, using their persona in stories, exaggerating their mistakes, comic intrusion into their private sphere)"
                        ]
                    },
                    repetition: {
                        name: "Repetition",
                        role: "Building comic rhythm and anticipation through recurring verbal, behavioral, or narrative beats.",
                        subpatterns: [
                            "Catchphrases",
                            "Repetition of an unintentional action (e.g., a mammoth repeatedly stepping on a squirrel whose scream is heard with each step)",
                            "Repetition of an event, motif, or subject"
                        ]
                    }
                },
                layers: {
                    plot: {
                        name: "Plot",
                        role: "Narrative architecture layer: deploying parent patterns across story setup, events, and structural payoffs.",
                        components: []
                    },
                    setting: {
                        name: "Setting (Time & Place)",
                        role: "Spatial-temporal layer: using location, environment, and historical era as the ground for the pattern.",
                        components: []
                    },
                    characterization: {
                        name: "Characterization",
                        role: "Character-design layer: embedding parent patterns into the building blocks of a persona.",
                        components: [
                            "Name",
                            "Traits & habits",
                            "Interests",
                            "Biography",
                            "Relationships with others"
                        ]
                    },
                    verbal: {
                        name: "Verbal Humor & Catchphrases",
                        role: "Language and dialogue layer: expressing parent patterns through spoken lines, wordplay, and recurring catchphrases.",
                        components: []
                    },
                    interstitials: {
                        name: "Interstitials",
                        role: "Pacing and transition layer: applying parent patterns in cutaways, pauses, and rhythmic bridges.",
                        components: []
                    },
                    visuals: {
                        name: "Visual Humor",
                        role: "Visual storytelling layer: executing parent patterns through visual staging and imagery.",
                        components: [
                            "Shapes & form",
                            "Places",
                            "People & appearance"
                        ]
                    }
                }
            };

        var matrixCells = Array.prototype.slice.call(matrixRoot.querySelectorAll(".matrix-cell"));
        var rowBtns = Array.prototype.slice.call(matrixRoot.querySelectorAll(".matrix-row-btn"));
        var colBtns = Array.prototype.slice.call(matrixRoot.querySelectorAll(".matrix-col-btn"));

        var titleEl = document.getElementById("matrix-inspector-title" + idSuffix);
        var summaryEl = document.getElementById("matrix-inspector-summary" + idSuffix);
        var patternTitleEl = document.getElementById("matrix-pattern-heading" + idSuffix);
        var patternDescEl = document.getElementById("matrix-pattern-desc" + idSuffix);
        var subLabelEl = document.getElementById("matrix-subpatterns-label" + idSuffix);
        var subListEl = document.getElementById("matrix-subpatterns-list" + idSuffix);
        var layerTitleEl = document.getElementById("matrix-layer-heading" + idSuffix);
        var layerDescEl = document.getElementById("matrix-layer-desc" + idSuffix);
        var compWrapEl = document.getElementById("matrix-layer-components-wrap" + idSuffix);
        var compListEl = document.getElementById("matrix-layer-components" + idSuffix);
        var videoCalloutEl = document.getElementById("matrix-video-callout" + idSuffix);
        var badLuckListEl = document.getElementById("matrix-badluck-list" + idSuffix);

        if (badLuckListEl) {
            badLuckListEl.textContent = "";
            matrixConfig.badLuckTypes.forEach(function (item) {
                var li = document.createElement("li");
                li.textContent = item;
                badLuckListEl.appendChild(li);
            });
        }

        var activePattern = "surprise";
        var activeLayer = "plot";

        function updateMatrix(pKey, lKey) {
            var pInfo = matrixConfig.patterns[pKey];
            var lInfo = matrixConfig.layers[lKey];
            if (!pInfo || !lInfo) return;

            activePattern = pKey;
            activeLayer = lKey;

            matrixCells.forEach(function (cell) {
                var cp = cell.getAttribute("data-pattern");
                var cl = cell.getAttribute("data-layer");
                var isSelected = cp === pKey && cl === lKey;
                var isCross = (cp === pKey || cl === lKey) && !isSelected;
                cell.classList.toggle("is-selected", isSelected);
                cell.classList.toggle("is-crosshair", isCross);
                cell.setAttribute("aria-pressed", isSelected ? "true" : "false");
            });

            rowBtns.forEach(function (btn) {
                btn.classList.toggle("is-highlighted", btn.getAttribute("data-pattern") === pKey);
            });

            colBtns.forEach(function (btn) {
                btn.classList.toggle("is-highlighted", btn.getAttribute("data-layer") === lKey);
            });

            if (titleEl) {
                titleEl.textContent = pInfo.name + " \u00d7 " + lInfo.name;
            }
            if (summaryEl) {
                summaryEl.textContent = matrixConfig.buildSummary(pInfo, lInfo);
            }
            if (patternTitleEl) {
                patternTitleEl.textContent = matrixConfig.patternPrefix + pInfo.name;
            }
            if (patternDescEl) {
                patternDescEl.textContent = pInfo.role;
            }
            if (subLabelEl) {
                subLabelEl.textContent = matrixConfig.subLabel(pInfo.subpatterns.length);
            }
            if (subListEl) {
                subListEl.textContent = "";
                pInfo.subpatterns.forEach(function (subText) {
                    var li = document.createElement("li");
                    li.textContent = subText;
                    subListEl.appendChild(li);
                });
            }
            if (layerTitleEl) {
                layerTitleEl.textContent = matrixConfig.layerPrefix + lInfo.name;
            }
            if (layerDescEl) {
                layerDescEl.textContent = lInfo.role;
            }
            if (compWrapEl && compListEl) {
                compListEl.textContent = "";
                if (lInfo.components && lInfo.components.length > 0) {
                    lInfo.components.forEach(function (comp) {
                        var li = document.createElement("li");
                        li.textContent = comp;
                        compListEl.appendChild(li);
                    });
                    compWrapEl.removeAttribute("hidden");
                } else {
                    compWrapEl.setAttribute("hidden", "");
                }
            }
            if (videoCalloutEl) {
                if (pKey === "surprise") {
                    videoCalloutEl.removeAttribute("hidden");
                } else {
                    videoCalloutEl.setAttribute("hidden", "");
                }
            }
        }

        matrixCells.forEach(function (cell) {
            cell.addEventListener("click", function () {
                updateMatrix(cell.getAttribute("data-pattern"), cell.getAttribute("data-layer"));
            });
        });

        rowBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                updateMatrix(btn.getAttribute("data-pattern"), activeLayer);
            });
        });

        colBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                updateMatrix(activePattern, btn.getAttribute("data-layer"));
            });
        });

        updateMatrix(activePattern, activeLayer);
    }

    /* ----------------------------------------------------------------------
       8. Production Catalog Category Filter (Research-Creation Page)
       ---------------------------------------------------------------------- */
    var filterBar = document.querySelector("[data-catalog-filter]");
    if (filterBar) {
        var filterBtns = Array.prototype.slice.call(filterBar.querySelectorAll("[data-filter-target]"));
        var catalogGroups = Array.prototype.slice.call(document.querySelectorAll("[data-catalog-group]"));

        filterBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                var target = btn.getAttribute("data-filter-target");
                filterBtns.forEach(function (b) {
                    var active = b === btn;
                    b.classList.toggle("is-active", active);
                    b.setAttribute("aria-pressed", active ? "true" : "false");
                });
                catalogGroups.forEach(function (group) {
                    var match = target === "all" || group.getAttribute("data-catalog-group") === target;
                    if (match) {
                        group.removeAttribute("hidden");
                    } else {
                        group.setAttribute("hidden", "");
                    }
                });
            });
        });
    }

    /* ----------------------------------------------------------------------
       9. Accessible Visual Archive Lightbox (Research-Creation Page)
       ---------------------------------------------------------------------- */
    var lightboxEl = document.getElementById("gallery-lightbox");
    var galleryTriggers = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox-src]"));

    if (lightboxEl && galleryTriggers.length > 0) {
        var lbImg = document.getElementById("lightbox-img");
        var lbMeta = document.getElementById("lightbox-meta");
        var lbCaption = document.getElementById("lightbox-caption");
        var lbCounter = document.getElementById("lightbox-counter");
        var lbCloseBtn = document.getElementById("lightbox-close");
        var lbPrevBtn = document.getElementById("lightbox-prev");
        var lbNextBtn = document.getElementById("lightbox-next");

        var activeIndex = -1;
        var lastFocusedEl = null;

        function renderLightbox(index) {
            var total = galleryTriggers.length;
            activeIndex = (index + total) % total;
            var trigger = galleryTriggers[activeIndex];
            var src = trigger.getAttribute("data-lightbox-src") || "";
            var defaultAlt = isFa ? "نمای بزرگ‌تر تصویر آرشیوی" : "Enlarged archival image";
            var alt = trigger.getAttribute("data-lightbox-alt") || defaultAlt;
            var caption = trigger.getAttribute("data-lightbox-caption") || "";
            var meta = trigger.getAttribute("data-lightbox-meta") || "";

            if (lbImg) {
                lbImg.src = src;
                lbImg.alt = alt;
            }
            if (lbMeta) {
                lbMeta.textContent = meta;
            }
            if (lbCaption) {
                lbCaption.textContent = caption;
            }
            if (lbCounter) {
                lbCounter.textContent = isFa
                    ? "تصویر " + toFaDigits(activeIndex + 1) + " از " + toFaDigits(total)
                    : "Item " + (activeIndex + 1) + " of " + total;
            }
        }

        function openLightboxAt(index, opener) {
            lastFocusedEl = opener || document.activeElement;
            renderLightbox(index);
            lightboxEl.removeAttribute("hidden");
            document.body.style.overflow = "hidden";
            if (lbCloseBtn) {
                lbCloseBtn.focus();
            }
        }

        function closeLightbox() {
            if (lightboxEl.hasAttribute("hidden")) return;
            lightboxEl.setAttribute("hidden", "");
            document.body.style.overflow = "";
            if (lbImg) {
                lbImg.src = "";
            }
            if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
                lastFocusedEl.focus();
            }
        }

        galleryTriggers.forEach(function (trigger, idx) {
            trigger.addEventListener("click", function () {
                openLightboxAt(idx, trigger);
            });
        });

        if (lbCloseBtn) {
            lbCloseBtn.addEventListener("click", closeLightbox);
        }
        if (lbPrevBtn) {
            lbPrevBtn.addEventListener("click", function () {
                renderLightbox(activeIndex - 1);
            });
        }
        if (lbNextBtn) {
            lbNextBtn.addEventListener("click", function () {
                renderLightbox(activeIndex + 1);
            });
        }

        lightboxEl.addEventListener("click", function (event) {
            if (event.target === lightboxEl) {
                closeLightbox();
            }
        });

        document.addEventListener("keydown", function (event) {
            if (lightboxEl.hasAttribute("hidden")) return;
            if (event.key === "Escape") {
                closeLightbox();
            } else if (event.key === prevArrowKey) {
                event.preventDefault();
                renderLightbox(activeIndex - 1);
            } else if (event.key === nextArrowKey) {
                event.preventDefault();
                renderLightbox(activeIndex + 1);
            }
        });
    }
})();
