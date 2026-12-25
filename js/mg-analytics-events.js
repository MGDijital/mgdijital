(() => {
    "use strict";

    // ============================================
    // 1. CONFIG
    // ============================================

    if (window.__mgAnalyticsInitialized) return;
    window.__mgAnalyticsInitialized = true;

    const CONFIG = {
        GA_ID: "G-X2TWJJZHHZ",

        CONSENT_KEY: "mg_analytics_consent_v1",

        DEBUG: false
    };

    const EVENT_NAMES = new Set([
        "mg_nav_click",
        "mg_demo_click",
        "mg_contact_click",
        "mg_phone_click",
        "mg_email_click",
        "mg_whatsapp_click",
        "mg_copy_click",
        "mg_social_click",
        "mg_privacy_click",
        "mg_menu_toggle",
        "mg_section_view",
        "mg_demo_action"
    ]);

    // Yalnizca onceden tanimlanmis,
    // kisisel bilgi icermeyen etiketler.

    const ALLOWED_LABELS = new Set([
        // Ana sayfa
        "home_logo",
        "solution",
        "features",
        "how_it_works",
        "sectors",
        "developer",
        "explore_features",
        "live_demo",
        "request_demo_meeting",
        "platform_discussion",
        "case_demo",
        "process_contact",
        "call_contact",
        "email_contact",
        "linkedin_placeholder",
        "mobile_menu",

        // Iletisim sayfasi
        "return_home",
        "email_demo",
        "whatsapp_contact",
        "whatsapp_demo",
        "email_copy",
        "privacy_policy",

        // Servis formu tanitim sayfasi
        "demo_form",
        "demo_hero",
        "demo_footer",
        "contact_hero",
        "contact_footer",
        "contact_header",
        "form_demo",
        "footer_demo",
        "footer_contact",
        "footer_email",
        "home_breadcrumb",
        "maintenance_form_example",
        "maintenance_form_pdf",
        "service_breadcrumb_home",
        "service_cta_contact",
        "service_example_nav",
        "service_faq_nav",
        "service_features_nav",
        "service_sectors_nav",
        "service_steps_nav",
        "service_header_contact",
        "service_hero_demo",
        "service_footer_home",
        "service_footer_demo",
        "service_footer_contact",
        "service_footer_email",
        "service_footer_privacy",
        "contact_page",
        "analytics_privacy",
        "analytics_terms",
        "faq",

        // Cozumler ve servis cagri yonetimi
        "solutions",
        "solutions_form",
        "solutions_dispatch",
        "dispatch_page",
        "dispatch_breadcrumb_home",
        "dispatch_nav_features",
        "dispatch_nav_steps",
        "dispatch_nav_sectors",
        "dispatch_nav_faq",
        "dispatch_header_contact",
        "dispatch_hero_contact",
        "dispatch_hero_steps",
        "dispatch_form_link",
        "dispatch_cta_contact",
        "dispatch_footer_home",
        "dispatch_footer_form",
        "dispatch_footer_demo",
        "dispatch_footer_contact",
        "dispatch_footer_privacy",
        "service_dispatch_link",

        // Kombi sayfasi
        "kombi_example_nav",

        // Demo sayfasi
        "demo_home_logo",
        "demo_return_home",
        "demo_add_device",
        "demo_remove_device",
        "demo_add_part",
        "demo_remove_part",
        "demo_sign_technician",
        "demo_sign_customer",
        "demo_clear_technician",
        "demo_clear_customer",
        "demo_reset",
        "demo_print_requested",
        "demo_submit_invalid",
        "demo_service_type",
        "demo_control_check",
        "demo_view_new",
        "demo_view_history"
    ]);

    const ALLOWED_PLACEMENTS = new Set([
        "header",
        "hero",
        "contact",
        "footer",
        "content",
        "navigation",
        "breadcrumb",
        "cta",
        "sidebar",
        "demo",
        "form"
    ]);

    const ALLOWED_SECTIONS = new Set([
        // Ana sayfa
        "hero",
        "solution",
        "features",
        "how_it_works",
        "sectors",
        "developer",
        "contact_cta",
        "faq",
        "solutions",
        "sample_case",
        "project_process",
        "dispatch_hero",
        "dispatch_features",
        "dispatch_steps",
        "dispatch_sectors",
        "dispatch_custom",
        "dispatch_faq",
        "dispatch_cta",
        "dispatch_definition",
        "kombi_example",

        // Iletisim
        "contact_hero",
        "contact_methods",
        "demo_methods",

        // Urun tanitim
        "service_hero",
        "service_definition",
        "service_steps",
        "service_sectors",
        "service_faq",
        "service_cta",

        "product_hero",
        "product_intro",
        "product_benefits",
        "product_steps",
        "product_sectors",
        "product_faq",
        "product_cta",

        // Alternatif bolum kimlikleri
        "form_hero",
        "form_intro",
        "form_benefits",
        "form_steps",
        "form_sectors",
        "form_faq",
        "form_cta",

        // Demo
        "demo_hero",
        "demo_customer",
        "demo_equipment",
        "demo_operations",
        "demo_signatures",
        "demo_form",
        "demo_customer_info",
        "demo_devices",
        "demo_checks",
        "demo_history",
        "demo_contact"
    ]);

    const DEMO_ACTIONS = new Set([
        "demo_add_device",
        "demo_remove_device",
        "demo_add_part",
        "demo_remove_part",
        "demo_sign_technician",
        "demo_sign_customer",
        "demo_clear_technician",
        "demo_clear_customer",
        "demo_reset",
        "demo_print_requested",
        "demo_submit_invalid",
        "demo_service_type",
        "demo_control_check",
        "demo_history_search",
        "demo_history_open",
        "demo_history_pdf",
        "demo_history_send"
    ]);

    // ============================================
    // 2. STATE
    // ============================================

    let enabled = false;
    let gaLoaded = false;
    let sectionObserver = null;

    const viewedSections = new Set();
    const startedSignatures = new Set();

    // ============================================
    // 3. DEBUG
    // ============================================

    function debug(...args) {
        if (!CONFIG.DEBUG) return;

        console.log("[MG Analytics]", ...args);
    }

    // ============================================
    // 4. CONSENT STORAGE
    // ============================================

    function getConsent() {
        try {
            return localStorage.getItem(CONFIG.CONSENT_KEY);
        } catch (error) {
            debug("Consent okunamadi", error);
            return null;
        }
    }

    function setConsent(value) {
        try {
            localStorage.setItem(
                CONFIG.CONSENT_KEY,
                value
            );
        } catch (error) {
            debug("Consent kaydedilemedi", error);
        }
    }

    // ============================================
    // 5. GA4 EVENT TRACKING
    // ============================================

    function track(eventName, params = {}) {
        if (!enabled) return false;

        if (!EVENT_NAMES.has(eventName)) {
            debug("Izin verilmeyen event:", eventName);
            return false;
        }

        if (typeof window.gtag !== "function") {
            debug("gtag mevcut degil");
            return false;
        }

        // GA4'e yalnizca izin verilen
        // parametreleri gonderiyoruz.
        const safeParams = {};

        if (
            typeof params.link_id === "string" &&
            ALLOWED_LABELS.has(params.link_id)
        ) {
            safeParams.link_id = params.link_id;
        }

        if (
            typeof params.placement === "string" &&
            ALLOWED_PLACEMENTS.has(params.placement)
        ) {
            safeParams.placement = params.placement;
        }

        if (
            typeof params.section_id === "string" &&
            ALLOWED_SECTIONS.has(params.section_id)
        ) {
            safeParams.section_id = params.section_id;
        }

        if (
            typeof params.action_id === "string" &&
            DEMO_ACTIONS.has(params.action_id)
        ) {
            safeParams.action_id = params.action_id;
        }

        // URL query string veya hash eklenmez.
        safeParams.page_path = window.location.pathname;

        safeParams.transport_type = "beacon";

        window.gtag(
            "event",
            eventName,
            safeParams
        );

        debug("Event:", eventName, safeParams);

        return true;
    }

    // ============================================
    // 6. GOOGLE ANALYTICS INITIALIZATION
    // ============================================

    // Onay geri alindiginda Google Analytics cerezlerini siler.
    function clearAnalyticsCookies() {
        const names = document.cookie
            .split(";")
            .map((cookie) => cookie.split("=")[0].trim())
            .filter((name) => /^(_ga|_ga_.+|_gid|_gat(_.+)?)$/.test(name));

        if (names.length === 0) return;

        const parts = window.location.hostname.split(".");
        const domains = [""];

        for (let i = 0; i < parts.length - 1; i++) {
            domains.push("; domain=." + parts.slice(i).join("."));
        }

        names.forEach((name) => {
            domains.forEach((domain) => {
                document.cookie =
                    name + "=; Max-Age=0; path=/" + domain + "; SameSite=Lax";
            });
        });
    }

    function enableAnalytics() {
        if (enabled) return;

        enabled = true;
        window["ga-disable-" + CONFIG.GA_ID] = false;

        if (!gaLoaded) {
            gaLoaded = true;

            window.dataLayer =
                window.dataLayer || [];

            if (typeof window.gtag !== "function") {
                window.gtag = function () {
                    window.dataLayer.push(arguments);
                };
            }

            window.gtag("consent", "default", {
                analytics_storage: "granted",
                ad_storage: "denied",
                ad_user_data: "denied",
                ad_personalization: "denied"
            });

            window.gtag("js", new Date());

            window.gtag("config", CONFIG.GA_ID);

            const script = document.createElement(
                "script"
            );

            script.async = true;

            script.src =
                "https://www.googletagmanager.com/gtag/js?id=" +
                encodeURIComponent(CONFIG.GA_ID);

            document.head.appendChild(script);
        } else {
            window.gtag("consent", "update", {
                analytics_storage: "granted",
                ad_storage: "denied",
                ad_user_data: "denied",
                ad_personalization: "denied"
            });
        }

        startSectionTracking();

        debug("Analytics aktif");
    }

    function rejectAnalytics() {
        enabled = false;
        window["ga-disable-" + CONFIG.GA_ID] = true;

        if (sectionObserver) {
            sectionObserver.disconnect();
            sectionObserver = null;
        }

        if (typeof window.gtag === "function") {
            window.gtag("consent", "update", {
                analytics_storage: "denied",
                ad_storage: "denied",
                ad_user_data: "denied",
                ad_personalization: "denied"
            });
        }

        clearAnalyticsCookies();

        debug("Analytics reddedildi");
    }

    // ============================================
    // 7. CONSENT BANNER
    // ============================================

    const consentBanner =
        document.getElementById("mgConsentBanner");

    const consentSettings =
        document.getElementById("mgConsentSettings");

    function showConsentBanner() {
        if (consentBanner) {
            consentBanner.hidden = false;
        }
    }

    function hideConsentBanner() {
        if (consentBanner) {
            consentBanner.hidden = true;
        }
    }

    function handleConsent(value) {
        if (value === "accept") {
            setConsent("accepted");
            enableAnalytics();
            hideConsentBanner();
        }

        if (value === "reject") {
            setConsent("rejected");
            rejectAnalytics();
            hideConsentBanner();
        }
    }

    // Banner icindeki butonlar
    document.addEventListener("click", (event) => {
        const target =
            event.target instanceof Element
                ? event.target.closest(
                    "[data-mg-consent]"
                )
                : null;

        if (!target) return;

        const answer = target.getAttribute(
            "data-mg-consent"
        );

        handleConsent(answer);
    });

    if (consentSettings) {
        consentSettings.addEventListener(
            "click",
            showConsentBanner
        );
    }

    // Daha once verilen izin
    const storedConsent = getConsent();

    if (storedConsent === "accepted") {
        enableAnalytics();
    } else if (storedConsent === "rejected") {
        rejectAnalytics();
    } else {
        showConsentBanner();
    }

    // ============================================
    // 8. CLICK EVENT TRACKING
    // ============================================

    document.addEventListener("click", (event) => {
        if (!enabled) return;

        const target =
            event.target instanceof Element
                ? event.target.closest(
                    "[data-mg-event]"
                )
                : null;

        if (!target) return;

        const eventName = target.getAttribute(
            "data-mg-event"
        );

        const label = target.getAttribute(
            "data-mg-label"
        );

        const placement = target.getAttribute(
            "data-mg-placement"
        );

        if (!EVENT_NAMES.has(eventName)) {
            return;
        }

        // Demo eylemleri asagidaki ozel dinleyicilerle bir kez olculur.
        if (eventName === "mg_demo_action") {
            return;
        }

        if (!ALLOWED_LABELS.has(label)) {
            debug("Bilinmeyen label:", label);
            return;
        }

        if (!ALLOWED_PLACEMENTS.has(placement)) {
            debug("Bilinmeyen placement:", placement);
            return;
        }

        track(eventName, {
            link_id: label,
            placement
        });
    });

    // ============================================
    // 9. SECTION VIEW TRACKING
    // ============================================

    function startSectionTracking() {
        if (
            sectionObserver ||
            !("IntersectionObserver" in window)
        ) {
            return;
        }

        const sections = document.querySelectorAll(
            "[data-mg-section]"
        );

        if (sections.length === 0) return;

        sectionObserver = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) {
                        continue;
                    }

                    const sectionId =
                        entry.target.getAttribute(
                            "data-mg-section"
                        );

                    if (!ALLOWED_SECTIONS.has(sectionId)) {
                        continue;
                    }

                    if (viewedSections.has(sectionId)) {
                        continue;
                    }

                    viewedSections.add(sectionId);

                    track("mg_section_view", {
                        section_id: sectionId
                    });

                    sectionObserver.unobserve(
                        entry.target
                    );
                }
            },
            {
                threshold: 0.25
            }
        );

        sections.forEach((section) => {
            sectionObserver.observe(section);
        });

        debug("Section tracking aktif");
    }

    // ============================================
    // 10. DEMO FORM TRACKING
    // ============================================

    const demoForm =
        document.getElementById("serviceForm");

    if (demoForm) {
        debug("Demo formu bulundu");

        // ----------------------------------------
        // Cihaz ekle
        // ----------------------------------------

        const addDevice =
            document.getElementById("addDevice");

        if (addDevice) {
            addDevice.addEventListener("click", () => {
                trackDemoAction("demo_add_device");
            });
        }

        // ----------------------------------------
        // Parca ekle
        // ----------------------------------------

        const addPart =
            document.getElementById("addPart");

        if (addPart) {
            addPart.addEventListener("click", () => {
                trackDemoAction("demo_add_part");
            });
        }

        // ----------------------------------------
        // Cihaz / parca sil
        // ----------------------------------------

        demoForm.addEventListener("click", (event) => {
            const button =
                event.target instanceof Element
                    ? event.target.closest(".remove")
                    : null;

            if (!button) return;

            if (button.closest("#devices")) {
                trackDemoAction("demo_remove_device");
            }

            if (button.closest("#parts")) {
                trackDemoAction("demo_remove_part");
            }
        });

        // ----------------------------------------
        // Imza baslangici
        // ----------------------------------------

        const techCanvas =
            document.getElementById("techSig");

        const clientCanvas =
            document.getElementById("clientSig");

        function handleSignatureStart(
            canvas,
            action
        ) {
            if (!canvas) return;

            canvas.addEventListener(
                "pointerdown",
                () => {
                    // Her izinli sayfa goruntulemesinde
                    // ilk imza baslangicini olcer.
                    if (startedSignatures.has(action)) {
                        return;
                    }

                    startedSignatures.add(action);

                    trackDemoAction(action);
                }
            );
        }

        handleSignatureStart(
            techCanvas,
            "demo_sign_technician"
        );

        handleSignatureStart(
            clientCanvas,
            "demo_sign_customer"
        );

        // ----------------------------------------
        // Imza temizleme
        // ----------------------------------------

        demoForm.addEventListener("click", (event) => {
            const button =
                event.target instanceof Element
                    ? event.target.closest(
                        "[data-clear]"
                    )
                    : null;

            if (!button) return;

            const canvasId = button.getAttribute(
                "data-clear"
            );

            if (canvasId === "techSig") {
                trackDemoAction(
                    "demo_clear_technician"
                );
            }

            if (canvasId === "clientSig") {
                trackDemoAction(
                    "demo_clear_customer"
                );
            }
        });

        // ----------------------------------------
        // Formu sifirla
        // ----------------------------------------

        demoForm.addEventListener("reset", () => {
            trackDemoAction("demo_reset");
        });

        // ----------------------------------------
        // PDF olusturma girisimi
        // ----------------------------------------

        demoForm.addEventListener("submit", () => {
            if (!demoForm.checkValidity()) {
                trackDemoAction(
                    "demo_submit_invalid"
                );

                return;
            }

            trackDemoAction(
                "demo_print_requested"
            );
        });

        // ----------------------------------------
        // Hizmet turu secimi
        // ----------------------------------------

        demoForm.addEventListener("change", (event) => {
            const target = event.target;

            if (!(target instanceof HTMLInputElement)) {
                return;
            }

            if (target.name === "hizmet") {
                trackDemoAction(
                    "demo_service_type"
                );
            }

            if (target.name === "kontrol") {
                trackDemoAction(
                    "demo_control_check"
                );
            }
        });
    }

    // ----------------------------------------
    // Gecmis kayitlar (arama metni gonderilmez)
    // ----------------------------------------

    const historyView =
        document.getElementById("historyView");

    if (historyView) {
        const historySearch =
            document.getElementById("history-search");

        if (historySearch) {
            historySearch.addEventListener(
                "input",
                () => {
                    trackDemoActionOnce(
                        "demo_history_search"
                    );
                }
            );
        }

        historyView.addEventListener("click", (event) => {
            const button =
                event.target instanceof Element
                    ? event.target.closest(
                        'button[data-mg-event="mg_demo_action"]'
                    )
                    : null;

            if (!button) return;

            trackDemoAction(
                button.getAttribute("data-mg-label")
            );
        });
    }

    // ============================================
    // 11. DEMO ACTION HELPER
    // ============================================

    function trackDemoAction(actionId) {
        if (!DEMO_ACTIONS.has(actionId)) {
            return;
        }

        track("mg_demo_action", {
            action_id: actionId,
            placement: "demo"
        });
    }

    const sentDemoActions = new Set();

    function trackDemoActionOnce(actionId) {
        if (sentDemoActions.has(actionId)) {
            return;
        }

        sentDemoActions.add(actionId);
        trackDemoAction(actionId);
    }

    // ============================================
    // 12. PUBLIC SAFE TRACK METHOD
    // ============================================

    // Gerektiginde mevcut site JS kodundan
    // kontrollu event gondermek icin.

    window.mgAnalyticsTrack = function (
        eventName,
        params = {}
    ) {
        return track(eventName, params);
    };

    debug("MG Analytics Tracker hazir");
})();