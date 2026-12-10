# Assignment: Phân tích và thiết kế trường hợp sử dụng Đăng nhập (Login)

Bài làm hoàn chỉnh cho yêu cầu phân tích, thiết kế trường hợp sử dụng **Đăng nhập** dựa trên tên đăng nhập & mật khẩu theo **phương pháp hướng cấu trúc**, kèm **chương trình Web minh họa thiết kế** chạy hoàn toàn offline.

## Cấu trúc thư mục

- [`docs/phan-tich-thiet-ke-dang-nhap.md`](docs/phan-tich-thiet-ke-dang-nhap.md) — Tài liệu Phân tích & Thiết kế đầy đủ:
  - Đặc tả Use Case (`UC-01: Đăng nhập` & luồng `Đăng xuất`)
  - Sơ đồ phân rã chức năng (**BFD**)
  - Sơ đồ luồng dữ liệu (**DFD** mức ngữ cảnh & mức chi tiết)
  - Thiết kế dữ liệu (**ERD** bảng `Users`, từ điển dữ liệu, dữ liệu mẫu SHA-256)
  - Lưu đồ thuật toán (**Flowchart** Đăng nhập & Đăng xuất)
  - Thiết kế giao diện (**Wireframe** `SCR-01`, `SCR-02`, `SCR-03`)
  - Bảng ánh xạ Thiết kế <-> Mã nguồn và 7 Kịch bản kiểm thử (`TC-01`..`TC-07`)
- [`demo/index.html`](demo/index.html) — Chương trình Web minh họa thiết kế (HTML/CSS/JS thuần, không cần backend/server):
  - `demo/js/hash.js` — Tiến trình 1.2: Băm mật khẩu SHA-256 thuần JS
  - `demo/js/database.js` — Kho dữ liệu `D1: Users` lưu trong `localStorage`
  - `demo/js/auth.js` — Các tiến trình `1.1`, `1.3`, `1.4` và quản lý phiên
  - `demo/js/trace.js` — Panel `SCR-03` minh họa trực quan luồng DFD, bảng `Users` & nút test nhanh
  - `demo/js/app.js` — Điều khiển giao diện `SCR-01`, `SCR-02`, `SCR-03`

## Hướng dẫn chạy nhanh

1. Mở trực tiếp tệp `demo/index.html` bằng trình duyệt (Chrome, Microsoft Edge, Firefox...).
2. Thử đăng nhập bằng các tài khoản mẫu đã nạp sẵn trong bảng `Users`:

| Tên đăng nhập (`username`) | Mật khẩu | Họ và tên (`full_name`) |
| :--- | :--- | :--- |
| `nguyenvana` | `123456` | Nguyễn Văn A |
| `tranthib` | `matkhau123` | Trần Thị B |
| `admin` | `admin123` | Quản trị viên |

3. Bấm nút **Luồng thiết kế** ở góc trên bên phải để mở ngăn kéo trượt (`SCR-03`) xem từng bước DFD / Lưu đồ thuật toán, bảng `Users` và các kịch bản kiểm thử nhanh (kèm nút chuyển đổi giao diện Sáng / Tối).
