# Ca sử dụng

## Quyền của từng vai trò

| Chức năng | Nhân viên | Quản lý |
| --------- | --------- | ------- |
| Xem hồ sơ, đổi mật khẩu, đăng xuất | Tài khoản của mình | Tài khoản của mình |
| Tra cứu sản phẩm và danh mục | Dữ liệu đang hoạt động | Cả dữ liệu ngừng hoạt động tại màn hình quản trị |
| Tìm và tạo khách hàng | Có | Có |
| Sửa hồ sơ, xem lịch sử mua và tổng chi tiêu của khách | — | Có |
| Bán hàng, áp dụng khuyến mại đủ điều kiện, in hóa đơn | Có | Có |
| Xem danh sách và chi tiết hóa đơn theo ID | Hóa đơn do mình lập | Toàn bộ hóa đơn |
| Tra cứu giao dịch bị mất phản hồi theo mã yêu cầu | Yêu cầu do mình gửi | Yêu cầu do mình gửi |
| Quản lý danh mục, sản phẩm, giá, tồn kho | — | Có |
| Quản lý tài khoản nhân viên và khuyến mại | — | Có |
| Xem tổng quan, báo cáo và thử API trong Swagger | — | Có |

## Bán hàng tại quầy

1. Nhân viên đăng nhập, mở **Bán hàng**, tìm sản phẩm và nhập số lượng.
2. Nhân viên chọn khách lẻ hoặc hồ sơ khách hàng, sau đó chọn khuyến mại nếu có. Hệ thống tính lại tổng tiền.
3. Với tiền mặt, nhân viên nhập số tiền đã nhận để tính tiền thừa. Với chuyển khoản, nhân viên xác nhận đã nhận đủ tiền và có thể ghi mã tham chiếu.
4. Khi xác nhận, hệ thống kiểm tra lại giá, khuyến mại và tồn kho. Nếu hợp lệ, hệ thống ghi hóa đơn, thanh toán và biến động tồn kho.
5. Nhân viên mở chi tiết để kiểm tra và in hóa đơn bằng hộp thoại in của trình duyệt.

```mermaid
flowchart TD
  Cart[Tạo giỏ hàng] --> Quote[Kiểm tra tổng tiền]
  Quote --> Confirm[Xác nhận thanh toán]
  Confirm --> Checkout[Kiểm tra và ghi giao dịch]
  Checkout -->|Thành công| Invoice[Xem và in hóa đơn]
  Checkout -->|Giá hoặc khuyến mại thay đổi| Quote
  Checkout -->|Tồn kho không đủ| Cart
```

Nếu kết nối gián đoạn sau khi bấm thanh toán, ứng dụng giữ lại giỏ hàng và mã yêu cầu để tìm hóa đơn vừa lập. Khi cần gửi lại, ứng dụng dùng đúng mã và nội dung trước đó. Nếu tổng tiền thay đổi, nhân viên kiểm tra và xác nhận lại trước khi lập hóa đơn.

## Điều chỉnh tồn kho

Quản lý mở trang **Tồn kho**, chọn sản phẩm, nhập số lượng tăng hoặc giảm và ghi lý do. Hệ thống kiểm tra tồn sau điều chỉnh rồi lưu người thực hiện, thời gian và số lượng thay đổi. Quản lý xem lại bản ghi trong lịch sử biến động.

## Xem báo cáo

Quản lý chọn khoảng ngày trong trang **Báo cáo**. Tại mục doanh thu có thể nhóm kết quả theo ngày, tháng hoặc năm. Mục sản phẩm cho biết số lượng đã bán và tổng tiền từng mặt hàng trước khi trừ khuyến mại toàn hóa đơn.
