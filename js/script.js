(function () {
    "use strict";

    var WA_BASE_URL = "https://wa.me/6287775019348?text=Halo%20SKI%20KOMPUTER%2C%20saya%20mau%20pesan%3A%20";

    function buildWhatsAppUrl(extraText) {
        if (!extraText) {
            return WA_BASE_URL;
        }
        return WA_BASE_URL + encodeURIComponent(extraText);
    }

    function openWhatsApp(extraText) {
        var url = buildWhatsAppUrl(extraText);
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

    // 2. Quick WhatsApp Order Form in Hero
    var quickForm = document.getElementById("quick-wa-form");
    if (quickForm) {
        quickForm.addEventListener("submit", function (event) {
            event.preventDefault();
            var categoryInput = document.getElementById("quick-category");
            var itemInput = document.getElementById("quick-item");

            var category = categoryInput ? categoryInput.value.trim() : "";
            var item = itemInput ? itemInput.value.trim() : "";

            var details = item ? category + " - " + item : category;
            openWhatsApp(details);
        });
    }

    // 3. Product Card Quick Inquiry Buttons
    var productButtons = document.querySelectorAll(".product-quick-btn");
    productButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            var productName = btn.getAttribute("data-product") || "";
            openWhatsApp(productName);
        });
    });

    // 4. FAQ Accordion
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

    // 5. Scroll Reveal
    var revealElements = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && revealElements.length > 0) {
        document.documentElement.classList.add("js-ready");

        var observer = new IntersectionObserver(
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
            observer.observe(el);
        });
    }
})();
