# Hướng dẫn kiểm thử

## Môi trường và lệnh kiểm thử

Chạy các lệnh dưới đây tại thư mục gốc sau khi hoàn thành các bước từ `npm ci` đến `npm run db:generate` trong [hướng dẫn chạy từ mã nguồn](LOCAL_SETUP.md#chạy-từ-mã-nguồn).

```powershell
npm run lint
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

- **Vitest và Supertest** sử dụng kết nối từ `TEST_DATABASE_URL`. Tên cơ sở dữ liệu phải khác cơ sở dữ liệu phát triển và có hậu tố `_test`. Bộ kiểm thử đối chiếu tên của kết nối thực tế trước khi dọn dữ liệu.
- **Playwright** sử dụng cơ sở dữ liệu có hậu tố `_e2e_test` và khởi động Express, Vite lần lượt trên cổng `3001` và `5174`. Báo cáo HTML được lưu tại `playwright-report/index.html`, ảnh và trace của ca lỗi tại `test-results/`.

### Kiểm thử theo nhóm

Sau khi `npm test` đã chuẩn bị và áp dụng migration cho cơ sở dữ liệu kiểm thử, có thể chạy riêng nhóm bán hàng hoặc giao diện.

```powershell
npm exec -w backend -- vitest run tests/sales.test.js
npm run test:e2e -- tests/e2e/sales.spec.js
npm run test:e2e -- tests/e2e/acceptance.spec.js
```

## Tiêu chí kiểm thử nghiệp vụ

| Tình huống | Kết quả mong đợi |
| ---------- | ---------------- |
| Truy cập hóa đơn hoặc chức năng ngoài quyền | Backend từ chối truy cập. Tra cứu theo mã yêu cầu giới hạn ở người gửi yêu cầu cho cả hai vai trò. |
| Hai giao dịch đồng thời mua sản phẩm còn một đơn vị | Một giao dịch thành công. Tồn kho sau cùng bằng 0. |
| Lỗi ghi thanh toán sau khi cập nhật tồn | Toàn bộ giao dịch được hoàn tác. |
| Mất phản hồi sau khi giao dịch hoàn tất | Hệ thống khôi phục hóa đơn theo mã yêu cầu. Gửi lại cùng mã và nội dung trả về hóa đơn đã ghi. |
| Giá thay đổi trước khi lập hóa đơn | Hệ thống yêu cầu xác nhận lại tổng tiền và giữ nguyên số tiền mặt đã nhập. |
| Tổng hợp doanh thu tại thời điểm chuyển ngày | Hóa đơn được nhóm theo ngày của múi giờ `Asia/Ho_Chi_Minh`. Chỉ hóa đơn đã thanh toán có bản ghi thanh toán được tổng hợp. |
| In hóa đơn | Trình duyệt mở hộp thoại in. Bản in hiển thị nội dung hóa đơn và ẩn điều hướng. |

## Kết quả kiểm thử ngày 18/11/2026

| Hạng mục | Kết quả |
| -------- | ------- |
| Lint và build | Đạt. |
| Backend | 30/30 ca đạt trên PostgreSQL. Bao gồm dữ liệu, đăng nhập, phân quyền, quản lý hàng, bán hàng, báo cáo và bảo vệ đầu vào. |
| Playwright Chromium | 11 ca đạt trong lượt chạy toàn bộ. Ca thứ 12 kiểm tra đổi giá được thêm và chạy riêng, cũng đạt. |
| Cài mới cục bộ và Docker | Đăng nhập, thanh toán và gửi lại yêu cầu đạt trên cơ sở dữ liệu mới. Dữ liệu được giữ sau khi khởi động lại. |
| Giao diện và in | Đạt các kiểm tra trên chiều rộng 375, 768, 1280 và 1440 px, gồm điều hướng bằng bàn phím, menu, màn hình bán hàng trên điện thoại và in hóa đơn. |

Trong lượt kiểm tra phụ thuộc đó, `npm audit --omit=dev` báo 0 lỗ hổng. Kết quả ở nhóm công cụ phát triển còn ghi nhận mã `GHSA-fc5q-39xc-vjpf` liên quan đến picomatch. Prisma với pg 8 cũng có thể báo cảnh báo về cách xếp hàng truy vấn. Các ca hoàn tác giao dịch và xử lý đồng thời vẫn đạt trong lượt chạy trên.
