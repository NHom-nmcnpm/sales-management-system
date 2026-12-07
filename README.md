# Sổ Bán Hàng

Sổ Bán Hàng là ứng dụng quản lý bán hàng tại quầy cho một cửa hàng có một kho. Hệ thống hỗ trợ lập hóa đơn, ghi nhận thanh toán, quản lý tồn kho và tổng hợp doanh thu. Giao diện sử dụng tiếng Việt, tiền tệ VND và múi giờ `Asia/Ho_Chi_Minh`.

| Vai trò | Phạm vi sử dụng |
| --- | --- |
| Nhân viên bán hàng | Tra cứu sản phẩm, lập giỏ hàng, ghi nhận khách hàng và thanh toán, in và tra cứu hóa đơn do mình lập. |
| Quản lý | Thực hiện nghiệp vụ bán hàng, quản lý danh mục, sản phẩm, tồn kho, nhân viên, khách hàng và khuyến mại. Tra cứu toàn bộ hóa đơn và xem báo cáo. |

Ứng dụng sử dụng JavaScript, JSX, React, Vite, Tailwind CSS, Express, Prisma và PostgreSQL.

## Cài đặt và khởi chạy

Để chạy thử lần đầu, thực hiện bốn bước dưới đây với Docker Compose. Nếu cần sửa mã và xem thay đổi ngay, xem [chế độ phát triển](#chế-độ-phát-triển) sau khi hoàn thành bước 2.

### 1. Kiểm tra môi trường

Cài Git, Node.js 24 (từ `24.12.0`), npm và Docker Compose có tùy chọn `--wait`. Trên Windows hoặc macOS, mở Docker Desktop và đợi Docker Engine sẵn sàng. Dự án sử dụng Linux containers.

```bash
git --version
node --version
npm --version
docker compose version
docker info --format '{{.ServerVersion}}'
```

Lệnh cuối cần trả về phiên bản Docker Engine. Nếu PowerShell chặn `npm.ps1`, dùng `npm.cmd` thay cho `npm` trong các bước sau.

### 2. Tải mã nguồn và tạo cấu hình

```bash
git clone https://github.com/NHom-nmcnpm/sales-management-system.git
cd sales-management-system
npm run env:init
```

Nếu đã tải mã nguồn, mở terminal tại thư mục chứa `compose.yaml` và chạy `npm run env:init`. Sau bước này, tệp `.env` nằm cùng thư mục với `compose.yaml`. Tệp chứa cấu hình PostgreSQL và thông tin tài khoản mẫu. Chạy lại lệnh sẽ giữ cấu hình hiện có. [Mẫu cấu hình](.env.example)

### 3. Khởi động bằng Docker Compose

Chạy lệnh sau tại thư mục chứa `compose.yaml`. Docker xây dựng ứng dụng, khởi động PostgreSQL và áp dụng migration. Lần đầu có thể mất vài phút để tải ảnh và cài phụ thuộc.

```bash
docker compose up -d --build --wait app
```

Khi lệnh hoàn tất, dùng `docker compose ps` để kiểm tra. Hai dịch vụ `app` và `db` phải ở trạng thái `healthy`. Nếu khởi động thất bại, xem [Xử lý sự cố](#xử-lý-sự-cố) trước khi tiếp tục.

### 4. Nạp dữ liệu mẫu và đăng nhập

```bash
docker compose exec -T app npm run db:seed -w backend
```

Sau khi lệnh chạy thành công, mở [http://localhost:8080](http://localhost:8080). Chọn tài khoản dưới đây và lấy mật khẩu từ biến tương ứng trong tệp `.env`.

| Vai trò | Email mặc định | Biến mật khẩu trong `.env` |
| --- | --- | --- |
| Quản lý | `manager@example.test` | `SEED_MANAGER_PASSWORD` |
| Nhân viên bán hàng | `staff@example.test` | `SEED_STAFF_PASSWORD` |

Đăng nhập bằng tài khoản quản lý để kiểm tra màn hình **Tổng quan** và dữ liệu mẫu. Nếu đã đặt email khác trong `.env` trước lần nạp đầu tiên, đăng nhập bằng email đã cấu hình. Mật khẩu cần tối thiểu 10 ký tự và tối đa 72 byte. Chạy lại seed giữ mật khẩu của các tài khoản đã tồn tại.

### Chế độ phát triển

Sau khi tạo `.env` ở bước 2, chạy các lệnh dưới đây tại thư mục gốc. Vite và Express chạy trên máy, PostgreSQL chạy trong Docker.

```bash
npm ci
docker compose up -d --wait db
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Giữ terminal chạy `npm run dev` và mở [http://localhost:5173](http://localhost:5173). Đăng nhập bằng tài khoản mẫu ở bước 4. [API readiness](http://localhost:3000/api/v1/health/ready) trả `200` và `data.status = "ready"` khi Express kết nối được PostgreSQL.

### Bản build cục bộ

Hoàn thành các bước chuẩn bị PostgreSQL và nạp dữ liệu trong chế độ phát triển. Dừng tiến trình `npm run dev` nếu cổng `3000` đang được sử dụng, giữ PostgreSQL hoạt động và chạy các lệnh sau.

```bash
npm run build
npm start
```

Mở [http://localhost:3000](http://localhost:3000). Express phục vụ cả giao diện và API tại địa chỉ này.

## Vận hành cục bộ

| Thao tác | Lệnh hoặc cách thực hiện |
| --- | --- |
| Dừng ứng dụng chạy trực tiếp | Nhấn Ctrl+C trong terminal chạy `npm run dev` hoặc `npm start`. |
| Dừng toàn bộ container | `docker compose stop` |
| Khởi động lại PostgreSQL | `docker compose up -d --wait db` |
| Khởi động lại bản Docker | `docker compose up -d --wait app`. Thêm `--build` sau khi cập nhật mã nguồn. |
| Kiểm tra trạng thái và nhật ký Docker | `docker compose ps` và `docker compose logs --tail=50 app`. |

Lệnh `stop` giữ dữ liệu trong volume `sales_data`. Khi mở lại, tài khoản mẫu đã nạp vẫn có thể sử dụng. Khi nhận migration mới trong chế độ phát triển, chạy `npm run db:generate` và `npm run db:migrate` trước khi khởi động lại API.

### Xử lý sự cố

| Hiện tượng | Kiểm tra |
| --- | --- |
| Docker Engine chưa sẵn sàng | Khởi động Docker Desktop hoặc dịch vụ Docker. Xác minh kết nối bằng `docker info`. |
| Cổng mặc định bị chiếm | Giải phóng cổng `8080` cho Docker hoặc `3000`, `5173` cho chế độ phát triển. Nếu cổng PostgreSQL `15432` bị chiếm, cập nhật `POSTGRES_PORT` và cổng trong `DATABASE_URL`, `TEST_DATABASE_URL`, rồi khởi động lại dịch vụ `db`. |
| PostgreSQL từ chối xác thực | Đối chiếu cấu hình kết nối với tài khoản PostgreSQL đã khởi tạo trong volume. |
| Lỗi `ORIGIN_REJECTED` | Truy cập bằng `localhost` đúng cổng của chế độ đang chạy. Với chế độ phát triển, địa chỉ giao diện cần khớp `APP_ORIGIN` trong `.env`. |
| PowerShell chặn `npm.ps1` | Dùng `npm.cmd` hoặc `npx.cmd` trong lệnh tương ứng. |

## Kiểm thử

Chạy các lệnh sau khi đã cài phụ thuộc và khởi động PostgreSQL. Kiểm thử backend và Playwright sử dụng cơ sở dữ liệu riêng.

```bash
npm run lint
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

## Tài liệu kỹ thuật

| Tài liệu | Nội dung |
| --- | --- |
| [Đặc tả yêu cầu](docs/REQUIREMENTS.md) và [ca sử dụng](docs/USE_CASES.md) | Phạm vi, phân quyền và các luồng nghiệp vụ. |
| [Kiến trúc](docs/ARCHITECTURE.md) và [mô hình dữ liệu](docs/ERD.md) | Cấu trúc mã nguồn, giao dịch và các ràng buộc dữ liệu. |
| [Tham chiếu REST API](docs/API.md) | Endpoint, xác thực, mã lỗi và quy ước dữ liệu. Swagger UI tại `/api/v1/docs/`, yêu cầu tài khoản quản lý. |
| [Thiết kế giao diện](docs/UI_UX.md) | Bố cục, khả năng truy cập và hành vi trên thiết bị di động. |
| [Kế hoạch](docs/PLAN.md), [tiến độ](docs/PROGRESS.md) và [kiểm thử](docs/TESTING.md) | Các mốc triển khai, hướng dẫn kiểm thử và kết quả đã ghi nhận. |
