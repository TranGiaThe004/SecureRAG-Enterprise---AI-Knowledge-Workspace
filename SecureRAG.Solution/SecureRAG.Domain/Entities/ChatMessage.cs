using System;

namespace SecureRAG.Domain.Entities
{
    public class ChatMessage
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid SessionId { get; set; }
        public string Sender { get; set; } = string.Empty; // "User" hoặc "AI"
        public string Content { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation property
        public ChatSession Session { get; set; } = null!;
    }
}