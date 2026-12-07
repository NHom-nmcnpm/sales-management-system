# Kiến trúc hệ thống

Hệ thống gồm giao diện React, máy chủ API Express và cơ sở dữ liệu PostgreSQL. Backend tổ chức theo mô hình nguyên khối mô-đun. Các mô-đun nghiệp vụ dùng chung tiến trình và cơ sở dữ liệu. Mã nguồn frontend và backend được quản lý bằng npm workspaces.

```mermaid
flowchart LR
  Web[Giao diện React] --> Routes[Định tuyến Express]
  Routes --> Guards[Xác thực, phân quyền và kiểm tra dữ liệu]
  Guards --> Controllers[Controllers]
  Controllers --> Services[Services]
  Services --> Prisma
  Prisma --> DB[(PostgreSQL)]
```

## Tổ chức mã nguồn

| Đường dẫn | Trách nhiệm |
| --- | --- |
| `frontend/src/pages` | Các màn hình đăng nhập, bán hàng, quản trị, hóa đơn và báo cáo. |
| `frontend/src/components`, `frontend/src/layouts` | Thành phần giao diện dùng chung và khung điều hướng. |
| `frontend/src/contexts`, `frontend/src/hooks`, `frontend/src/services` | Trạng thái phiên, giỏ hàng, tải dữ liệu và truy cập API. |
| `backend/src/modules` | Route, validator, controller và service của từng nghiệp vụ. |
| `backend/src/middlewares`, `backend/src/config` | Xác thực, phân quyền, CSRF, chuẩn hóa phản hồi lỗi, cấu hình môi trường và OpenAPI. |
| `backend/prisma` | Prisma schema, migration và mã nạp dữ liệu mẫu. |

## Giao dịch bán hàng

1. Giao diện gửi sản phẩm, số lượng, khách hàng và khuyến mại để backend tính tiền bằng Decimal. Phản hồi gồm tổng tiền và `quoteHash` đại diện cho dữ liệu tính giá.
2. Khi nhận yêu cầu lập hóa đơn, backend đối chiếu `quoteHash`, kiểm tra lại giá, khuyến mại và tồn kho. Nếu thông tin tính giá thay đổi, giao diện yêu cầu xác nhận lại tổng tiền.
3. Backend lưu hóa đơn, dòng hàng, số lượng tồn, biến động kho và thanh toán trong một giao dịch PostgreSQL mức cô lập `Serializable`. Giao dịch được hoàn tác khi một thao tác thất bại. Với xung đột có thể thử lại, giới hạn là ba lần thực thi.
4. Mỗi yêu cầu lập hóa đơn có `Idempotency-Key` gắn với người lập và nội dung yêu cầu. Giao diện lưu giỏ hàng và yêu cầu chưa rõ kết quả trong `sessionStorage` theo người dùng để tra cứu giao dịch trước khi gửi lại.

Hóa đơn lưu bản ghi thông tin tại thời điểm bán. Báo cáo tổng hợp hóa đơn đã thanh toán có bản ghi thanh toán tương ứng theo múi giờ `Asia/Ho_Chi_Minh`. Các kỳ thiếu dữ liệu trả doanh thu bằng 0.

## Xác thực và phân quyền

Mật khẩu được băm bằng bcrypt. Sau khi xác thực, hệ thống đặt JWT trong cookie HttpOnly và lưu phiên tám giờ trong PostgreSQL. Backend kiểm tra trạng thái tài khoản, vai trò và mã CSRF đối với các yêu cầu ghi cần xác thực.

Phạm vi đọc hóa đơn được áp dụng tại backend. Nhân viên chỉ truy cập hóa đơn do mình lập. Tra cứu theo mã yêu cầu giới hạn theo người gửi yêu cầu cho cả hai vai trò.

## Môi trường thực thi

Vite chuyển tiếp `/api` đến Express trong chế độ phát triển. Ở bản build cục bộ và bản Docker, Express phục vụ cả hai phần trên cùng một địa chỉ. Docker Compose lưu PostgreSQL trong volume riêng và áp dụng migration trước khi ứng dụng báo sẵn sàng. Xem [hướng dẫn khởi chạy](../README.md#cài-đặt-và-khởi-chạy).

Prisma sinh client vào `backend/generated/`. Node.js 24.12 trở lên trong dòng 24 hỗ trợ thực thi mã sinh nhờ native type stripping. Dùng `npm run db:generate` để tạo lại client và `npm run db:dev -- --name ten_thay_doi` để tạo migration trong môi trường phát triển.
