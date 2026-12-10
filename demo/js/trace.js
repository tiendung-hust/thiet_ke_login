/**
 * SCR-03: Panel Minh họa luồng thiết kế (DFD / Lưu đồ / D1: Users / Kịch bản test nhanh)
 */
(function (global) {
    "use strict";

    var QUICK_SCENARIOS = [
        {
            id: "valid",
            label: "Thành công (nguyenvana)",
            badge: "Luồng chính",
            badgeClass: "badge-pass",
            username: "nguyenvana",
            password: "123456"
        },
        {
            id: "wrong-pass",
            label: "Sai mật khẩu",
            badge: "Ngoại lệ A3",
            badgeClass: "badge-fail",
            username: "nguyenvana",
            password: "sai_mat_khau"
        },
        {
            id: "not-found",
            label: "Không tồn tại tài khoản",
            badge: "Ngoại lệ A2",
            badgeClass: "badge-fail",
            username: "khongtontai",
            password: "123456"
        },
        {
            id: "empty",
            label: "Bỏ trống dữ liệu",
            badge: "Ngoại lệ A1",
            badgeClass: "badge-warn",
            username: "",
            password: ""
        }
    ];

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function getStatusMeta(status) {
        if (status === "pass") return { label: "Đạt", cls: "status-pass" };
        if (status === "fail") return { label: "Dừng do lỗi", cls: "status-fail" };
        if (status === "skipped") return { label: "Bỏ qua", cls: "status-skipped" };
        return { label: "Chờ thực thi", cls: "status-idle" };
    }

    function getDefaultIdleTrace() {
        return [
            {
                id: "1.1",
                title: "Tiếp nhận & kiểm tra dữ liệu đầu vào",
                dfdRef: "Tiến trình 1.1",
                status: "idle",
                inputSummary: "Chờ người dùng nhập Tên đăng nhập & Mật khẩu",
                outputSummary: "Kiểm tra không được bỏ trống",
                detail: "Nhấn Đăng nhập hoặc chọn một kịch bản kiểm thử nhanh để quan sát từng bước."
            },
            {
                id: "1.2",
                title: "Băm mật khẩu (SHA-256)",
                dfdRef: "Tiến trình 1.2",
                status: "idle",
                inputSummary: "Mật khẩu thô",
                outputSummary: "Chuỗi băm SHA-256 (64 ký tự hex)",
                detail: "Thuật toán SHA-256 chạy thuần JS, không lưu hoặc so sánh mật khẩu thuần."
            },
            {
                id: "1.3",
                title: "Đối chiếu kho dữ liệu D1: Users",
                dfdRef: "Tiến trình 1.3",
                status: "idle",
                inputSummary: "username & password_hash",
                outputSummary: "Khớp / Không khớp bản ghi Users",
                detail: "Tìm theo username và đối chiếu password_hash."
            },
            {
                id: "1.4",
                title: "Khởi tạo phiên & phản hồi kết quả",
                dfdRef: "Tiến trình 1.4",
                status: "idle",
                inputSummary: "Kết quả xác thực",
                outputSummary: "Mở SCR-02 hoặc báo lỗi tại SCR-01",
                detail: "Lưu phiên làm việc khi xác thực thành công."
            }
        ];
    }

    function renderTraceSteps(container, traceItems) {
        if (!container) return;
        var items = Array.isArray(traceItems) && traceItems.length > 0 ? traceItems : getDefaultIdleTrace();
        var html = items
            .map(function (step) {
                var meta = getStatusMeta(step.status);
                return (
                    '<div class="trace-step ' +
                    meta.cls +
                    '">' +
                    '<div class="trace-step-header">' +
                    '<span class="trace-step-title">' +
                    escapeHtml(step.id + " · " + step.title) +
                    "</span>" +
                    '<span class="trace-badge ' +
                    meta.cls +
                    '">' +
                    escapeHtml(meta.label) +
                    "</span>" +
                    "</div>" +
                    '<div class="trace-step-meta">' +
                    "<div><strong>Đầu vào:</strong> <span>" +
                    escapeHtml(step.inputSummary) +
                    "</span></div>" +
                    "<div><strong>Đầu ra:</strong> <span class=\"mono-wrap\">" +
                    escapeHtml(step.outputSummary) +
                    "</span></div>" +
                    '<div class="trace-detail">' +
                    escapeHtml(step.detail) +
                    "</div>" +
                    "</div>" +
                    "</div>"
                );
            })
            .join("");
        container.innerHTML = html;
    }

    function renderQuickTests(container, onSelectScenario) {
        if (!container) return;
        var html = QUICK_SCENARIOS.map(function (sc) {
            return (
                '<button type="button" class="quick-btn" data-scenario-id="' +
                escapeHtml(sc.id) +
                '">' +
                '<span class="quick-btn-label">' +
                escapeHtml(sc.label) +
                "</span>" +
                '<span class="quick-badge ' +
                sc.badgeClass +
                '">' +
                escapeHtml(sc.badge) +
                "</span>" +
                "</button>"
            );
        }).join("");
        container.innerHTML = html;

        var buttons = container.querySelectorAll(".quick-btn");
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener("click", function (ev) {
                var id = ev.currentTarget.getAttribute("data-scenario-id");
                for (var j = 0; j < QUICK_SCENARIOS.length; j++) {
                    if (QUICK_SCENARIOS[j].id === id) {
                        onSelectScenario(QUICK_SCENARIOS[j]);
                        break;
                    }
                }
            });
        }
    }

    function renderUsersTable(container, storageNoteEl) {
        if (!container) return;
        var users = global.LoginDB.getAllUsers();
        var creds = global.LoginDB.SAMPLE_CREDENTIALS;

        var passwordByUsername = {};
        for (var i = 0; i < creds.length; i++) {
            passwordByUsername[creds[i].username] = creds[i].plainPassword;
        }

        var rows = users
            .map(function (u) {
                var shortHash = u.password_hash.slice(0, 10) + "…" + u.password_hash.slice(-6);
                var hint = passwordByUsername[u.username] ? " (MK: " + passwordByUsername[u.username] + ")" : "";
                return (
                    "<tr>" +
                    '<td class="mono-val">' +
                    escapeHtml(u.user_id) +
                    "</td>" +
                    "<td><strong>" +
                    escapeHtml(u.username) +
                    '</strong><div class="table-sub">' +
                    escapeHtml(u.full_name) +
                    escapeHtml(hint) +
                    "</div></td>" +
                    '<td><code class="hash-chip" title="' +
                    escapeHtml(u.password_hash) +
                    '">' +
                    escapeHtml(shortHash) +
                    "</code></td>" +
                    "</tr>"
                );
            })
            .join("");

        container.innerHTML = rows;

        if (storageNoteEl) {
            storageNoteEl.textContent = global.LoginDB.isUsingMemoryFallback()
                ? "Đang dùng bộ nhớ RAM dự phòng (trình duyệt chặn localStorage)."
                : "Đang lưu bền vững trong localStorage (khóa: assgm_login_users_v1).";
        }
    }

    global.LoginTrace = {
        renderTraceSteps: renderTraceSteps,
        renderQuickTests: renderQuickTests,
        renderUsersTable: renderUsersTable
    };
})(window);
