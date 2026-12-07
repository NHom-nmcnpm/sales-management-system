# Kiểm thử

## Chạy kiểm thử trên máy

Cài thư viện theo [README](../README.md), tạo `.env` và để PostgreSQL chạy trước khi bắt đầu.

```powershell
npm run lint
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

- `npm test` dùng Vitest và Supertest. Lệnh chuẩn bị cơ sở dữ liệu theo `TEST_DATABASE_URL` rồi chạy kiểm thử backend. Tên cơ sở dữ liệu phải khác cơ sở dữ liệu phát triển và có hậu tố `_test`. Bộ kiểm thử xác nhận tên của kết nối thực tế trước khi dọn dữ liệu.
- Playwright tạo và nạp dữ liệu vào một cơ sở dữ liệu khác có hậu tố `_e2e_test`. Hai cổng `3001` và `5174` cần để trống cho Express và Vite. Báo cáo HTML được lưu tại `playwright-report/index.html`. Với ca lỗi, ảnh và trace có thể xem trong `test-results/`.

Khi sửa riêng luồng bán hoặc giao diện, có thể chạy nhóm ca tương ứng.

```powershell
npm exec -w backend -- vitest run tests/sales.test.js
npm run test:e2e -- tests/e2e/sales.spec.js
npm run test:e2e -- tests/e2e/acceptance.spec.js
```

## Các tình huống kiểm tra

| Tình huống | Kết quả mong đợi |
| ---------- | ---------------- |
| Nhân viên mở hóa đơn của người khác hoặc trang quản lý | Backend từ chối theo quyền. Mã yêu cầu thanh toán chỉ tra được bởi người đã gửi, kể cả khi người tra là quản lý. |
| Hai giao dịch cùng mua sản phẩm còn một đơn vị | Một giao dịch thành công và số lượng tồn cuối cùng bằng 0. |
| Không ghi được thanh toán sau khi đã giảm tồn | Hóa đơn, thanh toán và biến động kho đều được hoàn tác. |
| Mất phản hồi sau khi giao dịch đã lưu | Tải lại trang tìm được hóa đơn cũ và gửi lại cùng mã không tạo hóa đơn thứ hai. |
| Giá thay đổi trong lúc bán | Nhân viên phải xác nhận lại tổng tiền. Số tiền mặt đã nhập được giữ để nhân viên đối chiếu. |
| Lập báo cáo qua biên ngày Việt Nam | Hóa đơn vào đúng ngày. Hóa đơn thiếu thanh toán không được cộng vào doanh thu. |
| In hóa đơn | Hộp thoại in được mở và bố cục in giữ phần hóa đơn, ẩn điều hướng. |

## Kết quả ghi nhận ngày 18/11/2026

| Hạng mục | Kết quả |
| -------- | ------- |
| Lint và build | Đạt. |
| Backend | 30/30 ca đạt trên PostgreSQL. Bao gồm dữ liệu, đăng nhập, phân quyền, quản lý hàng, bán hàng, báo cáo và bảo vệ đầu vào. |
| Playwright Chromium | 11 ca đạt trong lượt chạy toàn bộ. Ca thứ 12 kiểm tra đổi giá được thêm và chạy riêng, cũng đạt. |
| Cài mới và chạy bằng Docker | Cả hai cách đều được thử với cơ sở dữ liệu mới. Đăng nhập, thanh toán và gửi lại yêu cầu đạt. Dữ liệu được giữ sau khi khởi động lại. |
| Giao diện và in | Kiểm tra ở 375, 768, 1280 và 1440 px. Đã thử điều hướng bằng bàn phím, mở và đóng menu, bố cục POS trên điện thoại và in hóa đơn. |

Trong lượt kiểm tra phụ thuộc đó, `npm audit --omit=dev` báo 0 lỗ hổng. Kết quả ở nhóm công cụ phát triển còn ghi nhận mã `GHSA-fc5q-39xc-vjpf` liên quan đến picomatch. Prisma với pg 8 cũng có thể báo cảnh báo về cách xếp hàng truy vấn. Các ca hoàn tác giao dịch và xử lý đồng thời vẫn đạt trong lượt chạy trên.
