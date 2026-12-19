# MQ10 — Hai lượt giao bánh cho Cô Mai

Codex thực hiện demo cho Minh trên bản web ở commit 0517f9c. Playwright điều khiển Microsoft Edge 159.0.4402.55 trên Windows, khung hình 1440 × 960. Các thao tác dùng nút trên giao diện và chờ bánh chín theo thời gian của game.

**Cách chạy lại:** Từ thư mục gốc, chạy `python -m http.server 8767 --bind 127.0.0.1 --directory dist`, mở http://127.0.0.1:8767/?demo=critic và chọn mở ca mẫu. Lần ghi hình dùng cùng đường dẫn với cổng tạm 59745.

1. Mở cửa ngày 4, chờ và ghim Cô Mai. Đơn yêu cầu Bông lan, Kem, Dâu và Kẹo cốm. Nướng Bông lan, lấy bánh khi lò báo chín, thêm Kem và Dâu rồi giao. Sổ ca hiện **Chờ làm lại, +0 xu**. Khách vẫn ở quầy.

![Sổ ca sau lần giao thiếu Kẹo cốm](minh-luot-1.png)

2. Trở lại quầy, nướng một chiếc Bông lan mới, thêm đủ Kem, Dâu và Kẹo cốm rồi giao cho cùng khách. Sổ ca hiện **Hoàn hảo (+1 Tim), +100 xu** và vẫn giữ dòng lần giao đầu. Tổng 100 xu gồm 70 xu tiền bánh và 30 xu tip.

![Sổ ca sau lần sửa đúng](minh-luot-2.png)

**Đối chiếu SD2.** Lần đầu, bánh chín đúng cốt nhưng thiếu topping nên CriticCustomer trả kết quả retry. Phiên bỏ bánh đã giao và giữ lượt khách. Lần thứ hai, bánh khớp đơn nên phiên nhận kết quả perfect, ghi tiền bán và tip rồi giải phóng ô khách.
