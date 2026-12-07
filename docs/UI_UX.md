# Thiết kế giao diện

Giao diện ưu tiên các thao tác dùng hằng ngày tại quầy. Nhân viên vào thẳng trang bán hàng khi đăng nhập. Quản lý vào trang tổng quan để xem doanh thu, sản phẩm bán chạy và các hóa đơn gần đây.

## Bố cục các màn hình chính

- **Bán hàng.** Trên máy tính, danh sách sản phẩm và giỏ hàng đặt cạnh nhau. Trên điện thoại, nút giỏ hàng ở dưới giúp trở lại phần thanh toán sau khi chọn sản phẩm.
- **Quản trị.** Các bảng dùng chung cách tìm kiếm, lọc, sắp xếp và phân trang. Bộ lọc được lưu trên URL để tải lại trang vẫn thấy cùng kết quả.
- **Báo cáo.** Doanh thu theo thời gian dùng biểu đồ đường. Sản phẩm bán chạy dùng biểu đồ thanh. Bảng số liệu đi kèm để tra cứu và đối chiếu từng giá trị.
- **Hóa đơn.** Khi in, CSS hiển thị nội dung hóa đơn theo khổ A4 và ẩn phần điều hướng. Ứng dụng mở hộp thoại in bằng `window.print()`.

## Màu sắc, chữ và phản hồi

Giao diện dùng font Be Vietnam Pro, màu chủ đạo xanh `#1D4ED8`, nền `#F8FAFC` và chữ chính `#0F172A`. Thông báo dùng cả màu và chữ để người dùng phân biệt thành công, cảnh báo và lỗi.

Biểu mẫu có nhãn gắn với ô nhập và hiển thị lỗi gần trường tương ứng. Giao diện có trạng thái đang tải, không có dữ liệu và lỗi có thể thử lại. Hộp thoại và menu di động hỗ trợ phím Escape. Khi đóng menu bằng Escape, tiêu điểm trở về nút mở menu.

Phần bán hàng, bảng, tổng quan và hóa đơn đã được kiểm tra ở các chiều rộng 375, 768, 1280 và 1440 px trong lượt kiểm thử tổng thể. Xem [tài liệu kiểm thử](TESTING.md) để biết phạm vi kiểm tra.
