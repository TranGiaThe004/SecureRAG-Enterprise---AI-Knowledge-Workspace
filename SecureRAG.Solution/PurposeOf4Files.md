---SecureRAG.Domain (Tầng Cốt lõi - Trái tim) : Nơi chứa các thực thể cốt lõi (Entities như User, Document), 
|												các hằng số, và Interfaces.
|
|
--SecureRAG.Application (Tầng Nghiệp vụ - Bộ não) : Chứa logic nghiệp vụ của ứng dụng (Use Cases, Services). 
|													Nó chỉ ra lệnh: "Lấy dữ liệu cho tôi", "Lưu vector cho tôi" 
|													thông qua các Interfaces (như IVectorDbService, IRepository).
|
|
--SecureRAG.Infrastructure (Tầng Cơ sở hạ tầng - Chân tay): Nơi triển khai (implement) các Interfaces mà 
|															tầng Application yêu cầu. Đây là nơi code thực sự giao tiếp 
|															với thế giới bên ngoài: Kết nối SQL Server, gọi API sang 
|															Qdrant, đọc file PDF vật lý.
|			*) 4 thư viện của thư mục
|				+)Microsoft.EntityFrameworkCore.SqlServer:Công cụ để nói chuyện với cơ sở dữ liệu SQL Server của 
|														  Microsoft. (Tầng này chịu trách nhiệm lưu/đọc dữ liệu).
|				+)Microsoft.EntityFrameworkCore.Tools: Các công cụ hỗ trợ để lát nữa chúng ta chạy lệnh tạo 
|														Database (Migrations).
|				+)Qdrant.Client: Bộ SDK (công cụ) để kết nối và đẩy Vector sang server Qdrant qua mạng.
|				+)UglyToad.PdfPig: Thư viện dùng để đọc file .pdf từ ổ cứng, bóc tách chữ ra
|
|
--SecureRAG.WebApi (Tầng Giao diện/Cửa ngõ - Mặt tiền): Cung cấp API (Controllers), xử lý HTTP, xác thực 
|														người dùng (Authentication/Authorization).
|
|			*) 2 Thư viện của thư mục
|				+)Microsoft.AspNetCore.Authentication.JwtBearer: Tầng WebApi đóng vai trò là "Bảo vệ cổng". 
|																 Thư viện này giúp cổng API tự động chặn những 
|																 HTTP Requests không có thẻ nhân viên hợp lệ 
|																 (JSON Web Token - JWT) trước khi cho vào trong hệ thống.
|				+)Microsoft.EntityFrameworkCore.Design: thư viện này ở project chạy chính để dịch mã C# thành 
|														các file cấu hình.
|
|
|
|