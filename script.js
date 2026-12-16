(() => {
    "use strict";

    const root = document.documentElement;
    root.classList.add("js-enabled");

    const themeToggle = document.getElementById("theme-toggle");
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    const menuToggle = document.getElementById("menu-toggle");
    const mobileDrawer = document.getElementById("mobile-drawer");
    const navLinks = Array.from(document.querySelectorAll(".nav-link, .mobile-nav-link"));
    const revealNodes = Array.from(document.querySelectorAll(".reveal"));
    const copyEmailBtn = document.getElementById("copy-email-btn");
    const emailAddress = document.getElementById("email-address");
    const copyFeedback = document.getElementById("copy-feedback");
    const contactForm = document.getElementById("contact-form");
    const formStatus = document.getElementById("form-status");
    const yearEl = document.getElementById("current-year");

    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    /* --------------------------------------------------------------------------
       Theme Toggle (Dark Default + Persisted Preference)
       -------------------------------------------------------------------------- */
    const applyTheme = (theme) => {
        const isDark = theme === "dark";
        root.setAttribute("data-theme", theme);
        if (themeColorMeta) {
            themeColorMeta.setAttribute("content", isDark ? "#0b0d10" : "#fafafa");
        }
        if (themeToggle) {
            themeToggle.setAttribute("aria-pressed", String(isDark));
            themeToggle.setAttribute(
                "aria-label",
                isDark ? "Switch to light mode" : "Switch to dark mode"
            );
        }
    };

    const savedTheme = (() => {
        try {
            return localStorage.getItem("portfolio-theme");
        } catch {
            return null;
        }
    })();

    applyTheme(savedTheme === "light" ? "light" : "dark");

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
            applyTheme(nextTheme);
            try {
                localStorage.setItem("portfolio-theme", nextTheme);
            } catch {
                // Ignore storage restrictions
            }
        });
    }

    /* --------------------------------------------------------------------------
       Mobile Drawer Navigation
       -------------------------------------------------------------------------- */
    const setMenuState = (open, restoreFocus = false) => {
        if (!menuToggle || !mobileDrawer) return;
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute(
            "aria-label",
            open ? "Close navigation menu" : "Open navigation menu"
        );
        mobileDrawer.hidden = !open;

        if (!open && restoreFocus) {
            menuToggle.focus();
        }
    };

    if (menuToggle && mobileDrawer) {
        menuToggle.addEventListener("click", () => {
            const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
            setMenuState(!isOpen);
        });

        mobileDrawer.addEventListener("click", (event) => {
            if (event.target.closest("a")) {
                setMenuState(false);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (
                event.key === "Escape" &&
                menuToggle.getAttribute("aria-expanded") === "true"
            ) {
                setMenuState(false, true);
            }
        });

        window.matchMedia("(min-width: 1024px)").addEventListener("change", (event) => {
            if (event.matches) {
                setMenuState(false);
            }
        });
    }

    /* --------------------------------------------------------------------------
       Active Section Scroll Spy (Highlights Section Occupying Most of Viewport)
       -------------------------------------------------------------------------- */
    const headerEl = document.querySelector(".site-header");
    const navSectionIds = ["work", "skills", "about", "education", "contact"];
    const observedIds = ["hero", ...navSectionIds];
    const observedSections = observedIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    const setActiveNav = (activeId) => {
        navLinks.forEach((link) => {
            const matches = Boolean(activeId) && link.getAttribute("href") === `#${activeId}`;
            link.classList.toggle("is-active", matches);
            if (matches) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    };

    let isProgrammaticScroll = false;
    let scrollLockTimer = null;

    const syncActiveNav = () => {
        if (isProgrammaticScroll) return;
        if (window.scrollY < 40) {
            setActiveNav(null);
            return;
        }

        const headerBottom = headerEl ? headerEl.getBoundingClientRect().height : 68;
        const vh = window.innerHeight;
        let bestId = null;
        let bestVisiblePx = 0;

        observedSections.forEach((section) => {
            const rect = section.getBoundingClientRect();
            const visiblePx = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, headerBottom));
            if (visiblePx > bestVisiblePx) {
                bestVisiblePx = visiblePx;
                bestId = section.id;
            }
        });

        if (!bestId || bestId === "hero") {
            setActiveNav(null);
            return;
        }

        setActiveNav(bestId);
    };

    if ("IntersectionObserver" in window && observedSections.length > 0) {
        const spyObserver = new IntersectionObserver(syncActiveNav, {
            threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
        });

        observedSections.forEach((section) => spyObserver.observe(section));
        window.addEventListener("scroll", syncActiveNav, { passive: true });
        window.addEventListener("resize", syncActiveNav, { passive: true });
        syncActiveNav();
    }

    /* --------------------------------------------------------------------------
       Subtle Fade-Up on Scroll (Respects Reduced Motion)
       -------------------------------------------------------------------------- */
    const prefersReducedMotion =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealAll = () => {
        revealNodes.forEach((node) => node.classList.add("is-visible"));
    };

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealAll();
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
        );
        revealNodes.forEach((node) => revealObserver.observe(node));
    }

    /* --------------------------------------------------------------------------
       Smooth Anchor & Initial Hash Navigation (Uses CSS scroll-margin-top)
       -------------------------------------------------------------------------- */
    const scrollToHash = (hash, { updateHistory = true, instant = false } = {}) => {
        if (!hash || hash === "#") return;
        const id = hash.slice(1);
        const target = document.getElementById(id);
        if (!target) return;

        revealAll();
        const behavior = prefersReducedMotion || instant ? "auto" : "smooth";

        isProgrammaticScroll = true;
        clearTimeout(scrollLockTimer);
        scrollLockTimer = setTimeout(() => {
            isProgrammaticScroll = false;
        }, behavior === "auto" ? 50 : 750);

        if (id === "top") {
            window.scrollTo({ top: 0, behavior });
        } else {
            target.scrollIntoView({ behavior, block: "start" });
        }

        if (navSectionIds.includes(id)) {
            setActiveNav(id);
        } else if (id === "top" || id === "hero") {
            setActiveNav(null);
        }

        if (updateHistory && window.location.hash !== hash) {
            history.pushState(null, "", hash);
        }
    };

    if ("onscrollend" in window) {
        window.addEventListener("scrollend", () => {
            isProgrammaticScroll = false;
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
            const hash = anchor.getAttribute("href");
            if (!hash || hash === "#" || !document.getElementById(hash.slice(1))) return;
            event.preventDefault();
            setMenuState(false);
            scrollToHash(hash, { updateHistory: true });
        });
    });

    const handleInitialHash = () => {
        if (!window.location.hash) return;
        revealAll();
        const alignToHash = () => {
            requestAnimationFrame(() => {
                scrollToHash(window.location.hash, { updateHistory: false });
            });
        };
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(alignToHash);
        } else {
            alignToHash();
        }
    };

    if (document.readyState === "complete") {
        handleInitialHash();
    } else {
        window.addEventListener("load", handleInitialHash, { once: true });
    }

    window.addEventListener("hashchange", () => {
        if (window.location.hash) {
            scrollToHash(window.location.hash, { updateHistory: false });
        } else {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
            setActiveNav(null);
        }
    });

    /* --------------------------------------------------------------------------
       Copy Email Action
       -------------------------------------------------------------------------- */
    if (copyEmailBtn && emailAddress && copyFeedback) {
        copyEmailBtn.addEventListener("click", async() => {
            const email = emailAddress.textContent.trim();
            if (!email) return;
            try {
                await navigator.clipboard.writeText(email);
                copyFeedback.textContent = `Copied ${email} to clipboard.`;
            } catch {
                copyFeedback.textContent = `Email: ${email}`;
            }
        });
    }

    /* --------------------------------------------------------------------------
       Accessible Contact Form Validation & Endpoint Submission
       -------------------------------------------------------------------------- */
    if (contactForm) {
        const submitBtn = document.getElementById("submit-btn");
        const fields = {
            name: {
                input: document.getElementById("name"),
                error: document.getElementById("name-error"),
                validate: (v) => (v.trim().length >= 2 ? "" : "Enter at least 2 characters."),
            },
            email: {
                input: document.getElementById("email"),
                error: document.getElementById("email-error"),
                validate: (v) =>
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email address.",
            },
            message: {
                input: document.getElementById("message"),
                error: document.getElementById("message-error"),
                validate: (v) => (v.trim().length >= 10 ? "" : "Enter at least 10 characters."),
            },
        };

        const setFormStatus = (text, state) => {
            if (!formStatus) return;
            formStatus.textContent = text;
            formStatus.classList.remove("is-success", "is-error");
            if (state === "success") formStatus.classList.add("is-success");
            if (state === "error") formStatus.classList.add("is-error");
        };

        const validateField = (key) => {
            const field = fields[key];
            if (!field || !field.input || !field.error) return true;
            const msg = field.validate(field.input.value);
            field.error.textContent = msg;
            field.input.setAttribute("aria-invalid", msg ? "true" : "false");
            return !msg;
        };

        Object.keys(fields).forEach((key) => {
            const { input } = fields[key];
            if (!input) return;
            input.addEventListener("blur", () => validateField(key));
            input.addEventListener("input", () => {
                if (input.getAttribute("aria-invalid") === "true") {
                    validateField(key);
                }
            });
        });

        contactForm.addEventListener("submit", async(event) => {
            event.preventDefault();
            setFormStatus("", null);

            let firstInvalid = null;
            let valid = true;

            Object.keys(fields).forEach((key) => {
                if (!validateField(key)) {
                    valid = false;
                    if (!firstInvalid) firstInvalid = fields[key].input;
                }
            });

            if (!valid) {
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            const endpoint = (
                contactForm.dataset.endpoint ||
                contactForm.getAttribute("action") ||
                ""
            ).trim();

            if (!endpoint) {
                setFormStatus(
                    "Contact service is not configured yet.",
                    "error"
                );
                return;
            }

            const requestId = crypto.randomUUID();

            const iframe = document.createElement("iframe");
            iframe.name = "contact_" + requestId;
            iframe.hidden = true;
            document.body.appendChild(iframe);

            const form = document.createElement("form");
            form.method = "POST";
            form.action = endpoint;
            form.target = iframe.name;
            form.hidden = true;

            const data = new FormData(contactForm);
            data.set("requestId", requestId);

            for (const [key, value] of data) {
                const input = document.createElement("input");
                input.type = "hidden";
                input.name = key;
                input.value = value;
                form.appendChild(input);
            }

            document.body.appendChild(form);

            function finish(success) {
                clearTimeout(timeout);
                window.removeEventListener("message", receive);

                iframe.remove();
                form.remove();

                if (success) {
                    contactForm.reset();

                    setFormStatus(
                        "Message sent successfully. Thank you for reaching out!",
                        "success"
                    );
                } else {
                    setFormStatus(
                        "Unable to confirm delivery. Please contact me directly.",
                        "error"
                    );
                }

                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = "Send Message";
                }
            }

            function receive(event) {
                const trustedOrigin =
                    event.origin === "https://script.google.com" ||
                    /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/i
                    .test(event.origin);

                if (!trustedOrigin || !event.data ||
                    event.data.type !== "portfolio-contact" ||
                    event.data.requestId !== requestId) {
                    return;
                }

                finish(event.data.success === true);
            }

            window.addEventListener("message", receive);

            const timeout = setTimeout(() => finish(false), 30000);

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Sending...";
            }

            setFormStatus("Sending message...", null);

            HTMLFormElement.prototype.submit.call(form);
        });
    }
})();