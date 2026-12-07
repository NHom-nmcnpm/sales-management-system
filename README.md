# Sổ Bán Hàng

Sổ Bán Hàng là ứng dụng quản lý bán hàng tại quầy cho một cửa hàng có một kho. Hệ thống hỗ trợ lập hóa đơn, ghi nhận thanh toán, quản lý tồn kho và tổng hợp doanh thu. Giao diện sử dụng tiếng Việt, tiền tệ VND và múi giờ `Asia/Ho_Chi_Minh`.

| Vai trò | Phạm vi sử dụng |
| --- | --- |
| Nhân viên bán hàng | Tra cứu sản phẩm, lập giỏ hàng, ghi nhận khách hàng và thanh toán, in và tra cứu hóa đơn do mình lập. |
| Quản lý | Thực hiện nghiệp vụ bán hàng, quản lý danh mục, sản phẩm, tồn kho, nhân viên, khách hàng và khuyến mại. Tra cứu toàn bộ hóa đơn và xem báo cáo. |

Ứng dụng sử dụng JavaScript, JSX, React, Vite, Tailwind CSS, Express, Prisma và PostgreSQL.

## Cài đặt và khởi chạy

### Yêu cầu môi trường

- Git.
- Node.js từ `24.12.0` đến dưới `25`, kèm npm.
- Docker với Linux Engine và Docker Compose hỗ trợ tùy chọn `--wait`.

### Khởi tạo cấu hình

```bash
git clone https://github.com/NHom-nmcnpm/sales-management-system.git
cd sales-management-system
npm run env:init
```

Thực thi các lệnh tại thư mục gốc của dự án. `env:init` tạo `.env` nếu chưa tồn tại, gồm cấu hình PostgreSQL, khóa ký JWT và thông tin tài khoản mẫu. Mẫu cấu hình được lưu tại [`.env.example`](.env.example).

| Chế độ | Giao diện | Yêu cầu cổng trống mặc định |
| --- | --- | --- |
| Phát triển | [http://localhost:5173](http://localhost:5173) | `5173` (Vite), `3000` (API), `15432` (PostgreSQL) |
| Docker Compose | [http://localhost:8080](http://localhost:8080) | `8080` (ứng dụng), `15432` (PostgreSQL) |
| Bản build cục bộ | [http://localhost:3000](http://localhost:3000) | `3000` (ứng dụng), `15432` (PostgreSQL) |

### Chế độ phát triển

Vite và Express chạy trên máy, PostgreSQL chạy trong Docker.

```bash
npm ci
docker compose up -d --wait db
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Giao diện dùng cổng `5173` và chuyển tiếp yêu cầu `/api` sang Express. Kết nối cơ sở dữ liệu có thể xác minh qua [API readiness](http://localhost:3000/api/v1/health/ready). Phản hồi `200` với `data.status = "ready"` xác nhận kết nối thành công.

### Docker Compose

Compose xây dựng ảnh ứng dụng, khởi động PostgreSQL và áp dụng migration trước khi ứng dụng báo sẵn sàng. Lệnh thứ hai nạp tài khoản và dữ liệu mẫu.

```bash
docker compose up -d --build --wait app
docker compose exec -T app npm run db:seed -w backend
```

### Bản build cục bộ

Hoàn thành các bước chuẩn bị PostgreSQL và nạp dữ liệu trong chế độ phát triển. Dừng tiến trình `npm run dev` nếu cổng `3000` đang được sử dụng, giữ PostgreSQL hoạt động và chạy các lệnh sau.

```bash
npm run build
npm start
```

Express phục vụ giao diện và API trên cùng địa chỉ tại cổng `3000`.

## Tài khoản mẫu

Tài khoản được tạo sau khi hoàn thành bước nạp dữ liệu mẫu. Lấy mật khẩu từ tệp `.env` trên máy cài đặt.

| Vai trò | Email mặc định | Biến mật khẩu |
| --- | --- | --- |
| Quản lý | `manager@example.test` | `SEED_MANAGER_PASSWORD` |
| Nhân viên bán hàng | `staff@example.test` | `SEED_STAFF_PASSWORD` |

Có thể cấu hình email và mật khẩu trước lần nạp dữ liệu đầu tiên. Mật khẩu cần tối thiểu 10 ký tự và tối đa 72 byte. Khi chạy lại, seed giữ thông tin đăng nhập của tài khoản đã tồn tại. Cơ sở dữ liệu mới có danh mục, sản phẩm, khách hàng, khuyến mại và hóa đơn mẫu phục vụ kiểm tra chức năng.

## Vận hành cục bộ

| Thao tác | Lệnh hoặc cách thực hiện |
| --- | --- |
| Dừng ứng dụng chạy trực tiếp | Nhấn Ctrl+C trong terminal chạy `npm run dev` hoặc `npm start`. |
| Dừng toàn bộ container | `docker compose stop` |
| Khởi động lại PostgreSQL | `docker compose up -d --wait db` |
| Khởi động lại bản Docker | `docker compose up -d --wait app`. Thêm `--build` sau khi cập nhật mã nguồn. |
| Kiểm tra trạng thái và nhật ký Docker | `docker compose ps` và `docker compose logs --tail=50 app`. |

Lệnh `stop` giữ dữ liệu trong volume `sales_data`. Khi nhận migration mới trong chế độ phát triển, chạy `npm run db:generate` và `npm run db:migrate` trước khi khởi động lại API.

### Xử lý sự cố

| Hiện tượng | Kiểm tra |
| --- | --- |
| Docker Engine chưa sẵn sàng | Khởi động Docker Desktop hoặc dịch vụ Docker. Xác minh kết nối bằng `docker info`. |
| Cổng PostgreSQL `15432` bị chiếm | Đổi `POSTGRES_PORT` và cập nhật cổng trong `DATABASE_URL`, `TEST_DATABASE_URL`. Khởi động lại dịch vụ `db`. |
| PostgreSQL từ chối xác thực | Đối chiếu cấu hình kết nối với tài khoản PostgreSQL đã khởi tạo trong volume. |
| Lỗi `ORIGIN_REJECTED` | Kiểm tra địa chỉ truy cập, gồm tên máy và cổng. Các địa chỉ mặc định dùng `localhost` theo bảng khởi chạy. |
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
