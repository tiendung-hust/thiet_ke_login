/**
 * Điều khiển giao diện chính:
 * - SCR-01: Màn hình Đăng nhập
 * - SCR-02: Màn hình Chính sau khi đăng nhập thành công
 * - SCR-03: Panel Minh họa luồng thiết kế (bật/tắt)
 */
(function (global) {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        // Khởi tạo kho dữ liệu D1: Users
        global.LoginDB.initUsersTable();

        // Tham chiếu các thành phần DOM
        var appLayout = document.getElementById("app-layout");
        var toggleDesignBtn = document.getElementById("toggle-design-btn");
        var designPanel = document.getElementById("scr-03-panel");

        // SCR-01
        var loginScreen = document.getElementById("scr-01-login");
        var loginForm = document.getElementById("login-form");
        var usernameInput = document.getElementById("username-input");
        var passwordInput = document.getElementById("password-input");
        var togglePasswordBtn = document.getElementById("toggle-password-btn");
        var usernameErrorEl = document.getElementById("username-error");
        var passwordErrorEl = document.getElementById("password-error");
        var formAlertEl = document.getElementById("form-alert");

        // SCR-02
        var homeScreen = document.getElementById("scr-02-home");
        var welcomeNameEl = document.getElementById("welcome-fullname");
        var infoUserIdEl = document.getElementById("info-userid");
        var infoUsernameEl = document.getElementById("info-username");
        var infoLoginAtEl = document.getElementById("info-loginat");
        var logoutBtn = document.getElementById("logout-btn");

        // SCR-03
        var traceContainer = document.getElementById("trace-steps-container");
        var quickTestsContainer = document.getElementById("quick-tests-container");
        var usersTableBody = document.getElementById("users-table-body");
        var storageNoteEl = document.getElementById("storage-note");
        var resetDbBtn = document.getElementById("reset-db-btn");

        var isPanelVisible = true;

        function setPanelVisibility(visible) {
            isPanelVisible = visible;
            if (visible) {
                designPanel.classList.remove("hidden");
                appLayout.classList.remove("panel-closed");
                toggleDesignBtn.textContent = "Ẩn minh họa thiết kế";
                toggleDesignBtn.setAttribute("aria-pressed", "true");
            } else {
                designPanel.classList.add("hidden");
                appLayout.classList.add("panel-closed");
                toggleDesignBtn.textContent = "Hiện minh họa thiết kế";
                toggleDesignBtn.setAttribute("aria-pressed", "false");
            }
        }

        function clearErrors() {
            usernameErrorEl.textContent = "";
            passwordErrorEl.textContent = "";
            usernameInput.classList.remove("input-invalid");
            passwordInput.classList.remove("input-invalid");
            formAlertEl.classList.add("hidden");
            formAlertEl.textContent = "";
        }

        function showLoginScreen() {
            homeScreen.classList.add("hidden");
            loginScreen.classList.remove("hidden");
            usernameInput.focus();
        }

        function showHomeScreen(session) {
            welcomeNameEl.textContent = session.full_name;
            infoUserIdEl.textContent = "#" + session.user_id;
            infoUsernameEl.textContent = session.username;
            infoLoginAtEl.textContent = session.login_at;

            loginScreen.classList.add("hidden");
            homeScreen.classList.remove("hidden");
        }

        // Bật/tắt Panel Minh họa thiết kế
        toggleDesignBtn.addEventListener("click", function () {
            setPanelVisibility(!isPanelVisible);
        });

        // Ẩn/hiện mật khẩu
        togglePasswordBtn.addEventListener("click", function () {
            var isHidden = passwordInput.type === "password";
            passwordInput.type = isHidden ? "text" : "password";
            togglePasswordBtn.textContent = isHidden ? "Ẩn" : "Hiện";
            togglePasswordBtn.setAttribute("aria-label", isHidden ? "Ẩn mật khẩu" : "Hiện mật khẩu");
        });

        // Xóa lỗi ngay khi người dùng chỉnh sửa ô nhập liệu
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
                if (result.fieldErrors.usernameError) {
                    usernameErrorEl.textContent = result.fieldErrors.usernameError;
                    usernameInput.classList.add("input-invalid");
                }
                if (result.fieldErrors.passwordError) {
                    passwordErrorEl.textContent = result.fieldErrors.passwordError;
                    passwordInput.classList.add("input-invalid");
                }
                formAlertEl.textContent = result.message;
                formAlertEl.classList.remove("hidden");
                return;
            }

            passwordInput.value = "";
            showHomeScreen(result.session);
        });

        // Xử lý Đăng xuất
        logoutBtn.addEventListener("click", function () {
            var logoutResult = global.LoginAuth.logoutUser();
            global.LoginTrace.renderTraceSteps(traceContainer, logoutResult.trace);
            clearErrors();
            passwordInput.value = "";
            showLoginScreen();
        });

        // Khôi phục lại dữ liệu bảng Users
        resetDbBtn.addEventListener("click", function () {
            global.LoginDB.resetUsersTable();
            global.LoginTrace.renderUsersTable(usersTableBody, storageNoteEl);
        });

        // Khởi tạo SCR-03: Kịch bản test nhanh & bảng Users
        global.LoginTrace.renderQuickTests(quickTestsContainer, function (scenario) {
            // Nếu đang ở SCR-02 thì đăng xuất trước để thử lại trên SCR-01
            if (global.LoginAuth.getCurrentSession()) {
                global.LoginAuth.logoutUser();
                showLoginScreen();
            }
            clearErrors();
            usernameInput.value = scenario.username;
            passwordInput.value = scenario.password;
            usernameInput.focus();
        });
        global.LoginTrace.renderUsersTable(usersTableBody, storageNoteEl);

        // Kiểm tra phiên hiện tại khi tải lại trang
        var activeSession = global.LoginAuth.getCurrentSession();
        if (activeSession) {
            showHomeScreen(activeSession);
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
            global.LoginTrace.renderTraceSteps(traceContainer, null);
        }

        setPanelVisibility(true);
    });
})(window);
