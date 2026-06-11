# ==========================================
# STAGE 1: MÔI TRƯỜNG BUILD (.NET SDK 8.0)
# ==========================================
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy các file .csproj vào trước để Restore Nuget
# (Giúp Docker cache lại bước này, lần sau build sẽ siêu nhanh)
COPY ["SecureRAG.WebApi/SecureRAG.WebApi.csproj", "SecureRAG.WebApi/"]
COPY ["SecureRAG.Application/SecureRAG.Application.csproj", "SecureRAG.Application/"]
COPY ["SecureRAG.Domain/SecureRAG.Domain.csproj", "SecureRAG.Domain/"]
COPY ["SecureRAG.Infrastructure/SecureRAG.Infrastructure.csproj", "SecureRAG.Infrastructure/"]
RUN dotnet restore "SecureRAG.WebApi/SecureRAG.WebApi.csproj"

# Copy toàn bộ source code còn lại và tiến hành Publish
COPY . .
WORKDIR "/src/SecureRAG.WebApi"
RUN dotnet publish "SecureRAG.WebApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# ==========================================
# STAGE 2: MÔI TRƯỜNG CHẠY (.NET ASPNET Runtime)
# ==========================================
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

# Cấu hình cổng chạy mặc định cho Backend là 5295 (giống với thiết lập axiosClient của em)
EXPOSE 5295
ENV ASPNETCORE_URLS=http://+:5295

# Cấu hình thư mục lưu trữ tài liệu PDF và tạo sẵn thư mục
RUN mkdir -p /app/UploadedDocs
RUN mkdir -p /app/Logs

# Copy cục file đã Publish từ STAGE 1 sang môi trường chạy
COPY --from=build /app/publish .

# Định nghĩa lệnh khởi động
ENTRYPOINT ["dotnet", "SecureRAG.WebApi.dll"]