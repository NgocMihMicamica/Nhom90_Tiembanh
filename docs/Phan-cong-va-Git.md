# Mục 19 · Phân công và minh chứng Git của Nhóm 90

Thầy yêu cầu xử lý ngoại lệ thống nhất, tách cấu hình và quản lý mã bằng Git có phân nhánh với ít nhất 20 commit chia đều. Nhóm có thể chỉ trực tiếp cách xử lý lỗi đọc/ghi trong [SaveSystem](../dist/infrastructure/saves.js), các thông số trong [rules.js](../dist/config/rules.js) và dữ liệu ca mẫu trong [mornings.json](../dist/config/mornings.json). Hai nhánh chức năng đã có trong [lịch sử Git](https://github.com/NgocMihMicamica/Ti-m-Goblin/network).

Tại [mốc đối chiếu 516fe0a](https://github.com/NgocMihMicamica/Ti-m-Goblin/commit/516fe0a2c761c18df3dc20b474e662ab931c53aa), cả 25 commit mang tên Codex (18) hoặc Sites (7). Mục 19 đang chờ minh chứng cá nhân. Mỗi bạn tự làm 10 việc dưới đây trên tài khoản của mình. Mở thẻ **Theo dõi mục 19** trong [checklist](Checklist-Nhom-90.xlsx) để ghi link từng commit sau khi hợp nhất.

**Lúc bảo vệ**, Giang nói slide 1–14, Minh nói slide 15–32, thực hiện demo và kết bài. Phần chuyên môn của Minh gồm UC02, UC03, UC04, UC07, SD1–SD2 và các ca M01–M10. Giang phụ trách UC01, UC05, UC06, UC08, SD3–SD4 và các ca G01–G10. MQ và GC dưới đây là mã công việc bổ sung. Mỗi dòng có kết quả riêng để hai bạn có thể review cho nhau.

## Đặng Ngọc Minh · 202418947 · Quầy bánh

| Mã | Thay đổi cần tự thực hiện | Tệp chính | Kiểm tra trước khi commit |
| --- | --- | --- | --- |
| MQ01 | Quy đổi tip lễ hội qua cấu hình | `dist/config/rules.js`, `dist/domain/customers.js` | Đưa khoản cộng 5 xu vào RULES. M07 vẫn cho 10/20/15 xu với ba loại khách. |
| MQ02 | Kiểm tra ngưỡng kiên nhẫn khi tính tip | `tests/quay-banh.test.mjs` | Thử đúng và ngay trên 50%, 75% của khách thường. Đúng 50% được 0 xu, đúng 75% được 5 xu, trên 75% được 10 xu. |
| MQ03 | Kiểm tra mốc nướng ở lò cấp 2 và 3 | `tests/quay-banh.test.mjs` | Với từng cấp, kiểm ngay trước lúc chín, đúng lúc chín và lúc cháy. Đọc thời gian từ cấu hình, chỉ rõ cấp nào sai nếu phép thử hỏng. |
| MQ04 | Ngăn mất vốn khi lấy hai cốt liên tiếp | `tests/quay-banh.test.mjs` | Gọi selectBase hai lần trước khi đưa cốt vào lò. Kiểm lần hai trả false, ví và chi phí chỉ giảm/tăng một lần, cốt đầu vẫn ở khay. |
| MQ05 | Kiểm tra thay một topping bằng món khác | `tests/quay-banh.test.mjs` | Giao bánh chín đúng cốt, thiếu một món và thừa một món thay thế. Kiểm differences bằng 1 và món bán với 60% giá đơn, không tip. |
| MQ06 | Kiểm tra Cô Mai nhận bánh sai cốt | `tests/quay-banh.test.mjs` | Dùng ca mẫu ngày 4. Giao bánh chín sai cốt ngay lần đầu. Khách rời quầy, mất một Tim, không có sự kiện retry hay tiền bán. |
| MQ07 | Kiểm tra giới hạn thời gian làm lại | `tests/quay-banh.test.mjs` | Cho Cô Mai chờ ngắn rồi chờ lâu trong hai lượt độc lập. Kiểm lần xin sửa cộng tối đa 10 giây và thời gian còn lại không vượt mức ban đầu. |
| MQ08 | Giữ đúng đơn khi hai khách cùng đứng quầy | `tests/quay-banh.test.mjs` | Ghim A rồi B, giao theo đúng id của B. A còn tại ô cũ và việc ghim lại id của B vừa rời quầy trả false. |
| MQ09 | Kiểm tra xử lý khi khách rời lúc bánh còn trong lò | `tests/quay-banh.test.mjs` | Để khách hết kiên nhẫn khi lò còn bánh. Xác nhận lò vẫn giữ đúng chiếc bánh đó, ví không nhận doanh thu và id đã rời không nhận giao. |
| MQ10 | Ghi lại lần chạy đơn Cô Mai trên quầy thật | `docs/minh-chung/quay-banh.md` | Tự chạy ngày 4 trên bản web, ghi môi trường và các bước, chụp Sổ ca sau hai lượt giao, đối chiếu kết quả 0 và 100 xu với SD2. |

## Đặng Thị Hương Giang · 202418889 · Chiến dịch và lưu trữ

| Mã | Thay đổi cần tự thực hiện | Tệp chính | Kiểm tra trước khi commit |
| --- | --- | --- | --- |
| GC01 | Tách ngưỡng nhận ba sao ra cấu hình | `dist/config/rules.js`, `dist/domain/results.js` | Đưa hệ số 1,3 và yêu cầu 4 Tim của ba sao vào cấu hình. So mức sao trước và sau ở ngay hai phía của ngưỡng. |
| GC02 | Kiểm tra bản lưu khi thao tác đọc báo lỗi | `tests/chien-dich.test.mjs` | Giả lập getItem ném lỗi sau một lần đọc thành công và ở một phiên mới chưa có dữ liệu tạm. Kiểm trả mốc cũ hoặc null tương ứng. |
| GC03 | Kiểm tra ghi lại sau khi bộ nhớ hết đầy | `tests/chien-dich.test.mjs` | Cho lần ghi đầu báo lỗi, lần sau thành công. Một SaveSystem mới dùng cùng nơi lưu phải đọc được mốc vừa ghi thành công. |
| GC04 | Kiểm tra ngày mới hồi Tim có giới hạn | `tests/chien-dich.test.mjs` | Dựng hai mốc bắt đầu với 3 và 5 Tim. Kiểm nextMorning lần lượt cho 4 và 5 Tim, giữ nguyên tổng thu. |
| GC05 | Kiểm tra mua trang trí khi thiếu và vừa đủ xu | `tests/chien-dich.test.mjs` | Thiếu một xu thì ví giữ nguyên. Đủ đúng giá thì mua một lần, lần mua lặp bị chặn và sáng hôm sau còn trang trí. |
| GC06 | Kiểm tra album đã lưu có mã lạ hoặc lặp | `tests/chien-dich.test.mjs` | Nạp JSON album cũ với hai mã trùng và một mã lạ. Kiểm chỉ còn các mã hợp lệ duy nhất và kỷ lục đã lưu vẫn đọc được. |
| GC07 | Ghi biến động Tim cho lượt giao trong Sổ ca | `dist/application/journal.js`, `tests/chien-dich.test.mjs` | Lưu mức Tim do kết quả chấm đơn quy định cho sự kiện served. Kiểm ít nhất một đơn phạt, một đơn thưởng và cập nhật kiểm tra bản ghi Bác Hùng. |
| GC08 | Hiện mức thưởng hoặc phạt Tim trong Sổ ca | `dist/presentation/main.js` | Dùng dữ liệu từ việc trước, thêm nhãn thưởng/phạt cho đơn có thay đổi. Tự thử Cô Mai trên màn rộng và màn hẹp, đối chiếu số tiền vẫn đúng. |
| GC09 | Kiểm tra tách dữ liệu của hai ca mẫu | `tests/chien-dich.test.mjs` | Tạo nơi lưu riêng cho ca thật và hai ca mẫu. Ghi ngày và mở album ở một ca, đọc hai ca còn lại để xác nhận chúng độc lập. |
| GC10 | Ghi lại lần khôi phục và đối chiếu với SD4 | `docs/minh-chung/luu-tru.md` | Tự mở và tải lại lượt chính, sau đó mở ca mẫu riêng. Ghi trình duyệt và địa chỉ đã dùng, chụp ví và lò trước/sau, chỉ đường gọi đọc dữ liệu trong SD4. |

## Bắt đầu trên tài khoản của từng người

1. Chủ repo mở **Settings → Collaborators**, mời tài khoản còn lại và người được mời chấp nhận. Mỗi bạn dùng máy hoặc tài khoản người dùng hệ điều hành riêng khi thao tác. Cần Git, Node.js 22 trở lên và GitHub CLI (`gh`) cho các lệnh bên dưới.
2. Trên trình duyệt của chính mình, vào **GitHub → Settings → Emails**. Sao chép địa chỉ noreply GitHub hiển thị hoặc dùng một địa chỉ đã xác minh trên tài khoản ấy. GitHub dùng email tác giả trên commit để liên kết nó với hồ sơ. [Hướng dẫn email commit của GitHub](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address)
3. Mỗi bạn chạy các lệnh PowerShell dưới đây trong một thư mục làm việc riêng. Khi đăng nhập qua trình duyệt, chọn tài khoản của chính mình. Nếu GitHub CLI đã lưu nhiều tài khoản, dùng `gh auth switch --hostname github.com --user TEN_GITHUB_CUA_BAN` rồi kiểm tra lại dòng in tên tài khoản. [Đăng nhập bằng GitHub CLI](https://cli.github.com/manual/gh_auth_login) · [Cấu hình Git dùng đăng nhập này](https://cli.github.com/manual/gh_auth_setup-git)

```powershell
gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git
gh api user --jq .login
git clone https://github.com/NgocMihMicamica/Ti-m-Goblin.git
cd Ti-m-Goblin
git config --local user.name (Read-Host "Nhập họ tên của chính bạn")
git config --local user.email (Read-Host "Dán email GitHub của chính bạn")
git var GIT_AUTHOR_IDENT
```

Đối chiếu tên tài khoản in bởi `gh api user` và email in bởi `git var GIT_AUTHOR_IDENT`. Người đăng nhập để đẩy mã và tác giả ghi trong commit là hai thông tin cấu hình riêng. Nếu đã có bản clone cá nhân, vào thư mục đó và chạy `git switch main`, `git pull --ff-only origin main` trước khi tách nhánh.

| Người thực hiện | Lệnh tạo nhánh từ main đã cập nhật | Phần việc |
| --- | --- | --- |
| Minh | `git switch -c minh/quay-banh-muc19` | MQ01–MQ10 |
| Giang | `git switch -c giang/chien-dich-muc19` | GC01–GC10 |

## Tạo một commit cho mỗi việc đã làm xong

1. Chọn dòng tiếp theo của mình. Tự sửa các tệp trong dòng đó và đối chiếu điều kiện ở cột cuối. Với việc thử trực tiếp, ghi lại kết quả quan sát được trên máy mình. GC08 sử dụng trường dữ liệu Giang vừa thêm ở GC07.
2. Chạy `npm test`, đọc kết quả rồi xem `git status --short` và `git diff`. Chỉ thêm các tệp của việc vừa hoàn thành. Hai ví dụ dưới áp dụng cho **lần đầu** sau khi đã thực hiện MQ01 hoặc GC01.

**Minh · MQ01**

```powershell
git add -- dist/config/rules.js dist/domain/customers.js
git diff --cached
git commit -m "MQ01 Dùng cấu hình cho tip khách lễ hội"
git push -u origin minh/quay-banh-muc19
```

**Giang · GC01**

```powershell
git add -- dist/config/rules.js dist/domain/results.js
git diff --cached
git commit -m "GC01 Tách ngưỡng nhận ba sao ra cấu hình"
git push -u origin giang/chien-dich-muc19
```

3. Sau commit đầu, mở tab **Commits** của nhánh trên GitHub, bấm tên tác giả và kiểm tra đã mở đúng hồ sơ của mình. Với chín việc tiếp theo, lặp bước sửa, kiểm tra, `git add -- <đường-dẫn>`, `git diff --cached`, `git commit -m "<mã việc> <thay đổi thực tế>"` rồi `git push`. Một thay đổi gồm mã và phép thử tương ứng có thể nằm chung trong một commit.
4. Mở một pull request (PR) từ nhánh cá nhân vào `main` sau lần push đầu. Các lần push sau xuất hiện trong chính PR ấy. Ghi cách chạy bộ thử và phần việc trong mô tả, nhờ bạn còn lại xem các thay đổi. Nếu Git báo xung đột ở `rules.js`, trên nhánh cá nhân chạy `git fetch origin`, `git merge origin/main`, kết hợp cả hai thay đổi, chạy lại kiểm thử, hoàn tất merge và push. Commit hợp nhất chỉ phục vụ tích hợp.
5. Khi cả 10 việc trong PR đã được review và bộ thử đạt, chọn **Create a merge commit → Confirm merge**. Cách này giữ từng SHA của nhánh trên `main`. Nếu nút này bị tắt, chủ repo có thể bật **Allow merge commits** trong **Settings → General → Pull Requests**. [Các cách hợp nhất PR của GitHub](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges)

## Kiểm đủ 10 + 10 trước khi nộp

Sau khi **cả hai PR đã vào main**, từ thư mục repo chạy lệnh sau. Thay hai tên mẫu bằng **username GitHub** của Minh và Giang, theo đúng thứ tự.

```powershell
git fetch origin main
node scripts/kiem-tra-muc19.mjs TEN_GITHUB_MINH TEN_GITHUB_GIANG
```

Lệnh in từng SHA, tiêu đề và link cho từng tài khoản. Nó dùng SHA hiện tại của `main` trên GitHub, chỉ tính các commit sau mốc 516fe0a có thay đổi tệp và có tác giả được GitHub gắn đúng tài khoản. Commit hợp nhất được loại khỏi phép đếm. Nếu gặp giới hạn lượt gọi API, có thể chờ rồi chạy lại. [GitHub REST API cho commit](https://docs.github.com/en/rest/commits/commits#list-commits)

Trong checklist, dán 10 URL của Minh và 10 URL của Giang theo mã công việc, điền username và URL của hai PR, rồi mở thử các liên kết. Bộ đếm Excel cho biết bao nhiêu dòng đã điền. Hai bạn đối chiếu tác giả, nội dung thay đổi, SHA trên `main` và kết quả bộ kiểm tra trước khi cập nhật trạng thái ở **Nhóm 02 người → mục 19**. Nếu một tài khoản còn thiếu, hoàn thành phần việc tương ứng bằng chính tài khoản đó rồi kiểm lại.
