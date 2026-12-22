# <img src="frontend/public/favicon.svg" width="32" alt=""> Sổ Bán Hàng

Ứng dụng bán hàng tại quầy cho **một cửa hàng có một kho**. Nhân viên lập và in hóa đơn ngay trên trình duyệt. Khi thanh toán thành công, hệ thống trừ tồn kho và cập nhật doanh thu để quản lý theo dõi.

## Cài đặt và khởi chạy

Không muốn cài đặt? Xem [chạy nhanh trên GitHub Codespaces](#chạy-nhanh-trên-github-codespaces-không-cần-cài-đặt).

**Đã `git clone` và có Docker Desktop?** Mở Docker Desktop, đợi Docker chạy rồi làm theo các bước dưới đây. Nếu chưa có công cụ, xem [cách cài Docker và tải dự án](#chuẩn-bị-cho-máy-mới). Mỗi thành viên chạy demo trên máy riêng, có mật khẩu và dữ liệu riêng.

### 1. Mở thư mục dự án

Trong cửa sổ vừa chạy `git clone`, nhập lệnh sau. Nếu đã mở đúng thư mục có tệp `compose.yaml` thì bỏ qua lệnh này.

```bash
cd sales-management-system
```

### 2. Chạy lần đầu

Sao chép **từng lệnh**, dán vào cửa sổ vừa dùng và nhấn **Enter**. Chờ đến khi nhập được lệnh tiếp theo. Nếu gặp lỗi, dừng tại bước đó và xem [cách khắc phục](#nếu-gặp-lỗi).

**Tạo tệp mật khẩu** bằng một trong hai cách sau.

- Đã có Node.js 24 (từ 24.12.0) và npm

```bash
npm run env:init
```

- Chưa cài hoặc không biết máy có Node.js hay chưa, dùng Docker để tạo cùng tệp đó

```bash
docker run --rm --mount type=bind,src=.,dst=/app -w /app node:24-bookworm-slim node scripts/init-env.js
```

Khi thấy thông báo đã tạo `.env` hoặc tệp đã tồn tại, tiếp tục bên dưới.

**Khởi động ứng dụng và cơ sở dữ liệu.** Lần đầu có thể mất vài phút vì Docker cần tải và cài các thành phần của dự án.

```bash
docker compose up -d --build --wait app
```

**Tạo tài khoản và dữ liệu mẫu.** Chữ `npm` trong lệnh này chạy bên trong Docker. Bạn không cần cài thêm phần mềm trên máy.

```bash
docker compose exec -T app npm run db:seed -w backend
```

Khi thấy **Seed hoàn tất**, bạn có thể đăng nhập. Trên máy mới, bạn sẽ có 2 tài khoản, 16 sản phẩm và 270 hóa đơn mẫu. Đến đây bạn có thể đóng cửa sổ lệnh, giữ Docker Desktop chạy. Không cần chạy thêm `npm ci` hay `npm run dev`.

### Tài khoản mẫu

1. Mở **[http://localhost:8080](http://localhost:8080)** bằng trình duyệt trên chính máy vừa chạy lệnh. *(Nếu dùng Codespaces, mở cổng `8080` ở tab **Ports**).*
2. Mở tệp `.env` trong thư mục dự án. Trên Windows, nhập `notepad .env` trong cửa sổ lệnh ở bước 1. Trên Mac, dùng `open -a TextEdit .env`. *(Trên Codespaces, mở trực tiếp tệp `.env` ở thanh danh sách tệp bên trái).*
3. Nhấn **Ctrl + F** (Mac dùng **⌘ + F**), tìm tên biến trong cột cuối của bảng. Chỉ sao chép phần **sau dấu `=`** đến hết dòng rồi dán vào ô **Mật khẩu**. Nhập email tương ứng và chọn **Đăng nhập**.

| Vai trò | Email mặc định | Biến chứa mật khẩu trong `.env` |
| --- | --- | --- |
| Nhân viên bán hàng | `staff@example.test` | `SEED_STAFF_PASSWORD` |
| Quản lý | `manager@example.test` | `SEED_MANAGER_PASSWORD` |

Giữ kín tệp `.env`, kể cả khi gửi ảnh lỗi vào nhóm. Nếu đã đổi email trước lần tạo tài khoản đầu tiên, hãy dùng email tương ứng trong tệp này.

## Chạy nhanh trên GitHub Codespaces (không cần cài đặt)

Nếu máy không cài được Docker Desktop hoặc cấu hình yếu, bạn có thể chạy bản demo trực tiếp trên trình duyệt bằng **GitHub Codespaces**. Mỗi người dùng vẫn có một môi trường, mật khẩu và dữ liệu riêng biệt.

### 1. Tạo Codespace

1. Mở trang GitHub của dự án: [github.com/NHom-nmcnpm/sales-management-system](https://github.com/NHom-nmcnpm/sales-management-system) và chuyển sang nhánh **`develop`**.
2. Chọn nút xanh **<> Code** → tab **Codespaces** → **Create codespace on develop**.
3. Đợi vài phút để GitHub khởi tạo môi trường (tự động cài sẵn Docker và công cụ cần thiết).

### 2. Khởi chạy và tạo dữ liệu mẫu

Khi giao diện VS Code hiện lên trên trình duyệt, mở **Terminal** (phím tắt `Ctrl + ~` hoặc vào menu **☰ → Terminal → New Terminal**) rồi chạy lần lượt 3 lệnh sau:

**Tạo tệp mật khẩu**

```bash
npm run env:init
```
*(Nếu lệnh báo lỗi chưa có Node.js, hãy dùng lệnh Docker giống mục cài đặt trên máy: `docker run --rm --mount type=bind,src=.,dst=/app -w /app node:24-bookworm-slim node scripts/init-env.js`)*

**Khởi động ứng dụng và cơ sở dữ liệu**

```bash
docker compose up -d --build --wait app
```

**Tạo tài khoản và dữ liệu mẫu**

```bash
docker compose exec -T app npm run db:seed -w backend
```

Khi thấy **Seed hoàn tất**, hệ thống đã sẵn sàng.

### 3. Mở ứng dụng và lấy mật khẩu

1. Ở khung dưới của VS Code trên trình duyệt, chuyển sang tab **Ports** (cạnh tab Terminal).
2. Tìm cổng **`8080`**, di chuột vào cột **Forwarded Address** và bấm biểu tượng **Open in Browser** (hình quả địa cầu) để mở ứng dụng ở tab mới.
3. Quay lại tab Codespace, mở tệp `.env` ở thanh danh sách tệp bên trái để lấy mật khẩu đăng nhập (`SEED_STAFF_PASSWORD` cho `staff@example.test`, `SEED_MANAGER_PASSWORD` cho `manager@example.test`).

### 4. Tạm dừng và mở lại lần sau

- Khi không dùng nữa, bạn chỉ cần đóng tab trình duyệt (Codespace sẽ tự động tạm dừng sau một khoảng thời gian không hoạt động để tiết kiệm quota miễn phí). Hoặc chủ động vào **github.com/codespaces**, chọn dấu `...` → **Stop codespace**.
- Lần sau mở lại Codespace cũ, mở Terminal chạy lại lệnh `docker compose up -d --wait app` rồi mở lại cổng `8080` ở tab **Ports**. Dữ liệu và tài khoản cũ vẫn được giữ nguyên.

## Lập hóa đơn đầu tiên

**Thử vai nhân viên.** Đăng nhập bằng `staff@example.test` và bán cho khách lẻ.

1. Mở **Bán hàng**, tìm `VP-B001` và thêm **Bút bi Thiên Long TL-027** vào giỏ.
2. Đặt số lượng là **2**, giữ lựa chọn khách lẻ và bỏ qua khuyến mại. Tổng tiền là **10.000 ₫**.
3. Chọn **Thanh toán** → **Tiền mặt**, nhập `20000` vào ô **Tiền khách đưa (VND)**. Tiền thừa là **10.000 ₫**.
4. Chọn **Xác nhận và lập hóa đơn**. Ghi lại mã hóa đơn để tra cứu hoặc chọn **In hóa đơn** để mở hộp thoại in.

**Thử vai quản lý.** Chọn **Đăng xuất**, đăng nhập bằng `manager@example.test`. Mở **Hóa đơn** để tìm mã vừa ghi lại. Vào **Tổng quan** để xem doanh thu hôm nay và **Báo cáo** để xem các ngày trước.

Đơn vừa tạo làm giảm tồn kho hai cây bút và tăng doanh thu hôm nay 10.000 ₫. Hóa đơn đã thanh toán không thể sửa. Chỉ dùng dữ liệu mẫu để thử.

## Tắt và mở lại lần sau

Để dừng ứng dụng mà vẫn giữ dữ liệu, chạy lệnh này trong thư mục dự án.

```bash
docker compose stop
```

Lần sau, mở Docker Desktop, mở cửa sổ lệnh trong **đúng thư mục cũ**, chạy lệnh dưới đây rồi vào [localhost:8080](http://localhost:8080). Dùng lại tài khoản cũ, bỏ qua bước tạo mật khẩu và nạp dữ liệu.

```bash
docker compose up -d --wait app
```

## Chuẩn bị cho máy mới

Bạn cần Internet để tải dự án và cài Docker Desktop. Nếu chỉ muốn xem demo, Docker Desktop đã có các công cụ để chạy ứng dụng. Bạn có thể tải ZIP thay cho việc cài Git.

**Cài Docker Desktop**

- **Windows** — Mở [trang tải Docker cho Windows](https://docs.docker.com/desktop/setup/install/windows-install/). Chọn **x86_64** nếu máy dùng Intel hoặc AMD, **Arm** nếu dùng chip ARM. Mở tệp vừa tải, giữ tùy chọn **WSL 2** nếu được hỏi. Khởi động lại máy nếu trình cài đặt yêu cầu. Mở **Start → Docker Desktop**.
- **Mac** — Vào ** → About This Mac** để xem loại chip. Tải [Docker cho Mac](https://docs.docker.com/desktop/setup/install/mac-install/) bản **Apple silicon** cho chip Apple dòng M hoặc **Intel** cho chip Intel. Mở tệp `.dmg`, kéo Docker vào **Applications** rồi mở Docker từ đó.
- **Linux** — Chọn bản phân phối đang dùng trong [hướng dẫn Docker Desktop cho Linux](https://docs.docker.com/desktop/setup/install/linux-install/) và làm theo các bước cài đặt.

Hoàn tất các màn hình thiết lập lần đầu. Đợi Docker Desktop báo **Engine running** trước khi chạy dự án.

**Tải dự án** nếu chưa có trên máy. Chọn một cách.

- **Tải ZIP** — [Tải bản demo của nhóm](https://github.com/NHom-nmcnpm/sales-management-system/archive/refs/heads/develop.zip). Trên Windows, nhấp chuột phải vào tệp ZIP, chọn **Extract All / Giải nén tất cả**. Trên Mac, nhấp đúp vào tệp ZIP. Mở các thư mục vừa giải nén cho đến khi thấy `compose.yaml`, `backend` và `frontend`.
- **Dùng Git** — Nếu đã cài Git, chạy lệnh sau để lấy nhánh `develop` của nhóm rồi quay lại [bước 1](#1-mở-thư-mục-dự-án).

```bash
git clone -b develop [https://github.com/NHom-nmcnpm/sales-management-system.git](https://github.com/NHom-nmcnpm/sales-management-system.git)
```

**Mở cửa sổ lệnh sau khi giải nén**

- **Windows** — Trong thư mục chứa `compose.yaml`, nhấn **Ctrl + L**, gõ `cmd` rồi nhấn **Enter**. Cửa sổ mới là nơi dán các lệnh.
- **Mac** — Mở **Terminal**, gõ `cd` và một dấu cách, kéo thư mục chứa `compose.yaml` vào cửa sổ Terminal rồi nhấn **Enter**.
- **Linux** — Nhấp chuột phải vào khoảng trống trong thư mục chứa `compose.yaml`, chọn **Open in Terminal**.

Tiếp tục từ [bước 2](#2-chạy-lần-đầu), chọn cách tạo mật khẩu bằng Docker.

## Nếu gặp lỗi

| Bạn thấy gì? | Cách xử lý |
| --- | --- |
| Windows báo cần cập nhật WSL | Mở Start, tìm PowerShell, chọn **Run as administrator** rồi chạy `wsl --update`. Nếu chưa cài WSL, chạy `wsl --install --no-distribution` rồi khởi động lại máy. Xem [hướng dẫn Microsoft](https://learn.microsoft.com/en-us/windows/wsl/basic-commands). |
| `docker` không được nhận diện | Kiểm tra đã cài Docker Desktop, đóng cửa sổ lệnh cũ và mở lại trong thư mục dự án. |
| `Cannot connect` hoặc `dockerDesktopLinuxEngine` | Mở Docker Desktop, đợi **Engine running** rồi chạy lại lệnh bị lỗi. |
| `npm` không được nhận diện hoặc `npm.ps1` bị chặn | Dùng lệnh tạo mật khẩu bằng Docker ở bước 2. |
| `no configuration file provided` hoặc không tìm thấy `scripts/init-env.js` | Mở lại cửa sổ lệnh tại thư mục chứa `compose.yaml`. Kiểm tra bạn đã giải nén ZIP. |
| Trình duyệt không mở được trang | Chạy `docker compose ps`. Khi cả `app` và `db` đều có chữ `healthy`, mở lại **http://localhost:8080**. Nếu thiếu dịch vụ, chạy lại lệnh khởi động ở bước 2. |
| Đăng nhập thất bại | Kiểm tra đã thấy **Seed hoàn tất**, dùng đúng mật khẩu theo vai trò trên máy mình. Chạy lại lệnh tạo dữ liệu mẫu không đổi mật khẩu cũ. |

Nếu vẫn gặp lỗi, gửi vào nhóm **bước đang làm, hệ điều hành và dòng báo lỗi** sau khi che thông tin riêng tư. Xem thêm [lỗi cổng và kết nối cơ sở dữ liệu](docs/LOCAL_SETUP.md#xử-lý-sự-cố).

## Chức năng theo vai trò

| Nghiệp vụ | Nhân viên bán hàng | Quản lý |
| --- | --- | --- |
| Bán hàng | Tìm sản phẩm theo tên hoặc SKU, áp dụng khuyến mại, thu tiền mặt hoặc xác nhận chuyển khoản | Thực hiện đầy đủ các thao tác bán hàng |
| Hóa đơn | Xem và in hóa đơn do mình lập | Xem và in toàn bộ hóa đơn |
| Khách hàng | Tìm và tạo hồ sơ, bán cho khách lẻ | Thêm quyền sửa hồ sơ, xem lịch sử mua và tổng chi tiêu |
| Hàng hóa và kho | Tra cứu sản phẩm khi bán | Quản lý danh mục, sản phẩm, ngưỡng tồn thấp và lịch sử điều chỉnh kho |
| Quản trị và báo cáo | Không có quyền truy cập | Quản lý nhân viên, khuyến mại, xem doanh thu và thống kê sản phẩm bán ra |

Giao diện dùng tiếng Việt, đơn vị tiền là VND. Báo cáo tính ngày theo múi giờ `Asia/Ho_Chi_Minh`. Phiên bản hiện tại chưa hỗ trợ tính thuế GTGT, trả hàng, hoàn tiền, công nợ, biến thể sản phẩm hoặc nhiều kho.

## Tài liệu kỹ thuật

Giao diện dùng React, Vite và Tailwind CSS. API viết bằng JavaScript với Express, truy cập PostgreSQL qua Prisma. Máy chủ tính tiền bằng Decimal và ghi hóa đơn, thanh toán cùng biến động kho trong một giao dịch.

| Bạn muốn làm gì? | Tài liệu |
| --- | --- |
| Hiểu phạm vi và quy trình bán hàng | [Yêu cầu hệ thống](docs/REQUIREMENTS.md) · [Ca sử dụng](docs/USE_CASES.md) |
| Chạy ứng dụng, tạo bản build hoặc xử lý lỗi | [Môi trường cục bộ](docs/LOCAL_SETUP.md) · [Kiểm thử backend và Playwright](docs/TESTING.md) |
| Tìm hiểu mã nguồn và cơ sở dữ liệu | [Kiến trúc](docs/ARCHITECTURE.md) · [Sơ đồ dữ liệu](docs/ERD.md) · [Thiết kế giao diện](docs/UI_UX.md) |
| Tra cứu và thử API | [Tham chiếu REST API](docs/API.md) · [Swagger UI trên Docker](http://localhost:8080/api/v1/docs/) (đăng nhập bằng tài khoản quản lý) |
| Theo dõi các mốc triển khai | [Kế hoạch](docs/PLAN.md) · [Tiến độ](docs/PROGRESS.md) |
