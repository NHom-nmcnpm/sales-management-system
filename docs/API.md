# API của ứng dụng

Tất cả đường dẫn bên dưới dùng tiền tố `/api/v1`. API trao đổi dữ liệu JSON, trả số tiền dưới dạng chuỗi số nguyên VND như `"25000"` và trả thời điểm theo ISO 8601.

Để thử trên trình duyệt, đăng nhập bằng tài khoản quản lý rồi mở `/api/v1/docs/` trên cùng địa chỉ ứng dụng. Swagger có đầy đủ trường dữ liệu và mã phản hồi, đồng thời tự lấy mã CSRF khi gửi thao tác ghi bằng **Try it out**. Cấu trúc OpenAPI dạng JSON ở `/api/v1/openapi.json`.

## Danh sách đường dẫn

| Nhóm | Phương thức và đường dẫn | Mục đích |
| ---- | ----------------------- | -------- |
| Đăng nhập | `POST /auth/login`, `POST /auth/logout` | Tạo hoặc thu hồi phiên. |
| Tài khoản | `GET /auth/me`, `GET /auth/csrf`, `PATCH /auth/profile`, `POST /auth/change-password` | Lấy lại phiên, đổi tên hiển thị hoặc đổi mật khẩu. |
| Sản phẩm và danh mục | `GET /products`, `GET /products/:id`, `GET /categories` | Tìm sản phẩm, xem chi tiết và lấy danh mục. |
| Nhân viên | `GET /employees/:id`, `POST /employees/:id/reset-password` | Quản lý xem tài khoản nhân viên và đặt lại mật khẩu. |
| Khách hàng | `GET /customers/:id`, `GET /customers/:id/invoices` | Xem thông tin khách hàng. Lịch sử mua và tổng chi tiêu dành cho quản lý. |
| Kho | `GET /inventory`, `GET /inventory/movements`, `POST /inventory/adjustments` | Xem tồn, xem sổ kho hoặc điều chỉnh tồn. |
| Bán hàng | `POST /sales/quote`, `POST /invoices` | Tính tiền và lập hóa đơn. |
| Tra cứu hóa đơn | `GET /invoices`, `GET /invoices/:id`, `GET /invoices/by-request/:key` | Xem danh sách, chi tiết hoặc tìm giao dịch theo mã yêu cầu. |
| Báo cáo | `GET /reports/overview`, `GET /reports/revenue`, `GET /reports/products` | Quản lý xem tổng quan, doanh thu và sản phẩm bán ra. |
| Trạng thái | `GET /health/live`, `GET /health/ready` | Kiểm tra máy chủ và kết nối cơ sở dữ liệu. |

Các nhóm `/categories`, `/products`, `/customers`, `/employees` và `/promotions` đều có `GET` danh sách, `POST` tạo và `PATCH /:id` cập nhật. Nhân viên được xem danh mục, sản phẩm đang hoạt động và tìm hoặc tạo khách hàng. Quản lý thực hiện các thao tác ghi còn lại của các nhóm này. Với `PATCH`, trường không gửi sẽ giữ nguyên giá trị.

## Xác thực và lỗi

Đăng nhập gửi email và mật khẩu từ Origin của ứng dụng. Nếu hợp lệ, API đặt cookie `sales_session` có thuộc tính HttpOnly và trả `data.user` cùng `data.csrfToken`. Sau khi tải lại trang, `GET /auth/me` giúp khôi phục thông tin đăng nhập. Các yêu cầu ghi có xác thực cần gửi `X-CSRF-Token`, Origin hợp lệ và nội dung JSON.

API danh sách nhận `q`, `page`, `pageSize`, `sortBy`, `sortOrder` và bộ lọc tùy nhóm. Kết quả gồm `data` và `pagination`, mặc định 20 dòng mỗi trang, tối đa 100. Phản hồi lỗi có `code`, `message`, `requestId` và `fieldErrors` nếu có lỗi theo trường.

## Lập hóa đơn

1. Gửi `POST /sales/quote` với `items`, mỗi dòng gồm `productId` và `quantity`. Có thể gửi thêm `customerId` và `promotionId`. API trả giá từng dòng, tổng trước giảm, số tiền giảm, tổng thanh toán, danh sách khuyến mại đủ điều kiện và `quoteHash`.
2. Gửi `POST /invoices` với cùng giỏ hàng, `quoteHash`, thông tin `payment` và header `Idempotency-Key` dạng UUID. Với `CASH`, gửi thêm `cashReceived` dưới dạng chuỗi VND. Với `BANK_TRANSFER`, gửi `confirmed: true` và có thể gửi `transferReference`.
3. Yêu cầu mới thành công trả `201`. Nếu gửi lại cùng mã và cùng nội dung, API trả hóa đơn cũ với `200` và `replayed: true`. Dùng cùng mã với nội dung khác trả `409`. Khi thông tin tính giá đã đổi, lỗi `QUOTE_CHANGED` yêu cầu tính lại và xác nhận tổng mới.

Nhân viên xem được các hóa đơn do mình lập. Quản lý xem được toàn bộ hóa đơn theo ID hoặc danh sách. Tra cứu theo mã yêu cầu luôn giới hạn ở người đã gửi yêu cầu.

## Điều chỉnh tồn và lọc báo cáo

- Khi tạo sản phẩm, tồn ban đầu bằng 0. Để thay đổi tồn, gửi `POST /inventory/adjustments` với `productId`, `delta`, `reason` và `Idempotency-Key` dạng UUID. Gửi lại yêu cầu hợp lệ trả bản ghi cũ với `201`. Cùng mã và khác nội dung trả `409`.
- Báo cáo nhận `from` và `to` theo dạng `YYYY-MM-DD`, tính cả ngày kết thúc. Mặc định lấy từ đầu tháng hiện tại đến hôm nay. Doanh thu hỗ trợ `groupBy=day|month|year` và trả 0 cho kỳ trống. Báo cáo sản phẩm hỗ trợ sắp xếp theo số lượng, tổng tiền trước giảm hoặc tên.
