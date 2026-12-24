# Đặc tả ca sử dụng

## Ma trận quyền

| Chức năng | Nhân viên bán hàng | Quản lý |
| --- | --- | --- |
| Quản lý phiên và hồ sơ cá nhân | Tài khoản của mình | Tài khoản của mình |
| Tra cứu sản phẩm và danh mục | Dữ liệu đang hoạt động | Dữ liệu đang hoạt động và ngừng hoạt động qua chức năng quản trị |
| Tìm và tạo hồ sơ khách hàng | Có | Có |
| Cập nhật hồ sơ, xem lịch sử mua hàng và tổng chi tiêu | — | Có |
| Lập, thanh toán và in hóa đơn | Có | Có |
| Tra cứu danh sách và chi tiết hóa đơn theo ID | Hóa đơn do mình lập | Toàn bộ hóa đơn |
| Tra cứu hóa đơn theo mã yêu cầu | Yêu cầu do mình gửi | Yêu cầu do mình gửi |
| Quản lý danh mục, sản phẩm, giá và tồn kho | — | Có |
| Quản lý tài khoản nhân viên và khuyến mại | — | Có |
| Xem tổng quan, báo cáo và Swagger UI | — | Có |

## Bán hàng tại quầy

Ca sử dụng yêu cầu phiên đăng nhập hợp lệ của nhân viên bán hàng hoặc quản lý.

### Luồng chính

1. Người lập hóa đơn chọn sản phẩm và số lượng trên màn hình **Bán hàng**.
2. Người lập chọn khách lẻ hoặc hồ sơ khách hàng và áp dụng khuyến mại nếu đủ điều kiện. Hệ thống xác định tổng tiền thanh toán.
3. Người lập nhập số tiền mặt đã nhận hoặc xác nhận đã nhận đủ tiền chuyển khoản. Với tiền mặt, hệ thống tính tiền thừa.
4. Hệ thống kiểm tra giá, khuyến mại và tồn kho tại thời điểm xác nhận. Khi dữ liệu hợp lệ, hệ thống lưu hóa đơn, thanh toán và biến động tồn kho.
5. Hệ thống hiển thị chi tiết hóa đơn. Người lập có thể in qua hộp thoại in của trình duyệt.

```mermaid
flowchart TD
  Cart[Tạo giỏ hàng] --> Quote[Xác định tổng tiền]
  Quote --> Confirm[Xác nhận thanh toán]
  Confirm --> Checkout[Kiểm tra và ghi giao dịch]
  Checkout -->|Thành công| Invoice[Hiển thị hóa đơn]
  Checkout -->|Giá hoặc khuyến mại thay đổi| Quote
  Checkout -->|Tồn kho không đủ| Cart
```

### Luồng ngoại lệ

- Khi giá hoặc khuyến mại thay đổi, hệ thống yêu cầu xác nhận lại tổng tiền.
- Khi thiếu tồn kho, người lập điều chỉnh giỏ hàng.
- Khi mất kết nối sau khi gửi yêu cầu thanh toán, ứng dụng tra cứu theo mã yêu cầu đã lưu và sử dụng lại cùng mã, cùng nội dung khi cần gửi lại.

## Tra cứu và tạo hồ sơ khách hàng

**Tác nhân:** Nhân viên bán hàng hoặc quản lý đã đăng nhập.

1. Mở trang **Khách hàng**, nhập tên hoặc số điện thoại để tìm hồ sơ. Nhân viên chỉ thấy khách hàng đang hoạt động.
2. Nếu cần tạo hồ sơ mới, chọn **Thêm khách hàng**, nhập họ tên và các thông tin liên hệ khách cung cấp.
3. Khi lưu thành công, hệ thống hiển thị thông báo **Đã lưu khách hàng** và tải lại danh sách.

**Dữ liệu chưa hợp lệ:** Họ tên sau khi bỏ khoảng trắng ở hai đầu phải dài từ 2 đến 100 ký tự. Số điện thoại có thể để trống. Nếu nhập, hệ thống chuẩn hóa số trước khi kiểm tra, ví dụ `+84 912-345-678` thành `0912345678`. Người dùng sửa trường chưa hợp lệ rồi lưu lại.

**Quyền của quản lý:** Từ danh sách, quản lý có thể đổi trạng thái hồ sơ hoặc mở tên khách hàng để xem lịch sử mua. Tổng chi tiêu chỉ tính các hóa đơn đã thanh toán có bản ghi thanh toán.

## Điều chỉnh tồn kho

Quản lý đăng nhập, chọn sản phẩm, nhập số lượng điều chỉnh và lý do. Hệ thống kiểm tra tồn sau điều chỉnh, cập nhật số lượng và ghi lịch sử gồm người thực hiện, thời điểm và số lượng thay đổi. Hệ thống từ chối yêu cầu làm tồn kho âm.

## Xem báo cáo

Quản lý đăng nhập và chọn khoảng thời gian báo cáo. Hệ thống tổng hợp doanh thu theo ngày, tháng hoặc năm. Báo cáo sản phẩm hiển thị số lượng bán và tổng giá trị từng sản phẩm trước khi áp dụng khuyến mại trên toàn hóa đơn.
