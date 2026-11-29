/* ==========================================================================
   Ali Asghar Moazzeni — Shared Client Scripts
   Zero external dependencies: Theme Switcher, Accessible Mobile Menu,
   Scroll Reveal, and Interactive 3-Pillar Convergence Diagram
   ========================================================================== */

(function () {
    "use strict";

    var root = document.documentElement;
    root.classList.add("js-ready");

    /* ----------------------------------------------------------------------
       1. Theme Switcher (Light / Dark Mode with localStorage persistence)
       ---------------------------------------------------------------------- */
    var THEME_KEY = "moazzeni-theme";
    var themeToggleBtn = document.getElementById("theme-toggle");

    function applyTheme(theme) {
        var resolved = theme === "light" ? "light" : "dark";
        root.setAttribute("data-theme", resolved);
        if (themeToggleBtn) {
            var nextMode = resolved === "dark" ? "light" : "dark";
            themeToggleBtn.setAttribute("aria-label", "Switch to " + nextMode + " mode");
            themeToggleBtn.setAttribute("title", "Switch to " + nextMode + " mode");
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
                if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                    nextIndex = (index + 1) % tabs.length;
                } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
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
       4. Lightweight Scroll Reveal (Respects prefers-reduced-motion)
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
})();
