\# GC10 – Khôi phục đầu ngày



\- Người kiểm tra: Đặng Thị Hương Giang

\- Ngày, trình duyệt và phiên bản: 18/12/2026, Chrome phiên bản 131.0 

\- URL ca chính và URL ca mẫu: http://127.0.0.1:8767/ và http://127.0.0.1:8767/?demo=critic



| Thời điểm | Ngày chơi | Ví (xu) | Số lò | Cấp lò |

|---|---|---|---|---|

| Trước khi tải lại | 1 | 30 | 1 | 1 |

| Sau khi chọn Tiếp tục | 1 | 30 | 1 | 1 |



!\[Trước khi tải lại](giang-truoc.png)

!\[Sau khi tiếp tục](giang-sau.png)



Thao tác đã thử ở ca mẫu: mở ca mẫu Cô Mai, nướng và giao thử một chiếc bánh rồi xem Sổ ca. Quay về ca chính, tôi thấy mốc đầu ngày, ví xu, số lò và cấp lò vẫn giữ nguyên, không bị ảnh hưởng bởi ca mẫu.

Đối chiếu SD4: ở nhánh Tiếp tục, giao diện đọc store.progress; nếu mốc hợp lệ, giao diện gọi startDay để tạo phiên từ dữ liệu đầu ngày.

Kết quả so với dự kiến: Đạt, khôi phục đúng mốc đầu ngày và tách biệt lưu trữ với ca mẫu như dự kiến.

