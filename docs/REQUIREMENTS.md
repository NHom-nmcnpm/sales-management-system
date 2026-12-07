# Đặc tả yêu cầu hệ thống

## Phạm vi

Hệ thống hỗ trợ bán hàng tại quầy, quản lý hàng hóa và theo dõi doanh thu cho một cửa hàng có một kho. Giao dịch có thể gắn với hồ sơ khách hàng hoặc ghi nhận dưới dạng khách lẻ. Phạm vi hóa đơn hiện tại chưa bao gồm thuế giá trị gia tăng.

Các hạng mục ngoài phạm vi gồm trả hàng, hoàn tiền, công nợ, biến thể sản phẩm và quản lý nhiều kho.

## Yêu cầu chức năng

| Nhóm chức năng | Vai trò | Yêu cầu |
| --- | --- | --- |
| Tài khoản | Nhân viên, quản lý | Đăng nhập, xem hồ sơ, đổi mật khẩu và đăng xuất. |
| Bán hàng | Nhân viên, quản lý | Tra cứu sản phẩm, lập giỏ hàng, chọn khách lẻ hoặc hồ sơ khách hàng, áp dụng khuyến mại, ghi nhận thanh toán và in hóa đơn. |
| Tra cứu hóa đơn | Nhân viên, quản lý | Nhân viên xem hóa đơn do mình lập. Quản lý xem toàn bộ hóa đơn. |
| Quản trị danh mục | Quản lý | Tạo, cập nhật và ngừng sử dụng danh mục, sản phẩm, khuyến mại và tài khoản nhân viên theo quyền. |
| Quản lý tồn kho | Quản lý | Theo dõi số lượng tồn, ngưỡng tồn thấp, điều chỉnh tồn kèm lý do và tra cứu lịch sử biến động. |
| Quản lý khách hàng | Nhân viên, quản lý | Cả hai vai trò được tìm và tạo hồ sơ. Quản lý được cập nhật hồ sơ, tra cứu lịch sử mua hàng và tổng chi tiêu. |
| Báo cáo | Quản lý | Xem tổng quan bán hàng, doanh thu theo ngày, tháng hoặc năm và thống kê sản phẩm bán ra. |

## Quy tắc nghiệp vụ

1. Mỗi sản phẩm có một mã SKU duy nhất. Tồn kho là số nguyên không âm. Giá bán là số tiền VND không âm.
2. Mỗi hóa đơn áp dụng tối đa một khuyến mại. Hệ thống kiểm tra điều kiện về thời hạn, giá trị đơn tối thiểu và mức giảm tối đa. Thời hạn bao gồm thời điểm bắt đầu và loại trừ thời điểm kết thúc. Tổng tiền sau giảm có giá trị tối thiểu là 0 đồng.
3. Khi thanh toán bằng tiền mặt, hệ thống kiểm tra số tiền đã nhận và tính tiền thừa. Nhân viên xác nhận đã nhận đủ tiền khi thanh toán bằng chuyển khoản. Mã tham chiếu chuyển khoản là tùy chọn.
4. Hóa đơn đã thanh toán là bất biến. Hóa đơn lưu thông tin sản phẩm, khách hàng và khuyến mại tại thời điểm giao dịch. Việc ngừng sử dụng dữ liệu nghiệp vụ phải bảo toàn lịch sử.
5. Hóa đơn, thanh toán và biến động tồn kho được ghi trong cùng một giao dịch. Yêu cầu chốt đơn hoặc điều chỉnh tồn gửi lại với cùng mã và nội dung chỉ được ghi nhận một lần.
6. Báo cáo doanh thu tổng hợp các hóa đơn đã thanh toán có bản ghi thanh toán tương ứng. Ngày giao dịch được xác định theo múi giờ `Asia/Ho_Chi_Minh`.

## Yêu cầu phi chức năng

- Giao diện tiếng Việt hỗ trợ máy tính và điện thoại, đồng thời hiển thị trạng thái đang tải, dữ liệu trống và lỗi.
- Máy chủ kiểm tra dữ liệu đầu vào, xác thực phiên và phân quyền theo vai trò. Mật khẩu được lưu dưới dạng giá trị băm. Cấu hình nhạy cảm được cung cấp qua biến môi trường.
- Giá và tổng tiền được tính bằng Decimal. API biểu diễn số tiền bằng chuỗi số nguyên VND.
- Dữ liệu lưu trong PostgreSQL. Hệ thống hỗ trợ chạy cục bộ và Docker. Kiểm thử tích hợp và kiểm thử giao diện sử dụng cơ sở dữ liệu riêng.
