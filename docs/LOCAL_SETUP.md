# Phát triển và vận hành cục bộ

[Quay lại README](../README.md) · [Chạy thử bằng Docker](../README.md#cài-đặt-và-khởi-chạy) · [Kiểm thử](TESTING.md)

## Chuẩn bị môi trường

Cài Git, Node.js 24 (từ `24.12.0`), npm và Docker Compose có tùy chọn `--wait`. Trên Windows hoặc macOS, mở Docker Desktop và đợi Docker Engine sẵn sàng. Dự án sử dụng Linux containers.

```bash
git --version
node --version
npm --version
docker compose version
docker info --format '{{.ServerVersion}}'
```

Lệnh cuối cần trả về phiên bản Docker Engine. Nếu PowerShell chặn `npm.ps1`, dùng `npm.cmd` thay cho `npm` trong các bước sau.

## Chạy từ mã nguồn

Mở terminal tại thư mục gốc của [kho mã nguồn](https://github.com/NHom-nmcnpm/sales-management-system). Vite và Express chạy trên máy, PostgreSQL chạy trong Docker. Nếu đã chạy bản Docker, dùng `docker compose stop app` để dừng riêng ứng dụng. Hai chế độ mặc định dùng chung dữ liệu trong dịch vụ `db`.

```bash
npm ci
npm run env:init
docker compose up -d --wait db
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Giữ terminal chạy `npm run dev` và mở [http://localhost:5173](http://localhost:5173). Đăng nhập bằng [tài khoản mẫu](../README.md#tài-khoản-mẫu). [API readiness](http://localhost:3000/api/v1/health/ready) trả `200` và `data.status = "ready"` khi Express kết nối được PostgreSQL.

## Chạy bản build cục bộ

Hoàn thành các bước chuẩn bị PostgreSQL và nạp dữ liệu trong chế độ phát triển. Dừng tiến trình `npm run dev` nếu cổng `3000` đang được sử dụng, giữ PostgreSQL hoạt động và chạy các lệnh sau.

```bash
npm run build
npm start
```

Mở [http://localhost:3000](http://localhost:3000). Express phục vụ cả giao diện và API tại địa chỉ này.

## Dừng và khởi động lại

| Thao tác | Lệnh hoặc cách thực hiện |
| --- | --- |
| Dừng ứng dụng chạy trực tiếp | Nhấn Ctrl+C trong terminal chạy `npm run dev` hoặc `npm start`. |
| Dừng toàn bộ container | `docker compose stop` |
| Khởi động lại PostgreSQL | `docker compose up -d --wait db` |
| Khởi động lại bản Docker | `docker compose up -d --wait app`. Thêm `--build` sau khi cập nhật mã nguồn. |
| Kiểm tra trạng thái và nhật ký Docker | `docker compose ps` và `docker compose logs --tail=50 app`. |

Lệnh `stop` giữ dữ liệu trong volume `sales_data`. Khi mở lại, tài khoản mẫu đã nạp vẫn có thể sử dụng. Khi nhận migration mới trong chế độ phát triển, chạy `npm run db:generate` và `npm run db:migrate` trước khi khởi động lại API.

## Xử lý sự cố

| Hiện tượng | Kiểm tra |
| --- | --- |
| Docker Engine chưa sẵn sàng | Khởi động Docker Desktop hoặc dịch vụ Docker. Xác minh kết nối bằng `docker info`. |
| Cổng mặc định bị chiếm | Giải phóng cổng `8080` cho Docker hoặc `3000`, `5173` cho chế độ phát triển. Nếu cổng PostgreSQL `15432` bị chiếm, cập nhật `POSTGRES_PORT` và cổng trong `DATABASE_URL`, `TEST_DATABASE_URL`, rồi khởi động lại dịch vụ `db`. |
| PostgreSQL từ chối xác thực | Đối chiếu cấu hình kết nối với tài khoản PostgreSQL đã khởi tạo trong volume. |
| Lỗi `ORIGIN_REJECTED` | Truy cập bằng `localhost` đúng cổng của chế độ đang chạy. Với chế độ phát triển, địa chỉ giao diện cần khớp `APP_ORIGIN` trong `.env`. |
| PowerShell chặn `npm.ps1` | Dùng `npm.cmd` hoặc `npx.cmd` trong lệnh tương ứng. |
| Đăng nhập thất bại sau khi đổi mật khẩu trong `.env` | Lệnh seed giữ mật khẩu của tài khoản đã tồn tại. Dùng mật khẩu hiện tại của tài khoản. Khi tạo tài khoản mẫu mới, đặt mật khẩu từ 10 ký tự và tối đa 72 byte. |
