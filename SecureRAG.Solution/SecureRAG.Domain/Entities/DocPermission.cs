using System;

namespace SecureRAG.Domain.Entities
{
    public class DocPermission
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid DocumentId { get; set; }
        public string GranteeId { get; set; } = string.Empty;
        public string GranteeType { get; set; } = string.Empty;
        public string Permission { get; set; } = "Read";

        // Navigation property: Quyền này thuộc về Document nào
        public Document Document { get; set; } = null!;
    }
}