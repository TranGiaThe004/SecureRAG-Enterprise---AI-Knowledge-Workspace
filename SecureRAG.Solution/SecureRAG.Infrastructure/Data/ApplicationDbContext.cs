using Microsoft.EntityFrameworkCore;
using SecureRAG.Domain.Entities;

namespace SecureRAG.Infrastructure.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Document> Documents { get; set; }
        public DbSet<DocPermission> DocPermissions { get; set; }
        public DbSet<ChatSession> ChatSessions { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Cấu hình ràng buộc Check Constraint
            modelBuilder.Entity<DocPermission>()
                .ToTable(tb => tb.HasCheckConstraint("CK_GranteeType", "GranteeType IN ('User', 'Role')"));

            // ---------------------------------------------------------
            // CẤU HÌNH KHÓA NGOẠI (FOREIGN KEYS) BẰNG FLUENT API
            // ---------------------------------------------------------

            // 1. Quan hệ User (1) - Document (N)
            modelBuilder.Entity<Document>()
                .HasOne(d => d.User)
                .WithMany(u => u.Documents)
                .HasForeignKey(d => d.UploadedBy)
                .OnDelete(DeleteBehavior.Restrict); // Không cho xóa User nếu User đó đang có Document

            // 2. Quan hệ Document (1) - DocPermission (N)
            modelBuilder.Entity<DocPermission>()
                .HasOne(dp => dp.Document)
                .WithMany(d => d.Permissions)
                .HasForeignKey(dp => dp.DocumentId)
                .OnDelete(DeleteBehavior.Cascade); // Nếu xóa Document thì xóa luôn các quyền của nó

            // 3. Quan hệ User - ChatSession
            modelBuilder.Entity<ChatSession>()
                .HasOne(cs => cs.User)
                .WithMany()
                .HasForeignKey(cs => cs.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // 4. Quan hệ ChatSession - ChatMessage
            modelBuilder.Entity<ChatMessage>()
                .HasOne(cm => cm.Session)
                .WithMany(cs => cs.Messages)
                .HasForeignKey(cm => cm.SessionId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<ChatMessage>()
                .ToTable(tb => tb.HasCheckConstraint("CK_Sender", "Sender IN ('User', 'AI')"));
        }
    }
}