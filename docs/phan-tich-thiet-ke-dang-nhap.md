# PHÂN TÍCH VÀ THIẾT KẾ TRƯỜNG HỢP SỬ DỤNG ĐĂNG NHẬP (LOGIN)

Tài liệu trình bày quy trình phân tích và thiết kế **trường hợp sử dụng Đăng nhập (UC-01)** theo **phương pháp phân tích thiết kế hướng cấu trúc** (BFD, DFD, ERD, Lưu đồ thuật toán) kết hợp **Đặc tả trường hợp sử dụng (Use Case Specification)**, **Thiết kế giao diện (Wireframe)** và **Chương trình Web minh họa thiết kế** chạy hoàn toàn offline.

---

## Phần 1: Tổng quan bài toán & Phạm vi hệ thống

### 1.1. Yêu cầu đề bài
- Phân tích và thiết kế trường hợp sử dụng **Đăng nhập (Login)** dựa trên **tên đăng nhập** và **mật khẩu**.
- Xây dựng **chương trình minh họa thiết kế** bám sát các biểu đồ phân tích và thiết kế đã lập.

### 1.2. Phương pháp tiếp cận
- **Phân tích nghiệp vụ**: Đặc tả trường hợp sử dụng (`UC-01: Đăng nhập` và luồng `Đăng xuất` đi kèm).
- **Phân tích chức năng & luồng dữ liệu**: Sơ đồ phân rã chức năng (**BFD**), Sơ đồ luồng dữ liệu (**DFD** mức ngữ cảnh và DFD mức chi tiết).
- **Thiết kế dữ liệu**: Mô hình thực thể liên kết (**ERD**) và lược đồ cơ sở dữ liệu với **1 bảng `Users`** tối giản đúng phạm vi bài toán.
- **Thiết kế xử lý & an toàn mật khẩu**: Lưu đồ thuật toán (**Flowchart**) cho quy trình Đăng nhập và Đăng xuất; sử dụng hàm băm một chiều **SHA-256** để không lưu và không đối chiếu mật khẩu ở dạng văn bản thuần.
- **Thiết kế giao diện & đối chiếu thực thi**: Wireframe màn hình (`SCR-01`, `SCR-02`, `SCR-03`), bảng ánh xạ thiết kế sang mã nguồn (`demo/`), và bộ kịch bản kiểm thử (`TC-01` đến `TC-07`).

### 1.3. Phạm vi nghiệp vụ
- **Trong phạm vi**:
  - Nhập tên đăng nhập và mật khẩu.
  - Kiểm tra dữ liệu đầu vào rỗng (chuẩn hóa khoảng trắng đầu/cuối tên đăng nhập).
  - Băm mật khẩu đầu vào bằng SHA-256 và đối chiếu với kho dữ liệu `D1: Users`.
  - Hiển thị thông báo lỗi hợp lý khi dữ liệu thiếu hoặc sai thông tin.
  - Khởi tạo phiên làm việc, chuyển vào màn hình chính (`SCR-02`) khi thành công, và hỗ trợ **Đăng xuất** xóa phiên hiện tại.
- **Ngoài phạm vi** (tối giản đúng yêu cầu đề bài):
  - Không bao gồm đăng ký tài khoản mới, quên mật khẩu, phân quyền vai trò phức tạp hay khóa tài khoản tự động.

---

## Phần 2: Đặc tả trường hợp sử dụng (Use Case Specification)

### 2.1. Bảng đặc tả `UC-01: Đăng nhập`

| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Mã & Tên Use Case** | `UC-01`: Đăng nhập hệ thống (Login) |
| **Tác nhân (Actor)** | Người dùng (User) chưa có phiên làm việc hợp lệ |
| **Mô tả tóm tắt** | Cho phép người dùng cung cấp tên đăng nhập và mật khẩu để xác thực danh tính và truy cập vào màn hình chính của hệ thống. |
| **Tiền điều kiện** | 1. Người dùng đang mở màn hình Đăng nhập (`SCR-01`).<br>2. Kho dữ liệu `D1: Users` đã được khởi tạo các tài khoản hợp lệ kèm mã băm SHA-256. |
| **Hậu điều kiện (Thành công)** | Phiên làm việc (`session`) được khởi tạo và lưu trữ; hệ thống chuyển sang Màn hình Chính (`SCR-02`) hiển thị thông tin người dùng. |
| **Hậu điều kiện (Thất bại)** | Không tạo phiên làm việc; hệ thống giữ người dùng tại `SCR-01` và hiển thị thông báo lỗi tương ứng. |

#### Luồng sự kiện chính (Basic Flow)
1. Người dùng truy cập màn hình Đăng nhập (`SCR-01`).
2. Người dùng nhập **Tên đăng nhập** và **Mật khẩu**, sau đó nhấn nút **Đăng nhập**.
3. Hệ thống tiếp nhận dữ liệu, chuẩn hóa khoảng trắng hai đầu của tên đăng nhập và kiểm tra tính hợp lệ (không được bỏ trống) — tương ứng **Tiến trình 1.1**.
4. Hệ thống băm mật khẩu người dùng vừa nhập bằng thuật toán **SHA-256** để thu được chuỗi hexa 64 ký tự — tương ứng **Tiến trình 1.2**.
5. Hệ thống truy vấn kho dữ liệu `D1: Users` theo `username`, xác nhận bản ghi tồn tại và kiểm tra `password_hash` khớp 100% — tương ứng **Tiến trình 1.3**.
6. Hệ thống khởi tạo phiên làm việc (`user_id`, `username`, `full_name`, `login_at`), chuyển hướng sang Màn hình Chính (`SCR-02`) và hiển thị lời chào người dùng — tương ứng **Tiến trình 1.4**.

#### Luồng thay thế & ngoại lệ (Alternative / Exception Flows)
- **A1 — Bỏ trống tên đăng nhập hoặc mật khẩu** (tại bước 3):
  - Hệ thống đánh dấu lỗi ngay dưới trường bị bỏ trống (`"Vui lòng nhập tên đăng nhập."` / `"Vui lòng nhập mật khẩu."`) và hiển thị thông báo chung `"Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu."`.
  - Luồng dừng tại Tiến trình 1.1, không thực hiện băm mật khẩu hay truy vấn bảng `Users`.
- **A2 — Tên đăng nhập không tồn tại trong `D1: Users`** (tại bước 5):
  - Hệ thống không tìm thấy bản ghi khớp `username`.
  - Hệ thống trả về thông báo bảo mật chung `"Tên đăng nhập hoặc mật khẩu không chính xác."` tại `SCR-01` (không tiết lộ tài khoản có tồn tại hay không).
- **A3 — Mật khẩu không khớp** (tại bước 5):
  - Bản ghi `username` có tồn tại nhưng chuỗi SHA-256 của mật khẩu nhập vào khác với `password_hash` lưu trong `Users`.
  - Hệ thống trả về thông báo `"Tên đăng nhập hoặc mật khẩu không chính xác."` và giữ nguyên ở `SCR-01`.

#### Quy tắc nghiệp vụ (Business Rules)
- **BR-01**: Tên đăng nhập và mật khẩu là hai trường bắt buộc nhập; tên đăng nhập được loại bỏ khoảng trắng thừa ở đầu/cuối trước khi đối chiếu và phân biệt chữ hoa/chữ thường.
- **BR-02**: Mật khẩu tuyệt đối không lưu và không so sánh ở dạng văn bản thuần; mọi phép đối chiếu đều thực hiện qua mã băm **SHA-256** (64 ký tự hex).
- **BR-03**: Thông báo lỗi khi sai tên đăng nhập (A2) và sai mật khẩu (A3) phải thống nhất một câu chung nhằm tránh lộ thông tin tài khoản hợp lệ.
- **BR-04**: Khi tải lại trang và đã có phiên hợp lệ, hệ thống khôi phục trực tiếp `SCR-02` cho đến khi người dùng nhấn **Đăng xuất**.

### 2.2. Tóm tắt luồng Đăng xuất đi kèm
- **Điều kiện**: Người dùng đang ở Màn hình Chính (`SCR-02`) với phiên đang hoạt động.
- **Xử lý**: Người dùng nhấn nút **Đăng xuất** -> **Tiến trình 1.4** xóa phiên làm việc khỏi bộ nhớ lưu trữ -> điều hướng trở về `SCR-01` với trạng thái form sạch.

---

## Phần 3: Sơ đồ phân rã chức năng (BFD)

Sơ đồ phân rã chức năng (**Business Function Diagram**) phân cấp chức năng Đăng nhập từ mức tổng quát xuống 4 chức năng lá tương ứng trực tiếp với các tiến trình trong DFD.

![Sơ đồ phân rã chức năng (BFD)](images/bfd.svg)

<details>
<summary>Xem mã nguồn Mermaid (BFD)</summary>

```mermaid
flowchart TD
    Root["0. Chức năng Đăng nhập hệ thống"]
    F1["1.1 Tiếp nhận và kiểm tra dữ liệu đầu vào"]
    F2["1.2 Băm mật khẩu bằng SHA-256"]
    F3["1.3 Xác thực với kho dữ liệu Users"]
    F4["1.4 Quản lý phiên và phản hồi kết quả"]

    F1_1["Kiểm tra rỗng và chuẩn hóa tên đăng nhập"]
    F1_2["Hiển thị lỗi nhập liệu theo trường"]
    F3_1["Tra cứu bản ghi theo username"]
    F3_2["Đối chiếu password_hash"]
    F4_1["Khởi tạo phiên và mở SCR-02"]
    F4_2["Đăng xuất và xóa phiên hiện tại"]

    Root --> F1
    Root --> F2
    Root --> F3
    Root --> F4

    F1 --> F1_1
    F1 --> F1_2
    F3 --> F3_1
    F3 --> F3_2
    F4 --> F4_1
    F4 --> F4_2
```

</details>

### Bảng mô tả các chức năng lá

| Mã chức năng | Tên chức năng | Nhiệm vụ chính |
| :--- | :--- | :--- |
| **1.1** | Tiếp nhận và kiểm tra dữ liệu đầu vào | Thu thập `username`, `password` từ `SCR-01`; cắt khoảng trắng đầu/cuối `username`; kiểm tra ràng buộc không rỗng. |
| **1.2** | Băm mật khẩu bằng SHA-256 | Chuyển đổi mật khẩu dạng chuỗi UTF-8 thành chuỗi băm SHA-256 (64 ký tự hex) bằng thuật toán thuần JS. |
| **1.3** | Xác thực với kho dữ liệu `Users` | Tìm kiếm bản ghi có `username` trùng khớp trong `D1: Users`, sau đó so sánh `password_hash`. |
| **1.4** | Quản lý phiên và phản hồi kết quả | Tạo phiên khi đăng nhập đúng và hiển thị `SCR-02`; trả thông báo lỗi về `SCR-01` khi thất bại; xóa phiên khi đăng xuất. |

---

## Phần 4: Sơ đồ luồng dữ liệu (DFD)

### 4.1. DFD Mức ngữ cảnh (Context Diagram)

Biểu đồ ngữ cảnh xác định ranh giới hệ thống với tác nhân ngoài duy nhất là **Người dùng**.

![Sơ đồ luồng dữ liệu (DFD) mức ngữ cảnh](images/dfd-context.svg)

<details>
<summary>Xem mã nguồn Mermaid (DFD mức ngữ cảnh)</summary>

```mermaid
flowchart LR
    User["Người dùng"]
    System(("0. Hệ thống Đăng nhập"))

    User -->|"Thông tin đăng nhập hoặc Yêu cầu đăng xuất"| System
    System -->|"Thông báo lỗi hoặc Giao diện Màn hình chính"| User
```

</details>

### 4.2. DFD Mức chi tiết (Mức 0 / Mức 1)

Biểu đồ phân rã tiến trình `0. Hệ thống Đăng nhập` thành 4 tiến trình xử lý (`1.1` đến `1.4`) và 1 kho dữ liệu `D1: Users`.

![Sơ đồ luồng dữ liệu (DFD) mức chi tiết](images/dfd-level1.svg)

<details>
<summary>Xem mã nguồn Mermaid (DFD mức chi tiết)</summary>

```mermaid
flowchart LR
    User["Người dùng"]
    P1(("1.1 Tiếp nhận và kiểm tra đầu vào"))
    P2(("1.2 Băm mật khẩu SHA-256"))
    P3(("1.3 Đối chiếu kho dữ liệu Users"))
    P4(("1.4 Khởi tạo phiên và phản hồi"))
    D1[("D1: Users")]

    User -->|"username, password"| P1
    P1 -->|"Lỗi bỏ trống trường"| P4
    P1 -->|"username đã chuẩn hóa"| P3
    P1 -->|"Mật khẩu hợp lệ"| P2
    P2 -->|"password_hash đầu vào"| P3
    D1 -->|"Bản ghi Users tương ứng"| P3
    P3 -->|"Kết quả xác thực và Hồ sơ User"| P4
    User -->|"Yêu cầu đăng xuất"| P4
    P4 -->|"Phiên làm việc hoặc Thông báo lỗi"| User
```

</details>

### 4.3. Từ điển luồng dữ liệu & Đặc tả tiến trình

| Tên luồng dữ liệu | Nguồn -> Đích | Thành phần dữ liệu mang theo |
| :--- | :--- | :--- |
| `Thông tin đăng nhập` | `Người dùng` -> `1.1` | `username` (chuỗi), `password` (chuỗi) |
| `Lỗi bỏ trống trường` | `1.1` -> `1.4` | `usernameError`, `passwordError`, thông báo chung |
| `username đã chuẩn hóa` | `1.1` -> `1.3` | `username.trim()` |
| `Mật khẩu hợp lệ` | `1.1` -> `1.2` | `password` (khác rỗng) |
| `password_hash đầu vào` | `1.2` -> `1.3` | Chuỗi hexa SHA-256 (64 ký tự) |
| `Bản ghi Users tương ứng` | `D1: Users` -> `1.3` | `{ user_id, username, password_hash, full_name, created_at }` hoặc `null` |
| `Kết quả xác thực và Hồ sơ User` | `1.3` -> `1.4` | Trạng thái đúng/sai, đối tượng `user` nếu thành công |
| `Phiên làm việc hoặc Thông báo lỗi` | `1.4` -> `Người dùng` | Phiên `{ user_id, username, full_name, login_at }` mở `SCR-02`, hoặc chuỗi lỗi trên `SCR-01` |

---

## Phần 5: Thiết kế dữ liệu (ERD & Lược đồ bảng CSDL)

### 5.1. Sơ đồ thực thể liên kết (ERD)

Theo phạm vi tối giản đúng yêu cầu đề bài, hệ thống sử dụng **1 thực thể `USERS`** lưu trữ thông tin tài khoản và mật khẩu đã băm.

![Mô hình dữ liệu (ERD) bảng Users](images/erd-users.svg)

<details>
<summary>Xem mã nguồn Mermaid (ERD bảng Users)</summary>

```mermaid
erDiagram
    USERS {
        int user_id PK
        varchar username UK
        char password_hash
        varchar full_name
        datetime created_at
    }
```

</details>

### 5.2. Từ điển dữ liệu bảng `Users`

| Tên cột | Kiểu dữ liệu | Kích thước | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `user_id` | `INT` | — | `PRIMARY KEY`, `NOT NULL`, `AUTO_INCREMENT` | Mã định danh duy nhất của người dùng |
| `username` | `VARCHAR` | `50` | `UNIQUE`, `NOT NULL` | Tên đăng nhập (duy nhất, không rỗng) |
| `password_hash` | `CHAR` | `64` | `NOT NULL` | Chuỗi băm SHA-256 hệ thập lục phân của mật khẩu |
| `full_name` | `VARCHAR` | `100` | `NOT NULL` | Họ và tên hiển thị trên Màn hình Chính (`SCR-02`) |
| `created_at` | `DATETIME` | — | `NOT NULL` | Thời điểm tạo tài khoản (`YYYY-MM-DD HH:mm:ss`) |

### 5.3. Dữ liệu mẫu khởi tạo (khớp 100% với chương trình minh họa)

| `user_id` | `username` | Mật khẩu gốc (chỉ dùng để test) | `password_hash` (SHA-256) | `full_name` | `created_at` |
| :---: | :--- | :--- | :--- | :--- | :--- |
| `1` | `nguyenvana` | `123456` | `8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92` | `Nguyễn Văn A` | `2026-12-01 08:00:00` |
| `2` | `tranthib` | `matkhau123` | `fc8d5c17ee6bd893ac3d47583df509da68ada40070b9c9e1890cae52bc62de28` | `Trần Thị B` | `2026-12-01 09:15:00` |
| `3` | `admin` | `admin123` | `240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9` | `Quản trị viên` | `2026-12-01 10:30:00` |

---

## Phần 6: Lưu đồ thuật toán (Flowchart)

### 6.1. Lưu đồ thuật toán Đăng nhập

![Lưu đồ thuật toán Đăng nhập](images/flowchart-login.svg)

<details>
<summary>Xem mã nguồn Mermaid (Lưu đồ Đăng nhập)</summary>

```mermaid
flowchart TD
    Start(["Bắt đầu Đăng nhập"]) --> Input["Nhập username và password trên SCR-01"]
    Input --> Trim["Chuẩn hóa username = username.trim"]
    Trim --> CheckEmpty{"username hoặc password rỗng?"}
    CheckEmpty -- "Có" --> ErrEmpty["Hiển thị lỗi bắt buộc nhập trên SCR-01"]
    ErrEmpty --> EndFail(["Kết thúc - Giữ ở SCR-01"])
    CheckEmpty -- "Không" --> HashPw["Tính input_hash = SHA256(password)"]
    HashPw --> QueryDB["Tra cứu bản ghi u theo username trong D1: Users"]
    QueryDB --> CheckExist{"Tìm thấy bản ghi u?"}
    CheckExist -- "Không" --> ErrAuth["Báo lỗi: Tên đăng nhập hoặc mật khẩu không chính xác"]
    CheckExist -- "Có" --> CheckHash{"u.password_hash == input_hash?"}
    CheckHash -- "Không" --> ErrAuth
    ErrAuth --> EndFail
    CheckHash -- "Có" --> CreateSess["Khởi tạo phiên làm việc (user_id, username, full_name, login_at)"]
    CreateSess --> ShowHome["Chuyển sang Màn hình Chính SCR-02"]
    ShowHome --> EndOk(["Kết thúc - Đăng nhập thành công"])
```

</details>

### 6.2. Lưu đồ thuật toán Đăng xuất

![Lưu đồ thuật toán Đăng xuất](images/flowchart-logout.svg)

<details>
<summary>Xem mã nguồn Mermaid (Lưu đồ Đăng xuất)</summary>

```mermaid
flowchart TD
    Start(["Bắt đầu Đăng xuất"]) --> ClickLogout["Người dùng nhấn nút Đăng xuất trên SCR-02"]
    ClickLogout --> ClearSess["Xóa phiên làm việc khỏi localStorage / bộ nhớ"]
    ClearSess --> ResetForm["Xóa dữ liệu nhạy cảm trên form và thông báo lỗi cũ"]
    ResetForm --> RedirectLogin["Hiển thị lại màn hình Đăng nhập SCR-01"]
    RedirectLogin --> End(["Kết thúc Đăng xuất"])
```

</details>

---

## Phần 7: Thiết kế giao diện (UI Wireframe)

Giao diện được thiết kế theo phong cách **tối giản chuẩn SaaS (Light Mode mặc định, có nút chuyển Sáng/Tối)**, thẻ đăng nhập căn giữa sạch sẽ như sản phẩm thực tế, và phần minh họa kỹ thuật (`SCR-03`) đặt gọn trong **Ngăn kéo trượt bên phải (Slide-over Drawer)** mặc định đóng:

### 7.1. Wireframe `SCR-01` — Màn hình Đăng nhập (căn giữa)

```text
                                            [Moon]  [Luong thiet ke (o)]
                                            
        +----------------------------------------------+
        |  [Icon Khoa]                                 |
        |  Dang nhap                                   |
        |  Nhap ten dang nhap va mat khau de tiep tuc. |
        |                                              |
        |  +----------------------------------------+  |
        |  | (!) Thong bao loi chung (neu co)       |  |
        |  +----------------------------------------+  |
        |                                              |
        |  Ten dang nhap                               |
        |  +----------------------------------------+  |
        |  | Nhap ten dang nhap                     |  |
        |  +----------------------------------------+  |
        |  Loi truong username (neu bo trong)          |
        |                                              |
        |  Mat khau                                    |
        |  +----------------------------------+-----+  |
        |  | Nhap mat khau                    | Eye |  |
        |  +----------------------------------+-----+  |
        |  Loi truong password (neu bo trong)          |
        |                                              |
        |  [               Dang nhap                ]  |
        +----------------------------------------------+
        Tai khoan mau: nguyenvana / 123456 · Xem tat ca & DFD
```

### 7.2. Wireframe `SCR-02` — Màn hình Chính sau khi đăng nhập

```text
                                            [Moon]  [Luong thiet ke (*)]

        +----------------------------------------------+
        |  (NA)  Xin chao, Nguyen Van A                |
        |        Phien dang nhap dang hoat dong        |
        |                                              |
        |  +----------------------------------------+  |
        |  | Ten dang nhap            nguyenvana    |  |
        |  | Ma nguoi dung            #1            |  |
        |  | Dang nhap luc            2026-12-10... |  |
        |  +----------------------------------------+  |
        |                                              |
        |  [               Dang xuat                ]  |
        +----------------------------------------------+
```

### 7.3. Wireframe `SCR-03` — Ngăn kéo trượt Minh họa luồng thiết kế (mặc định đóng)

```text
                                    +-----------------------------------------+
                                    | UC-01 · SCR-03 · DFD & ERD          [X] |
                                    | Minh hoa luong thiet ke                 |
                                    |-----------------------------------------|
                                    | 1. Kich ban kiem thu nhanh              |
                                    |  [Thanh cong]     [Sai mat khau]        |
                                    |  [Sai tai khoan]  [Bo trong du lieu]    |
                                    |-----------------------------------------|
                                    | 2. Dau vet thuc thi DFD (1.1 -> 1.4)    |
                                    |  | 1.1 Kiem tra dau vao         [Dat]   |
                                    |  | 1.2 Bam mat khau (SHA-256)   [Dat]   |
                                    |  | 1.3 Doi chieu D1: Users      [Dat]   |
                                    |  | 1.4 Khoi tao phien & phan hoi[Dat]   |
                                    |-----------------------------------------|
                                    | 3. Kho du lieu D1: Users  [Khoi tao lai]|
                                    |  | ID | username     | password_hash   ||
                                    |  |  1 | nguyenvana   | 8d969eef...c6c92||
                                    |  |  2 | tranthib     | fc8d5c17...62de28||
                                    |  |  3 | admin        | 240be518...720a9 ||
                                    +-----------------------------------------+
```

### 7.4. Bảng đặc tả các thành phần giao diện chính

| Mã UI | Loại thành phần | Nhãn / Nội dung | Hành vi tương tác |
| :--- | :--- | :--- | :--- |
| `username-input` | Ô nhập văn bản | Tên đăng nhập | Nhập tên đăng nhập; tự xóa lỗi trường khi người dùng gõ lại |
| `password-input` | Ô nhập mật khẩu | Mật khẩu | Ẩn ký tự mặc định (`type="password"`) |
| `toggle-password-btn` | Nút icon mắt | Hiện / Ẩn | Chuyển đổi qua lại giữa `password` và `text` |
| `login-submit-btn` | Nút chính | Đăng nhập | Kích hoạt luồng `authenticateUser()` từ Tiến trình 1.1 -> 1.4 |
| `logout-btn` | Nút hành động | Đăng xuất | Gọi `logoutUser()` xóa phiên và quay lại `SCR-01` |
| `theme-toggle-btn` | Nút icon góc phải | Sáng / Tối | Chuyển đổi Light / Dark Mode và lưu `assgm_login_theme_v1` |
| `open-drawer-btn` | Nút pill góc phải | Luồng thiết kế | Trượt mở ngăn kéo `SCR-03` kèm chấm trạng thái DFD (`idle`/`pass`/`fail`) |
| `close-drawer-btn` | Nút đóng ngăn kéo | Đóng (`X`) | Đóng ngăn kéo `SCR-03` (cũng hỗ trợ bấm nền mờ hoặc phím `Esc`) |
| `reset-db-btn` | Nút phụ | Khởi tạo lại | Nạp lại 3 bản ghi mẫu vào `localStorage` |

---

## Phần 8: Ánh xạ Thiết kế sang Chương trình minh họa & Kịch bản kiểm thử

### 8.1. Bảng ánh xạ Thiết kế <-> Mã nguồn (`demo/`)

| Thành phần trong tài liệu thiết kế | File mã nguồn | Hàm / Biến / Phần tử tương ứng |
| :--- | :--- | :--- |
| Tiến trình **1.1** (Kiểm tra dữ liệu đầu vào) | `demo/js/auth.js` | `LoginAuth.validateLoginInput(username, password)` |
| Tiến trình **1.2** (Băm mật khẩu SHA-256) | `demo/js/hash.js` | `LoginHash.sha256(plainText)` |
| Tiến trình **1.3** (Đối chiếu bảng `Users`) | `demo/js/auth.js` & `demo/js/database.js` | `LoginAuth.authenticateUser(...)` gọi `LoginDB.findUserByUsername(...)` |
| Tiến trình **1.4** (Tạo/xóa phiên & phản hồi) | `demo/js/auth.js` | `createSession(user)`, `getCurrentSession()`, `logoutUser()` |
| Kho dữ liệu **D1: Users** (ERD bảng `Users`) | `demo/js/database.js` | Khóa `assgm_login_users_v1`, hàm `initUsersTable()`, `getAllUsers()`, `resetUsersTable()` |
| Giao diện **SCR-01** & **SCR-02** | `demo/index.html` & `demo/js/app.js` | Khối `#scr-01-login`, `#scr-02-home` và bộ điều khiển sự kiện |
| Ngăn kéo trượt **SCR-03** (Minh họa luồng thiết kế) | `demo/js/trace.js` & `demo/js/app.js` | `#scr-03-drawer`, `openDrawer()`, `renderTraceSteps()`, `renderQuickTests()`, `renderUsersTable()` |

### 8.2. Bảng kịch bản kiểm thử (Test Cases)

| Mã TC | Kịch bản kiểm thử | Dữ liệu đầu vào | Nhánh thiết kế đi qua | Kết quả mong đợi |
| :---: | :--- | :--- | :--- | :--- |
| `TC-01` | Đăng nhập thành công | `username`: `nguyenvana`, `password`: `123456` | `1.1 Đạt` -> `1.2 Đạt` -> `1.3 Đạt` -> `1.4 Đạt` | Chuyển sang `SCR-02`, hiển thị *"Xin chào, Nguyễn Văn A!"*, lưu phiên |
| `TC-02` | Đăng nhập thành công với khoảng trắng thừa ở `username` | `username`: `"  admin  "`, `password`: `admin123` | `1.1 Chuẩn hóa trim()` -> `1.2` -> `1.3` -> `1.4` | Đăng nhập thành công với tài khoản `admin` (`Quản trị viên`) |
| `TC-03` | Bỏ trống cả hai trường | `username`: `""`, `password`: `""` | `1.1 Dừng do lỗi` (Ngoại lệ A1); `1.2..1.4 Bỏ qua` | Giữ ở `SCR-01`, báo lỗi ở cả 2 trường và thông báo chung |
| `TC-04` | Bỏ trống mật khẩu | `username`: `tranthib`, `password`: `""` | `1.1 Dừng do lỗi` (Ngoại lệ A1); `1.2..1.4 Bỏ qua` | Báo lỗi thiếu mật khẩu dưới ô mật khẩu |
| `TC-05` | Tài khoản không tồn tại | `username`: `khongtontai`, `password`: `123456` | `1.1 Đạt` -> `1.2 Đạt` -> `1.3 Dừng do lỗi` (Ngoại lệ A2) | Báo *"Tên đăng nhập hoặc mật khẩu không chính xác."*, panel chỉ rõ không tìm thấy `username` |
| `TC-06` | Sai mật khẩu | `username`: `nguyenvana`, `password`: `sai_mat_khau` | `1.1 Đạt` -> `1.2 Đạt` -> `1.3 Dừng do lỗi` (Ngoại lệ A3) | Báo *"Tên đăng nhập hoặc mật khẩu không chính xác."*, panel chỉ rõ `password_hash` không khớp |
| `TC-07` | Đăng xuất & tải lại trang | Nhấn **Đăng xuất** tại `SCR-02` | `1.4 Đăng xuất & xóa phiên` | Xóa phiên trong `localStorage`, quay về `SCR-01`; tải lại trang vẫn ở `SCR-01` |

---

## Phần 9: Hướng dẫn chạy chương trình & Xem / Xuất ảnh sơ đồ Mermaid

### 9.1. Cách chạy chương trình minh họa thiết kế
1. Mở thư mục `demo/` trong bài nộp.
2. Nhấp đúp trực tiếp vào tệp **`demo/index.html`** để mở bằng trình duyệt (Chrome, Edge, Firefox...).
3. Chương trình chạy hoàn toàn **offline**, không cần cài đặt Node.js, Python hay máy chủ web.
4. Mở ngăn kéo **"Luồng thiết kế"** ở góc trên bên phải để sử dụng các nút **Kịch bản kiểm thử nhanh**, quan sát dấu vết từng bước DFD / Lưu đồ thuật toán, xem bảng `Users`, hoặc nhấn nút biểu tượng Mặt trăng/Mặt trời để chuyển giao diện Sáng / Tối.

### 9.2. Cách xem và xuất ảnh sơ đồ Mermaid để chèn vào báo cáo (Word / PDF)
- **Xem trực tiếp trong VS Code**: Cài extension *Markdown Preview Mermaid Support* (hoặc mở file trên GitHub), sau đó nhấn `Ctrl + Shift + V` để xem toàn bộ sơ đồ BFD, DFD, ERD và Flowchart được dựng hình trực quan.
- **Xuất ảnh PNG / SVG độ nét cao**:
  1. Truy cập `https://mermaid.live`.
  2. Sao chép nội dung bên trong từng khối ` ```mermaid ... ``` ` dán vào trình soạn thảo bên trái.
  3. Chọn **Actions -> PNG** hoặc **SVG** để tải ảnh sắc nét chèn vào file Word hoặc slide thuyết trình.
