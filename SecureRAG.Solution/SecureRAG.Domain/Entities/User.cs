using System;
using System.Collections.Generic;

namespace SecureRAG.Domain.Entities
{
    public class User
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation property: 1 User có thể upload nhiều Document
        public ICollection<Document> Documents { get; set; } = new List<Document>();
    }
}