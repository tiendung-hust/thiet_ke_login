/**
 * Các tiến trình nghiệp vụ DFD:
 * - 1.1 Tiếp nhận & kiểm tra dữ liệu đầu vào
 * - 1.2 Gọi LoginHash.sha256() băm mật khẩu
 * - 1.3 Đối chiếu kho dữ liệu D1: Users
 * - 1.4 Khởi tạo phiên làm việc & phản hồi kết quả (bao gồm Đăng xuất)
 */
(function (global) {
    "use strict";

    var SESSION_KEY = "assgm_login_session_v1";
    var memorySession = null;

    function formatTimestamp(date) {
        var d = date || new Date();
        function pad(n) {
            return n < 10 ? "0" + n : String(n);
        }
        return (
            d.getFullYear() +
            "-" +
            pad(d.getMonth() + 1) +
            "-" +
            pad(d.getDate()) +
            " " +
            pad(d.getHours()) +
            ":" +
            pad(d.getMinutes()) +
            ":" +
            pad(d.getSeconds())
        );
    }

    function readSessionStorage() {
        try {
            var raw = global.localStorage.getItem(SESSION_KEY);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (err) {
            return memorySession;
        }
    }

    function writeSessionStorage(sessionObj) {
        memorySession = sessionObj;
        try {
            if (sessionObj === null) {
                global.localStorage.removeItem(SESSION_KEY);
            } else {
                global.localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
            }
        } catch (err) {
            // Đã lưu dự phòng vào memorySession
        }
    }

    /**
     * Tiến trình 1.1: Kiểm tra dữ liệu đầu vào (tên đăng nhập và mật khẩu).
     */
    function validateLoginInput(username, password) {
        var normalizedUsername = typeof username === "string" ? username.trim() : "";
        var rawPassword = typeof password === "string" ? password : "";

        var fieldErrors = {
            usernameError: "",
            passwordError: ""
        };

        if (!normalizedUsername) {
            fieldErrors.usernameError = "Vui lòng nhập tên đăng nhập.";
        }
        if (!rawPassword) {
            fieldErrors.passwordError = "Vui lòng nhập mật khẩu.";
        }

        var isValid = !fieldErrors.usernameError && !fieldErrors.passwordError;
        return {
            isValid: isValid,
            normalizedUsername: normalizedUsername,
            rawPassword: rawPassword,
            fieldErrors: fieldErrors
        };
    }

    /**
     * Tiến trình 1.4: Tạo và lưu phiên làm việc sau khi xác thực thành công.
     */
    function createSession(user) {
        var session = {
            user_id: user.user_id,
            username: user.username,
            full_name: user.full_name,
            login_at: formatTimestamp(new Date())
        };
        writeSessionStorage(session);
        return session;
    }

    /**
     * Lấy phiên đăng nhập hiện tại (nếu có).
     */
    function getCurrentSession() {
        var session = readSessionStorage();
        if (session && typeof session.username === "string" && typeof session.user_id === "number") {
            return session;
        }
        return null;
    }

    /**
     * Tiến trình 1.4 (nhánh Đăng xuất): Xóa phiên làm việc hiện tại.
     */
    function logoutUser() {
        var previous = getCurrentSession();
        writeSessionStorage(null);
        return {
            previousSession: previous,
            trace: [
                {
                    id: "1.4",
                    title: "Đăng xuất & hủy phiên làm việc",
                    dfdRef: "Tiến trình 1.4 (Đăng xuất)",
                    status: "pass",
                    inputSummary: previous ? "Phiên hiện tại: " + previous.username : "Không có phiên",
                    outputSummary: "Đã xóa phiên khỏi bộ nhớ, quay về SCR-01",
                    detail: "Người dùng yêu cầu đăng xuất. Hệ thống xóa khóa phiên và điều hướng về màn hình Đăng nhập."
                }
            ]
        };
    }

    /**
     * Điều phối toàn bộ quy trình Đăng nhập: 1.1 -> 1.2 -> 1.3 -> 1.4.
     */
    function authenticateUser(username, password) {
        var trace = [];

        // Bước 1: Tiến trình 1.1 - Kiểm tra dữ liệu đầu vào
        var validation = validateLoginInput(username, password);
        if (!validation.isValid) {
            var missingList = [];
            if (validation.fieldErrors.usernameError) missingList.push("tên đăng nhập");
            if (validation.fieldErrors.passwordError) missingList.push("mật khẩu");

            trace.push({
                id: "1.1",
                title: "Tiếp nhận & kiểm tra dữ liệu đầu vào",
                dfdRef: "Tiến trình 1.1",
                status: "fail",
                inputSummary: 'username="' + (username || "") + '", độ dài mật khẩu=' + (password ? password.length : 0),
                outputSummary: "Từ chối: thiếu " + missingList.join(" và "),
                detail: "Rẽ nhánh ngoại lệ A1 trong Use Case & Lưu đồ: dữ liệu bắt buộc bị bỏ trống."
            });
            trace.push({
                id: "1.2",
                title: "Băm mật khẩu (SHA-256)",
                dfdRef: "Tiến trình 1.2",
                status: "skipped",
                inputSummary: "Chưa thực hiện",
                outputSummary: "Bỏ qua do bước 1.1 chưa đạt",
                detail: "Luồng xử lý dừng tại bước kiểm tra rỗng."
            });
            trace.push({
                id: "1.3",
                title: "Đối chiếu kho dữ liệu D1: Users",
                dfdRef: "Tiến trình 1.3",
                status: "skipped",
                inputSummary: "Chưa thực hiện",
                outputSummary: "Bỏ qua",
                detail: "Không truy vấn bảng Users khi dữ liệu đầu vào không hợp lệ."
            });
            trace.push({
                id: "1.4",
                title: "Khởi tạo phiên & phản hồi kết quả",
                dfdRef: "Tiến trình 1.4",
                status: "skipped",
                inputSummary: "Chưa thực hiện",
                outputSummary: "Hiển thị lỗi ngay trên SCR-01",
                detail: "Không tạo phiên làm việc."
            });

            return {
                success: false,
                message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.",
                fieldErrors: validation.fieldErrors,
                user: null,
                session: null,
                trace: trace
            };
        }

        trace.push({
            id: "1.1",
            title: "Tiếp nhận & kiểm tra dữ liệu đầu vào",
            dfdRef: "Tiến trình 1.1",
            status: "pass",
            inputSummary: 'username="' + validation.normalizedUsername + '", mật khẩu (' + validation.rawPassword.length + " ký tự)",
            outputSummary: "Hợp lệ (đã chuẩn hóa khoảng trắng đầu/cuối tên đăng nhập)",
            detail: "Cả tên đăng nhập và mật khẩu đều khác rỗng, chuyển sang Tiến trình 1.2."
        });

        // Bước 2: Tiến trình 1.2 - Băm mật khẩu bằng SHA-256
        var hashedInput = global.LoginHash.sha256(validation.rawPassword);
        trace.push({
            id: "1.2",
            title: "Băm mật khẩu (SHA-256)",
            dfdRef: "Tiến trình 1.2",
            status: "pass",
            inputSummary: "Mật khẩu người dùng nhập (độ dài " + validation.rawPassword.length + " ký tự)",
            outputSummary: hashedInput,
            detail: "Tính mã băm SHA-256 (64 ký tự hex) bằng LoginHash.sha256() để không so sánh mật khẩu thô."
        });

        // Bước 3: Tiến trình 1.3 - Truy vấn và đối chiếu kho dữ liệu D1: Users
        var matchedUser = global.LoginDB.findUserByUsername(validation.normalizedUsername);
        if (!matchedUser) {
            trace.push({
                id: "1.3",
                title: "Đối chiếu kho dữ liệu D1: Users",
                dfdRef: "Tiến trình 1.3",
                status: "fail",
                inputSummary: 'Tìm username="' + validation.normalizedUsername + '" trong D1: Users',
                outputSummary: "Không tìm thấy bản ghi khớp username",
                detail: "Rẽ nhánh ngoại lệ A2 (Tài khoản không tồn tại). Trả thông báo chung để tránh lộ thông tin tài khoản."
            });
            trace.push({
                id: "1.4",
                title: "Khởi tạo phiên & phản hồi kết quả",
                dfdRef: "Tiến trình 1.4",
                status: "fail",
                inputSummary: "Kết quả xác thực = Thất bại",
                outputSummary: 'Thông báo: "Tên đăng nhập hoặc mật khẩu không chính xác."',
                detail: "Giữ người dùng ở màn hình SCR-01 và không tạo phiên."
            });

            return {
                success: false,
                message: "Tên đăng nhập hoặc mật khẩu không chính xác.",
                fieldErrors: { usernameError: "", passwordError: "" },
                user: null,
                session: null,
                trace: trace
            };
        }

        if (matchedUser.password_hash !== hashedInput) {
            trace.push({
                id: "1.3",
                title: "Đối chiếu kho dữ liệu D1: Users",
                dfdRef: "Tiến trình 1.3",
                status: "fail",
                inputSummary: 'Tìm thấy user_id=' + matchedUser.user_id + ' ("' + matchedUser.username + '")',
                outputSummary: "password_hash KHÔNG khớp với giá trị lưu trong D1: Users",
                detail: "Rẽ nhánh ngoại lệ A3 (Sai mật khẩu). Mã băm đầu vào khác với password_hash của bản ghi."
            });
            trace.push({
                id: "1.4",
                title: "Khởi tạo phiên & phản hồi kết quả",
                dfdRef: "Tiến trình 1.4",
                status: "fail",
                inputSummary: "Kết quả xác thực = Thất bại",
                outputSummary: 'Thông báo: "Tên đăng nhập hoặc mật khẩu không chính xác."',
                detail: "Giữ người dùng ở màn hình SCR-01 và không tạo phiên."
            });

            return {
                success: false,
                message: "Tên đăng nhập hoặc mật khẩu không chính xác.",
                fieldErrors: { usernameError: "", passwordError: "" },
                user: null,
                session: null,
                trace: trace
            };
        }

        trace.push({
            id: "1.3",
            title: "Đối chiếu kho dữ liệu D1: Users",
            dfdRef: "Tiến trình 1.3",
            status: "pass",
            inputSummary: 'Tìm thấy user_id=' + matchedUser.user_id + ' ("' + matchedUser.username + '")',
            outputSummary: "password_hash khớp 100% với bản ghi trong D1: Users",
            detail: "Xác thực thành công thông tin người dùng."
        });

        // Bước 4: Tiến trình 1.4 - Khởi tạo phiên & phản hồi kết quả
        var session = createSession(matchedUser);
        trace.push({
            id: "1.4",
            title: "Khởi tạo phiên & phản hồi kết quả",
            dfdRef: "Tiến trình 1.4",
            status: "pass",
            inputSummary: "Hồ sơ người dùng: " + matchedUser.full_name + " (@" + matchedUser.username + ")",
            outputSummary: "Đã tạo phiên lúc " + session.login_at + " và chuyển sang SCR-02",
            detail: "Lưu phiên làm việc hợp lệ và mở Màn hình Chính sau đăng nhập."
        });

        return {
            success: true,
            message: "Đăng nhập thành công!",
            fieldErrors: { usernameError: "", passwordError: "" },
            user: matchedUser,
            session: session,
            trace: trace
        };
    }

    global.LoginAuth = {
        validateLoginInput: validateLoginInput,
        authenticateUser: authenticateUser,
        createSession: createSession,
        getCurrentSession: getCurrentSession,
        logoutUser: logoutUser
    };
})(window);
