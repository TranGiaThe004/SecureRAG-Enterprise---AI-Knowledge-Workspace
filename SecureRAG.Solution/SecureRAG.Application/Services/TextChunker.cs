using System;
using System.Collections.Generic;

namespace SecureRAG.Application.Services
{
    public class TextChunker
    {
        public List<string> SplitText(string fullText, int chunkSize = 1000, int overlap = 200)
        {
            var chunks = new List<string>();
            int currentIndex = 0;

            while (currentIndex < fullText.Length)
            {
                int length = Math.Min(chunkSize, fullText.Length - currentIndex);

                // Tinh chỉnh: Tránh cắt ngang một từ nếu chưa đến cuối chuỗi
                if (currentIndex + length < fullText.Length)
                {
                    int lastSpaceIndex = fullText.LastIndexOf(' ', currentIndex + length - 1, length);
                    if (lastSpaceIndex > currentIndex)
                    {
                        length = lastSpaceIndex - currentIndex;
                    }
                }

                chunks.Add(fullText.Substring(currentIndex, length));

                // FIX LỖI TREO MÁY: Tính toán bước nhảy. 
                // Dùng Math.Max để bắt buộc bước nhảy luôn > 0 (Ít nhất tiến lên 10 ký tự)
                int step = length - overlap;
                currentIndex += Math.Max(10, step);
            }

            return chunks;
        }
    }
}