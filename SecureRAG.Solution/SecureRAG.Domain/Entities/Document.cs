using System;
using System.Collections.Generic;

namespace SecureRAG.Domain.Entities
{
    public class Document
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Title { get; set; } = string.Empty;
        public string StorageUrl { get; set; } = string.Empty;
        public string VectorStatus { get; set; } = "Pending";
        public Guid UploadedBy { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public User User { get; set; } = null!; // File này thuộc về User nào
        public ICollection<DocPermission> Permissions { get; set; } = new List<DocPermission>(); // Các quyền của file này
    }
}