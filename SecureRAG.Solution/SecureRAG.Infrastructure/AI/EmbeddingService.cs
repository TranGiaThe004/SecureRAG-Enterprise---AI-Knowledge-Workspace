using System.Net.Http.Json;
using System.Text.Json.Nodes;
using Microsoft.Extensions.Configuration;
using SecureRAG.Application.Interfaces; // Quan trọng

namespace SecureRAG.Infrastructure.AI
{
    public class EmbeddingService : IEmbeddingService
    {
        private readonly HttpClient _httpClient;
        private readonly string _apiKey;

        public EmbeddingService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _apiKey = configuration["OpenAI:ApiKey"]
                      ?? throw new ArgumentNullException("Thiếu OpenAI API Key trong file cấu hình!");
        }

        public async Task<float[]> GenerateEmbeddingAsync(string text)
        {
            var requestBody = new { model = "text-embedding-3-small", input = text };
            using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.openai.com/v1/embeddings");
            request.Headers.Add("Authorization", $"Bearer {_apiKey}");
            request.Content = JsonContent.Create(requestBody);

            var response = await _httpClient.SendAsync(request);
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadFromJsonAsync<JsonObject>();
            var vectorArray = json!["data"]![0]!["embedding"]!.AsArray();
            return vectorArray.Select(x => (float)x!).ToArray();
        }
    }
}