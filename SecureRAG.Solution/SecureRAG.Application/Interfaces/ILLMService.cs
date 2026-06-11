using System.Collections.Generic;
using System.Threading.Tasks;

namespace SecureRAG.Application.Interfaces
{
    public interface ILLMService
    {
        Task<string> GenerateAnswerAsync(string question, List<string> contextChunks);
    }
}