using Microsoft.AspNetCore.Mvc;
using SecureRAG.Application.Interfaces;
using SecureRAG.Domain.Entities;
using SecureRAG.Infrastructure.Data;
using SecureRAG.Infrastructure.VectorDB;

namespace SecureRAG.WebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChatController : ControllerBase
    {
        private readonly IEmbeddingService _embeddingService;
        private readonly QdrantDbService _qdrantService;
        private readonly ILLMService _llmService;
        private readonly ApplicationDbContext _dbContext;

        public ChatController(IEmbeddingService emb, QdrantDbService qdrant, ILLMService llm, ApplicationDbContext dbContext)
        {
            _embeddingService = emb; _qdrantService = qdrant; _llmService = llm; _dbContext = dbContext;
        }

        [HttpPost("ask")]
        public async Task<IActionResult> Ask([FromBody] AskDto request)
        {
            var currentUser = _dbContext.Users.FirstOrDefault();
            if (currentUser == null)
            {
                currentUser = new User { Id = Guid.NewGuid(), Username = "admin", Email = "admin@company.com", PasswordHash = "hashed_123", IsActive = true, CreatedAt = DateTime.UtcNow };
                _dbContext.Users.Add(currentUser); await _dbContext.SaveChangesAsync();
            }

            string userId = currentUser.Id.ToString();
            var roles = new List<string> { "All" };

            var questionVector = await _embeddingService.GenerateEmbeddingAsync(request.Question);

            // LẤY CẢ NỘI DUNG VÀ TÊN FILE TỪ QDRANT
            var searchResult = await _qdrantService.SecureSearchAsync(questionVector, userId, roles);
            var contextChunks = searchResult.Contexts;
            var documentSources = searchResult.Sources;

            if (contextChunks.Count == 0)
                return Ok(new { Answer = "Xin lỗi, tôi không tìm thấy thông tin phù hợp hoặc bạn không có quyền truy cập.", Sources = new List<string>() });

            var answer = await _llmService.GenerateAnswerAsync(request.Question, contextChunks);

            var session = _dbContext.ChatSessions.FirstOrDefault(s => s.UserId == currentUser.Id);
            if (session == null)
            {
                session = new ChatSession { UserId = currentUser.Id, Title = "Hỏi đáp tài liệu nội bộ" };
                _dbContext.ChatSessions.Add(session); await _dbContext.SaveChangesAsync();
            }

            _dbContext.ChatMessages.Add(new ChatMessage { SessionId = session.Id, Sender = "User", Content = request.Question });
            _dbContext.ChatMessages.Add(new ChatMessage { SessionId = session.Id, Sender = "AI", Content = answer });
            await _dbContext.SaveChangesAsync();

            return Ok(new
            {
                Answer = answer,
                Sources = documentSources // <--- TRẢ VỀ TÊN FILE CHO REACT
            });
        }
    }

    public class AskDto { public string Question { get; set; } = string.Empty; }
}