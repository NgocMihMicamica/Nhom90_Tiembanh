# Tiệm Bánh Góc Phố

Đồ án Lập trình hướng đối tượng MI4090 của Nhóm 90, Đại học Bách khoa Hà Nội. Người chơi tiếp quản tiệm của bà, nướng bánh theo đơn và giữ uy tín trong năm ngày trước khi chủ nhà quyết định cho SweetCorp thuê lại mặt bằng.

## Chơi ngay

Trên Windows 10/11 x64, tải **[TiemBanhGocPho.exe](https://github.com/NgocMihMicamica/Ti-m-Goblin/raw/refs/heads/main/release/TiemBanhGocPho.exe)** rồi mở tệp. Game tự mở ở trình duyệt mặc định. Giữ cửa sổ chương trình trong lúc chơi, đóng cửa sổ để thoát. Toàn bộ hình, phông, hai bản game và mã chạy nằm trong tệp. Dùng Edge, Chrome hoặc Firefox có hỗ trợ JavaScript ES modules.

Bản đóng gói dùng địa chỉ `http://127.0.0.1:18767/`. Điểm lưu phụ thuộc trình duyệt và cổng. Nếu cổng bận, đóng phiên cũ hoặc chạy `TiemBanhGocPho.exe -port 18768`. Tham số `-no-browser` chỉ in địa chỉ. Ở macOS/Linux, chạy bản web từ thư mục gốc bằng Python 3:

```sh
python -m http.server 8767 --bind 127.0.0.1 --directory dist
```

Mở `http://127.0.0.1:8767/`. Đuôi `/?demo=critic` mở ca mẫu ngày 4 và `/?demo=festival` mở ca mẫu ngày 5. Mỗi ca mẫu dùng bộ nhớ riêng, bắt đầu khi bấm **Mở ca mẫu**. Dữ liệu gồm ví, số lò, cấp lò, Tim và các lần phê bình trong [mornings.json](dist/config/mornings.json).

## Luật tại quầy

1. Ghim khách để xem cốt và topping. Chọn cốt, đưa vào lò, lấy ra khi báo chín. Lò cấp 1 chín ở giây 5 và cháy ở giây 9.
2. Thêm topping đúng công thức và giao đúng khách. Đơn hướng dẫn của Bác Hùng thu 45 xu, lãi 40 xu. **Sổ ca** cho xem lượt bán, lượt xin sửa và khách rời quầy.
3. Cô Mai ghé ở ngày 4 và 5. Bánh chín đúng cốt nhưng sai topping được làm lại một lần. Khách lễ hội ngày 5 trả thêm 5 xu tip cho đơn hoàn hảo.
4. Các ngày có 60, 65, 70, 75 và 80 giây đón khách, tổng 350 giây. Hướng dẫn, menu, phần tạm dừng và thời gian phục vụ nốt khách tính riêng. Qua ngày khi đủ lãi và còn Tim. Có bốn kết cục và album lưu riêng.

## Kiểm thử và biên dịch

Node.js 22 trở lên chạy bộ kiểm thử thuần JavaScript. Thư viện kiểm thử có sẵn trong Node, game dùng API trình duyệt và bộ khởi chạy dùng thư viện chuẩn Go.

```sh
npm test
```

Hai tệp [quầy bánh](tests/quay-banh.test.mjs) và [chiến dịch](tests/chien-dich.test.mjs) có 18 và 17 ca. Trong đó M01–M10 và G01–G10 là 20 ca cơ sở. MQ02–MQ09 và GC02–GC07, GC09 là 15 ca bổ sung. G10 chơi đủ năm ngày bằng các thao tác của phiên. Để tạo lại EXE, cài Go 1.22 trở lên và chạy lệnh ở thư mục gốc:

```powershell
./scripts/build-windows.ps1
```

Go nhúng thư mục `dist/` khi biên dịch. Tệp phát hành là `release/TiemBanhGocPho.exe`.

## Cấu trúc mã

| Thư mục | Trách nhiệm |
| --- | --- |
| `dist/presentation` | Nhận thao tác, vẽ quầy, đối thoại và Sổ ca. |
| `dist/application` | Điều khiển phiên và ghi các sự kiện của ca. |
| `dist/domain` | Bánh, lò, khách, quầy, tiến trình, sổ tiền và kết cục. |
| `dist/infrastructure` | Adapter lưu trữ, đọc/ghi JSON và âm thanh. |
| `dist/config` | Kịch bản, thông số và dữ liệu mẫu dùng chung. |

Giao diện gọi lớp điều khiển rồi lớp nghiệp vụ. Giao diện sử dụng dịch vụ lưu trữ. Dịch vụ xác thực dữ liệu bằng quy tắc miền. Mô-đun miền dùng cấu hình và JavaScript thuần. Các điểm vào cũ `bakery-*.js` vẫn nạp các mô-đun tương ứng.

## Hồ sơ bảo vệ

- [Báo cáo PDF](docs/Bao-cao-Nhom-90.pdf) và [nguồn LaTeX HUST](docs/rapport/main.tex).
- [PowerPoint](docs/Thuyet-trinh-Nhom-90.pptx) và [kịch bản demo, câu hỏi vấn đáp](docs/Kich-ban-va-van-dap.docx).
- [Checklist của Nhóm 90 và bảng minh chứng](docs/Checklist-Nhom-90.xlsx).
- [Mục 19 · 20 commit cá nhân và cách kiểm tra](docs/Phan-cong-va-Git.md).

| Thành viên | Trình bày | Phần chuyên môn |
| --- | --- | --- |
| Đặng Thị Hương Giang · 202418889 | Slide 1–14. Bàn giao cho Minh cuối slide 14. | Chiến dịch, giao diện, lưu trữ. UC01, UC05, UC06, UC08, SD3–SD4 và G01–G10. |
| Đặng Ngọc Minh · 202418947 | Slide 15–28, trình diễn ở slide 27 và kết bài ở slide 28. | Quầy bánh, chế biến, chấm đơn. UC02, UC03, UC04, UC07, SD1–SD2 và M01–M10. |

Mục 19 đã có **10 commit của mỗi tài khoản** trên `main`. [PR #1 của Minh](https://github.com/NgocMihMicamica/Ti-m-Goblin/pull/1) hợp nhất MQ01–MQ09. [MQ10](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/f838d41fc11f286dcb21081d1f12e2cdbab308c6) vào `main` ở lần hợp nhất tiếp theo. [PR #2 của Giang](https://github.com/NgocMihMicamica/Ti-m-Goblin/pull/2) hợp nhất GC01–GC10. Các SHA, tệp minh chứng và lệnh kiểm tra có trong [bảng phân công](docs/Phan-cong-va-Git.md).

```powershell
git fetch origin main
node scripts/kiem-tra-muc19.mjs NgocMihMicamica giang1804ct-sudo
```
