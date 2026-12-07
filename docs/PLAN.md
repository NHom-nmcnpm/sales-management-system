# Kế hoạch thực hiện đồ án

Đồ án được chia thành tám mốc. Phần đăng nhập, hàng hóa và tồn kho được hoàn thành trước luồng bán hàng. Sau khi có hóa đơn và dữ liệu thanh toán, nhóm triển khai thống kê và kiểm tra quy trình chạy trên máy mới.

| Mốc | Nội dung | Điều kiện hoàn thành |
| --- | -------- | -------------------- |
| M0 | Tạo khung React và Express, cấu hình PostgreSQL bằng Docker, script cài đặt và kiểm thử. | Build, lint và API kiểm tra trạng thái chạy được. Prisma kết nối PostgreSQL từ mã JavaScript trên Windows và Docker. |
| M1 | Thiết kế cơ sở dữ liệu, migration, sơ đồ quan hệ và dữ liệu mẫu. | Tạo được cơ sở dữ liệu mới. Chạy lại seed vẫn giữ dữ liệu. Kiểm tra khóa ngoại, giá trị duy nhất, dữ liệu âm và khả năng hoàn tác giao dịch. |
| M2 | Đăng nhập, phiên, phân quyền, hồ sơ và khung giao diện. | Hai vai trò đăng nhập đúng quyền. Khóa tài khoản, đổi mật khẩu và đăng xuất thu hồi phiên theo quy tắc. Kiểm tra thao tác bằng bàn phím. |
| M3 | Danh mục, sản phẩm, tra cứu và quản lý tồn kho. | Tạo, sửa và ngừng bán đúng quyền. Điều chỉnh tồn có lý do, chống ghi lặp, ghi lịch sử và chặn tồn âm. |
| M4 | Nhân viên, khách hàng, khuyến mại và tính tổng tiền. | Quản lý được tài khoản nhân viên. Kiểm tra trùng thông tin, thời hạn, mức giảm tối đa và cách làm tròn tiền. |
| M5 | Bán hàng tại quầy, thanh toán, lưu và in hóa đơn. | Hai cách thanh toán hoạt động. Kiểm tra tranh chấp tồn cuối, gửi lại yêu cầu, mất phản hồi và hoàn tác nếu ghi thanh toán thất bại. |
| M6 | Lịch sử mua, tổng quan bán hàng và báo cáo doanh thu. | Số liệu khớp dữ liệu đã thanh toán. Kiểm tra biên ngày theo giờ Việt Nam, đồng thời đối chiếu báo cáo và lịch sử khách hàng qua giao diện. |
| M7 | Hoàn thiện Docker, Swagger, kiểm thử tổng thể và hướng dẫn sử dụng. | Cài và chạy từ bản clone mới. Khởi động lại vẫn giữ dữ liệu. Kiểm tra giao diện, in hóa đơn, phân quyền và quy trình chạy kiểm thử. |

Mỗi mốc được kiểm tra trước khi chuyển sang bước tiếp theo. Kết quả và commit của từng mốc được ghi trong [tiến độ thực hiện](PROGRESS.md).

## Các trường hợp cần chú ý

- **Hai nhân viên bán cùng món hàng cuối.** Backend kiểm tra tồn trong giao dịch và cập nhật với điều kiện còn đủ hàng.
- **Gửi yêu cầu thanh toán nhiều lần.** Mã yêu cầu gắn với người lập và nội dung giỏ hàng để cùng một lần chốt chỉ tạo một hóa đơn.
- **Giá hoặc khuyến mại đổi giữa lúc lập giỏ và lúc thanh toán.** Hệ thống tính lại giá và yêu cầu xác nhận tổng mới, đồng thời giữ số tiền khách đã đưa.
- **Hóa đơn sát nửa đêm.** Báo cáo dùng giờ Việt Nam để xác định ngày bán.
- **Chạy lại seed.** Dữ liệu mẫu có khóa cố định và được nạp theo giao dịch để tránh trùng hóa đơn hoặc biến động tồn kho.

Phạm vi chức năng nằm trong [yêu cầu hệ thống](REQUIREMENTS.md). Các bước chạy và kết quả kiểm tra được trình bày trong [tài liệu kiểm thử](TESTING.md).
