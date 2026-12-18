(function () {
    "use strict";

    var WA_PREFIX = "Halo SKI KOMPUTER, saya mau pesan: ";
    var activeWaNumber = "6287775019348";

    function buildWhatsAppUrl(extraText, waNumber) {
        var targetNumber = waNumber || activeWaNumber;
        var baseUrl = "https://wa.me/" + targetNumber + "?text=Halo%20SKI%20KOMPUTER%2C%20saya%20mau%20pesan%3A%20";
        if (!extraText) {
            return baseUrl;
        }
        return baseUrl + encodeURIComponent(extraText);
    }

    function openWhatsApp(extraText, waNumber) {
        var url = buildWhatsAppUrl(extraText, waNumber);
        window.open(url, "_blank", "noopener,noreferrer");
    }

    // 1. Mobile Navigation Toggle
    var navToggle = document.getElementById("nav-toggle");
    var siteNav = document.getElementById("site-nav");

    function closeMobileNav() {
        if (!navToggle || !siteNav) return;
        siteNav.classList.remove("is-open");
        navToggle.classList.remove("is-active");
        navToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle && siteNav) {
        navToggle.addEventListener("click", function () {
            var isOpen = siteNav.classList.toggle("is-open");
            navToggle.classList.toggle("is-active", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        siteNav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", closeMobileNav);
        });

        document.addEventListener("click", function (event) {
            if (!siteNav.classList.contains("is-open")) return;
            if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) {
                closeMobileNav();
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                closeMobileNav();
            }
        });
    }

    // 1b. Hero Banner Auto-Slider
    var heroSlider = document.getElementById("hero-slider");
    if (heroSlider) {
        var slides = heroSlider.querySelectorAll(".hero-slide");
        var dots = heroSlider.querySelectorAll(".slider-dot");
        var prevBtn = document.getElementById("hero-prev");
        var nextBtn = document.getElementById("hero-next");
        var currentSlide = 0;
        var autoSlideTimer = null;

        function goToSlide(index) {
            if (slides.length === 0) return;
            currentSlide = (index + slides.length) % slides.length;
            slides.forEach(function (slide, idx) {
                slide.classList.toggle("is-active", idx === currentSlide);
            });
            dots.forEach(function (dot, idx) {
                var active = idx === currentSlide;
                dot.classList.toggle("is-active", active);
                dot.setAttribute("aria-selected", String(active));
            });
        }

        function startAutoSlide() {
            stopAutoSlide();
            if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                return;
            }
            autoSlideTimer = setInterval(function () {
                goToSlide(currentSlide + 1);
            }, 5000);
        }

        function stopAutoSlide() {
            if (autoSlideTimer) {
                clearInterval(autoSlideTimer);
                autoSlideTimer = null;
            }
        }

        if (prevBtn) {
            prevBtn.addEventListener("click", function () {
                goToSlide(currentSlide - 1);
                startAutoSlide();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener("click", function () {
                goToSlide(currentSlide + 1);
                startAutoSlide();
            });
        }

        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                var target = parseInt(dot.getAttribute("data-slide"), 10);
                if (!isNaN(target)) {
                    goToSlide(target);
                    startAutoSlide();
                }
            });
        });

        heroSlider.addEventListener("mouseenter", stopAutoSlide);
        heroSlider.addEventListener("mouseleave", startAutoSlide);
        heroSlider.addEventListener("focusin", stopAutoSlide);
        heroSlider.addEventListener("focusout", startAutoSlide);

        startAutoSlide();
    }

    // 2. Header Search / Quick WhatsApp Form
    var quickForm = document.getElementById("quick-wa-form");
    if (quickForm) {
        quickForm.addEventListener("submit", function (event) {
            event.preventDefault();
            var categoryInput = document.getElementById("quick-category");
            var itemInput = document.getElementById("quick-item");

            var category = categoryInput ? categoryInput.value.trim() : "";
            var item = itemInput ? itemInput.value.trim() : "";

            var hasCategory = category && category !== "Semua Kategori";
            var details = "";
            if (hasCategory && item) {
                details = category + " - " + item;
            } else if (item) {
                details = item;
            } else if (hasCategory) {
                details = category;
            }

            openWhatsApp(details);
        });
    }

    // 3. Footer Quick WhatsApp Form
    var footerForm = document.getElementById("footer-wa-form");
    if (footerForm) {
        footerForm.addEventListener("submit", function (event) {
            event.preventDefault();
            var footerInput = document.getElementById("footer-item");
            var item = footerInput ? footerInput.value.trim() : "";
            openWhatsApp(item);
        });
    }

    // 4. Product Card & Quick Topic Buttons
    var quickButtons = document.querySelectorAll(".product-quick-btn, .card-chat-btn, .quick-topic-chip");
    quickButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            var productName = btn.getAttribute("data-product") || "";
            openWhatsApp(productName);
        });
    });

    // 5. Live WhatsApp Message Composer in #cara-pesan
    var composerTabs = document.querySelectorAll(".composer-wa-tab");
    var composerItem = document.getElementById("composer-item");
    var composerQty = document.getElementById("composer-qty");
    var composerPreview = document.getElementById("composer-preview");
    var composerSend = document.getElementById("composer-send");
    var composerCopy = document.getElementById("composer-copy");

    composerTabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
            var num = tab.getAttribute("data-wa-number");
            if (num) {
                activeWaNumber = num;
            }
            composerTabs.forEach(function (other) {
                var isCurrent = other === tab;
                other.classList.toggle("is-active", isCurrent);
                other.setAttribute("aria-selected", String(isCurrent));
            });
        });
    });

    function getComposerExtraText() {
        var item = composerItem ? composerItem.value.trim() : "";
        var qty = composerQty ? composerQty.value.trim() : "";
        if (item && qty) {
            return item + " (" + qty + ")";
        }
        if (item) {
            return item;
        }
        if (qty) {
            return qty;
        }
        return "";
    }

    function updateComposerPreview() {
        if (!composerPreview) return;
        var extra = getComposerExtraText();
        composerPreview.textContent = WA_PREFIX + extra;
    }

    if (composerItem) {
        composerItem.addEventListener("input", updateComposerPreview);
    }
    if (composerQty) {
        composerQty.addEventListener("input", updateComposerPreview);
    }
    if (composerSend) {
        composerSend.addEventListener("click", function () {
            openWhatsApp(getComposerExtraText());
        });
    }
    if (composerCopy) {
        composerCopy.addEventListener("click", function () {
            var fullText = WA_PREFIX + getComposerExtraText();
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(fullText).then(function () {
                    var orig = composerCopy.textContent;
                    composerCopy.textContent = "Tersalin!";
                    setTimeout(function () {
                        composerCopy.textContent = orig;
                    }, 1800);
                });
            }
        });
    }

    // 6. FAQ Accordion
    var faqItems = document.querySelectorAll(".faq-item");
    faqItems.forEach(function (item) {
        var button = item.querySelector(".faq-question");
        if (!button) return;

        button.addEventListener("click", function () {
            var isOpen = item.classList.contains("is-open");
            faqItems.forEach(function (other) {
                other.classList.remove("is-open");
                var otherBtn = other.querySelector(".faq-question");
                if (otherBtn) {
                    otherBtn.setAttribute("aria-expanded", "false");
                }
            });

            if (!isOpen) {
                item.classList.add("is-open");
                button.setAttribute("aria-expanded", "true");
            }
        });
    });

    // 7. Scroll Reveal & Active Nav Highlight
    var revealElements = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && revealElements.length > 0) {
        document.documentElement.classList.add("js-ready");

        var revealObserver = new IntersectionObserver(
            function (entries, obs) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
        );

        revealElements.forEach(function (el) {
            revealObserver.observe(el);
        });
    }

    if (siteNav && "IntersectionObserver" in window) {
        var navLinks = Array.prototype.slice.call(siteNav.querySelectorAll("a[href^='#']"));
        var sectionObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var id = entry.target.getAttribute("id");
                    if (!id) return;
                    navLinks.forEach(function (link) {
                        link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
                    });
                });
            },
            { rootMargin: "-35% 0px -55% 0px" }
        );

        navLinks.forEach(function (link) {
            var targetId = link.getAttribute("href");
            if (!targetId) return;
            var section = document.querySelector(targetId);
            if (section) {
                sectionObserver.observe(section);
            }
        });
    }
 
    // Dialog daftar merek laptop saat gambar laptop pada kategori ditekan
    var laptopTrigger = document.querySelector(".laptop-product-trigger");
    var laptopDialog = document.getElementById("laptop-brand-dialog");
    if (laptopTrigger && laptopDialog) {
        var laptopClose = laptopDialog.querySelector(".laptop-dialog-close");
        function openLaptopDialog() {
            laptopDialog.classList.add("is-open");
            laptopDialog.setAttribute("aria-hidden", "false");
            document.body.style.overflow = "hidden";
            if (laptopClose) laptopClose.focus();
        }
        function closeLaptopDialog() {
            laptopDialog.classList.remove("is-open");
            laptopDialog.setAttribute("aria-hidden", "true");
            document.body.style.overflow = "";
            laptopTrigger.focus();
        }
        laptopTrigger.addEventListener("click", openLaptopDialog);
        laptopTrigger.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openLaptopDialog();
            }
        });
        if (laptopClose) laptopClose.addEventListener("click", closeLaptopDialog);
        laptopDialog.addEventListener("click", function (event) {
            if (event.target === laptopDialog) closeLaptopDialog();
        });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && laptopDialog.classList.contains("is-open")) closeLaptopDialog();
        });
        laptopDialog.querySelectorAll("[data-laptop-brand]").forEach(function (button) {
            button.addEventListener("click", function () {
                var brand = button.getAttribute("data-laptop-brand");
                var message = "Halo SKI KOMPUTER, saya ingin melihat daftar produk laptop merek " + brand + ". Mohon info model, spesifikasi, harga, dan stok yang tersedia.";
                window.open("https://wa.me/6287775019348?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
            });
        });
    }

})();
