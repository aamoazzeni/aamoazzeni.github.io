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
       7. Interactive 6x6 Tanzanandegi Comedy Matrix (Research-Creation Page)
       ---------------------------------------------------------------------- */
    var matrixRoot = document.getElementById("tanzanandegi-matrix-widget");
    if (matrixRoot) {
        var matrixCatalog = {
            en: {
                patterns: {
                    contrast: {
                        name: "Contrast",
                        role: "Juxtaposes incompatible expectations, registers, scales, or social values so the tension resolves into comic release.",
                        note: "Forms a primary engine for social and historical irony across scripted series."
                    },
                    exaggeration: {
                        name: "Exaggeration",
                        role: "Amplifies a recognizable trait, consequence, or behavioral flaw past realistic thresholds until its underlying logic becomes comical.",
                        note: "Effective when anchored to an authentic everyday observation before escalating."
                    },
                    surprise: {
                        name: "Surprise",
                        role: "Establishes a predictable trajectory and abruptly pivots into an unexpected yet retroactively coherent outcome.",
                        note: "Branches into specific child patterns—such as the four comedic types of 'Bad Luck' demonstrated in Lesson Sample 06."
                    },
                    ignorance: {
                        name: "Ignorance / Absurdity",
                        role: "Generates humor from naive literalism, misplaced confidence, logical blind spots, or feigned unawareness.",
                        note: "Allows writers to expose flawed assumptions without resorting to didactic lecturing."
                    },
                    norm: {
                        name: "Norm Violation",
                        role: "Playfully disrupts social etiquette, institutional rituals, or genre conventions within a safe comedic frame.",
                        note: "Relies on shared cultural norms so the deviation is immediately legible to the audience."
                    },
                    repetition: {
                        name: "Repetition",
                        role: "Builds rhythmic anticipation through recurring beats, callbacks, and escalating variations (such as the comedic rule of three).",
                        note: "Creates structural cohesion across short-form digital episodes and multi-episode arcs."
                    }
                },
                layers: {
                    plot: {
                        name: "Plot",
                        role: "Macro-level narrative causality, premise setup, turning points, and structural payoffs across a scene or episode."
                    },
                    setting: {
                        name: "Setting",
                        role: "Spatial, temporal, and cultural context—where historical era, location, or environment actively participates in the joke."
                    },
                    characterization: {
                        name: "Characterization",
                        role: "Consistent flaws, obsessions, status gaps, and behavioral signatures embedded in the comedic persona or cast."
                    },
                    verbal: {
                        name: "Verbal Humor & Catchphrases",
                        role: "Dialogue timing, wordplay, tonal registers, rhetorical pivots, and recurring signature expressions."
                    },
                    interstitials: {
                        name: "Interstitials",
                        role: "Transitional beats, cutaway inserts, structural pauses, and pacing bridges that punctuate comedic rhythm."
                    },
                    visuals: {
                        name: "Visuals",
                        role: "Framing, graphic overlays, physical sight gags, animation timing, and expressive visual payoffs (contrasted with verbal humor in BimBak & Ooshmamaz)."
                    }
                },
                formatSummary: function (pInfo, lInfo) {
                    return (
                        "Applying the " +
                        pInfo.name +
                        " parent pattern at the " +
                        lInfo.name +
                        " layer channels comedic tension through this specific structural dimension. " +
                        pInfo.note
                    );
                },
                formatPatternHeading: function (pInfo) {
                    return "Parent Pattern: " + pInfo.name;
                },
                formatLayerHeading: function (lInfo) {
                    return "Comedy Layer: " + lInfo.name;
                }
            },
            fa: {
                patterns: {
                    contrast: {
                        name: "تضاد",
                        role: "انتظارها، لحن‌ها، مقیاس‌ها یا ارزش‌های اجتماعی ناسازگار را در کنار هم قرار می‌دهد تا تنش حاصل به رهایی کمیک بینجامد.",
                        note: "یکی از موتورهای اصلی طنز اجتماعی و تاریخی در مجموعه‌های نمایشی است."
                    },
                    exaggeration: {
                        name: "اغراق",
                        role: "یک ویژگی شناخته‌شده، پیامد یا نقص رفتاری را فراتر از مرز واقع‌گرایی برجسته می‌کند تا منطق پنهان آن کمیک شود.",
                        note: "زمانی بیشترین اثرگذاری را دارد که پیش از تشدید، بر یک مشاهدهٔ واقعی و روزمره استوار باشد."
                    },
                    surprise: {
                        name: "غافلگیری",
                        role: "مسیری قابل پیش‌بینی می‌سازد و به‌طور ناگهانی به نتیجه‌ای غیرمنتظره اما از نظر منطقی سازگار با مقدمات می‌چرخد.",
                        note: "به الگوهای فرزند مشخصی منشعب می‌شود؛ مانند چهار گونهٔ کمیک «بدشانسی» که در نمونه درس ۰۶ نمایش داده شده است."
                    },
                    ignorance: {
                        name: "جهل و بی‌منطقی",
                        role: "از ساده‌لوحی، برداشت تحت‌اللفظی، اعتمادبه‌نفس نابجا، نقاط کور منطقی یا تجاهل نمایشی طنز می‌آفریند.",
                        note: "به نویسنده اجازه می‌دهد فرض‌های نادرست را بدون افتادن در دام نصیحت‌گویی مستقیم آشکار کند."
                    },
                    norm: {
                        name: "هنجارشکنی",
                        role: "آداب اجتماعی، مناسک نهادی یا قراردادهای ژانری را در چارچوبی ایمن و کمیک به‌صورت بازیگوشانه به هم می‌زند.",
                        note: "متکی بر هنجارهای فرهنگی مشترک است تا انحراف از آن‌ها فوراً برای مخاطب قابل درک باشد."
                    },
                    repetition: {
                        name: "تکرار",
                        role: "از طریق ضرباهنگ‌های تکرارشونده، ارجاع‌های بازگشتی و تغییرهای فزاینده (مانند قاعدهٔ سه‌تایی کمدی) انتظار ریتمیک ایجاد می‌کند.",
                        note: "در قسمت‌های کوتاه دیجیتال و قوس‌های داستانی چندقسمتی انسجام ساختاری می‌آفریند."
                    }
                },
                layers: {
                    plot: {
                        name: "پی‌رنگ (پلات)",
                        role: "علیت کلان روایت، چیدمان موقعیت اولیه، نقاط عطف و گره‌گشایی‌های ساختاری در سطح صحنه یا قسمت."
                    },
                    setting: {
                        name: "بستر و فضاسازی",
                        role: "زمینهٔ مکانی، زمانی و فرهنگی؛ جایی که دورهٔ تاریخی، لوکیشن یا محیط به‌طور فعال در ساخت شوخی مشارکت می‌کند."
                    },
                    characterization: {
                        name: "شخصیت‌پردازی",
                        role: "نقص‌های پایدار، وسواس‌ها، شکاف‌های جایگاهی و امضاهای رفتاری نهفته در پرسونا یا گروه شخصیت‌های کمیک."
                    },
                    verbal: {
                        name: "طنز کلامی و تکیه‌کلام‌ها",
                        role: "زمان‌بندی دیالوگ، بازی‌های زبانی، لحن‌گردانی، چرخش‌های بلاغی و عبارت‌های شاخص تکرارشونده."
                    },
                    interstitials: {
                        name: "میان‌پرده‌ها",
                        role: "ضرب‌های انتقالی، برش‌های میانی، مکث‌های ساختاری و پل‌های ریتم‌ساز که ضرباهنگ کمدی را تنظیم می‌کنند."
                    },
                    visuals: {
                        name: "جلوه‌های بصری",
                        role: "قاب‌بندی، نوشتار و گرافیک روی تصویر، شوخی‌های فیزیکی و دیداری، زمان‌بندی انیمیشن و گره‌گشایی‌های تصویری (در تقابل با طنز کلامی در «بیم‌باک» و «اوش‌ممز»)."
                    }
                },
                formatSummary: function (pInfo, lInfo) {
                    return (
                        "به‌کارگیری الگوی مادر «" +
                        pInfo.name +
                        "» در لایهٔ «" +
                        lInfo.name +
                        "»، تنش کمیک را از مسیر همین بُعد ساختاری هدایت می‌کند. " +
                        pInfo.note
                    );
                },
                formatPatternHeading: function (pInfo) {
                    return "الگوی مادر: " + pInfo.name;
                },
                formatLayerHeading: function (lInfo) {
                    return "لایهٔ کمدی: " + lInfo.name;
                }
            }
        };

        var matrixCopy = isFa ? matrixCatalog.fa : matrixCatalog.en;
        var patternData = matrixCopy.patterns;
        var layerData = matrixCopy.layers;

        var matrixCells = Array.prototype.slice.call(matrixRoot.querySelectorAll(".matrix-cell"));
        var rowBtns = Array.prototype.slice.call(matrixRoot.querySelectorAll(".matrix-row-btn"));
        var colBtns = Array.prototype.slice.call(matrixRoot.querySelectorAll(".matrix-col-btn"));

        var titleEl = document.getElementById("matrix-inspector-title");
        var summaryEl = document.getElementById("matrix-inspector-summary");
        var patternTitleEl = document.getElementById("matrix-pattern-heading");
        var patternDescEl = document.getElementById("matrix-pattern-desc");
        var layerTitleEl = document.getElementById("matrix-layer-heading");
        var layerDescEl = document.getElementById("matrix-layer-desc");

        var activePattern = "surprise";
        var activeLayer = "plot";

        function updateMatrix(pKey, lKey) {
            if (!patternData[pKey] || !layerData[lKey]) return;
            activePattern = pKey;
            activeLayer = lKey;

            var pInfo = patternData[pKey];
            var lInfo = layerData[lKey];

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
                summaryEl.textContent = matrixCopy.formatSummary(pInfo, lInfo);
            }
            if (patternTitleEl) {
                patternTitleEl.textContent = matrixCopy.formatPatternHeading(pInfo);
            }
            if (patternDescEl) {
                patternDescEl.textContent = pInfo.role;
            }
            if (layerTitleEl) {
                layerTitleEl.textContent = matrixCopy.formatLayerHeading(lInfo);
            }
            if (layerDescEl) {
                layerDescEl.textContent = lInfo.role;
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
