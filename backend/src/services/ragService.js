const { GoogleGenerativeAI } = require('@google/generative-ai');
const embeddingService = require('./embeddingService');

class RAGService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  // Detect question language
  detectLanguage(text) {
    const hindiPattern = /[\u0900-\u097F]/;
    const urduPattern = /[\u0600-\u06FF]/;
    
    if (hindiPattern.test(text)) return 'hindi';
    if (urduPattern.test(text)) return 'urdu';
    return 'english';
  }

  // Generate answer using RAG pipeline
  async generateAnswer(question, subject, grade, language) {
    try {
      // 1. Detect question language if not provided
      const detectedLanguage = language || this.detectLanguage(question);

      // 2. Search for relevant chunks
      const filters = {
        subject,
        grade,
        language: detectedLanguage
      };

      const similarChunks = await embeddingService.searchSimilar(question, filters, 5);

      // 3. Check if we have relevant context
      if (similarChunks.length === 0 || similarChunks[0].score < 0.7) {
        return {
          answer: this.getNoAnswerResponse(detectedLanguage),
          citations: [],
          language: detectedLanguage,
          confidence: 'low'
        };
      }

      // 4. Prepare context from retrieved chunks
      const context = similarChunks
        .map(chunk => chunk.metadata.text)
        .join('\n\n');

      // 5. Generate answer using Gemini
      const fullPrompt = this.getSystemPrompt(detectedLanguage) + '\n\n' + 
                        this.buildPrompt(question, context, subject, grade, detectedLanguage);
      
      const result = await this.model.generateContent(fullPrompt);
      const answer = result.response.text();

      // 6. Prepare citations
      const citations = similarChunks.map((chunk, index) => ({
        documentId: chunk.metadata.documentId,
        chunkIndex: chunk.metadata.chunkIndex,
        relevanceScore: chunk.score,
        text: chunk.metadata.text.substring(0, 200) + '...',
        chapter: chunk.metadata.chapter
      }));

      return {
        answer,
        citations,
        language: detectedLanguage,
        confidence: this.calculateConfidence(similarChunks)
      };

    } catch (error) {
      throw new Error(`Answer generation failed: ${error.message}`);
    }
  }

  // Build prompt for GPT
  buildPrompt(question, context, subject, grade, language) {
    const languageInstructions = {
      english: 'Answer in English',
      hindi: 'Answer in Hindi (हिंदी में उत्तर दें)',
      urdu: 'Answer in Urdu (اردو میں جواب دیں)'
    };

    return `
Context from NCERT ${subject} textbook for Grade ${grade}:
${context}

Question: ${question}

Instructions:
- ${languageInstructions[language]}
- Answer based ONLY on the provided NCERT context
- If the context doesn't contain enough information, say "I don't have enough information from the NCERT textbook to answer this question"
- Keep the answer concise and student-friendly
- Use simple language appropriate for Grade ${grade} students
- Include relevant examples from the context if available

Answer:`;
  }

  // System prompt for different languages
  getSystemPrompt(language) {
    const prompts = {
      english: 'You are an NCERT textbook assistant helping students with their doubts. Answer only based on NCERT content provided in the context.',
      hindi: 'आप एक NCERT पाठ्यपुस्तक सहायक हैं जो छात्रों की शंकाओं में मदद करते हैं। केवल संदर्भ में दी गई NCERT सामग्री के आधार पर उत्तर दें।',
      urdu: 'آپ ایک NCERT نصابی کتاب کے معاون ہیں جو طلباء کے شکوک و شبہات میں مدد کرتے ہیں۔ صرف سیاق و سباق میں فراہم کردہ NCERT مواد کی بنیاد پر جواب دیں۔'
    };
    return prompts[language] || prompts.english;
  }

  // No answer response in different languages
  getNoAnswerResponse(language) {
    const responses = {
      english: "I don't have enough information from the NCERT textbook to answer this question. Please make sure your question is related to the uploaded NCERT content for your grade and subject.",
      hindi: "मेरे पास इस प्रश्न का उत्तर देने के लिए NCERT पाठ्यपुस्तक से पर्याप्त जानकारी नहीं है। कृपया सुनिश्चित करें कि आपका प्रश्न आपकी कक्षा और विषय की अपलोड की गई NCERT सामग्री से संबंधित है।",
      urdu: "میرے پاس اس سوال کا جواب دینے کے لیے NCERT نصابی کتاب سے کافی معلومات نہیں ہیں۔ براہ کرم یقینی بنائیں کہ آپ کا سوال آپ کی جماعت اور مضمون کے لیے اپ لوڈ شدہ NCERT مواد سے متعلق ہے۔"
    };
    return responses[language] || responses.english;
  }

  // Calculate confidence based on similarity scores
  calculateConfidence(chunks) {
    if (chunks.length === 0) return 'low';
    const avgScore = chunks.reduce((sum, chunk) => sum + chunk.score, 0) / chunks.length;
    
    if (avgScore > 0.85) return 'high';
    if (avgScore > 0.75) return 'medium';
    return 'low';
  }
}

module.exports = new RAGService();