# Kiến trúc hệ thống

Ứng dụng gồm một giao diện React và một máy chủ Express. Backend chia theo nghiệp vụ, nhưng chạy chung trong một tiến trình và dùng cùng cơ sở dữ liệu PostgreSQL. Cả frontend và backend nằm trong cùng repo, được quản lý bằng npm workspaces.

```mermaid
flowchart LR
  Web[Giao diện React] --> Routes[Express routes]
  Routes --> Guards[Xác thực, phân quyền và kiểm tra dữ liệu]
  Guards --> Controllers[Controllers]
  Controllers --> Services[Services]
  Services --> Prisma
  Prisma --> DB[(PostgreSQL)]
```

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
| --------- | -------- |
| `frontend/src/pages` | Màn hình đăng nhập, bán hàng, quản trị, hóa đơn và báo cáo. |
| `frontend/src/components`, `layouts` | Thành phần dùng chung, biểu mẫu, bảng và khung điều hướng. |
| `frontend/src/contexts`, `hooks`, `services` | Trạng thái đăng nhập, giỏ hàng, tải dữ liệu và gọi API. |
| `backend/src/modules` | Các nhóm nghiệp vụ. Route khai báo API, validator kiểm tra đầu vào, controller nhận và trả HTTP, service xử lý nghiệp vụ. |
| `backend/src/middlewares`, `config` | Xác thực, phân quyền, CSRF, chuẩn hóa lỗi, cấu hình môi trường và OpenAPI. |
| `backend/prisma` | Schema, migration và chương trình tạo dữ liệu mẫu. |

## Từ giỏ hàng đến hóa đơn

1. Giao diện gửi mã sản phẩm, số lượng, khách và khuyến mại để backend tính tiền bằng Decimal. Backend trả tổng tiền và `quoteHash` đại diện cho thông tin dùng để tính giá.
2. Khi nhân viên xác nhận thanh toán, backend tính lại giá, kiểm tra mã xác nhận và tồn kho. Nếu giá thay đổi, giao diện hiển thị tổng tiền mới để xác nhận lại.
3. Backend ghi hóa đơn, các dòng hàng, giảm tồn, ghi sổ kho rồi lưu thanh toán trong một transaction Serializable. Mọi thay đổi được hoàn tác nếu một bước thất bại. Khi gặp xung đột có thể thử lại, giao dịch chạy tối đa ba lần.
4. Mỗi lần chốt dùng một `Idempotency-Key` gắn với người lập và nội dung đã gửi. Giao diện lưu giỏ và yêu cầu chưa rõ kết quả trong `sessionStorage` theo từng người dùng. Khi mất kết nối, giao diện tra đúng mã yêu cầu trước khi gửi lại.

Mỗi hóa đơn lưu thông tin tại lúc bán để việc sửa tên hoặc giá sản phẩm về sau vẫn giữ được lịch sử. PostgreSQL tổng hợp báo cáo từ các hóa đơn có thanh toán. Kết quả được nhóm theo giờ Việt Nam, các kỳ doanh thu trống hiện giá trị 0.

## Tài khoản và phiên đăng nhập

Mật khẩu được băm bằng bcrypt. Sau khi đăng nhập, JWT nằm trong cookie HttpOnly và phiên có thời hạn tám giờ được lưu trong cơ sở dữ liệu. Backend kiểm tra trạng thái người dùng, quyền theo vai trò và mã CSRF cho các yêu cầu ghi cần xác thực. Nhân viên chỉ xem hóa đơn do mình lập. Tra cứu giao dịch theo mã yêu cầu luôn giới hạn ở người đang đăng nhập, kể cả quản lý.

## Chạy ứng dụng

Khi phát triển, Vite chạy trên cổng `5173` và chuyển tiếp yêu cầu `/api` sang Express trên cổng `3000`. Bản build dùng Express để phục vụ giao diện và API cùng địa chỉ. Docker công bố ứng dụng ở cổng `8080`, chạy migration trước khi báo sẵn sàng và lưu PostgreSQL trong volume riêng.

Prisma tạo client trong `backend/generated/` từ schema. Node.js 24.12 trở lên chạy được mã tự sinh này trực tiếp nhờ native type stripping. Khi cài đặt hoặc đổi schema, tạo lại client bằng `npm run db:generate`. Dùng `npm run db:dev -- --name ten_thay_doi` để tạo migration trong môi trường phát triển.
