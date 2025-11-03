const { GoogleGenerativeAI } = require('@google/generative-ai');
const { Pinecone } = require('@pinecone-database/pinecone');

class EmbeddingService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    this.pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
      environment: process.env.PINECONE_ENVIRONMENT
    });
    
    this.indexName = process.env.PINECONE_INDEX_NAME;
  }

  // Generate embeddings using simple text hashing (fallback)
  async generateEmbedding(text) {
    try {
      // Simple embedding simulation - replace with proper embedding service
      const words = text.toLowerCase().split(' ');
      const embedding = new Array(1536).fill(0);
      for (let i = 0; i < words.length && i < 1536; i++) {
        embedding[i] = words[i].charCodeAt(0) / 255;
      }
      return embedding;
    } catch (error) {
      throw new Error(`Embedding generation failed: ${error.message}`);
    }
  }

  // Chunk text into smaller pieces
  chunkText(text, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    const words = text.split(' ');
    
    for (let i = 0; i < words.length; i += chunkSize - overlap) {
      const chunk = words.slice(i, i + chunkSize).join(' ');
      if (chunk.trim().length > 0) {
        chunks.push({
          text: chunk.trim(),
          startIndex: i,
          endIndex: Math.min(i + chunkSize, words.length)
        });
      }
    }
    
    return chunks;
  }

  // Store embeddings in Pinecone
  async storeEmbeddings(documentId, chunks, metadata) {
    try {
      const index = this.pinecone.Index(this.indexName);
      const vectors = [];

      for (let i = 0; i < chunks.length; i++) {
        const embedding = await this.generateEmbedding(chunks[i].text);
        
        vectors.push({
          id: `${documentId}_chunk_${i}`,
          values: embedding,
          metadata: {
            documentId,
            chunkIndex: i,
            text: chunks[i].text,
            subject: metadata.subject,
            grade: metadata.grade,
            language: metadata.language,
            chapter: metadata.chapter
          }
        });
      }

      await index.upsert(vectors);
      return vectors.length;
    } catch (error) {
      throw new Error(`Vector storage failed: ${error.message}`);
    }
  }

  // Search similar chunks
  async searchSimilar(query, filters = {}, topK = 5) {
    try {
      const queryEmbedding = await this.generateEmbedding(query);
      const index = this.pinecone.Index(this.indexName);

      const searchRequest = {
        vector: queryEmbedding,
        topK,
        includeMetadata: true
      };

      // Add filters if provided
      if (Object.keys(filters).length > 0) {
        searchRequest.filter = filters;
      }

      const results = await index.query(searchRequest);
      return results.matches || [];
    } catch (error) {
      throw new Error(`Vector search failed: ${error.message}`);
    }
  }
}

module.exports = new EmbeddingService();