/**
 * Kho dữ liệu D1: Users (lưu trữ trong localStorage, có fallback bộ nhớ RAM).
 * Lược đồ bản ghi khớp ERD: { user_id, username, password_hash, full_name, created_at }
 */
(function (global) {
    "use strict";

    var STORAGE_KEY = "assgm_login_users_v1";
    var memoryUsers = null;
    var usingMemoryFallback = false;

    var SAMPLE_CREDENTIALS = [
        {
            user_id: 1,
            username: "nguyenvana",
            plainPassword: "123456",
            full_name: "Nguyễn Văn A",
            created_at: "2026-12-01 08:00:00"
        },
        {
            user_id: 2,
            username: "tranthib",
            plainPassword: "matkhau123",
            full_name: "Trần Thị B",
            created_at: "2026-12-01 09:15:00"
        },
        {
            user_id: 3,
            username: "admin",
            plainPassword: "admin123",
            full_name: "Quản trị viên",
            created_at: "2026-12-01 10:30:00"
        }
    ];

    function buildSeedUsers() {
        return SAMPLE_CREDENTIALS.map(function (item) {
            return {
                user_id: item.user_id,
                username: item.username,
                password_hash: global.LoginHash.sha256(item.plainPassword),
                full_name: item.full_name,
                created_at: item.created_at
            };
        });
    }

    function readStorage() {
        try {
            var raw = global.localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            var parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : null;
        } catch (err) {
            usingMemoryFallback = true;
            return memoryUsers;
        }
    }

    function writeStorage(users) {
        memoryUsers = users;
        try {
            global.localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
            usingMemoryFallback = false;
        } catch (err) {
            usingMemoryFallback = true;
        }
    }

    function isValidUserSchema(users) {
        if (!Array.isArray(users) || users.length === 0) return false;
        for (var i = 0; i < users.length; i++) {
            var u = users[i];
            if (
                !u ||
                typeof u.user_id !== "number" ||
                typeof u.username !== "string" ||
                typeof u.password_hash !== "string" ||
                u.password_hash.length !== 64 ||
                typeof u.full_name !== "string"
            ) {
                return false;
            }
        }
        return true;
    }

    /**
     * Khởi tạo bảng Users nếu chưa có hoặc dữ liệu bị hỏng.
     */
    function initUsersTable() {
        var existing = readStorage();
        if (isValidUserSchema(existing)) {
            return existing;
        }
        var seeded = buildSeedUsers();
        writeStorage(seeded);
        return seeded;
    }

    /**
     * Khôi phục lại dữ liệu mẫu mặc định cho bảng Users.
     */
    function resetUsersTable() {
        var seeded = buildSeedUsers();
        writeStorage(seeded);
        return seeded;
    }

    /**
     * Lấy toàn bộ bản ghi trong kho dữ liệu D1: Users.
     */
    function getAllUsers() {
        var users = readStorage();
        if (!isValidUserSchema(users)) {
            users = initUsersTable();
        }
        return users.slice();
    }

    /**
     * Tra cứu người dùng theo tên đăng nhập (khớp chính xác, phân biệt chữ hoa/thường theo thiết kế).
     */
    function findUserByUsername(username) {
        var users = getAllUsers();
        for (var i = 0; i < users.length; i++) {
            if (users[i].username === username) {
                return users[i];
            }
        }
        return null;
    }

    global.LoginDB = {
        initUsersTable: initUsersTable,
        getAllUsers: getAllUsers,
        findUserByUsername: findUserByUsername,
        resetUsersTable: resetUsersTable,
        SAMPLE_CREDENTIALS: SAMPLE_CREDENTIALS,
        isUsingMemoryFallback: function () {
            return usingMemoryFallback;
        }
    };
})(window);
