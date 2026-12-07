# Sổ Bán Hàng

Sổ Bán Hàng là đồ án quản lý bán hàng cho một cửa hàng có một kho. Nhân viên dùng ứng dụng để bán hàng và in hóa đơn. Quản lý theo dõi tồn kho, doanh thu và lịch sử mua hàng. Giao diện dùng tiếng Việt, tiền Việt Nam đồng và giờ Việt Nam.

## Chức năng chính

| Vai trò | Có thể làm gì |
| ------- | ------------- |
| Nhân viên | Tìm sản phẩm, lập giỏ hàng, bán cho khách lẻ hoặc khách có hồ sơ, áp dụng khuyến mại, ghi nhận thanh toán và in hóa đơn. Nhân viên xem lại các hóa đơn do mình lập. |
| Quản lý | Có quyền bán hàng và xem toàn bộ hóa đơn. Quản lý danh mục, sản phẩm, tồn kho, nhân viên, khách hàng, khuyến mại và xem báo cáo doanh thu. |

Ứng dụng hỗ trợ tiền mặt và ghi nhận khoản chuyển khoản do nhân viên xác nhận. Khi chốt đơn, hệ thống lưu hóa đơn và cập nhật tồn kho. Hóa đơn đã thanh toán giữ nguyên thông tin tại thời điểm bán.

Giao diện viết bằng React và Vite. Phần xử lý nghiệp vụ dùng Express, Prisma và PostgreSQL. Mã ứng dụng viết bằng JavaScript và JSX.

## Cài đặt và chạy dự án

### 1. Chuẩn bị

- **Git** để tải mã nguồn.
- **Node.js 24** từ phiên bản 24.12, kèm npm.
- **Docker Desktop** đang chạy ở chế độ Linux containers. Đợi lệnh `docker info --format '{{.ServerVersion}}'` trả về phiên bản Docker Engine rồi tiếp tục.

Trên Windows, mở PowerShell hoặc Terminal trong VS Code. Nếu PowerShell báo chặn `npm.ps1`, thay `npm` bằng `npm.cmd` trong các lệnh bên dưới.

### 2. Tải mã nguồn và tạo cấu hình

Chạy khối lệnh này khi cài lần đầu. Nếu đã có mã nguồn, mở terminal tại thư mục `sales-management-system` và chạy từ dòng `npm run env:init`. Đây là thư mục chứa `package.json` và `compose.yaml`, cũng là nơi chạy các lệnh ở những bước sau.

```powershell
git clone https://github.com/NHom-nmcnpm/sales-management-system.git
cd sales-management-system
npm run env:init
```

Lệnh tạo tệp `.env` ngay trong thư mục dự án với cấu hình cơ sở dữ liệu và mật khẩu demo ngẫu nhiên. Nếu đã có `.env`, lệnh giữ cấu hình hiện có. Có thể đặt mật khẩu demo trong tệp này trước khi nạp dữ liệu lần đầu. Giữ tệp `.env` trên máy và tham khảo [`.env.example`](.env.example) khi cần xem ý nghĩa các biến.

### 3. Chọn cách chạy

| Mục đích | Cách chạy | Địa chỉ mở trên trình duyệt |
| -------- | --------- | --------------------------- |
| Sửa mã và xem thay đổi ngay | Chế độ phát triển, PostgreSQL chạy trong Docker | [http://localhost:5173](http://localhost:5173) |
| Chạy thử hoặc trình bày đồ án | Cả ứng dụng và PostgreSQL chạy trong Docker | [http://localhost:8080](http://localhost:8080) |

#### Cách A. Chạy chế độ phát triển

1. Cài thư viện của frontend và backend, sau đó đợi PostgreSQL sẵn sàng.

   ```powershell
   npm ci
   docker compose up -d --wait db
   ```

2. Tạo Prisma client, tạo các bảng và nạp tài khoản cùng dữ liệu mẫu.

   ```powershell
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

3. Khởi động frontend và API.

   ```powershell
   npm run dev
   ```

   Giữ terminal này mở và vào [http://localhost:5173](http://localhost:5173). API chạy ở cổng `3000`. Có thể mở [trang kiểm tra kết nối cơ sở dữ liệu](http://localhost:3000/api/v1/health/ready) để xem trạng thái `ready`.

#### Cách B. Chạy toàn bộ bằng Docker

1. Tạo image, khởi động ứng dụng và PostgreSQL. Compose chờ cơ sở dữ liệu sẵn sàng rồi ứng dụng tự chạy migration.

   ```powershell
   docker compose up -d --build --wait app
   ```

2. Nạp tài khoản và dữ liệu mẫu sau khi ứng dụng đã khởi động.

   ```powershell
   docker compose exec -T app npm run db:seed -w backend
   ```

   Mở [http://localhost:8080](http://localhost:8080). Có thể đóng terminal vì container chạy nền. Dùng `docker compose ps` để xem trạng thái hoặc `docker compose logs --tail=50 app` để xem lỗi khởi động.

### 4. Đăng nhập và thử bán hàng

Mở tệp `.env` bằng trình soạn thảo để lấy mật khẩu của tài khoản muốn dùng. Tài khoản được tạo khi bước nạp dữ liệu mẫu chạy thành công.

| Vai trò | Email mặc định | Mật khẩu lấy từ biến trong `.env` |
| ------- | -------------- | ----------------------------------- |
| Quản lý | `manager@example.test` | `SEED_MANAGER_PASSWORD` |
| Nhân viên | `staff@example.test` | `SEED_STAFF_PASSWORD` |

Nếu đã đổi biến email trong `.env` trước khi nạp dữ liệu, dùng email đã đặt. Mật khẩu demo cần ít nhất 10 ký tự và tối đa 72 byte. Khi tài khoản đã tồn tại, chạy lại seed sẽ giữ mật khẩu hiện có.

Đăng nhập bằng tài khoản nhân viên, mở **Bán hàng**, chọn sản phẩm rồi thử thanh toán tiền mặt và in hóa đơn. Sau đó đăng nhập bằng tài khoản quản lý để mở **Hóa đơn** và kiểm tra **Tồn kho**. Cơ sở dữ liệu mới có 270 hóa đơn mẫu để thử xem báo cáo.

### Dừng và chạy lại

- **Chế độ phát triển:** nhấn Ctrl+C trong terminal chạy `npm run dev`. Nếu muốn dừng cả PostgreSQL, chạy `docker compose stop db`. Lần sau chạy `docker compose up -d --wait db` rồi `npm run dev`. Sau khi kéo mã mới có migration, chạy thêm `npm run db:migrate` trước khi khởi động.
- **Chạy bằng Docker:** dùng `docker compose stop` để dừng. Lần sau dùng `docker compose up -d --wait app`. Thêm `--build` nếu vừa đổi mã nguồn.

Các lệnh dừng giữ dữ liệu PostgreSQL trong volume `sales_data`. Tài khoản và dữ liệu mẫu đã nạp vẫn có ở lần chạy sau.

### Chạy bản build trực tiếp trên máy

Hoàn thành phần chuẩn bị PostgreSQL và dữ liệu ở **Cách A**. Nếu đang chạy `npm run dev`, nhấn Ctrl+C để giải phóng cổng `3000` và để PostgreSQL tiếp tục chạy. Sau đó thực hiện hai lệnh sau tại thư mục dự án.

```powershell
npm run build
npm start
```

Mở [http://localhost:3000](http://localhost:3000). Express phục vụ cả giao diện đã build và API ở địa chỉ này.

## Kiểm thử

Sau khi đã cài thư viện, tạo `.env` và khởi động PostgreSQL, chạy các lệnh sau.

```powershell
npm run lint
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Backend dùng cơ sở dữ liệu kiểm thử từ `TEST_DATABASE_URL`. Playwright dùng cơ sở dữ liệu riêng có tên kết thúc bằng `_e2e_test` và cần hai cổng trống `3001`, `5174`. Xem [hướng dẫn kiểm thử](docs/TESTING.md) để chạy từng nhóm ca và đọc kết quả đã ghi nhận.

## Tài liệu đồ án

- [Yêu cầu hệ thống](docs/REQUIREMENTS.md) và [ca sử dụng](docs/USE_CASES.md) mô tả phạm vi, quyền của từng vai trò và luồng bán hàng.
- [Kiến trúc](docs/ARCHITECTURE.md), [sơ đồ dữ liệu](docs/ERD.md) và [API](docs/API.md) giải thích cách các phần của ứng dụng làm việc với nhau.
- [Thiết kế giao diện](docs/UI_UX.md), [kế hoạch](docs/PLAN.md) và [tiến độ](docs/PROGRESS.md) ghi lại các phần đã làm và kết quả kiểm tra.

Để thử API, đăng nhập bằng tài khoản quản lý rồi mở `/api/v1/docs/` trên cùng địa chỉ đang dùng. Ví dụ, khi chạy ở chế độ phát triển có thể mở [Swagger](http://localhost:5173/api/v1/docs/).

## Lỗi thường gặp

| Hiện tượng | Cách xử lý |
| ---------- | ---------- |
| Docker báo chưa có Engine | Mở Docker Desktop và chờ Linux Engine khởi động. |
| Cổng PostgreSQL `15432` đang được sử dụng | Đổi `POSTGRES_PORT` và cổng trong cả `DATABASE_URL` lẫn `TEST_DATABASE_URL`, sau đó chạy lại `docker compose up -d --wait db`. |
| PostgreSQL báo sai mật khẩu | Kiểm tra thông tin kết nối trong hai URL. Nếu đang dùng volume cũ, dùng mật khẩu đã đặt khi tạo volume. |
| Thiếu mã Prisma client | Chạy `npm run db:generate`. |
| API trả `ORIGIN_REJECTED` | Mở đúng địa chỉ và cổng đã cấu hình. Mặc định dùng `localhost:5173` khi phát triển và `localhost:8080` khi chạy bằng Docker. |
| PowerShell chặn `npm.ps1` | Dùng `npm.cmd` hoặc `npx.cmd` trong lệnh tương ứng. |
