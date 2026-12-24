(function () {
    "use strict";

    const navToggle = document.querySelector(".nav-toggle");
    const navLinks = document.querySelector(".nav-links");
    const themeToggle = document.querySelector(".theme-toggle");
    const siteHeader = document.querySelector(".site-header");
    const links = document.querySelectorAll(".nav-links a");
    const anchorLinks = document.querySelectorAll('a[href^="#"]:not(.skip-link)');
    const sections = [...document.querySelectorAll("main section[id]")];
    let storedTheme = null;
    try {
        storedTheme = localStorage.getItem("theme");
    } catch {
        // Theme persistence is optional when browser storage is unavailable.
    }
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const hasTouch = navigator.maxTouchPoints > 0;
    const isSafari = /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(navigator.userAgent);
    const isDesktopSafari = isSafari && finePointer && !hasTouch;

    document.documentElement.classList.toggle("is-desktop-safari", isDesktopSafari);

    const headerOffset = () => (siteHeader ? siteHeader.offsetHeight : 0) + 18;

    const setActiveLink = (activeId) => {
        links.forEach((link) => {
            link.classList.toggle("is-active", Boolean(activeId) && link.getAttribute("href") === `#${activeId}`);
        });
    };

    const setTheme = (theme) => {
        const isLight = theme === "light";

        document.body.dataset.theme = theme;

        if (themeToggle) {
            themeToggle.setAttribute("aria-pressed", String(isLight));
            themeToggle.setAttribute("aria-label", isLight ? "Koyu temaya geç" : "Açık temaya geç");
            themeToggle.innerHTML = isLight ? '<i class="bi bi-moon"></i>' : '<i class="bi bi-sun"></i>';
        }
    };

    setTheme(storedTheme || (prefersLight ? "light" : "dark"));

    const updateActiveNav = () => {
        if (!sections.length || !links.length) {
            return;
        }

        const scrollPoint = window.scrollY + headerOffset() + 30;
        const pageBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        const firstSectionTop = sections[0].offsetTop;
        let activeId = "";

        if (window.scrollY < firstSectionTop - headerOffset() - 80) {
            setActiveLink("");
            return;
        }

        if (pageBottom) {
            activeId = sections[sections.length - 1].id;
        } else {
            for (const section of sections) {
                if (section.offsetTop <= scrollPoint) {
                    activeId = section.id;
                }
            }
        }

        setActiveLink(activeId);
    };

    const updateScrollState = () => {
        if (siteHeader) {
            siteHeader.classList.toggle("is-scrolled", window.scrollY > 18);
        }

        updateActiveNav();
    };

    updateScrollState();
    let scrollFrame = null;
    window.addEventListener("scroll", () => {
        if (scrollFrame !== null) {
            return;
        }
        scrollFrame = window.requestAnimationFrame(() => {
            updateScrollState();
            scrollFrame = null;
        });
    }, { passive: true });

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
            setTheme(nextTheme);
            try {
                localStorage.setItem("theme", nextTheme);
            } catch {
                // The selected theme still applies for this visit.
            }
        });
    }

    if (navToggle && navLinks) {
        navToggle.addEventListener("click", () => {
            const isOpen = navLinks.classList.toggle("is-open");
            document.body.classList.toggle("nav-open", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
            navToggle.setAttribute("aria-label", isOpen ? "Menüyü kapat" : "Menüyü aç");
            navToggle.innerHTML = isOpen ? '<i class="bi bi-x"></i>' : '<i class="bi bi-list"></i>';
            if (isOpen) {
                links[0]?.focus();
            }
        });
        document.documentElement.classList.add("has-navigation");
    }

    const closeMobileNav = () => {
        if (!navLinks || !navToggle) {
            return;
        }

        navLinks.classList.remove("is-open");
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Menüyü aç");
        navToggle.innerHTML = '<i class="bi bi-list"></i>';
    };

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && navLinks?.classList.contains("is-open")) {
            closeMobileNav();
            navToggle?.focus();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            closeMobileNav();
        }
    }, { passive: true });

    const getAnchorTarget = (hash) => {
        if (hash === "#top") {
            return document.body;
        }
        try {
            return hash && hash !== "#" ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
        } catch {
            return null;
        }
    };

    const cleanHash = () => {
        if (window.location.hash) {
            history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
        }
    };

    const scrollToTarget = (target) => {
        const top = target === document.body ? 0 : target.getBoundingClientRect().top + window.scrollY - headerOffset();
        window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
    };

    anchorLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            const targetId = link.getAttribute("href");
            const target = getAnchorTarget(targetId);

            if (!target) {
                return;
            }

            event.preventDefault();
            closeMobileNav();
            scrollToTarget(target);
            setActiveLink(targetId.replace("#", ""));
            window.setTimeout(updateActiveNav, 450);
            cleanHash();
        });
    });

    if (window.location.hash) {
        const initialTarget = getAnchorTarget(window.location.hash);

        if (initialTarget) {
            window.setTimeout(() => {
                scrollToTarget(initialTarget);
                updateScrollState();
                cleanHash();
            }, 0);
        } else {
            cleanHash();
        }
    }

    window.addEventListener("hashchange", () => {
        const hashTarget = getAnchorTarget(window.location.hash);

        if (hashTarget) {
            scrollToTarget(hashTarget);
            window.setTimeout(updateScrollState, 260);
        }

        cleanHash();
    });

    const chatbot = document.querySelector("[data-chatbot]");

    if (chatbot) {
        const toggle = chatbot.querySelector(".chatbot-toggle");
        const panel = chatbot.querySelector(".chatbot-panel");
        const closeButton = chatbot.querySelector(".chatbot-close");
        const messages = chatbot.querySelector(".chatbot-messages");
        const form = chatbot.querySelector(".chatbot-form");
        const input = chatbot.querySelector("#chatbot-input");
        const submitButton = form ? form.querySelector("button[type='submit']") : null;
        const suggestions = chatbot.querySelectorAll(".chatbot-suggestions button");
        const conversation = [];
        let isSending = false;
        let closeTimer = null;

        const DEFAULT_CHAT_FALLBACK_URL = "https://arda-ai-backup.arifardaaltunel.workers.dev/api/chat";

        const getChatEndpoints = () => {
            const metaEndpoint = document.querySelector('meta[name="chat-api-url"]')?.getAttribute("content") || "";
            const metaFallbackEndpoint = document.querySelector('meta[name="chat-fallback-api-url"]')?.getAttribute("content") || "";
            const defaultEndpoint = window.location.hostname.endsWith(".github.io")
                ? "https://ardaltunel.vercel.app/api/chat"
                : "/api/chat";
            return [...new Set([
                window.ARDA_CHAT_API_URL || metaEndpoint || defaultEndpoint,
                window.ARDA_CHAT_FALLBACK_API_URL || metaFallbackEndpoint || DEFAULT_CHAT_FALLBACK_URL,
            ].filter((endpoint) => typeof endpoint === "string" && endpoint.trim()).map((endpoint) => endpoint.trim()))];
        };

        const setPanelOpen = (isOpen) => {
            if (!panel || !toggle) {
                return;
            }

            window.clearTimeout(closeTimer);
            toggle.setAttribute("aria-expanded", String(isOpen));

            if (isOpen) {
                panel.hidden = false;
                toggle.setAttribute("aria-label", "Arda AI sohbeti açık");
                chatbot.classList.remove("is-closing");
                window.requestAnimationFrame(() => chatbot.classList.add("is-open"));
            } else {
                toggle.setAttribute("aria-label", "Arda AI sohbetini aç");
                chatbot.classList.remove("is-open");
                chatbot.classList.add("is-closing");
                closeTimer = window.setTimeout(() => {
                    panel.hidden = true;
                    chatbot.classList.remove("is-closing");
                }, 280);
            }

            if (isOpen && input) {
                window.setTimeout(() => input.focus(), 180);
            }
        };

        const scrollMessages = () => {
            if (messages) {
                messages.scrollTop = messages.scrollHeight;
            }
        };

        const appendLinkedText = (container, text) => {
            const pattern = /(https?:\/\/[^\s)]+|mailto:[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;
            let lastIndex = 0;

            String(text).replace(pattern, (match, _value, offset) => {
                if (offset > lastIndex) {
                    container.appendChild(document.createTextNode(text.slice(lastIndex, offset)));
                }

                const link = document.createElement("a");
                const href = match.includes("@") && !match.startsWith("mailto:") ? `mailto:${match}` : match;
                link.href = href;
                link.textContent = match.replace(/^mailto:/, "");
                link.target = href.startsWith("http") ? "_blank" : "";
                link.rel = href.startsWith("http") ? "noopener nofollow" : "";
                container.appendChild(link);
                lastIndex = offset + match.length;
                return match;
            });

            if (lastIndex < text.length) {
                container.appendChild(document.createTextNode(text.slice(lastIndex)));
            }
        };

        const appendFormattedText = (container, text) => {
            const boldPattern = /\*\*([^*]+)\*\*/g;
            let lastIndex = 0;

            String(text).replace(boldPattern, (match, content, offset) => {
                if (offset > lastIndex) {
                    appendLinkedText(container, text.slice(lastIndex, offset));
                }

                const strong = document.createElement("strong");
                appendLinkedText(strong, content);
                container.appendChild(strong);
                lastIndex = offset + match.length;
                return match;
            });

            if (lastIndex < text.length) {
                appendLinkedText(container, text.slice(lastIndex));
            }
        };

        const addMessage = (role, text, options = {}) => {
            if (!messages) {
                return null;
            }

            const item = document.createElement("div");
            const paragraph = document.createElement("p");
            item.className = `chatbot-message ${role}${options.error ? " error" : ""}`;

            if (options.typing) {
                const typing = document.createElement("span");
                typing.className = "chatbot-typing";
                typing.setAttribute("aria-label", "Yanıt hazırlanıyor");
                typing.innerHTML = "<span></span><span></span><span></span>";
                paragraph.appendChild(typing);
            } else {
                appendFormattedText(paragraph, text);
            }

            item.appendChild(paragraph);
            messages.appendChild(item);
            scrollMessages();
            return item;
        };

        const setSending = (state) => {
            isSending = state;

            if (input) {
                input.disabled = state;
            }

            if (submitButton) {
                submitButton.disabled = state;
            }
        };

        const autoResizeInput = () => {
            if (!input) {
                return;
            }

            input.style.height = "auto";
            input.style.height = `${Math.min(input.scrollHeight, 118)}px`;
        };

        const userFriendlyError = (status) => {
            if ([404, 405, 501].includes(status)) {
                return "Sohbet hizmetine şu anda ulaşılamıyor. Biraz sonra tekrar deneyebilir veya iletişim bölümünden Arda'ya ulaşabilirsin.";
            }

            if (status === 429) {
                return "Çok kısa sürede fazla mesaj gönderdin. Bir dakika sonra tekrar deneyebilirsin.";
            }

            return "Şu anda yanıt alınamıyor. Biraz sonra tekrar deneyebilir veya iletişim bölümünden Arda'ya ulaşabilirsin.";
        };

        const requestAnswer = async (endpoint, payload, timeoutMs) => {
            const controller = new AbortController();
            const requestTimeout = window.setTimeout(() => controller.abort(), timeoutMs);
            let errorMessage = userFriendlyError();
            let retryable = true;

            try {
                const response = await fetch(endpoint, {
                    method: "POST",
                    signal: controller.signal,
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
                if (!response.ok) {
                    errorMessage = userFriendlyError(response.status);
                    retryable = response.status >= 500 || [404, 405].includes(response.status);
                    throw new Error("Chat request failed");
                }

                const data = await response.json();
                const answer = typeof data?.answer === "string" ? data.answer.replace(/\s+/g, " ").trim() : "";
                if (!answer) {
                    throw new Error("Chat response is empty or invalid");
                }
                // The standalone backup can still serve an older portfolio snapshot.
                const email = chatbot.dataset.contactEmail;
                return email ? answer.replace(/\barifardaaltunel@gmail\.com\b/gi, email) : answer;
            } catch {
                const error = new Error("Chat request failed");
                error.retryable = retryable;
                error.userMessage = controller.signal.aborted
                    ? "Yanıt beklenenden uzun sürdü. Lütfen tekrar dene veya iletişim bölümünden Arda'ya ulaş."
                    : errorMessage;
                throw error;
            } finally {
                window.clearTimeout(requestTimeout);
            }
        };

        const sendMessage = async (value) => {
            const message = String(value || "").trim();

            if (!message || isSending) {
                return;
            }

            const history = conversation.slice(-6);
            addMessage("user", message);
            setSending(true);

            if (input) {
                input.value = "";
                autoResizeInput();
            }

            const typingMessage = addMessage("bot", "", { typing: true });

            try {
                const endpoints = getChatEndpoints();
                let answer;
                for (let index = 0; index < endpoints.length; index += 1) {
                    try {
                        answer = await requestAnswer(endpoints[index], { message, history }, index === 0 ? 18000 : 10000);
                        break;
                    } catch (error) {
                        if (!error.retryable || index === endpoints.length - 1) {
                            throw error;
                        }
                    }
                }
                if (!answer) {
                    throw new Error("No chat endpoint is available");
                }

                if (typingMessage) {
                    typingMessage.remove();
                }

                addMessage("bot", answer);
                conversation.push({ role: "user", content: message }, { role: "assistant", content: answer });
            } catch (error) {
                if (typingMessage) {
                    typingMessage.remove();
                }

                addMessage("bot", error.userMessage || userFriendlyError(), { error: true });
            } finally {
                setSending(false);

                if (input && panel && !panel.hidden) {
                    input.focus();
                }
            }
        };

        if (toggle) {
            toggle.addEventListener("click", () => {
                setPanelOpen(panel ? panel.hidden : false);
            });
        }

        if (closeButton) {
            closeButton.addEventListener("click", () => setPanelOpen(false));
        }

        suggestions.forEach((button) => {
            button.addEventListener("click", () => {
                setPanelOpen(true);
                sendMessage(button.textContent);
            });
        });

        if (input) {
            input.addEventListener("input", autoResizeInput);
            input.addEventListener("keydown", (event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    form.requestSubmit();
                }
            });
        }

        if (form) {
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                sendMessage(input ? input.value : "");
            });
        }

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && panel && !panel.hidden) {
                setPanelOpen(false);
            }
        });
    }

    if (!reduceMotion && typeof IntersectionObserver === "function") {
        const revealItems = [
            ".section-heading",
            ".lead-block",
            ".value-grid article",
            ".github-card",
            ".service-card",
            ".skill-panel",
            ".timeline article",
            ".certifications-block",
            ".note-grid a",
            ".contact-shell"
        ];

        const revealElements = [...document.querySelectorAll(revealItems.join(","))];

        revealElements.forEach((item) => {
            item.classList.add("reveal");
            item.style.setProperty("--reveal-delay", "0ms");
        });

        const revealGroups = [
            ".value-grid",
            ".github-grid",
            ".service-grid",
            ".skill-board",
            ".timeline",
            ".note-grid"
        ];

        document.querySelectorAll(revealGroups.join(",")).forEach((group) => {
            const items = [...group.children].filter((item) => item.classList.contains("reveal"));
            let rowTop = null;
            let rowIndex = 0;

            items.forEach((item) => {
                const itemTop = Math.round(item.offsetTop);

                if (rowTop === null || Math.abs(itemTop - rowTop) > 8) {
                    rowTop = itemTop;
                    rowIndex = 0;
                }

                item.style.setProperty("--reveal-delay", `${Math.min(rowIndex, 2) * 65}ms`);
                rowIndex += 1;
            });
        });

        const pendingRevealElements = new Set(revealElements);
        let revealFrame = null;
        let revealObserver = null;

        const revealItem = (item) => {
            if (!pendingRevealElements.has(item)) {
                return;
            }

            item.classList.add("is-visible");
            pendingRevealElements.delete(item);
            revealObserver?.unobserve(item);

            if (pendingRevealElements.size === 0) {
                window.removeEventListener("scroll", revealPassedItems);
            }
        };

        const revealPassedItems = () => {
            if (revealFrame || pendingRevealElements.size === 0) {
                return;
            }

            revealFrame = requestAnimationFrame(() => {
                const revealLine = headerOffset();

                pendingRevealElements.forEach((item) => {
                    if (item.getBoundingClientRect().bottom <= revealLine) {
                        revealItem(item);
                    }
                });

                revealFrame = null;
            });
        };

        revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting || entry.boundingClientRect.bottom <= headerOffset()) {
                    revealItem(entry.target);
                }
            });
        }, {
            rootMargin: "0px 0px -8% 0px",
            threshold: 0.08
        });

        revealElements.forEach((item) => revealObserver.observe(item));
        window.addEventListener("scroll", revealPassedItems, { passive: true });
        revealPassedItems();

        const interactiveCards = document.querySelectorAll(".github-card, .service-card, .note-grid a, .hero-panel");
        const enablePointerEffects = finePointer && !isDesktopSafari;

        if (enablePointerEffects) {
            interactiveCards.forEach((card) => {
                card.classList.add("tilt-card");

                card.addEventListener("mousemove", (event) => {
                    const rect = card.getBoundingClientRect();
                    const x = event.clientX - rect.left;
                    const y = event.clientY - rect.top;
                    const rotateY = ((x / rect.width) - 0.5) * 7;
                    const rotateX = -((y / rect.height) - 0.5) * 7;

                    card.style.setProperty("--spot-x", `${(x / rect.width) * 100}%`);
                    card.style.setProperty("--spot-y", `${(y / rect.height) * 100}%`);
                    card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
                });

                card.addEventListener("mouseleave", () => {
                    card.style.transform = "";
                });
            });

            document.querySelectorAll(".btn-primary, .btn-secondary, .theme-toggle, .nav-toggle").forEach((button) => {
                button.addEventListener("mousemove", (event) => {
                    const rect = button.getBoundingClientRect();
                    const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
                    const y = (event.clientY - rect.top - rect.height / 2) * 0.18;

                    button.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
                });

                button.addEventListener("mouseleave", () => {
                    button.style.transform = "";
                });
            });

            let pointerFrame = null;

            window.addEventListener("pointermove", (event) => {
                document.body.classList.add("is-pointer-active");

                if (pointerFrame) {
                    cancelAnimationFrame(pointerFrame);
                }

                pointerFrame = requestAnimationFrame(() => {
                    document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
                    document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);
                });
            }, { passive: true });
        }

    } else {
        document.querySelectorAll(".reveal").forEach((item) => item.classList.add("is-visible"));
    }
})();
