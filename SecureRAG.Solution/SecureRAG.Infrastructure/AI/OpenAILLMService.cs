using System.Text;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using Microsoft.Extensions.Configuration;
using SecureRAG.Application.Interfaces; // Quan trọng

namespace SecureRAG.Infrastructure.AI
{
    public class OpenAILLMService : ILLMService
    {
        private readonly HttpClient _httpClient;
        private readonly string _apiKey;

        public OpenAILLMService(HttpClient httpClient, IConfiguration config)
        {
            _httpClient = httpClient;
            _apiKey = config["OpenAI:ApiKey"] ?? throw new ArgumentNullException("Thiếu OpenAI API Key!");
        }

        public async Task<string> GenerateAnswerAsync(string question, List<string> contextChunks)
        {
            var contextBuilder = new StringBuilder();
            for (int i = 0; i < contextChunks.Count; i++)
            {
                contextBuilder.AppendLine($"[Tài liệu {i + 1}]:\n{contextChunks[i]}\n");
            }

            // ĐÃ THAY ĐỔI: System prompt thông minh, đa ngôn ngữ và cho phép giao tiếp cơ bản
            var systemPrompt = @"You are a helpful and friendly internal AI assistant for SecureRAG.

RULES:
1. BASIC CHAT: You are allowed to respond to basic greetings and small talk naturally (e.g., 'Hello', 'Hi', 'How are you'). Be polite and professional.
2. KNOWLEDGE RETRIEVAL: For any domain-specific questions, you MUST answer STRICTLY based on the provided [CONTEXT]. If the answer is not in the context, you MUST say 'Based on the current documents, I do not have this information.' DO NOT hallucinate or make up answers.
3. BILINGUAL SUPPORT: You must automatically detect the user's language. If the user asks in English, reply in English. If the user asks in Vietnamese, reply in Vietnamese. Translate the context seamlessly if necessary.";

            var userPrompt = $"[CONTEXT]:\n{contextBuilder}\n\n[USER QUESTION]: {question}";

            var requestBody = new
            {
                model = "gpt-4o-mini",
                messages = new[]
                {
                    new { role = "system", content = systemPrompt },
                    new { role = "user", content = userPrompt }
                },
                temperature = 0.2
            };

            using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.openai.com/v1/chat/completions");
            request.Headers.Add("Authorization", $"Bearer {_apiKey}");
            request.Content = JsonContent.Create(requestBody);

            var response = await _httpClient.SendAsync(request);
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadFromJsonAsync<JsonObject>();
            return json!["choices"]![0]!["message"]!["content"]!.ToString();
        }
    }
}