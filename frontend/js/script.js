// ============================================
// FertiAI - Global Frontend JavaScript
// ============================================

document.addEventListener("DOMContentLoaded", () => {

    // ========================================
    // 1. Mobile Navigation
    // ========================================

    const menuButton = document.getElementById("menuBtn");
    const mobileMenu = document.getElementById("mobileMenu");
    const menuOverlay = document.getElementById("menuOverlay");

    function closeMobileMenu() {
        mobileMenu?.classList.remove("open");
        menuOverlay?.classList.remove("active");

        menuButton?.setAttribute("aria-expanded", "false");
    }

    function toggleMobileMenu() {
        const isOpen = mobileMenu?.classList.toggle("open");

        menuOverlay?.classList.toggle("active", Boolean(isOpen));

        menuButton?.setAttribute(
            "aria-expanded",
            String(Boolean(isOpen))
        );
    }

    menuButton?.addEventListener("click", toggleMobileMenu);

    menuOverlay?.addEventListener("click", closeMobileMenu);

    mobileMenu?.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMobileMenu);
    });


    // ========================================
    // 2. Active Navigation Links
    // ========================================

    const currentPage = window.location.pathname
        .split("/")
        .pop() || "index.html";

    document.querySelectorAll("[data-nav-link]").forEach(link => {

        const linkPage = link.getAttribute("href");

        if (linkPage === currentPage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }

    });


    // ========================================
    // 3. Password Visibility
    // ========================================

    document.querySelectorAll(".toggle-password").forEach(button => {

        button.addEventListener("click", () => {

            const targetId = button.dataset.target;

            const input = targetId
                ? document.getElementById(targetId)
                : button.parentElement.querySelector("input");

            if (!input) return;

            const visible = input.type === "password";

            input.type = visible ? "text" : "password";

            button.setAttribute(
                "aria-label",
                visible ? "Hide password" : "Show password"
            );

        });

    });


    // ========================================
    // 4. Dynamic Footer Year
    // ========================================

    document.querySelectorAll("[data-current-year]").forEach(element => {

        element.textContent = new Date().getFullYear();

    });


    // ========================================
    // 5. Smooth Scrolling
    // ========================================

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });


    // ========================================
    // 6. Notification System
    // ========================================

    window.FertiAI = window.FertiAI || {};

    window.FertiAI.notify = function (message, type = "success") {

        const notification = document.createElement("div");

        const colors = {
            success: "#166534",
            error: "#991b1b",
            warning: "#92400e",
            info: "#1e40af"
        };

        notification.textContent = message;

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            max-width: 350px;
            padding: 15px 20px;
            border-radius: 10px;
            background: ${colors[type] || colors.info};
            color: white;
            font-size: 14px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3500);

    };


    // ========================================
    // 7. Theme Switching
    // ========================================

    const themeButton = document.getElementById("themeToggle");

    const THEME_KEY = "fertiai-theme";

    function applyTheme(theme) {

        document.documentElement.classList.toggle(
            "dark",
            theme === "dark"
        );

        themeButton?.setAttribute(
            "aria-label",
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        );

    }

    const savedTheme = localStorage.getItem(THEME_KEY) || "light";

    applyTheme(savedTheme);

    themeButton?.addEventListener("click", () => {

        const newTheme = document.documentElement.classList.contains("dark")
            ? "light"
            : "dark";

        localStorage.setItem(THEME_KEY, newTheme);

        applyTheme(newTheme);

    });


    // ========================================
    // 8. Common Form Validation
    // ========================================

    document.querySelectorAll("form[data-validate]").forEach(form => {

        form.addEventListener("submit", event => {

            const inputs = form.querySelectorAll(
                "input[required], select[required], textarea[required]"
            );

            let valid = true;

            inputs.forEach(input => {

                if (!input.checkValidity()) {

                    input.reportValidity();

                    valid = false;

                }

            });

            if (!valid) {
                event.preventDefault();
            }

        });

    });


    // ========================================
    // 9. Back To Top
    // ========================================

    const backToTop = document.getElementById("backToTop");

    backToTop?.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // ========================================
    // 10. Logout Functionality
    // ========================================

    document.querySelectorAll("[data-logout]").forEach(button => {

        button.addEventListener("click", () => {

            const confirmed = confirm(
                "Are you sure you want to log out?"
            );

            if (!confirmed) return;

            sessionStorage.removeItem("fertiai_authenticated");

            localStorage.removeItem("fertiai_authenticated");

            window.location.replace("login.html");

        });

    });


    // ========================================
    // 11. Keyboard Accessibility
    // ========================================

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closeMobileMenu();
        }

    });

    // ==========================================
    // FERTIAI SETTINGS
    // ==========================================

    document.addEventListener("DOMContentLoaded", () => {

        // Check whether the current page is Settings
        const profileForm = document.getElementById("profileForm");

        if (!profileForm) return;


        // ==========================================
        // USER PROFILE
        // ==========================================

        const user = JSON.parse(
            localStorage.getItem("fertiai_user") ||
            sessionStorage.getItem("fertiai_user") ||
            "null"
        );

        if (user) {
            const name = user.name || user.full_name || "User";
            const email = user.email || "";

            document.getElementById("profileName").value = name;
            document.getElementById("profileEmail").value = email;
            document.getElementById("headerUserName").textContent = name;

            document.getElementById("userAvatar").textContent =
                name.charAt(0).toUpperCase();
        }


        // ==========================================
        // LOAD SETTINGS
        // ==========================================

        const settings = JSON.parse(
            localStorage.getItem("fertiai_settings") || "{}"
        );

        const darkModeToggle =
            document.getElementById("darkModeToggle");

        const predictionToggle =
            document.getElementById("predictionNotifications");

        const updateToggle =
            document.getElementById("updateNotifications");


        darkModeToggle.checked = settings.darkMode || false;

        predictionToggle.checked =
            settings.predictionNotifications !== false;

        updateToggle.checked =
            settings.updateNotifications !== false;


        // ==========================================
        // SAVE SETTINGS
        // ==========================================

        function saveSettings() {

            const updatedSettings = {
                darkMode: darkModeToggle.checked,
                predictionNotifications: predictionToggle.checked,
                updateNotifications: updateToggle.checked
            };

            localStorage.setItem(
                "fertiai_settings",
                JSON.stringify(updatedSettings)
            );
        }

        darkModeToggle.addEventListener("change", () => {
            saveSettings();

            alert("Appearance preference saved.");
        });

        predictionToggle.addEventListener("change", saveSettings);

        updateToggle.addEventListener("change", saveSettings);


        // ==========================================
        // PROFILE FORM
        // ==========================================

        profileForm.addEventListener("submit", (event) => {

            event.preventDefault();

            alert(
                "Profile editing is not connected to the backend yet."
            );

        });


        // ==========================================
        // LOGOUT
        // ==========================================

        function logout() {

            const confirmed = confirm(
                "Are you sure you want to log out?"
            );

            if (!confirmed) return;

            localStorage.removeItem("fertiai_user");
            sessionStorage.removeItem("fertiai_user");

            localStorage.removeItem("fertiai-authenticated");
            sessionStorage.removeItem("fertiai-authenticated");

            window.location.href = "login.html";
        }

        document.getElementById("logoutBtn")
            .addEventListener("click", logout);

        document.getElementById("signOutBtn")
            .addEventListener("click", logout);


        // ==========================================
        // CHANGE PASSWORD
        // ==========================================

        document.getElementById("changePasswordBtn")
            .addEventListener("click", () => {

                alert(
                    "Password management will be available after backend integration."
                );

            });


        // ==========================================
        // MOBILE SIDEBAR
        // ==========================================

        const sidebar = document.getElementById("sidebar");

        const overlay = document.getElementById("sidebarOverlay");

        const menuBtn = document.getElementById("menuBtn");

        function closeSidebar() {

            sidebar.classList.remove("open");

            overlay.classList.remove("show");

        }

        menuBtn.addEventListener("click", () => {

            sidebar.classList.toggle("open");

            overlay.classList.toggle("show");

        });

        overlay.addEventListener("click", closeSidebar);

    });

    function applyTheme(isDark) {
        document.body.classList.toggle("dark-mode", isDark);
        document.documentElement.classList.toggle("dark-mode", isDark);

        darkModeToggle.checked = isDark;
    }

    applyTheme(settings.darkMode || false);

    darkModeToggle.addEventListener("change", () => {
        settings.darkMode = darkModeToggle.checked;

        applyTheme(settings.darkMode);

        localStorage.setItem(
            "fertiai_settings",
            JSON.stringify(settings)
        );
    });

});