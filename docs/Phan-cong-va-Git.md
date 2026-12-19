# Mục 19 · Phân công và minh chứng Git

Hai nhánh cá nhân đã tích hợp vào `main`. Tại mốc [63f07c9](https://github.com/NgocMihMicamica/Ti-m-Goblin/tree/63f07c9b72ceeebee9c3759f409e89ebacf320cd), mỗi tài khoản có 10 commit có thay đổi tệp. Bảng dưới dẫn đến chính thay đổi và tác giả GitHub của từng việc. Hai nhánh triển khai ban đầu là `feature/quay-banh` và `feature/chien-dich`.

| Thành viên | Nội dung phụ trách | Nhánh và cách tích hợp |
| --- | --- | --- |
| Đặng Ngọc Minh · 202418947 · [NgocMihMicamica](https://github.com/NgocMihMicamica) | Quầy bánh, UC02/03/04/07, SD1–2, Decorator và M01–M10 | [PR #1](https://github.com/NgocMihMicamica/Ti-m-Goblin/pull/1) từ `minh/quay-banh-muc19` gồm MQ01–MQ09. MQ10 được hợp nhất sau ở [63f07c9](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/63f07c9b72ceeebee9c3759f409e89ebacf320cd). |
| Đặng Thị Hương Giang · 202418889 · [giang1804ct-sudo](https://github.com/giang1804ct-sudo) | Tiến trình, lưu trữ, UC01/05/06/08, SD3–4, Observer, Adapter và G01–G10 | [PR #2](https://github.com/NgocMihMicamica/Ti-m-Goblin/pull/2) từ `giang/chien-dich-muc19` gồm GC01–GC10. |

Giang nói slide 1–14. Minh nói slide 15–28 và thực hiện demo ở slide 27. Xem [PowerPoint](Thuyet-trinh-Nhom-90.pptx), [kịch bản bảo vệ](Kich-ban-va-van-dap.docx) và thẻ **Theo dõi mục 19** trong [checklist](Checklist-Nhom-90.xlsx).

## Minh · 10 commit

| Mã | Thay đổi đã tích hợp | Commit trên main |
| --- | --- | --- |
| MQ01 | Đưa tip thưởng lễ hội vào cấu hình | [10ab920f](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/10ab920fe7c1aeb8610a9767543b85778812ff5c) |
| MQ02 | Kiểm tra tip tại ngưỡng kiên nhẫn | [026a7a92](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/026a7a9221e80f15624294f137a63dd36735117f) |
| MQ03 | Kiểm tra mốc chín và cháy ở lò cấp 2 và 3 | [fd0d5a95](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/fd0d5a95d050220779484c2eedf8439cce65fa68) |
| MQ04 | Kiểm tra lấy cốt hai lần chỉ trừ vốn một lần | [884c4f45](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/884c4f45c97fce70f14fd5b989da0ba919b8b0fa) |
| MQ05 | Kiểm tra giao bánh thay sai một topping | [beaf368e](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/beaf368ecc1e91d2bac1db2279b78ef11b50dfe8) |
| MQ06 | Kiểm tra Cô Mai nhận sai cốt lần đầu | [e9f5d82e](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/e9f5d82ee73c74a701de2fa568d98d7107301b66) |
| MQ07 | Kiểm tra giới hạn thời gian làm lại | [85fa9ff4](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/85fa9ff43c4c19ce1ae89ebef6c213c777fec163) |
| MQ08 | Kiểm tra giao đúng khách sau khi đổi ghim | [64484c86](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/64484c8672f8a2baba3b44bae62fe93c1b3ac582) |
| MQ09 | Kiểm tra bánh trong lò khi khách rời quầy | [54332745](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/54332745227d6c10dc8bd967902cbe82fe218260) |
| MQ10 | Ghi minh chứng hai lượt giao bánh cho Cô Mai | [f838d41f](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/f838d41fc11f286dcb21081d1f12e2cdbab308c6) |

## Giang · 10 commit

| Mã | Thay đổi đã tích hợp | Commit trên main |
| --- | --- | --- |
| GC01 | Đưa điều kiện đạt ba sao vào cấu hình | [863b2c85](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/863b2c85d97f85e613eef6be7f2bab5be50f47bf) |
| GC02 | Kiểm tra khôi phục bản lưu khi đọc lỗi | [09ae7f46](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/09ae7f465c3d15d0e1023a3fbf52407dd323498a) |
| GC03 | Ghi lại tiến trình sau lỗi đầy bộ nhớ | [98c8f30f](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/98c8f30f65d6632c14336d17af5b55fab3adb614) |
| GC04 | Kiểm tra hồi Tim khi sang ngày | [e0300e84](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/e0300e8466ab3ff507609ecebe14cd8ebfcfd5e9) |
| GC05 | Kiểm tra mua trang trí khi thiếu và vừa đủ xu | [f26f3397](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/f26f339705a228ce91dc7befc8e3d3b178cc0689) |
| GC06 | Đọc album có mã trùng hoặc mã lạ | [57e33618](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/57e3361830ded86c2a9415dec062ce4e623189f3) |
| GC07 | Ghi mức thưởng phạt Tim vào Sổ ca | [72a978c7](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/72a978c7e10407f9d5e78fa677a05568a7804052) |
| GC08 | Hiện Tim thưởng phạt trên từng đơn | [38c2cdf5](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/38c2cdf5252adcad88f07c0535fbb4e47c94fa5d) |
| GC09 | Kiểm tra ca chính và hai ca mẫu lưu độc lập | [1df5a0a1](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/1df5a0a1ce4f5b19716abc8c2c9a244b020aa06a) |
| GC10 | Ghi minh chứng khôi phục đầu ngày theo SD4 | [acb29f8b](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/acb29f8b1bd44e5f47cbb238286f5fbcc8ceedf7) |

## Đối chiếu độc lập

Từ thư mục gốc của bản clone đầy đủ, chạy bằng Node.js 22 trở lên.

```powershell
git fetch origin main
node scripts/kiem-tra-muc19.mjs NgocMihMicamica giang1804ct-sudo
npm test
```

Bộ kiểm tra Git đọc commit của nhánh chính qua GitHub, đối chiếu tài khoản gắn với tác giả và loại commit hợp nhất khỏi phép đếm. Bảng thống kê gồm 10 MQ và 10 GC. Bằng chứng chạy thật gồm [hai lần giao cho Cô Mai](minh-chung/quay-banh.md) và [trước/sau khi khôi phục đầu ngày](minh-chung/luu-tru.md). MQ10 ghi rõ Codex chạy phần demo giúp Minh. Các commit tích hợp hồ sơ của Codex và lịch sử Sites được giữ riêng.

Bản lưu đi qua [SaveSystem](../dist/infrastructure/saves.js). Luật chung nằm trong [rules.js](../dist/config/rules.js), kịch bản ở [story.js](../dist/config/story.js) và ca mẫu ở [mornings.json](../dist/config/mornings.json). 35 phép thử gồm 20 ca cơ sở và 15 ca bổ sung.
