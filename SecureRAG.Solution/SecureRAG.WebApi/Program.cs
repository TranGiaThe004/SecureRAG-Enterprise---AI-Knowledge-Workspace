using Microsoft.EntityFrameworkCore;
using Qdrant.Client;
using SecureRAG.Application.Interfaces;
using SecureRAG.Application.Services;
using SecureRAG.Infrastructure.AI;
using SecureRAG.Infrastructure.Data;
using SecureRAG.Infrastructure.Files;
using SecureRAG.Infrastructure.VectorDB;
using Serilog; // <-- KHAI BÁO THƯ VIỆN SERILOG TẠI ĐÂY

// ==========================================
// 1. CẤU HÌNH SERILOG KHỞI TẠO TỪ SỚM
// ==========================================
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    Log.Information("Đang khởi động hệ thống SecureRAG Enterprise Server...");

    var builder = WebApplication.CreateBuilder(args);

    // ==========================================
    // 2. BÁO CHO .NET BIẾT SẼ DÙNG SERILOG
    // ==========================================
    builder.Host.UseSerilog((context, services, configuration) => configuration
        .ReadFrom.Configuration(context.Configuration)
        .ReadFrom.Services(services)
        .Enrich.FromLogContext());

    // Cấu hình CORS: Mở rộng để chạy trơn tru trên cả Web (Vite) và Desktop (Electron)
    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowFrontend",
            policy =>
            {
                policy.AllowAnyOrigin()
                      .AllowAnyHeader()
                      .AllowAnyMethod();
            });
    });

    builder.Services.AddControllers();

    // Đăng ký kết nối SQL Server (Đã giữ nguyên cấu hình của em)
    builder.Services.AddDbContext<ApplicationDbContext>(options =>
        options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

    // =================================================================
    // ĐĂNG KÝ DEPENDENCY INJECTION (CHUẨN CLEAN ARCHITECTURE)
    // =================================================================

    builder.Services.AddHttpClient<IEmbeddingService, EmbeddingService>();

    // Cấu hình Qdrant linh hoạt cho Docker
    var qdrantHost = builder.Configuration["Qdrant:Host"] ?? "localhost";
    builder.Services.AddSingleton(new QdrantClient(qdrantHost, 6334));

    builder.Services.AddScoped<TextChunker>();
    builder.Services.AddScoped<PdfExtractor>();
    builder.Services.AddScoped<QdrantDbService>();

    // Đã bổ sung cấu hình cho LLM Service
    builder.Services.AddScoped<ILLMService, OpenAILLMService>();

    // =================================================================

    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen();

    var app = builder.Build();

    // ==========================================
    // AUTO-MIGRATION: TỰ ĐỘNG TẠO DATABASE & BẢNG KHI CHẠY DOCKER
    // ==========================================
    using (var scope = app.Services.CreateScope())
    {
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        try
        {
            db.Database.EnsureCreated();
            Log.Information("Đã kiểm tra và khởi tạo Database SQL Server thành công!");
        }
        catch (Exception ex)
        {
            Log.Error(ex, "Lỗi khi khởi tạo Database!");
        }
    }
    // ==========================================

    // Kích hoạt ghi log mọi Request
    app.UseSerilogRequestLogging();

    if (app.Environment.IsDevelopment() || app.Environment.IsProduction())
    {
        app.UseSwagger();
        app.UseSwaggerUI();
    }

    app.UseCors("AllowFrontend");
    app.UseAuthorization();
    app.MapControllers();

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Hệ thống gặp lỗi nghiêm trọng và bị sập!");
}
finally
{
    Log.CloseAndFlush();
}