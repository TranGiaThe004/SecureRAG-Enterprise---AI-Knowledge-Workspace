using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SecureRAG.Domain.Services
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
                    // Tìm vị trí khoảng trắng (dấu cách) cuối cùng trong giới hạn chunk
                    int lastSpaceIndex = fullText.LastIndexOf(' ', currentIndex + length - 1, length);

                    // Nếu tìm thấy khoảng trắng, cắt tại đó thay vì cắt cứng ở chunkSize
                    if (lastSpaceIndex > currentIndex)
                    {
                        length = lastSpaceIndex - currentIndex;
                    }
                }

                chunks.Add(fullText.Substring(currentIndex, length));

                // Cửa sổ trượt lùi lại để tạo gối đầu (overlap)
                currentIndex += (length - overlap);
            }

            return chunks;
        }
    }
}
