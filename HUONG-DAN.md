# Nối Sổ lớp với Google

Làm một lần, trên máy tính. Dữ liệu nằm trong Google Drive của tài khoản bạn dùng ở bước 1, nên hãy chọn tài khoản của trung tâm.

## 1. Tạo máy chủ

1. Mở https://script.google.com, bấm **Dự án mới** (New project), đặt tên "Sổ lớp".
2. Mở file `google/Code.gs`, chọn hết (Ctrl+A) và chép. Trong Apps Script, xóa mấy dòng có sẵn, dán vào, rồi bấm **Lưu** (Ctrl+S).
3. Ở thanh trên, chọn hàm **caiDat** rồi bấm **Chạy** (Run).
4. Google hỏi quyền: chọn tài khoản của bạn. Màn hình "Google chưa xác minh ứng dụng này" hiện ra vì đây là mã riêng của bạn, chưa gửi Google duyệt. Bấm **Nâng cao** (Advanced), **Đi tới Sổ lớp**, rồi **Cho phép**.
   Mã cần quyền Sheets và Drive để lưu dữ liệu, và quyền chạy theo lịch để sao lưu mỗi đêm.
5. Chờ **Nhật ký thực thi** (Execution log) hiện "CÀI ĐẶT XONG". Chép lại mật khẩu giáo viên, tài khoản học sinh mẫu và mã PIN phụ huynh mẫu. Đừng gửi các mật khẩu này cho ai.

Trong Drive giờ có thư mục **Sổ lớp**, bên trong là bảng **Sổ lớp - Dữ liệu** với dữ liệu giả.

## 2. Mở địa chỉ máy chủ

1. Bấm **Triển khai** (Deploy), **Lần triển khai mới** (New deployment).
2. Bấm bánh răng, chọn **Ứng dụng web** (Web app).
3. **Thực thi bằng** (Execute as): **Tôi** (Me).
4. **Người có quyền truy cập** (Who has access): **Bất kỳ ai** (Anyone). Không chọn mục "có Tài khoản Google", vì học sinh không cần tài khoản Google.
5. Bấm **Triển khai**, chép địa chỉ kết thúc bằng `/exec`.

Mở thử địa chỉ đó: phải thấy dòng "Máy chủ Sổ lớp đang chạy".

"Bất kỳ ai" nghĩa là ai cũng gọi được tới máy chủ, nhưng muốn xem dữ liệu phải có mật khẩu hoặc mã PIN. Bảng Sheets và các file trong Drive vẫn riêng tư, đừng chia sẻ thư mục "Sổ lớp".

## 3. Gắn địa chỉ vào trang web

Gửi địa chỉ `/exec` cho Claude để gắn và tạo thư mục `dang-len`. Hoặc tự làm: dán địa chỉ vào giữa hai dấu nháy trong `js/cau-hinh.js`, rồi chạy trong thư mục dự án:

```powershell
node google/dong-goi.js
```

## 4. Đưa trang web lên mạng

Cách đơn giản nhất là mở https://app.netlify.com/drop, đăng ký tài khoản miễn phí, rồi kéo thả thư mục `dang-len` vào. Bạn nhận được một địa chỉ web để gửi cho học sinh.

## 5. Thử, rồi dùng thật

1. Đăng nhập bằng tài khoản `giaovien`, bấm **Đổi mật khẩu**.
2. Thử với dữ liệu giả: điểm danh, giao bài, vào bằng tài khoản học sinh mẫu trên điện thoại và nộp ảnh.
3. Khi sẵn sàng, vào Apps Script, chọn hàm **xoaDuLieuGia** và bấm **Chạy**. Hàm này sao lưu rồi xóa mọi lớp, học sinh, bài và học phí. **Đừng chạy lại khi đã có dữ liệu thật.**
4. Thêm lớp, dán danh sách học sinh từ Excel, rồi vào từng lớp bấm **Cấp mật khẩu**.

Lần đầu đăng nhập, học sinh phải đổi mật khẩu và phụ huynh phải đổi mã PIN được cấp rồi mới xem được nội dung.

## Khi cần

| Việc | Cách làm |
|---|---|
| Học sinh quên mật khẩu | Trang của em đó, **Cấp lại mật khẩu** |
| Phụ huynh quên mã PIN | Trang của em đó, **Sửa thông tin**, **Tạo mã PIN mới**, Lưu, rồi gửi lại tin cho phụ huynh |
| Giáo viên quên mật khẩu | Apps Script, chạy hàm **datLaiMatKhauGiaoVien**, xem trong Nhật ký thực thi |
| Khôi phục dữ liệu cũ | Drive, **Sổ lớp / Sao lưu**: mỗi đêm một bản, giữ 30 bản gần nhất |
| Nhập sai mật khẩu 5 lần | Tự mở lại sau 15 phút |
| Cập nhật mã máy chủ | Dán `Code.gs` mới, Lưu, **Triển khai / Quản lý các lần triển khai**, bấm bút chì, chọn **Phiên bản mới**. Địa chỉ giữ nguyên |

Bảng Sheets dùng để xem và lọc. Nên sửa trên trang web, vì sửa tay trong Sheets có thể làm hỏng dữ liệu.
