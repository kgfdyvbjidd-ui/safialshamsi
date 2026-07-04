document.addEventListener("DOMContentLoaded", () => {
    let refreshSpecialtiesSlider = null;

    // ==========================================================================
    // STICKY HEADER SCROLL TRIGGER
    // ==========================================================================
    const navbar = document.getElementById("navbar");
    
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
    handleScroll(); // Trigger on load

    // ==========================================================================
    // MOBILE NAV DRAWER
    // ==========================================================================
    const mobileMenuBtn = document.getElementById("mobile-nav-toggle");
    const closeDrawerBtn = document.getElementById("drawer-close");
    const mobileDrawer = document.getElementById("mobile-drawer");
    const drawerOverlay = document.getElementById("drawer-overlay");
    const drawerLinks = document.querySelectorAll(".drawer-nav .drawer-link, .drawer-nav .drawer-cta-mobile");

    const openDrawer = () => {
        if (mobileDrawer && drawerOverlay) {
            mobileDrawer.classList.add("active");
            drawerOverlay.classList.add("active");
            document.body.style.overflow = "hidden"; // Prevent body scroll
        }
    };

    const closeDrawer = () => {
        if (mobileDrawer && drawerOverlay) {
            mobileDrawer.classList.remove("active");
            drawerOverlay.classList.remove("active");
            document.body.style.overflow = ""; // Allow body scroll
        }
    };

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener("click", openDrawer);
    }

    if (closeDrawerBtn) {
        closeDrawerBtn.addEventListener("click", closeDrawer);
    }

    if (drawerOverlay) {
        drawerOverlay.addEventListener("click", closeDrawer);
    }

    drawerLinks.forEach(link => {
        link.addEventListener("click", closeDrawer);
    });

    // ==========================================================================
    // VIEWPORT ENTRANCE SCROLL ANIMATION
    // ==========================================================================
    const animatableElements = document.querySelectorAll(
        ".animate-fade-in, .animate-slide-up, .animate-slide-left, .animate-slide-right"
    );

    const animationObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("appear");
                observer.unobserve(entry.target); // Trigger once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    animatableElements.forEach(el => {
        animationObserver.observe(el);
    });

    // ==========================================================================
    // STATISTICS COUNT-UP ANIMATION
    // ==========================================================================
    const counterSection = document.getElementById("counter-section");
    const statNumbers = document.querySelectorAll(".stat-number[data-target]");
    let countersStarted = false;

    const startCounters = () => {
        statNumbers.forEach(numEl => {
            const target = parseInt(numEl.getAttribute("data-target"), 10);
            const duration = 2000; // 2 seconds
            const startTime = performance.now();

            const updateNumber = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Ease out quad
                const easeProgress = progress * (2 - progress);
                const currentVal = Math.floor(easeProgress * target);
                
                numEl.textContent = currentVal;

                if (progress < 1) {
                    requestAnimationFrame(updateNumber);
                } else {
                    numEl.textContent = target; // Ensure exact final value
                }
            };

            requestAnimationFrame(updateNumber);
        });
    };

    if (counterSection) {
        const counterObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && !countersStarted) {
                countersStarted = true;
                startCounters();
                counterObserver.unobserve(counterSection);
            }
        }, {
            threshold: 0.3
        });

        counterObserver.observe(counterSection);
    }

    // ==========================================================================
    // CONTACT FORM SUBMISSION
    // ==========================================================================
    const contactForm = document.getElementById("legal-consultation-form");
    const formMessage = document.getElementById("form-message");
    const submitBtn = document.getElementById("submit-btn");

    if (contactForm && formMessage) {
        contactForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            
            // Clear previous messages
            formMessage.className = "form-message";
            formMessage.innerHTML = "";

            const currentLang = localStorage.getItem("lang") || "ar";
            const getTranslation = (key) => {
                return (typeof translations !== "undefined" && translations[currentLang] && translations[currentLang][key]) 
                    ? translations[currentLang][key] 
                    : key;
            };

            const showError = (msg) => {
                formMessage.className = "form-message error animate-fade-in appear";
                formMessage.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${msg}`;
            };

            const showSuccess = (msg) => {
                formMessage.className = "form-message success animate-fade-in appear";
                formMessage.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${msg}`;
            };

            // Get form values
            const nameVal = document.getElementById("client_name").value.trim();
            const phoneVal = document.getElementById("client_phone").value.trim();
            const emailInput = document.getElementById("client_email");
            const emailVal = emailInput ? emailInput.value.trim() : "";
            const caseTypeSelect = document.getElementById("case_type");
            const caseVal = caseTypeSelect ? caseTypeSelect.value : "";
            const detailsVal = document.getElementById("consultation_details").value.trim();

            // 1. Validate Name (at least 2 characters)
            if (nameVal.length < 2) {
                showError(getTranslation("form_validation_name"));
                document.getElementById("client_name").focus();
                return;
            }

            // 2. Validate Phone (numbers, spaces, dashes, +, minimum 7 characters)
            const phoneRegex = /^[+\d\s-]{7,25}$/;
            if (!phoneRegex.test(phoneVal)) {
                showError(getTranslation("form_validation_phone"));
                document.getElementById("client_phone").focus();
                return;
            }

            // 3. Validate Email (optional, but if present must be valid)
            if (emailVal !== "") {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(emailVal)) {
                    showError(getTranslation("form_validation_email"));
                    if (emailInput) emailInput.focus();
                    return;
                }
            }

            // 4. Validate Case Type (must select a valid option)
            if (!caseVal || caseVal === "") {
                showError(getTranslation("form_validation_case"));
                if (caseTypeSelect) caseTypeSelect.focus();
                return;
            }

            // 5. Validate Details (at least 10 characters)
            if (detailsVal.length < 10) {
                showError(getTranslation("form_validation_details"));
                document.getElementById("consultation_details").focus();
                return;
            }

            // Set loading state
            if (submitBtn) {
                submitBtn.disabled = true;
                const btnTextEl = submitBtn.querySelector("span");
                if (btnTextEl) btnTextEl.textContent = getTranslation("form_submit_loading");
            }

            try {
                const forminit = new Forminit();
                const FORM_ID = "ass66dcwh5a";
                const formData = new FormData(contactForm);

                const response = await forminit.submit(FORM_ID, formData);

                if (response.error) {
                    const errMsg = (response.error && typeof response.error === 'object') 
                        ? (response.error.message || JSON.stringify(response.error)) 
                        : (response.error || "Submission failed");
                    throw new Error(errMsg);
                }

                showSuccess(getTranslation("form_submit_success"));
                contactForm.reset();
            } catch (error) {
                console.error("Form integration error:", error);
                showError(error.message || getTranslation("form_submit_error"));
            } finally {
                // Reset button state
                if (submitBtn) {
                    submitBtn.disabled = false;
                    const btnTextEl = submitBtn.querySelector("span");
                    if (btnTextEl) btnTextEl.textContent = getTranslation("form_submit_btn");
                }
            }
        });
    }

    // ==========================================================================
    // TESTIMONIALS SLIDER
    // ==========================================================================
    const track = document.getElementById("testimonials-track");
    const prevBtn = document.getElementById("testimonial-prev");
    const nextBtn = document.getElementById("testimonial-next");
    const dotsContainer = document.getElementById("slider-dots");
    
    if (track && dotsContainer) {
        const cards = Array.from(track.children);
        let currentIndex = 0;
        
        // Generate dot indicators dynamically
        cards.forEach((_, index) => {
            const dot = document.createElement("button");
            dot.classList.add("dot");
            if (index === 0) dot.classList.add("active");
            dot.setAttribute("aria-label", `الذهاب إلى الرأي ${index + 1}`);
            dotsContainer.appendChild(dot);
            
            // Dot click event
            dot.addEventListener("click", () => {
                goToSlide(index);
            });
        });
        
        const dots = Array.from(dotsContainer.children);
        
        const updateSlider = () => {
            // Translate the track: in RTL flexbox, card index translates to right by (index * 100)%
            const isRTL = document.documentElement.getAttribute("dir") === "rtl";
            const directionMultiplier = isRTL ? 1 : -1;
            track.style.transform = `translateX(${directionMultiplier * currentIndex * 100}%)`;
            
            // Sync dots
            dots.forEach((dot, index) => {
                if (index === currentIndex) {
                    dot.classList.add("active");
                } else {
                    dot.classList.remove("active");
                }
            });
        };
        
        const goToSlide = (index) => {
            currentIndex = index;
            updateSlider();
        };
        
        // Next button moves index forward
        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                if (currentIndex < cards.length - 1) {
                    currentIndex++;
                } else {
                    currentIndex = 0;
                }
                updateSlider();
            });
        }
        
        // Prev button moves index backward
        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                if (currentIndex > 0) {
                    currentIndex--;
                } else {
                    currentIndex = cards.length - 1;
                }
                updateSlider();
            });
        }

        // Add auto slide (every 6 seconds)
        let autoSlideInterval = setInterval(() => {
            if (currentIndex < cards.length - 1) {
                currentIndex++;
            } else {
                currentIndex = 0;
            }
            updateSlider();
        }, 6000);

        // Pause/Reset auto-sliding on manual interaction
        const resetAutoSlide = () => {
            clearInterval(autoSlideInterval);
            autoSlideInterval = setInterval(() => {
                if (currentIndex < cards.length - 1) {
                    currentIndex++;
                } else {
                    currentIndex = 0;
                }
                updateSlider();
            }, 8000);
        };

        if (nextBtn) nextBtn.addEventListener("click", resetAutoSlide);
        if (prevBtn) prevBtn.addEventListener("click", resetAutoSlide);
        dots.forEach(dot => dot.addEventListener("click", resetAutoSlide));

        // Touch/Swipe Support
        let startX = 0;
        let endX = 0;
        
        track.addEventListener("touchstart", (e) => {
            startX = e.touches[0].clientX;
        }, { passive: true });
        
        track.addEventListener("touchend", (e) => {
            endX = e.changedTouches[0].clientX;
            handleSwipe();
        }, { passive: true });
        
        const handleSwipe = () => {
            const swipeThreshold = 50;
            const diffX = startX - endX;
            
            // In RTL:
            // Swiping left-to-right (diffX < 0) means pushing left (towards next card)
            // Swiping right-to-left (diffX > 0) means pushing right (towards prev card)
            if (Math.abs(diffX) > swipeThreshold) {
                const isRTL = document.documentElement.getAttribute("dir") === "rtl";
                const adjustedDiffX = diffX * (isRTL ? 1 : -1);
                if (adjustedDiffX < 0) {
                    if (currentIndex < cards.length - 1) {
                        currentIndex++;
                    } else {
                        currentIndex = 0;
                    }
                } else {
                    if (currentIndex > 0) {
                        currentIndex--;
                    } else {
                        currentIndex = cards.length - 1;
                    }
                }
                updateSlider();
                resetAutoSlide();
            }
        };
    }

    // ==========================================================================
    // SPECIALIZED SERVICES SLIDER
    // ==========================================================================
    const specTrack = document.getElementById("specialized-track");
    const specPrevBtn = document.getElementById("specialized-prev");
    const specNextBtn = document.getElementById("specialized-next");
    const specDotsContainer = document.getElementById("specialized-dots");
    
    if (specTrack && specDotsContainer) {
        const specCards = Array.from(specTrack.children);
        let specIndex = 0;
        
        // Generate dot indicators dynamically
        specCards.forEach((_, index) => {
            const dot = document.createElement("button");
            dot.classList.add("dot");
            if (index === 0) dot.classList.add("active");
            dot.setAttribute("aria-label", `الذهاب إلى الخدمة ${index + 1}`);
            specDotsContainer.appendChild(dot);
            
            // Dot click event
            dot.addEventListener("click", () => {
                goToSpecSlide(index);
            });
        });
        
        const specDots = Array.from(specDotsContainer.children);
        
        const updateSpecSlider = () => {
            // Translate the track: in RTL flexbox, card index translates to right by (index * 100)%
            const isRTL = document.documentElement.getAttribute("dir") === "rtl";
            const directionMultiplier = isRTL ? 1 : -1;
            specTrack.style.transform = `translateX(${directionMultiplier * specIndex * 100}%)`;
            
            // Sync dots
            specDots.forEach((dot, index) => {
                if (index === specIndex) {
                    dot.classList.add("active");
                } else {
                    dot.classList.remove("active");
                }
            });
        };
        
        const goToSpecSlide = (index) => {
            specIndex = index;
            updateSpecSlider();
        };
        
        // Next button moves index forward
        if (specNextBtn) {
            specNextBtn.addEventListener("click", () => {
                if (specIndex < specCards.length - 1) {
                    specIndex++;
                } else {
                    specIndex = 0;
                }
                updateSpecSlider();
            });
        }
        
        // Prev button moves index backward
        if (specPrevBtn) {
            specPrevBtn.addEventListener("click", () => {
                if (specIndex > 0) {
                    specIndex--;
                } else {
                    specIndex = specCards.length - 1;
                }
                updateSpecSlider();
            });
        }

        // Add auto play (every 4 seconds)
        let specAutoSlideInterval = setInterval(() => {
            if (specIndex < specCards.length - 1) {
                specIndex++;
            } else {
                specIndex = 0;
            }
            updateSpecSlider();
        }, 4000);

        // Pause/Reset auto-sliding on manual interaction
        const resetSpecAutoSlide = () => {
            clearInterval(specAutoSlideInterval);
            specAutoSlideInterval = setInterval(() => {
                if (specIndex < specCards.length - 1) {
                    specIndex++;
                } else {
                    specIndex = 0;
                }
                updateSpecSlider();
            }, 6000);
        };

        if (specNextBtn) specNextBtn.addEventListener("click", resetSpecAutoSlide);
        if (specPrevBtn) specPrevBtn.addEventListener("click", resetSpecAutoSlide);
        specDots.forEach(dot => dot.addEventListener("click", resetSpecAutoSlide));

        // Touch/Swipe Support
        let startXSpec = 0;
        let endXSpec = 0;
        
        specTrack.addEventListener("touchstart", (e) => {
            startXSpec = e.touches[0].clientX;
        }, { passive: true });
        
        specTrack.addEventListener("touchend", (e) => {
            endXSpec = e.changedTouches[0].clientX;
            handleSpecSwipe();
        }, { passive: true });
        
        const handleSpecSwipe = () => {
            const swipeThreshold = 50;
            const diffX = startXSpec - endXSpec;
            
            // In RTL:
            // Swiping left-to-right (diffX < 0) means pushing left (towards next card)
            if (Math.abs(diffX) > swipeThreshold) {
                const isRTL = document.documentElement.getAttribute("dir") === "rtl";
                const adjustedDiffX = diffX * (isRTL ? 1 : -1);
                if (adjustedDiffX < 0) {
                    if (specIndex < specCards.length - 1) {
                        specIndex++;
                    } else {
                        specIndex = 0;
                    }
                } else {
                    if (specIndex > 0) {
                        specIndex--;
                    } else {
                        specIndex = specCards.length - 1;
                    }
                }
                updateSpecSlider();
                resetSpecAutoSlide();
            }
        };
    }

    // ==========================================================================
    // SMOOTH NAV SCROLLING OFFSET CORRECTION
    // ==========================================================================
    const menuLinks = document.querySelectorAll('a[href^="#"]');
    
    menuLinks.forEach(link => {
        link.addEventListener("click", function(e) {
            const targetId = this.getAttribute("href");
            if (targetId === "#") return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                
                const offset = 80; // Approximate header height offset
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - offset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });

    // ==========================================================================
    // SPECIALTIES SLIDER (PRACTICE AREAS CAROUSEL)
    // ==========================================================================
    const specSliderTrack = document.getElementById("specialties-track");
    const specSliderPrevBtn = document.getElementById("specialties-prev");
    const specSliderNextBtn = document.getElementById("specialties-next");
    const specSliderWrapper = document.querySelector(".specialties-slider-wrapper");

    if (specSliderTrack) {
        let specSliderIndex = 4; // Start at index 4 (first original card)
        let specSliderAutoPlay = null;

        const getCardWidth = () => {
            const card = specSliderTrack.querySelector(".specialty-slide-card");
            if (!card) return 0;
            const style = window.getComputedStyle(card);
            const marginLeft = parseFloat(style.marginLeft) || 0;
            const marginRight = parseFloat(style.marginRight) || 0;
            return card.offsetWidth + marginLeft + marginRight;
        };

        const updateSpecSlider = (animate = true) => {
            if (!animate) {
                specSliderTrack.style.transition = "none";
            } else {
                specSliderTrack.style.transition = "transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)";
            }
            const cardWidth = getCardWidth();
            const isRTL = document.documentElement.getAttribute("dir") === "rtl";
            const directionMultiplier = isRTL ? 1 : -1;
            specSliderTrack.style.transform = `translateX(${directionMultiplier * specSliderIndex * cardWidth}px)`;
        };

        const handleTransitionEnd = () => {
            if (specSliderIndex >= 15) {
                specSliderIndex -= 11;
                updateSpecSlider(false);
            } else if (specSliderIndex <= 3) {
                specSliderIndex += 11;
                updateSpecSlider(false);
            }
        };

        const startAutoPlay = () => {
            stopAutoPlay();
            specSliderAutoPlay = setInterval(() => {
                specSliderIndex++;
                updateSpecSlider(true);
            }, 3000);
        };

        const stopAutoPlay = () => {
            if (specSliderAutoPlay) {
                clearInterval(specSliderAutoPlay);
                specSliderAutoPlay = null;
            }
        };

        // Event Listeners
        specSliderTrack.addEventListener("transitionend", handleTransitionEnd);

        if (specSliderPrevBtn) {
            specSliderPrevBtn.addEventListener("click", () => {
                specSliderIndex--;
                updateSpecSlider(true);
                startAutoPlay(); // Reset interval
            });
        }

        if (specSliderNextBtn) {
            specSliderNextBtn.addEventListener("click", () => {
                specSliderIndex++;
                updateSpecSlider(true);
                startAutoPlay(); // Reset interval
            });
        }

        // Hover behavior (pause on desktop)
        if (specSliderWrapper) {
            specSliderWrapper.addEventListener("mouseenter", stopAutoPlay);
            specSliderWrapper.addEventListener("mouseleave", startAutoPlay);
        }

        // Resize behavior
        window.addEventListener("resize", () => {
            updateSpecSlider(false);
        });

        // Swipe behavior
        let touchStartX = 0;
        let touchEndX = 0;
        let isSwipingSpec = false;

        specSliderTrack.addEventListener("touchstart", (e) => {
            touchStartX = e.touches[0].clientX;
            isSwipingSpec = true;
            stopAutoPlay();
        }, { passive: true });

        specSliderTrack.addEventListener("touchmove", (e) => {
            if (!isSwipingSpec) return;
            touchEndX = e.touches[0].clientX;
        }, { passive: true });

        specSliderTrack.addEventListener("touchend", () => {
            if (!isSwipingSpec) return;
            isSwipingSpec = false;
            
            const diffX = touchStartX - touchEndX;
            const threshold = 50;
            const isRTL = document.documentElement.getAttribute("dir") === "rtl";
            const adjustedDiffX = diffX * (isRTL ? 1 : -1);

            if (Math.abs(diffX) > threshold) {
                if (adjustedDiffX < 0) {
                    specSliderIndex++;
                } else {
                    specSliderIndex--;
                }
                updateSpecSlider(true);
            } else {
                updateSpecSlider(true);
            }
            startAutoPlay();
        });

        // Initial setup (defer slightly to ensure DOM layout is calculated)
        setTimeout(() => {
            updateSpecSlider(false);
            startAutoPlay();
        }, 100);

        refreshSpecialtiesSlider = () => updateSpecSlider(false);
    }

    // ==========================================================================
    // THEME & LANGUAGE SWITCHERS (DARK/LIGHT & AR/EN)
    // ==========================================================================
    const themeToggle = document.getElementById("theme-toggle");
    const themeToggleMobile = document.getElementById("theme-toggle-mobile");
    const langToggle = document.getElementById("lang-toggle");
    const langToggleMobile = document.getElementById("lang-toggle-mobile");

    const setTheme = (theme) => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
        
        const icon = theme === "dark" ? "fa-sun" : "fa-moon";
        const themeLabelKey = theme === "dark" ? "theme_light" : "theme_dark";
        const currentLang = localStorage.getItem("lang") || "ar";
        
        // Update desktop toggle icon
        if (themeToggle) {
            themeToggle.innerHTML = `<i class="fa-solid ${icon}"></i>`;
        }
        
        // Update mobile toggle icon and text
        if (themeToggleMobile) {
            const labelText = (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang][themeLabelKey])
                ? translations[currentLang][themeLabelKey]
                : (theme === "dark" ? "Light Mode" : "Dark Mode");
            themeToggleMobile.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${labelText}</span>`;
        }
    };

    const translatePage = (lang) => {
        document.documentElement.setAttribute("lang", lang);
        document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
        localStorage.setItem("lang", lang);

        if (typeof translations !== 'undefined' && translations[lang]) {
            // Translate all elements with data-i18n
            const elements = document.querySelectorAll("[data-i18n]");
            elements.forEach(el => {
                const key = el.getAttribute("data-i18n");
                if (translations[lang][key] !== undefined) {
                    el.textContent = translations[lang][key];
                }
            });

            // Translate placeholders
            const placeholders = document.querySelectorAll("[data-i18n-placeholder]");
            placeholders.forEach(el => {
                const key = el.getAttribute("data-i18n-placeholder");
                if (translations[lang][key] !== undefined) {
                    el.setAttribute("placeholder", translations[lang][key]);
                }
            });

            // Translate title and meta tags for SEO
            if (translations[lang]["seo_title"] !== undefined) {
                document.title = translations[lang]["seo_title"];
            }
            const metaDescription = document.querySelector('meta[name="description"]');
            if (metaDescription && translations[lang]["meta_description"] !== undefined) {
                metaDescription.setAttribute("content", translations[lang]["meta_description"]);
            }
            const metaKeywords = document.querySelector('meta[name="keywords"]');
            if (metaKeywords && translations[lang]["meta_keywords"] !== undefined) {
                metaKeywords.setAttribute("content", translations[lang]["meta_keywords"]);
            }
            const ogTitle = document.querySelector('meta[property="og:title"]');
            if (ogTitle && translations[lang]["og_title"] !== undefined) {
                ogTitle.setAttribute("content", translations[lang]["og_title"]);
            }
            const ogDescription = document.querySelector('meta[property="og:description"]');
            if (ogDescription && translations[lang]["og_description"] !== undefined) {
                ogDescription.setAttribute("content", translations[lang]["og_description"]);
            }
        }

        // Update switcher buttons text
        if (langToggle) {
            langToggle.textContent = lang === "ar" ? "EN" : "AR";
            langToggle.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "تحويل للعربية");
        }
        if (langToggleMobile) {
            langToggleMobile.textContent = lang === "ar" ? "EN" : "AR";
            langToggleMobile.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "تحويل للعربية");
        }

        // Sync theme toggle mobile text
        const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
        setTheme(currentTheme);
        
        // Defer slider translation / width calculations to ensure layout is updated
        setTimeout(() => {
            if (typeof refreshSpecialtiesSlider === "function") {
                refreshSpecialtiesSlider();
            }
        }, 50);
    };

    // Toggle Handlers
    const handleThemeToggle = () => {
        const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
        const newTheme = currentTheme === "dark" ? "light" : "dark";
        setTheme(newTheme);
    };

    const handleLangToggle = () => {
        const currentLang = localStorage.getItem("lang") || "ar";
        const newLang = currentLang === "ar" ? "en" : "ar";
        translatePage(newLang);
    };

    // Attach Event Listeners
    if (themeToggle) themeToggle.addEventListener("click", handleThemeToggle);
    if (themeToggleMobile) themeToggleMobile.addEventListener("click", handleThemeToggle);
    if (langToggle) langToggle.addEventListener("click", handleLangToggle);
    if (langToggleMobile) langToggleMobile.addEventListener("click", handleLangToggle);

    // Initial Sync
    const initialTheme = localStorage.getItem("theme") || "light";
    const initialLang = localStorage.getItem("lang") || "ar";
    translatePage(initialLang);
    setTheme(initialTheme);
});
