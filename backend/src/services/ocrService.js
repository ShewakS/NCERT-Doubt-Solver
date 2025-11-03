const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');
const fs = require('fs');

class OCRService {
  // Extract text from PDF
  async extractFromPDF(filePath) {
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return {
        text: data.text,
        pages: data.numpages
      };
    } catch (error) {
      throw new Error(`PDF extraction failed: ${error.message}`);
    }
  }

  // Extract text from image using Tesseract
  async extractFromImage(filePath, language = 'eng+hin') {
    try {
      const { data } = await Tesseract.recognize(filePath, language, {
        logger: m => console.log(m)
      });
      return {
        text: data.text,
        confidence: data.confidence
      };
    } catch (error) {
      throw new Error(`OCR extraction failed: ${error.message}`);
    }
  }

  // Detect language of text
  detectLanguage(text) {
    // Simple language detection based on script
    const hindiPattern = /[\u0900-\u097F]/;
    const urduPattern = /[\u0600-\u06FF]/;
    
    if (hindiPattern.test(text)) return 'hindi';
    if (urduPattern.test(text)) return 'urdu';
    return 'english';
  }

  // Clean and preprocess extracted text
  cleanText(text) {
    return text
      .replace(/\s+/g, ' ') // Multiple spaces to single space
      .replace(/\n+/g, '\n') // Multiple newlines to single newline
      .trim();
  }
}

module.exports = new OCRService();