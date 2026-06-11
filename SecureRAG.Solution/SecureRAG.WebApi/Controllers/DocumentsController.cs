using Microsoft.AspNetCore.Mvc;
using SecureRAG.Application.Interfaces;
using SecureRAG.Application.Services;
using SecureRAG.Domain.Entities;
using SecureRAG.Infrastructure.Data;
using SecureRAG.Infrastructure.Files;
using SecureRAG.Infrastructure.VectorDB;

namespace SecureRAG.WebApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DocumentsController : ControllerBase
    {
        private readonly PdfExtractor _pdfExtractor;
        private readonly TextChunker _textChunker;
        private readonly IEmbeddingService _embeddingService;
        private readonly QdrantDbService _qdrantService;
        private readonly ApplicationDbContext _dbContext;

        public DocumentsController(
            PdfExtractor pdfExtractor, TextChunker textChunker, IEmbeddingService embeddingService,
            QdrantDbService qdrantService, ApplicationDbContext dbContext)
        {
            _pdfExtractor = pdfExtractor; _textChunker = textChunker; _embeddingService = embeddingService;
            _qdrantService = qdrantService; _dbContext = dbContext;
        }

        [HttpPost("upload")]
        public async Task<IActionResult> UploadDocument(IFormFile file, [FromForm] string targetRoles)
        {
            if (file == null || file.Length == 0 || !file.FileName.EndsWith(".pdf")) return BadRequest("Vui lòng tải lên file PDF hợp lệ.");

            var currentUser = _dbContext.Users.FirstOrDefault();
            if (currentUser == null)
            {
                currentUser = new User { Id = Guid.NewGuid(), Username = "admin", Email = "admin@company.com", PasswordHash = "hashed_123", IsActive = true, CreatedAt = DateTime.UtcNow };
                _dbContext.Users.Add(currentUser); await _dbContext.SaveChangesAsync();
            }

            var uploadPath = Path.Combine(Directory.GetCurrentDirectory(), "UploadedDocs");
            if (!Directory.Exists(uploadPath)) Directory.CreateDirectory(uploadPath);

            var uniqueFileName = $"{Guid.NewGuid()}_{file.FileName}";
            var exactFilePath = Path.Combine(uploadPath, uniqueFileName);

            using (var fileStream = new FileStream(exactFilePath, FileMode.Create)) { await file.CopyToAsync(fileStream); }

            var allowedRoles = string.IsNullOrWhiteSpace(targetRoles) ? new List<string> { "All" } : targetRoles.Split(',').Select(r => r.Trim()).ToList();
            var allowedUsers = new List<string> { currentUser.Id.ToString() };
            Guid newDocId = Guid.NewGuid();

            using var readStream = new FileStream(exactFilePath, FileMode.Open);
            string fullText = _pdfExtractor.ExtractText(readStream);
            var chunks = _textChunker.SplitText(fullText);

            var embeddings = new List<float[]>();
            foreach (var chunk in chunks) { embeddings.Add(await _embeddingService.GenerateEmbeddingAsync(chunk)); }

            await _qdrantService.UpsertChunksAsync(newDocId, file.FileName, chunks, embeddings, allowedUsers, allowedRoles);

            var documentRecord = new Document { Id = newDocId, Title = file.FileName, StorageUrl = exactFilePath, VectorStatus = "Indexed", UploadedBy = currentUser.Id, CreatedAt = DateTime.UtcNow };
            _dbContext.Documents.Add(documentRecord);

            foreach (var role in allowedRoles) { _dbContext.DocPermissions.Add(new DocPermission { DocumentId = newDocId, GranteeId = role, GranteeType = "Role", Permission = "Read" }); }
            await _dbContext.SaveChangesAsync();

            return Ok(new { Message = "Thành công!", DocumentId = newDocId, TotalChunks = chunks.Count, SavedAt = exactFilePath });
        }

        [HttpGet]
        public IActionResult GetDocuments()
        {
            var docs = _dbContext.Documents.OrderByDescending(d => d.CreatedAt).Select(d => new { d.Id, d.Title, Roles = string.Join(", ", _dbContext.DocPermissions.Where(p => p.DocumentId == d.Id).Select(p => p.GranteeId)), d.VectorStatus, UploadedBy = "admin", CreatedAt = d.CreatedAt.ToString("dd/MM/yyyy HH:mm") }).ToList();
            return Ok(docs);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDocument(Guid id)
        {
            var doc = _dbContext.Documents.Find(id);
            if (doc == null) return NotFound("Không tìm thấy tài liệu trong hệ thống.");

            // 1. Dọn dẹp Vector trong Qdrant
            await _qdrantService.DeleteVectorsByDocIdAsync(id);

            // 2. Xóa file PDF vật lý trên ổ cứng
            if (System.IO.File.Exists(doc.StorageUrl))
            {
                System.IO.File.Delete(doc.StorageUrl);
            }

            // 3. Xóa dữ liệu phân quyền và Metadata trong SQL
            var permissions = _dbContext.DocPermissions.Where(p => p.DocumentId == id);
            _dbContext.DocPermissions.RemoveRange(permissions);

            _dbContext.Documents.Remove(doc);
            await _dbContext.SaveChangesAsync();

            return Ok("Đã xóa tài liệu và dọn dẹp AI Memory thành công.");
        }
    }
}