# Sơ đồ cơ sở dữ liệu

Mô hình gồm 10 bảng. Các bảng hóa đơn và thanh toán lưu kết quả bán hàng. Bảng biến động tồn kho ghi lại mỗi lần nhập, xuất hoặc điều chỉnh hàng. Định nghĩa chi tiết nằm trong [Prisma schema](../backend/prisma/schema.prisma) và [migration ban đầu](../backend/prisma/migrations/20261117175803_init/migration.sql).

```mermaid
erDiagram
  User ||--o{ AuthSession : "có"
  User ||--o{ Invoice : "lập"
  User ||--o{ StockMovement : "thực hiện"
  Category ||--o{ Product : "gồm"
  Customer o|--o{ Invoice : "mua"
  Promotion o|--o{ Invoice : "áp dụng"
  Invoice ||--|{ InvoiceItem : "gồm"
  Invoice ||--o| Payment : "ghi nhận"
  Product ||--o{ InvoiceItem : "xuất hiện trong"
  Product ||--o{ StockMovement : "thay đổi tồn"
  Invoice o|--o{ StockMovement : "phát sinh"
```

| Bảng | Dữ liệu chính |
| ---- | ------------ |
| `User` | Email, tên, mật khẩu đã băm, vai trò và trạng thái tài khoản. |
| `AuthSession` | Người đăng nhập, mã CSRF, thời điểm hết hạn và thu hồi phiên. |
| `Category` | Tên, mô tả và trạng thái danh mục. |
| `Product` | Mã SKU, tên, đơn vị, danh mục, giá, tồn hiện tại và ngưỡng tồn thấp. |
| `Customer` | Tên, số điện thoại, email, địa chỉ và trạng thái hồ sơ. |
| `Promotion` | Mã, loại và mức giảm, tổng tối thiểu, trần giảm, thời hạn và trạng thái. |
| `Invoice` | Số hóa đơn, người lập, khách, khuyến mại, thông tin lưu tại lúc bán, tổng tiền và mã chống lặp. |
| `InvoiceItem` | Sản phẩm, mã SKU, tên, đơn vị và đơn giá tại lúc bán, số lượng và thành tiền. |
| `Payment` | Phương thức, số tiền thanh toán, tiền mặt nhận và tiền thừa hoặc mã chuyển khoản. |
| `StockMovement` | Sản phẩm, người thực hiện, số lượng thay đổi, tồn sau thay đổi, lý do và hóa đơn nếu có. |

## Ràng buộc chính

- Email, tên danh mục, SKU, mã khuyến mại, số hóa đơn và số điện thoại đã nhập đều có ràng buộc duy nhất. Khóa ngoại bảo vệ lịch sử khi sản phẩm hoặc hồ sơ được ngừng sử dụng.
- PostgreSQL lưu tiền VND bằng `Decimal(18,0)`. Ràng buộc kiểm tra giá và tồn không âm, số lượng dòng hàng dương, thành tiền bằng đơn giá nhân số lượng và tổng hóa đơn bằng tổng trước giảm trừ số tiền giảm.
- Cơ sở dữ liệu cho phép tối đa một bản ghi thanh toán trên mỗi hóa đơn. Luồng bán tạo đủ hóa đơn và thanh toán trong cùng giao dịch. Báo cáo chỉ cộng hóa đơn `PAID` có bản ghi thanh toán.
- Cặp người lập và mã yêu cầu là duy nhất đối với hóa đơn. Sổ kho dùng cặp người thực hiện và mã thao tác hoặc cặp hóa đơn và sản phẩm để tránh ghi lặp.
- Chỉ mục hỗ trợ tra hóa đơn theo thời điểm, người lập hoặc khách hàng, và tra sổ kho theo sản phẩm và thời gian.
