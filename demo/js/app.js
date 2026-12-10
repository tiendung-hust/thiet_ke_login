/**
 * Điều khiển giao diện chính:
 * - SCR-01: Thẻ Đăng nhập căn giữa tối giản
 * - SCR-02: Màn hình Chính sau khi đăng nhập thành công
 * - SCR-03: Ngăn kéo trượt Minh họa luồng thiết kế (mặc định đóng)
 * - Chuyển giao diện Sáng / Tối (lưu localStorage kèm fallback RAM)
 */
(function (global) {
    "use strict";

    var THEME_KEY = "assgm_login_theme_v1";
    var memoryTheme = "light";

    function readTheme() {
        try {
            var saved = global.localStorage.getItem(THEME_KEY);
            if (saved === "dark" || saved === "light") return saved;
        } catch (err) {
            return memoryTheme;
        }
        return "light";
    }

    function saveTheme(theme) {
        memoryTheme = theme;
        try {
            global.localStorage.setItem(THEME_KEY, theme);
        } catch (err) {
            // Đã lưu dự phòng vào memoryTheme
        }
    }

    function getInitials(fullName) {
        var parts = String(fullName || "").trim().split(/\s+/);
        if (parts.length === 0 || !parts[0]) return "U";
        if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }

    document.addEventListener("DOMContentLoaded", function () {
        // Khởi tạo kho dữ liệu D1: Users
        global.LoginDB.initUsersTable();

        // Giao diện Sáng / Tối
        var themeToggleBtn = document.getElementById("theme-toggle-btn");
        var themeIconMoon = document.getElementById("theme-icon-moon");
        var themeIconSun = document.getElementById("theme-icon-sun");

        // Ngăn kéo SCR-03
        var openDrawerBtn = document.getElementById("open-drawer-btn");
        var closeDrawerBtn = document.getElementById("close-drawer-btn");
        var drawerBackdrop = document.getElementById("drawer-backdrop");
        var designDrawer = document.getElementById("scr-03-drawer");
        var traceStatusDot = document.getElementById("trace-status-dot");

        // SCR-01
        var loginScreen = document.getElementById("scr-01-login");
        var loginForm = document.getElementById("login-form");
        var usernameInput = document.getElementById("username-input");
        var passwordInput = document.getElementById("password-input");
        var togglePasswordBtn = document.getElementById("toggle-password-btn");
        var pwIconEye = document.getElementById("pw-icon-eye");
        var pwIconEyeOff = document.getElementById("pw-icon-eye-off");
        var usernameErrorEl = document.getElementById("username-error");
        var passwordErrorEl = document.getElementById("password-error");
        var formAlertEl = document.getElementById("form-alert");
        var formAlertTextEl = document.getElementById("form-alert-text");
        var sampleFootnote = document.getElementById("sample-footnote");
        var sampleQuickFillBtn = document.getElementById("sample-quick-fill");
        var openDrawerLinkBtn = document.getElementById("open-drawer-link");

        // SCR-02
        var homeScreen = document.getElementById("scr-02-home");
        var avatarInitialsEl = document.getElementById("avatar-initials");
        var welcomeNameEl = document.getElementById("welcome-fullname");
        var infoUserIdEl = document.getElementById("info-userid");
        var infoUsernameEl = document.getElementById("info-username");
        var infoLoginAtEl = document.getElementById("info-loginat");
        var logoutBtn = document.getElementById("logout-btn");

        // Nội dung bên trong SCR-03
        var traceContainer = document.getElementById("trace-steps-container");
        var quickTestsContainer = document.getElementById("quick-tests-container");
        var usersTableBody = document.getElementById("users-table-body");
        var storageNoteEl = document.getElementById("storage-note");
        var resetDbBtn = document.getElementById("reset-db-btn");

        var isDrawerOpen = false;
        var currentTheme = readTheme();

        function applyTheme(theme) {
            currentTheme = theme === "dark" ? "dark" : "light";
            document.documentElement.setAttribute("data-theme", currentTheme);
            if (currentTheme === "dark") {
                themeIconMoon.classList.add("hidden");
                themeIconSun.classList.remove("hidden");
                themeToggleBtn.setAttribute("aria-label", "Chuyển sang giao diện sáng");
            } else {
                themeIconSun.classList.add("hidden");
                themeIconMoon.classList.remove("hidden");
                themeToggleBtn.setAttribute("aria-label", "Chuyển sang giao diện tối");
            }
            saveTheme(currentTheme);
        }

        function setStatusDot(state) {
            traceStatusDot.classList.remove("status-idle", "status-pass", "status-fail");
            if (state === "pass") traceStatusDot.classList.add("status-pass");
            else if (state === "fail") traceStatusDot.classList.add("status-fail");
            else traceStatusDot.classList.add("status-idle");
        }

        function openDrawer() {
            isDrawerOpen = true;
            drawerBackdrop.classList.remove("hidden");
            designDrawer.classList.add("open");
            designDrawer.setAttribute("aria-hidden", "false");
            openDrawerBtn.setAttribute("aria-expanded", "true");
            closeDrawerBtn.focus();
        }

        function closeDrawer() {
            isDrawerOpen = false;
            designDrawer.classList.remove("open");
            drawerBackdrop.classList.add("hidden");
            designDrawer.setAttribute("aria-hidden", "true");
            openDrawerBtn.setAttribute("aria-expanded", "false");
        }

        function clearErrors() {
            usernameErrorEl.textContent = "";
            passwordErrorEl.textContent = "";
            usernameInput.classList.remove("input-invalid");
            passwordInput.classList.remove("input-invalid");
            formAlertEl.classList.add("hidden");
            formAlertTextEl.textContent = "";
        }

        function resetPasswordVisibility() {
            passwordInput.type = "password";
            pwIconEye.classList.remove("hidden");
            pwIconEyeOff.classList.add("hidden");
            togglePasswordBtn.setAttribute("aria-label", "Hiện mật khẩu");
        }

        function showLoginScreen() {
            homeScreen.classList.add("hidden");
            loginScreen.classList.remove("hidden");
            sampleFootnote.classList.remove("hidden");
            usernameInput.focus();
        }

        function showHomeScreen(session) {
            avatarInitialsEl.textContent = getInitials(session.full_name);
            welcomeNameEl.textContent = session.full_name;
            infoUserIdEl.textContent = "#" + session.user_id;
            infoUsernameEl.textContent = session.username;
            infoLoginAtEl.textContent = session.login_at;

            loginScreen.classList.add("hidden");
            sampleFootnote.classList.add("hidden");
            homeScreen.classList.remove("hidden");
        }

        // Sự kiện chuyển Sáng / Tối
        themeToggleBtn.addEventListener("click", function () {
            applyTheme(currentTheme === "dark" ? "light" : "dark");
        });

        // Sự kiện mở / đóng Ngăn kéo SCR-03
        openDrawerBtn.addEventListener("click", function () {
            if (isDrawerOpen) closeDrawer();
            else openDrawer();
        });
        openDrawerLinkBtn.addEventListener("click", openDrawer);
        closeDrawerBtn.addEventListener("click", closeDrawer);
        drawerBackdrop.addEventListener("click", closeDrawer);
        document.addEventListener("keydown", function (ev) {
            if (ev.key === "Escape" && isDrawerOpen) {
                closeDrawer();
            }
        });

        // Bấm dòng tài khoản mẫu để điền nhanh
        sampleQuickFillBtn.addEventListener("click", function () {
            clearErrors();
            usernameInput.value = "nguyenvana";
            passwordInput.value = "123456";
            usernameInput.focus();
        });

        // Ẩn/hiện mật khẩu bằng icon mắt SVG
        togglePasswordBtn.addEventListener("click", function () {
            var isHidden = passwordInput.type === "password";
            passwordInput.type = isHidden ? "text" : "password";
            pwIconEye.classList.toggle("hidden", isHidden);
            pwIconEyeOff.classList.toggle("hidden", !isHidden);
            togglePasswordBtn.setAttribute("aria-label", isHidden ? "Ẩn mật khẩu" : "Hiện mật khẩu");
        });

        // Xóa lỗi ngay khi người dùng nhập lại
        usernameInput.addEventListener("input", function () {
            usernameErrorEl.textContent = "";
            usernameInput.classList.remove("input-invalid");
            formAlertEl.classList.add("hidden");
        });
        passwordInput.addEventListener("input", function () {
            passwordErrorEl.textContent = "";
            passwordInput.classList.remove("input-invalid");
            formAlertEl.classList.add("hidden");
        });

        // Xử lý submit form Đăng nhập
        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();
            clearErrors();

            var result = global.LoginAuth.authenticateUser(usernameInput.value, passwordInput.value);
            global.LoginTrace.renderTraceSteps(traceContainer, result.trace);

            if (!result.success) {
                setStatusDot("fail");
                if (result.fieldErrors.usernameError) {
                    usernameErrorEl.textContent = result.fieldErrors.usernameError;
                    usernameInput.classList.add("input-invalid");
                }
                if (result.fieldErrors.passwordError) {
                    passwordErrorEl.textContent = result.fieldErrors.passwordError;
                    passwordInput.classList.add("input-invalid");
                }
                formAlertTextEl.textContent = result.message;
                formAlertEl.classList.remove("hidden");
                return;
            }

            setStatusDot("pass");
            passwordInput.value = "";
            resetPasswordVisibility();
            showHomeScreen(result.session);
        });

        // Xử lý Đăng xuất
        logoutBtn.addEventListener("click", function () {
            var logoutResult = global.LoginAuth.logoutUser();
            global.LoginTrace.renderTraceSteps(traceContainer, logoutResult.trace);
            setStatusDot("idle");
            clearErrors();
            passwordInput.value = "";
            resetPasswordVisibility();
            showLoginScreen();
        });

        // Khôi phục lại dữ liệu bảng Users
        resetDbBtn.addEventListener("click", function () {
            global.LoginDB.resetUsersTable();
            global.LoginTrace.renderUsersTable(usersTableBody, storageNoteEl);
        });

        // Khởi tạo SCR-03: Kịch bản test nhanh & bảng Users
        global.LoginTrace.renderQuickTests(quickTestsContainer, function (scenario) {
            if (global.LoginAuth.getCurrentSession()) {
                global.LoginAuth.logoutUser();
                showLoginScreen();
            }
            clearErrors();
            usernameInput.value = scenario.username;
            passwordInput.value = scenario.password;
            if (global.innerWidth < 768) {
                closeDrawer();
            }
            usernameInput.focus();
        });
        global.LoginTrace.renderUsersTable(usersTableBody, storageNoteEl);

        // Áp dụng theme & khôi phục phiên nếu có
        applyTheme(currentTheme);

        var activeSession = global.LoginAuth.getCurrentSession();
        if (activeSession) {
            showHomeScreen(activeSession);
            setStatusDot("pass");
            global.LoginTrace.renderTraceSteps(traceContainer, [
                {
                    id: "1.4",
                    title: "Khôi phục phiên làm việc hiện tại",
                    dfdRef: "Tiến trình 1.4",
                    status: "pass",
                    inputSummary: "Phiên lưu trong trình duyệt: @" + activeSession.username,
                    outputSummary: "Đang hiển thị màn hình SCR-02",
                    detail: "Người dùng đã đăng nhập từ lúc " + activeSession.login_at + ". Nhấn Đăng xuất để kiểm thử lại từ đầu."
                }
            ]);
        } else {
            showLoginScreen();
            setStatusDot("idle");
            global.LoginTrace.renderTraceSteps(traceContainer, null);
        }
    });
})(window);
