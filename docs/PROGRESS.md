# Tiến độ thực hiện

| Mốc | Phần đã hoàn thành | Commit |
| --- | ------------------ | ------ |
| M0 | Khung dự án, Docker cho PostgreSQL, kết nối Prisma, kiểm tra trạng thái và lệnh build. | `98e6b8a` |
| M1 | Mô hình dữ liệu, migration, dữ liệu mẫu và cơ sở dữ liệu riêng cho kiểm thử. | `21cd274` |
| M2 | Đăng nhập, phân quyền, hồ sơ và bố cục giao diện cho hai vai trò. | `11126bd` |
| M3 | Quản lý sản phẩm, danh mục và tồn kho. Kiểm tra điều chỉnh lặp và điều chỉnh đồng thời. | `e5a437b` |
| M4 | Quản lý nhân viên, khách hàng, khuyến mại và tính tiền trước khi thanh toán. | `08141cc` |
| M5 | Bán hàng, thanh toán, lập và in hóa đơn. Xử lý mất phản hồi sau khi chốt đơn. | `a9f6187` |
| M6 | Tổng quan, báo cáo, lịch sử khách hàng và 270 hóa đơn mẫu để thử thống kê. | `5b38bf1` |
| M7 | Kiểm thử tổng thể, Docker cho toàn ứng dụng, tài liệu API và hướng dẫn cài đặt. | `32f1556` |

## Các điều chỉnh trong quá trình làm

- Cổng PostgreSQL trên máy được chuyển sang `15432` vì Windows chặn cổng mặc định `5432` trong môi trường lúc triển khai.
- Sau khi phát hiện thứ tự nạp biến môi trường có thể đưa dữ liệu kiểm thử vào cơ sở dữ liệu phát triển, phần thiết lập kiểm thử được sửa để chọn đúng kết nối. Trước khi dọn dữ liệu, bộ kiểm thử đối chiếu tên cơ sở dữ liệu thực tế với cấu hình và kiểm tra hậu tố `_test`. Dữ liệu demo phát triển được nạp lại sau lần phát hiện.
- Ca mất phản hồi thanh toán cho thấy trình duyệt cần lưu mã yêu cầu trước khi gửi. Khi mở lại trang, ứng dụng dùng mã đó để tìm hóa đơn đã tạo và khôi phục kết quả.
- Dữ liệu báo cáo thử gồm 270 hóa đơn của 90 ngày trước lần seed đầu tiên. Chạy lại seed không tạo thêm bản sao. Nếu có giao dịch hoặc điều chỉnh kho liên quan, seed lịch sử giữ dữ liệu đang sử dụng.

## Kết quả kiểm thử đã ghi nhận ngày 18/11/2026

Lint và build đạt. Có 30 ca kiểm thử backend và 12 ca Playwright đạt, trong đó một ca Playwright được thêm và chạy riêng sau lượt đầu. Bản chạy từ mã nguồn và bản Docker đều được thử với cơ sở dữ liệu mới. Hóa đơn vừa lập vẫn còn sau khi khởi động lại ứng dụng và PostgreSQL.

Xem [bảng kết quả và cách chạy kiểm thử](TESTING.md) để biết chi tiết.

## Cập nhật ngày 07/12/2026

Sửa hướng dẫn chạy thử, chuẩn hóa cách gọi trong tài liệu và làm gọn trang đăng nhập. Lint, build và kiểm tra liên kết tài liệu đều đạt. Dùng Playwright để kiểm tra trang đăng nhập trên máy tính, điện thoại dọc và màn hình ngang, gồm điều hướng bàn phím, nút hiện mật khẩu và biểu tượng tab. Luồng đăng nhập qua PostgreSQL chưa được chạy lại trong lần cập nhật này.
