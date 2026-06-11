--PdfExtractor.cs
|			*)Nhiệm vụ cốt lõi
|				+)Đầu vào (Input): Nhận một file PDF dưới dạng luồng dữ liệu (Stream) 
|								   từ người dùng tải lên hoặc từ ổ cứng.
|
|				+)Xử lý (Process): Quét qua từng trang, đọc các ký tự và sắp xếp chúng lại 
|								   thành câu chữ hoàn chỉnh theo đúng thứ tự đọc của mắt người.
|
|				+)Đầu ra (Output): Trả về một chuỗi văn bản thuần túy (string), loại bỏ hết hình ảnh, 
|								   định dạng lề, màu sắc, phông chữ... của bản PDF gốc.
|
|
|
|
|
|
|
|
|
|
|
|
|
|
|
|