# Nightdesk

Giao diện tối, dịu mắt cho tab Code của app Claude trên máy tính. Câu trả lời được trình bày theo ý nghĩa, dòng lệnh có ký hiệu riêng, và một bảng nhỏ cho biết hạn mức đã dùng.

[English](README.md)

![Nightdesk: câu trả lời có tiêu đề màu và các bước, dòng lệnh có ký hiệu, và bảng bên phải](docs/preview.png)

*Hình dựng từ chính mã của plugin với nội dung mẫu. App có thể vẽ hơi khác.*

> Plugin do cộng đồng làm, không phải sản phẩm của Anthropic.

## Có gì

- **Câu trả lời lướt là hiểu.** Tên mỗi phần có màu theo ý nghĩa: đã xong, rủi ro, chỗ cần bạn quyết, lỗi, các bước. Các bước, so lựa chọn, con số chính, trước và sau, luồng đơn giản được vẽ thành hình khi nội dung đúng dạng đó.
- **Dòng lệnh không lẫn với câu trả lời.** Ký hiệu cho biết lệnh đang xem, chạy, sửa file, giao agent hay xóa. Lệnh lỗi thành dấu X đỏ.
- **Chín nền tối,** năm phông, ba cỡ chữ, nền phẳng hoặc kính.
- **Bảng bên phải:** hạn mức 5 giờ và tuần đã dùng bao nhiêu, vạch mức dùng đều tay, ngữ cảnh đầy tới đâu, ba việc gần nhất.
- **Tiếng Anh và tiếng Việt.** Mặc định tiếng Anh, bấm **Tiếng Việt** ở cuối bảng để đổi.

## Cài

Cần bản Claude Code có hỗ trợ plugin dạng hooks module.

Trong phiên terminal:

```
/plugin install nightdesk --marketplace lawnguyenit/nightdesk
```

Từ dòng lệnh:

```
claude plugin install nightdesk --marketplace lawnguyenit/nightdesk
```

Trong app: bấm **+** cạnh ô nhập, chọn **Plugins**, **Add marketplace**, điền `lawnguyenit/nightdesk`, rồi **Add plugin**.

## Dùng

Bảng tự mở khi vào phiên. Mọi thứ đổi ở đó, có hiệu lực ngay và được nhớ. Lỡ đóng thì gõ `/nightdesk`.

- **Chữ thường** tắt phần trình bày và ký hiệu, giữ lại màu.
- **Kính** làm các khung trong suốt. Khi đó app vẽ tiêu đề bằng màu chữ thường.
- Muốn về giao diện gốc của app thì tắt hoặc gỡ plugin.

Chỉ nên bật một plugin giao diện một lúc, hai cái sẽ đổi màu của nhau.

## Plugin đụng tới gì

Không chạy chương trình nào, không mở file nào, không gửi gì qua mạng. Nó đọc số hạn mức và tên lệnh để vẽ bảng, và chỉ lưu những gì bạn đã chọn.

Plugin có thêm một đoạn dặn ngắn vào lời nhắc hệ thống của Claude (khoảng 450 token) để Claude biết dạng Markdown nào được vẽ. Chọn **Chữ thường** thì đoạn này biến mất. Tin nhắn gốc không bao giờ bị sửa, chỉ đổi cách vẽ.

## Giới hạn

- Chỉ có nền tối, làm cho app máy tính. Trong terminal nhiều nhất chỉ có màu.
- Ký hiệu của lệnh là đoán từ nội dung lệnh, không ảnh hưởng tới việc lệnh chạy.
- Chữ trong hình luồng không bôi đen được.

Cách thêm kiểu trình bày hoặc ngôn ngữ mới: xem [README tiếng Anh](README.md#add-a-layout).

## Giấy phép

MIT, trừ `hooks/make-colors.js` và `hooks/make-colors.d.ts`: hai file này lấy nguyên từ bộ công cụ viết plugin của Claude Code, vốn dặn người viết chép vào plugin của mình.
