/* ==========================================================================
   Ali Asghar Moazzeni — Shared Client Scripts
   Zero external dependencies: Theme Switcher, Accessible Mobile Menu,
   Scroll Reveal, Interactive 3-Pillar Convergence Diagram, Citations,
   Tabs, Catalog Filter, and Gallery Lightbox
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
       7. Production Catalog Category Filter (Research-Creation Page)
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
       8. Accessible Visual Archive Lightbox (Research-Creation Page)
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
