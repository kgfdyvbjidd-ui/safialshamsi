document.addEventListener("DOMContentLoaded", () => {
    // ==========================================================================
    // DOM ELEMENTS
    // ==========================================================================
    const htmlElement = document.documentElement;
    const bodyElement = document.body;
    const themeToggleBtn = document.getElementById("theme-toggle");
    const langToggleBtn = document.getElementById("lang-toggle");
    const navbar = document.getElementById("navbar");
    
    // Mobile Drawer Elements
    const mobileMenuTrigger = document.getElementById("mobile-menu-trigger");
    const mobileDrawer = document.getElementById("mobile-drawer");
    const drawerCloseBtn = document.getElementById("drawer-close");
    const drawerOverlay = document.getElementById("drawer-overlay");
    const drawerItems = document.querySelectorAll(".drawer-item");

    // Accordion Elements
    const accordionItems = document.querySelectorAll(".accordion-item");

    // ==========================================================================
    // THEME CONTROLLER (LIGHT / DARK)
    // ==========================================================================
    const initTheme = () => {
        const savedTheme = localStorage.getItem("saif-theme") || "light";
        if (savedTheme === "dark") {
            bodyElement.classList.remove("light-theme");
            bodyElement.classList.add("dark-theme");
        } else {
            bodyElement.classList.remove("dark-theme");
            bodyElement.classList.add("light-theme");
        }
    };

    const toggleTheme = () => {
        if (bodyElement.classList.contains("dark-theme")) {
            bodyElement.classList.remove("dark-theme");
            bodyElement.classList.add("light-theme");
            localStorage.setItem("saif-theme", "light");
        } else {
            bodyElement.classList.remove("light-theme");
            bodyElement.classList.add("dark-theme");
            localStorage.setItem("saif-theme", "dark");
        }
    };

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", toggleTheme);
    }

    // ==========================================================================
    // LANGUAGE CONTROLLER (ARABIC / ENGLISH)
    // ==========================================================================
    const siteTitles = {
        ar: "سيف الشامسي للمحاماة والاستشارات القانونية | شريكك الاستشاري الموثوق",
        en: "Saif Al Shamsi Law Firm & Legal Consultancy | Your Trusted Advisor"
    };

    const initLanguage = () => {
        const savedLang = localStorage.getItem("saif-lang") || "ar";
        setLanguage(savedLang);
    };

    const setLanguage = (lang) => {
        if (lang === "en") {
            htmlElement.setAttribute("lang", "en");
            htmlElement.setAttribute("dir", "ltr");
            document.title = siteTitles.en;
            localStorage.setItem("saif-lang", "en");
        } else {
            htmlElement.setAttribute("lang", "ar");
            htmlElement.setAttribute("dir", "rtl");
            document.title = siteTitles.ar;
            localStorage.setItem("saif-lang", "ar");
        }
        
        closeDrawer();
        recalculateOpenAccordions();
    };

    const toggleLanguage = () => {
        const currentLang = htmlElement.getAttribute("lang") || "ar";
        const nextLang = currentLang === "ar" ? "en" : "ar";
        setLanguage(nextLang);
    };

    if (langToggleBtn) {
        langToggleBtn.addEventListener("click", toggleLanguage);
    }

    // ==========================================================================
    // MOBILE DRAWER CONTROLS
    // ==========================================================================
    const openDrawer = () => {
        if (mobileDrawer && drawerOverlay) {
            mobileDrawer.classList.add("active");
            drawerOverlay.classList.add("active");
            bodyElement.style.overflow = "hidden"; // Prevent background scroll
        }
    };

    const closeDrawer = () => {
        if (mobileDrawer && drawerOverlay) {
            mobileDrawer.classList.remove("active");
            drawerOverlay.classList.remove("active");
            bodyElement.style.overflow = "";
        }
    };

    if (mobileMenuTrigger) {
        mobileMenuTrigger.addEventListener("click", openDrawer);
    }
    if (drawerCloseBtn) {
        drawerCloseBtn.addEventListener("click", closeDrawer);
    }
    if (drawerOverlay) {
        drawerOverlay.addEventListener("click", closeDrawer);
    }
    
    // Close drawer when a link is clicked
    drawerItems.forEach(item => {
        item.addEventListener("click", closeDrawer);
    });

    // ==========================================================================
    // STICKY SCROLL HEADER SHADOW
    // ==========================================================================
    const handleScroll = () => {
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add("scrolled");
            } else {
                navbar.classList.remove("scrolled");
            }
        }
    };

    window.addEventListener("scroll", handleScroll);

    // ==========================================================================
    // EXPENDABLE ACCORDION CONTROLS (PRACTICE AREAS)
    // ==========================================================================
    accordionItems.forEach(item => {
        const header = item.querySelector(".accordion-header");
        const content = item.querySelector(".accordion-content");

        if (header && content) {
            header.addEventListener("click", () => {
                const isActive = item.classList.contains("active");

                // Close all other items first
                accordionItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove("active");
                        otherItem.setAttribute("aria-expanded", "false");
                        const otherContent = otherItem.querySelector(".accordion-content");
                        if (otherContent) otherContent.style.maxHeight = null;
                        const otherIcon = otherItem.querySelector(".acc-icon i");
                        if (otherIcon) otherIcon.className = "fa-solid fa-plus";
                    }
                });

                // Toggle current item
                if (isActive) {
                    item.classList.remove("active");
                    header.setAttribute("aria-expanded", "false");
                    content.style.maxHeight = null;
                    const icon = item.querySelector(".acc-icon i");
                    if (icon) icon.className = "fa-solid fa-plus";
                } else {
                    item.classList.add("active");
                    header.setAttribute("aria-expanded", "true");
                    content.style.maxHeight = content.scrollHeight + "px";
                    const icon = item.querySelector(".acc-icon i");
                    if (icon) icon.className = "fa-solid fa-minus";
                    
                    // Smooth scroll item to view if it's off-screen
                    setTimeout(() => {
                        const rect = item.getBoundingClientRect();
                        const navHeight = navbar ? navbar.offsetHeight : 80;
                        if (rect.top < navHeight || rect.bottom > window.innerHeight) {
                            const targetScroll = window.scrollY + rect.top - navHeight - 20;
                            window.scrollTo({
                                top: targetScroll,
                                behavior: "smooth"
                            });
                        }
                    }, 400);
                }
            });
        }
    });

    // Recalculate max-height on active accordions when language switches
    const recalculateOpenAccordions = () => {
        accordionItems.forEach(item => {
            if (item.classList.contains("active")) {
                const content = item.querySelector(".accordion-content");
                if (content) {
                    setTimeout(() => {
                        content.style.maxHeight = content.scrollHeight + "px";
                    }, 50);
                }
            }
        });
    };

    // Recalculate heights on window resizing
    window.addEventListener("resize", () => {
        accordionItems.forEach(item => {
            if (item.classList.contains("active")) {
                const content = item.querySelector(".accordion-content");
                if (content) content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });

    // ==========================================================================
    // SMOOTH NAV SCROLLING OFFSET FIX
    // ==========================================================================
    const allLinks = document.querySelectorAll('a[href^="#"]');
    allLinks.forEach(link => {
        link.addEventListener("click", function(e) {
            const hash = this.getAttribute("href");
            if (hash === "#") return;
            
            const targetElement = document.querySelector(hash);
            if (targetElement) {
                e.preventDefault();
                const navHeight = navbar ? navbar.offsetHeight : 80;
                const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
                const offsetPosition = elementPosition - navHeight - 15;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });

                // If hash refers to a special badge card, let's auto-open its accordion!
                if (hash.startsWith("#practice-item-")) {
                    setTimeout(() => {
                        const header = targetElement.querySelector(".accordion-header");
                        if (header && !targetElement.classList.contains("active")) {
                            header.click();
                        }
                    }, 500);
                }
            }
        });
    });

    // ==========================================================================
    // INITIALIZATION
    // ==========================================================================
    initTheme();
    initLanguage();
    handleScroll();
});
