# Yêu cầu hệ thống

## Mục tiêu và phạm vi

Đồ án hỗ trợ bán hàng tại quầy cho một cửa hàng có một kho. Nhân viên ghi nhận giao dịch và in hóa đơn. Quản lý theo dõi hàng hóa, tồn kho và doanh thu để kiểm tra tình hình bán hàng.

Cửa hàng phục vụ cả khách lẻ và khách có hồ sơ. Phạm vi hiện tại dùng hóa đơn bán hàng thông thường, chưa tính VAT. Trả hàng, hoàn tiền, công nợ, biến thể sản phẩm và nhiều kho là các hướng mở rộng.

## Yêu cầu theo vai trò

| Vai trò | Yêu cầu |
| ------- | ------- |
| Nhân viên bán hàng | Đăng nhập, đổi mật khẩu, tìm sản phẩm, tìm hoặc tạo khách hàng, lập giỏ hàng, chọn khuyến mại, ghi nhận thanh toán và in hóa đơn. Tra cứu các hóa đơn do mình lập. |
| Quản lý | Thực hiện các nghiệp vụ bán hàng, quản lý sản phẩm, danh mục, nhân viên, khách hàng và khuyến mại. Điều chỉnh tồn kho có lý do, xem toàn bộ hóa đơn, lịch sử mua theo khách và báo cáo doanh thu theo ngày, tháng hoặc năm. |

## Quy tắc nghiệp vụ

1. Mỗi sản phẩm có một mã SKU. Số lượng là số nguyên. Tồn kho và giá bán phải từ 0 trở lên.
2. Mỗi hóa đơn áp dụng tối đa một khuyến mại. Máy chủ kiểm tra thời hạn, giá trị đơn tối thiểu và mức giảm tối đa nếu có. Thời điểm bắt đầu được tính vào thời hạn, thời điểm kết thúc được loại ra. Tổng thanh toán thấp nhất là 0 đồng.
3. Với tiền mặt, hệ thống kiểm tra số tiền nhận và tính tiền thừa. Với chuyển khoản, nhân viên xác nhận đã nhận đủ tiền và có thể nhập mã tham chiếu.
4. Hóa đơn đã thanh toán giữ nguyên thông tin tại lúc bán, gồm tên, SKU, giá sản phẩm, khách hàng và khuyến mại. Các thao tác ngừng sử dụng sản phẩm hoặc hồ sơ phải giữ được lịch sử.
5. Hóa đơn, thanh toán và biến động tồn kho phải được ghi trong cùng một giao dịch. Gửi lại cùng yêu cầu chốt đơn hoặc điều chỉnh tồn chỉ ghi dữ liệu một lần.
6. Báo cáo doanh thu chỉ tính hóa đơn đã thanh toán có bản ghi thanh toán. Ngày được tính theo múi giờ `Asia/Ho_Chi_Minh`.

## Yêu cầu kỹ thuật

- Giao diện tiếng Việt, sử dụng được trên máy tính và điện thoại. Các bảng và biểu mẫu cần phản hồi rõ khi đang tải, khi dữ liệu trống và khi có lỗi.
- Backend kiểm tra đầu vào và phân quyền theo tài khoản đang đăng nhập. Mật khẩu được băm và thông tin cấu hình nhạy cảm lấy từ môi trường.
- Máy chủ tính tiền bằng Decimal. API trả giá trị tiền dưới dạng chuỗi số nguyên VND.
- Dữ liệu lưu trong PostgreSQL. Nhóm có thể chạy ứng dụng trực tiếp trên máy hoặc chạy bằng Docker, với cơ sở dữ liệu kiểm thử riêng.
