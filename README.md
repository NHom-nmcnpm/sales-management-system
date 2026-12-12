# <img src="frontend/public/favicon.svg" width="32" alt=""> Sổ Bán Hàng

Ứng dụng bán hàng tại quầy cho **một cửa hàng có một kho**. Nhân viên lập và in hóa đơn ngay trên trình duyệt. Khi thanh toán thành công, hệ thống trừ tồn kho và cập nhật doanh thu để quản lý theo dõi.

[Chạy thử](#cài-đặt-và-khởi-chạy) · [Lập hóa đơn đầu tiên](#lập-hóa-đơn-đầu-tiên) · [Phát triển cục bộ](docs/LOCAL_SETUP.md) · [Tài liệu kỹ thuật](#tài-liệu-kỹ-thuật)

## Chức năng theo vai trò

| Nghiệp vụ | Nhân viên bán hàng | Quản lý |
| --- | --- | --- |
| Bán hàng | Tìm sản phẩm theo tên hoặc SKU, áp dụng khuyến mại, thu tiền mặt hoặc xác nhận chuyển khoản | Thực hiện đầy đủ các thao tác bán hàng |
| Hóa đơn | Xem và in hóa đơn do mình lập | Xem và in toàn bộ hóa đơn |
| Khách hàng | Tìm và tạo hồ sơ, bán cho khách lẻ | Thêm quyền sửa hồ sơ, xem lịch sử mua và tổng chi tiêu |
| Hàng hóa và kho | Tra cứu sản phẩm khi bán | Quản lý danh mục, sản phẩm, ngưỡng tồn thấp và lịch sử điều chỉnh kho |
| Quản trị và báo cáo | Không có quyền truy cập | Quản lý nhân viên, khuyến mại, xem doanh thu và thống kê sản phẩm bán ra |

Giao diện dùng tiếng Việt, đơn vị tiền là VND. Báo cáo tính ngày theo múi giờ `Asia/Ho_Chi_Minh`. Phiên bản hiện tại chưa hỗ trợ tính thuế GTGT, trả hàng, hoàn tiền, công nợ, biến thể sản phẩm hoặc nhiều kho.

## Cài đặt và khởi chạy

Để chạy thử bằng Docker, cần Git, Node.js 24 (từ 24.12.0), npm và Docker Compose hỗ trợ `--wait`. Khởi động Docker Engine ở chế độ Linux containers. Nếu muốn sửa mã và xem thay đổi ngay, hãy làm theo [hướng dẫn chạy từ mã nguồn](docs/LOCAL_SETUP.md#chạy-từ-mã-nguồn).

**1. Tải dự án và tạo cấu hình**

```bash
git clone https://github.com/NHom-nmcnpm/sales-management-system.git
cd sales-management-system
npm run env:init
```

Nếu đã có mã nguồn, chỉ cần chạy `npm run env:init` tại thư mục chứa `compose.yaml`. Lệnh tạo tệp `.env` với mật khẩu ngẫu nhiên và giữ nguyên tệp nếu đã có. Giữ tệp này trên máy cá nhân. Khi chia sẻ cấu hình, dùng [mẫu .env.example](.env.example).

**2. Khởi động ứng dụng và nạp dữ liệu mẫu**

```bash
docker compose up -d --build --wait app
docker compose exec -T app npm run db:seed -w backend
```

Lệnh đầu khởi động PostgreSQL, áp dụng migration và chờ ứng dụng sẵn sàng. Lệnh thứ hai tạo tài khoản, hàng hóa và dữ liệu bán hàng mẫu. Trên cơ sở dữ liệu mới, bạn có thể xem ngay 270 hóa đơn của 90 ngày trước đó.

Mở **[http://localhost:8080](http://localhost:8080)**. Nếu trang chưa mở được, chạy `docker compose ps` để kiểm tra cả `app` và `db` đều ở trạng thái `healthy`, rồi xem [cách xử lý sự cố](docs/LOCAL_SETUP.md#xử-lý-sự-cố).

### Tài khoản mẫu

| Vai trò | Email mặc định | Biến chứa mật khẩu trong `.env` |
| --- | --- | --- |
| Nhân viên bán hàng | `staff@example.test` | `SEED_STAFF_PASSWORD` |
| Quản lý | `manager@example.test` | `SEED_MANAGER_PASSWORD` |

Nếu đã tùy chỉnh email trước lần nạp đầu tiên, dùng giá trị của `SEED_STAFF_EMAIL` hoặc `SEED_MANAGER_EMAIL`. Chạy lại lệnh nạp dữ liệu sẽ giữ mật khẩu của tài khoản đã có.

## Lập hóa đơn đầu tiên

Với dữ liệu mẫu ban đầu, hãy đăng nhập bằng tài khoản **nhân viên bán hàng** và thử bán hai cây bút cho khách lẻ.

1. Mở **Bán hàng**, tìm `VP-B001` và thêm **Bút bi Thiên Long TL-027** vào giỏ.
2. Đặt số lượng là **2**, giữ lựa chọn khách lẻ và bỏ qua khuyến mại. Tổng tiền là **10.000 ₫**.
3. Chọn **Thanh toán** → **Tiền mặt**, nhập `20000` vào ô **Tiền khách đưa (VND)**. Tiền thừa là **10.000 ₫**.
4. Chọn **Xác nhận và lập hóa đơn**. Ghi lại mã hóa đơn để tra cứu hoặc chọn **In hóa đơn** để mở hộp thoại in.

Thao tác này lưu hóa đơn và trừ hai cây bút khỏi kho. Hóa đơn đã thanh toán không thể sửa. Để kiểm tra kết quả, đăng nhập bằng tài khoản **quản lý**, tìm lại mã hóa đơn và xem báo cáo doanh thu hôm nay.

Khi dùng xong, chạy `docker compose stop`. Lần sau, chạy `docker compose up -d --wait app` để mở lại với dữ liệu đã lưu.

## Tài liệu kỹ thuật

Giao diện dùng React, Vite và Tailwind CSS. API viết bằng JavaScript với Express, truy cập PostgreSQL qua Prisma. Máy chủ tính tiền bằng Decimal và ghi hóa đơn, thanh toán cùng biến động kho trong một giao dịch.

| Bạn muốn làm gì? | Tài liệu |
| --- | --- |
| Hiểu phạm vi và quy trình bán hàng | [Yêu cầu hệ thống](docs/REQUIREMENTS.md) · [Ca sử dụng](docs/USE_CASES.md) |
| Chạy ứng dụng, tạo bản build hoặc xử lý lỗi | [Môi trường cục bộ](docs/LOCAL_SETUP.md) · [Kiểm thử backend và Playwright](docs/TESTING.md) |
| Tìm hiểu mã nguồn và cơ sở dữ liệu | [Kiến trúc](docs/ARCHITECTURE.md) · [Sơ đồ dữ liệu](docs/ERD.md) · [Thiết kế giao diện](docs/UI_UX.md) |
| Tra cứu và thử API | [Tham chiếu REST API](docs/API.md) · [Swagger UI trên Docker](http://localhost:8080/api/v1/docs/) (đăng nhập bằng tài khoản quản lý) |
| Theo dõi các mốc triển khai | [Kế hoạch](docs/PLAN.md) · [Tiến độ](docs/PROGRESS.md) |
