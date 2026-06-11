using System.IO;
using UglyToad.PdfPig;
using UglyToad.PdfPig.DocumentLayoutAnalysis.TextExtractor;

namespace SecureRAG.Infrastructure.Files
{
    public class PdfExtractor
    {
        public string ExtractText(Stream pdfStream)
        {
            using var document = PdfDocument.Open(pdfStream);
            var fullText = new StringWriter();

            foreach (var page in document.GetPages())
            {
                var text = ContentOrderTextExtractor.GetText(page);
                fullText.WriteLine(text);
            }
            return fullText.ToString();
        }
    }
}