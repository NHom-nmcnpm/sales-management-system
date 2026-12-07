# Sổ Bán Hàng

Sổ Bán Hàng là đồ án quản lý bán hàng cho một cửa hàng có một kho. Nhân viên dùng ứng dụng để bán hàng và in hóa đơn. Quản lý theo dõi tồn kho, doanh thu và lịch sử mua hàng. Giao diện dùng tiếng Việt, tiền Việt Nam đồng và giờ Việt Nam.

## Chức năng chính

| Vai trò | Có thể làm gì |
| ------- | ------------- |
| Nhân viên | Tìm sản phẩm, lập giỏ hàng, bán cho khách lẻ hoặc khách có hồ sơ, áp dụng khuyến mại, ghi nhận thanh toán và in hóa đơn. Nhân viên xem lại các hóa đơn do mình lập. |
| Quản lý | Có quyền bán hàng và xem toàn bộ hóa đơn. Quản lý danh mục, sản phẩm, tồn kho, nhân viên, khách hàng, khuyến mại và xem báo cáo doanh thu. |

Ứng dụng hỗ trợ tiền mặt và ghi nhận khoản chuyển khoản do nhân viên xác nhận. Khi chốt đơn, hệ thống lưu hóa đơn và cập nhật tồn kho. Hóa đơn đã thanh toán giữ nguyên thông tin tại thời điểm bán.

Giao diện viết bằng React và Vite. Phần xử lý nghiệp vụ dùng Express, Prisma và PostgreSQL. Mã ứng dụng viết bằng JavaScript và JSX.

## Chạy thử trên máy

Cài Git, Node.js 24 (từ 24.12 trở lên) và Docker Desktop. Mở Docker Desktop ở chế độ Linux containers rồi chạy các lệnh sau trong terminal.

```powershell
git clone https://github.com/NHom-nmcnpm/sales-management-system.git
cd sales-management-system
npm ci
npm run env:init
docker compose up -d --wait db
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Mở [http://localhost:5173](http://localhost:5173). Khi cần kiểm tra kết nối từ API đến cơ sở dữ liệu, mở [trang kiểm tra trạng thái](http://localhost:3000/api/v1/health/ready).

### Đăng nhập và thử bán hàng

| Vai trò | Email mặc định | Biến mật khẩu trong `.env` |
| ------- | -------------- | -------------------------- |
| Quản lý | `manager@example.test` | `SEED_MANAGER_PASSWORD` |
| Nhân viên | `staff@example.test` | `SEED_STAFF_PASSWORD` |

Lệnh `npm run env:init` tạo `.env` với mật khẩu ngẫu nhiên và giữ nguyên tệp nếu đã có. Có thể đặt mật khẩu demo trước lần chạy seed đầu tiên. Mật khẩu dài tối thiểu 10 ký tự, tối đa 72 byte. Lệnh seed giữ mật khẩu của tài khoản đã tồn tại. Tham khảo [`.env.example`](.env.example) khi cần đổi cấu hình và giữ tệp `.env` trên máy.

Đăng nhập bằng tài khoản nhân viên, mở **Bán hàng**, thêm sản phẩm vào giỏ rồi thử thanh toán tiền mặt và in hóa đơn. Sau đó đăng nhập bằng tài khoản quản lý để mở **Hóa đơn** và kiểm tra **Tồn kho**. Dữ liệu mẫu gồm sản phẩm văn phòng, khách hàng và khuyến mại. Cơ sở dữ liệu mới còn có 270 hóa đơn của 90 ngày trước lần seed đầu tiên để thử xem báo cáo.

### Chạy bản đã build

Dừng `npm run dev` bằng Ctrl+C, giữ PostgreSQL đang chạy, rồi dùng các lệnh dưới đây. Express phục vụ cả giao diện và API tại [http://localhost:3000](http://localhost:3000).

```powershell
npm run build
npm start
```

### Chạy cả ứng dụng bằng Docker

Sau khi clone và chạy `npm run env:init`, có thể dùng Docker cho cả ứng dụng lẫn cơ sở dữ liệu. Lệnh khởi động ứng dụng áp dụng migration. Lệnh seed nạp tài khoản và dữ liệu mẫu.

```powershell
docker compose up -d --build --wait app
docker compose exec -T app npm run db:seed -w backend
```

Mở [http://localhost:8080](http://localhost:8080). Dùng `docker compose ps` để xem trạng thái và `docker compose logs --tail=50 app` để xem lỗi khởi động. Lệnh `docker compose stop` dừng các container và giữ dữ liệu trong volume `sales_data`.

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
